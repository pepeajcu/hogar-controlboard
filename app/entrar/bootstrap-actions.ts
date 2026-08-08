"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { hashPin, validarFormatoPin } from "@/lib/auth/pin";
import { crearSesion } from "@/lib/auth/sesion";

export interface EstadoBootstrap {
  error?: string;
}

/**
 * Alta del primer adulto del hogar. Sin esto no hay forma de entrar la
 * primera vez: Ajustes (donde se invita al resto) exige sesión, y la
 * primera sesión no puede depender de una invitación que nadie generó
 * todavía. Solo funciona mientras el hogar no tenga ningún miembro — deja
 * de aparecer en cuanto exista uno (ver app/entrar/page.tsx).
 */
export async function crearPrimerAdulto(
  _estadoPrevio: EstadoBootstrap,
  formData: FormData,
): Promise<EstadoBootstrap> {
  const [household] = await db.select().from(schema.households).limit(1);
  if (!household) return { error: "No hay ningún hogar configurado." };

  const [yaHayMiembros] = await db
    .select({ id: schema.members.id })
    .from(schema.members)
    .where(eq(schema.members.householdId, household.id))
    .limit(1);
  if (yaHayMiembros) return { error: "El hogar ya tiene miembros. Entra desde el selector." };

  const nombre = formData.get("nombre");
  const color = formData.get("color");
  const pin = formData.get("pin");
  const confirmacion = formData.get("confirmacion");

  if (typeof nombre !== "string" || !nombre.trim()) return { error: "El nombre es obligatorio." };
  if (typeof color !== "string" || !color.trim()) return { error: "Elige un color." };
  if (typeof pin !== "string" || typeof confirmacion !== "string" || !validarFormatoPin(pin)) {
    return { error: "El PIN debe tener entre 4 y 6 dígitos." };
  }
  if (pin !== confirmacion) return { error: "Los dos PIN no coinciden." };

  const pinHash = await hashPin(pin);
  const [miembro] = await db
    .insert(schema.members)
    .values({ householdId: household.id, nombre: nombre.trim(), rol: "adulto", color, pinHash })
    .returning();

  await crearSesion({ memberId: miembro.id, householdId: household.id });
  redirect("/ajustes");
}
