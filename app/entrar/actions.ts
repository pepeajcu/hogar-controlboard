"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { intentarPin, validarFormatoPin } from "@/lib/auth/pin";
import { crearSesion } from "@/lib/auth/sesion";

export interface EstadoLogin {
  error?: string;
}

export async function iniciarSesionConPin(
  _estadoPrevio: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const memberId = formData.get("memberId");
  const pin = formData.get("pin");

  if (typeof memberId !== "string" || typeof pin !== "string") {
    return { error: "Faltan datos." };
  }
  if (!validarFormatoPin(pin)) {
    return { error: "El PIN debe tener entre 4 y 6 dígitos." };
  }

  const resultado = await intentarPin(memberId, pin);

  if (!resultado.ok) {
    if (resultado.motivo === "bloqueado") {
      const minutos = Math.max(
        1,
        Math.ceil((resultado.bloqueadoHasta.getTime() - Date.now()) / 60_000),
      );
      return {
        error: `Demasiados intentos. Vuelve a intentarlo en ${minutos} min.`,
      };
    }
    if (resultado.motivo === "sin_pin") {
      return {
        error: "Este miembro todavía no tiene PIN. Pide una invitación nueva.",
      };
    }
    return { error: "PIN incorrecto." };
  }

  const [miembro] = await db
    .select({ householdId: schema.members.householdId })
    .from(schema.members)
    .where(eq(schema.members.id, memberId))
    .limit(1);

  if (!miembro) {
    return { error: "Miembro no encontrado." };
  }

  await crearSesion({ memberId, householdId: miembro.householdId });
  redirect("/");
}
