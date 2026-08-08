"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { generarInvitacion } from "@/lib/auth/invitacion";

export interface EstadoCrearMiembro {
  error?: string;
}

export async function crearMiembro(
  _estadoPrevio: EstadoCrearMiembro,
  formData: FormData,
): Promise<EstadoCrearMiembro> {
  const sesion = await requerirSesion();
  const nombre = formData.get("nombre");
  const rol = formData.get("rol");
  const color = formData.get("color");

  if (typeof nombre !== "string" || nombre.trim().length === 0) {
    return { error: "El nombre es obligatorio." };
  }
  if (rol !== "adulto" && rol !== "nino") {
    return { error: "Rol inválido." };
  }
  if (typeof color !== "string" || color.trim().length === 0) {
    return { error: "Elige un color." };
  }

  await db.insert(schema.members).values({
    householdId: sesion.householdId,
    nombre: nombre.trim(),
    rol,
    color,
  });

  revalidatePath("/ajustes");
  return {};
}

export interface EstadoInvitacion {
  token?: string;
  error?: string;
}

export async function generarInvitacionAction(
  memberId: string,
  _estadoPrevio: EstadoInvitacion,
): Promise<EstadoInvitacion> {
  const sesion = await requerirSesion();

  const [miembro] = await db
    .select({ id: schema.members.id })
    .from(schema.members)
    .where(eq(schema.members.id, memberId))
    .limit(1);
  if (!miembro) return { error: "Miembro no encontrado." };

  const { token } = await generarInvitacion(sesion.householdId, memberId);
  return { token };
}

export interface EstadoWig {
  error?: string;
}

/**
 * Solo una MCI activa a la vez en el MVP (metodologia.md permite hasta dos,
 * pero dos a la vez no aporta nada al primer uso y añade una decisión de UI
 * que no hace falta todavía — constitución, principio 4).
 */
export async function crearWig(
  _estadoPrevio: EstadoWig,
  formData: FormData,
): Promise<EstadoWig> {
  const sesion = await requerirSesion();
  const enunciado = formData.get("enunciado");
  const valorDesde = formData.get("valorDesde");
  const valorHasta = formData.get("valorHasta");
  const fechaLimite = formData.get("fechaLimite");

  if (
    typeof enunciado !== "string" ||
    typeof valorDesde !== "string" ||
    typeof valorHasta !== "string" ||
    typeof fechaLimite !== "string" ||
    !enunciado.trim() ||
    !valorDesde.trim() ||
    !valorHasta.trim() ||
    !fechaLimite
  ) {
    return { error: "Completa los cuatro campos: de, a, para cuándo y el enunciado." };
  }

  await db
    .update(schema.wigs)
    .set({ activa: false })
    .where(eq(schema.wigs.householdId, sesion.householdId));

  await db.insert(schema.wigs).values({
    householdId: sesion.householdId,
    enunciado: enunciado.trim(),
    valorDesde: valorDesde.trim(),
    valorHasta: valorHasta.trim(),
    fechaLimite,
    activa: true,
  });

  revalidatePath("/ajustes");
  revalidatePath("/");
  return {};
}

export async function finalizarWig(wigId: string, _formData: FormData) {
  await requerirSesion();
  await db.update(schema.wigs).set({ activa: false }).where(eq(schema.wigs.id, wigId));
  revalidatePath("/ajustes");
  revalidatePath("/");
}
