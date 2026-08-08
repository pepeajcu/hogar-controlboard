"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";

async function verificarPertenece(scheduledBlockId: string, memberId: string) {
  const [bloque] = await db
    .select({ id: schema.scheduledBlocks.id })
    .from(schema.scheduledBlocks)
    .where(
      and(
        eq(schema.scheduledBlocks.id, scheduledBlockId),
        eq(schema.scheduledBlocks.memberId, memberId),
      ),
    )
    .limit(1);
  return Boolean(bloque);
}

/**
 * Duración real obligatoria en "hecha" (constitución, principio 3): es la
 * base de todo el kaizen de las fases siguientes.
 */
export async function marcarHecha(scheduledBlockId: string, formData: FormData) {
  const sesion = await requerirSesion();
  if (!(await verificarPertenece(scheduledBlockId, sesion.memberId))) return;

  const duracionRealMin = Number(formData.get("duracionRealMin"));
  if (!Number.isFinite(duracionRealMin) || duracionRealMin <= 0) return;

  await db.insert(schema.completions).values({
    scheduledBlockId,
    memberId: sesion.memberId,
    estado: "hecha",
    duracionRealMin: Math.round(duracionRealMin),
  });

  revalidatePath("/hoy");
  revalidatePath("/");
  revalidatePath("/semana");
}

export async function marcarOmitida(scheduledBlockId: string, formData: FormData) {
  const sesion = await requerirSesion();
  if (!(await verificarPertenece(scheduledBlockId, sesion.memberId))) return;

  const nota = formData.get("nota");

  await db.insert(schema.completions).values({
    scheduledBlockId,
    memberId: sesion.memberId,
    estado: "omitida",
    nota: typeof nota === "string" && nota.trim() ? nota.trim() : null,
  });

  revalidatePath("/hoy");
  revalidatePath("/");
  revalidatePath("/semana");
}

/**
 * Tirar de la cuerda (andon): nunca se penaliza, se registra y se libera el
 * bloque de "hoy" para que se reasigne o reprograme fuera de línea
 * (metodologia.md, etapa Ajuste — la reasignación automática es fase 4).
 */
export async function tirarDeLaCuerda(scheduledBlockId: string, formData: FormData) {
  const sesion = await requerirSesion();
  if (!(await verificarPertenece(scheduledBlockId, sesion.memberId))) return;

  const motivo = formData.get("motivo");
  if (typeof motivo !== "string" || !motivo.trim()) return;

  await db.insert(schema.andonEvents).values({
    householdId: sesion.householdId,
    scheduledBlockId,
    memberId: sesion.memberId,
    motivo: motivo.trim(),
  });

  await db.insert(schema.completions).values({
    scheduledBlockId,
    memberId: sesion.memberId,
    estado: "reasignada",
    nota: motivo.trim(),
  });

  revalidatePath("/hoy");
  revalidatePath("/");
  revalidatePath("/semana");
}
