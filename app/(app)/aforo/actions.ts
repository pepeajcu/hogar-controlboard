"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";

export interface EstadoAforo {
  error?: string;
}

function numero(formData: FormData, campo: string): number | null {
  const valor = formData.get(campo);
  if (typeof valor !== "string" || valor.trim() === "") return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

/**
 * El formulario pide unidades intuitivas (horas de sueño POR NOCHE, no por
 * semana); aquí se convierten a los totales semanales que guarda el
 * esquema (metodologia.md, etapa Aforo).
 */
export async function guardarAforo(
  memberId: string,
  _estadoPrevio: EstadoAforo,
  formData: FormData,
): Promise<EstadoAforo> {
  await requerirSesion();

  const suenoPorNoche = numero(formData, "suenoPorNoche");
  const trabajoSemana = numero(formData, "trabajoSemana");
  const cuidadoPersonalPorDia = numero(formData, "cuidadoPersonalPorDia");
  const reservaPersonal = numero(formData, "reservaPersonal");
  const reservaPareja = numero(formData, "reservaPareja");
  const reservaCrianza = numero(formData, "reservaCrianza");
  const bufferPorcentaje = numero(formData, "bufferPorcentaje");

  if (
    suenoPorNoche === null ||
    trabajoSemana === null ||
    cuidadoPersonalPorDia === null ||
    reservaPersonal === null ||
    reservaPareja === null ||
    reservaCrianza === null ||
    bufferPorcentaje === null
  ) {
    return { error: "Revisa que todos los campos sean números válidos." };
  }

  const valores = {
    horasSueno: suenoPorNoche * 7,
    horasTrabajo: trabajoSemana,
    horasCuidadoPersonal: cuidadoPersonalPorDia * 7,
    horasReservaPersonal: reservaPersonal,
    horasReservaPareja: reservaPareja,
    horasReservaCrianza: reservaCrianza,
    bufferPct: bufferPorcentaje / 100,
    actualizadoEn: new Date(),
  };

  const [existente] = await db
    .select({ id: schema.capacityProfiles.id })
    .from(schema.capacityProfiles)
    .where(eq(schema.capacityProfiles.memberId, memberId))
    .limit(1);

  if (existente) {
    await db
      .update(schema.capacityProfiles)
      .set(valores)
      .where(eq(schema.capacityProfiles.memberId, memberId));
  } else {
    const [miembro] = await db
      .select({ householdId: schema.members.householdId })
      .from(schema.members)
      .where(eq(schema.members.id, memberId))
      .limit(1);
    if (!miembro) return { error: "Miembro no encontrado." };

    await db.insert(schema.capacityProfiles).values({
      householdId: miembro.householdId,
      memberId,
      ...valores,
    });
  }

  revalidatePath("/aforo");
  revalidatePath("/reparto");
  revalidatePath("/");
  return {};
}
