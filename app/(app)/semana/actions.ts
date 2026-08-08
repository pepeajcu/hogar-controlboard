"use server";

import { and, eq, inArray, isNull, notInArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aforoMinutos } from "@/lib/metodo/aforo";
import { nivelar, type AforoDiario, type Ocurrencia } from "@/lib/metodo/nivelacion";
import { fechasDeSemana } from "@/lib/fecha";

/**
 * Genera los bloques de la semana en curso a partir del catálogo activo y
 * el reparto vigente. Solo diaria y semanal tienen un número entero de
 * ocurrencias dentro de una semana concreta (tech-spec.md, Verificación);
 * quincenal/mensual/trimestral quedan fuera de la generación automática.
 *
 * Regenerar no destruye historial: solo se reemplazan los bloques de la
 * semana que todavía no tienen un cierre registrado en `completions`.
 */
export async function generarSemana() {
  const sesion = await requerirSesion();
  const fechas = fechasDeSemana(new Date());

  const tarjetas = await db
    .select()
    .from(schema.taskCards)
    .where(
      and(
        eq(schema.taskCards.householdId, sesion.householdId),
        eq(schema.taskCards.activa, true),
        inArray(schema.taskCards.frecuencia, ["diaria", "semanal"]),
      ),
    );

  if (tarjetas.length === 0) {
    revalidatePath("/semana");
    return;
  }

  const asignaciones = await db
    .select()
    .from(schema.assignments)
    .where(
      and(
        isNull(schema.assignments.vigenteHasta),
        inArray(
          schema.assignments.taskCardId,
          tarjetas.map((t) => t.id),
        ),
      ),
    );
  const duenoDe = new Map(asignaciones.map((a) => [a.taskCardId, a.memberId]));

  const perfiles = await db
    .select()
    .from(schema.capacityProfiles)
    .where(eq(schema.capacityProfiles.householdId, sesion.householdId));

  // Una tarea diaria ocurre EL MISMO día cada vez: no hay ningún día que
  // elegir, así que se fija directamente en vez de dejarla competir con el
  // empaquetador de nivelación. Solo las semanales tienen de verdad un día
  // que optimizar, y son las únicas que pasan por `nivelar`.
  const bloquesDiarios: {
    taskCardId: string;
    memberId: string;
    diaSemana: number;
    duracionMin: number;
  }[] = [];
  const ocurrenciasSemanales: Ocurrencia[] = [];

  for (const t of tarjetas) {
    const memberId = duenoDe.get(t.id);
    if (!memberId) continue; // sin dueño todavía: no se programa (ver /reparto)
    const duracionMin = Math.round(t.tiempoEstandarMin * t.factorInterrupcion);
    if (t.frecuencia === "diaria") {
      for (let dia = 0; dia < 7; dia++) {
        bloquesDiarios.push({ taskCardId: t.id, memberId, diaSemana: dia, duracionMin });
      }
    } else {
      ocurrenciasSemanales.push({ taskCardId: t.id, memberId, duracionMin });
    }
  }

  const usoDiarioPorMiembroDia = new Map<string, number>();
  for (const b of bloquesDiarios) {
    const clave = `${b.memberId}:${b.diaSemana}`;
    usoDiarioPorMiembroDia.set(clave, (usoDiarioPorMiembroDia.get(clave) ?? 0) + b.duracionMin);
  }

  // El aforo diario de nivelación es lo que le sobra a cada persona después
  // de sus tareas diarias fijas, no el aforo bruto del día.
  const aforoDiario: AforoDiario[] = perfiles.flatMap((p) =>
    Array.from({ length: 7 }, (_, dia) => {
      const usado = usoDiarioPorMiembroDia.get(`${p.memberId}:${dia}`) ?? 0;
      return {
        memberId: p.memberId,
        diaSemana: dia,
        minutosDisponibles: Math.max(0, aforoMinutos(p) / 7 - usado),
      };
    }),
  );

  const bloquesSemanales = nivelar(ocurrenciasSemanales, aforoDiario);
  const bloques = [...bloquesDiarios, ...bloquesSemanales];

  // No se borra un bloque que ya tiene un cierre registrado.
  const existentes = await db
    .select({ id: schema.scheduledBlocks.id })
    .from(schema.scheduledBlocks)
    .where(
      and(
        eq(schema.scheduledBlocks.householdId, sesion.householdId),
        inArray(schema.scheduledBlocks.fecha, fechas),
      ),
    );
  const idsExistentes = existentes.map((b) => b.id);

  const idsConCierre =
    idsExistentes.length > 0
      ? (
          await db
            .select({ scheduledBlockId: schema.completions.scheduledBlockId })
            .from(schema.completions)
            .where(inArray(schema.completions.scheduledBlockId, idsExistentes))
        ).map((c) => c.scheduledBlockId)
      : [];

  if (idsExistentes.length > 0) {
    await db
      .delete(schema.scheduledBlocks)
      .where(
        and(
          inArray(schema.scheduledBlocks.id, idsExistentes),
          idsConCierre.length > 0
            ? notInArray(schema.scheduledBlocks.id, idsConCierre)
            : undefined,
        ),
      );
  }

  if (bloques.length > 0) {
    await db.insert(schema.scheduledBlocks).values(
      bloques.map((b) => ({
        householdId: sesion.householdId,
        taskCardId: b.taskCardId,
        memberId: b.memberId,
        fecha: fechas[b.diaSemana],
        duracionPrevistaMin: b.duracionMin,
      })),
    );
  }

  revalidatePath("/semana");
  revalidatePath("/hoy");
  revalidatePath("/");
}
