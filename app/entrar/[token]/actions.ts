"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { consumirInvitacion } from "@/lib/auth/invitacion";
import { hashPin, validarFormatoPin } from "@/lib/auth/pin";
import { crearSesion } from "@/lib/auth/sesion";

export interface EstadoActivacion {
  error?: string;
}

export async function activarInvitacion(
  token: string,
  _estadoPrevio: EstadoActivacion,
  formData: FormData,
): Promise<EstadoActivacion> {
  const pin = formData.get("pin");
  const confirmacion = formData.get("confirmacion");

  if (typeof pin !== "string" || typeof confirmacion !== "string") {
    return { error: "Faltan datos." };
  }
  if (!validarFormatoPin(pin)) {
    return { error: "El PIN debe tener entre 4 y 6 dígitos." };
  }
  if (pin !== confirmacion) {
    return { error: "Los dos PIN no coinciden." };
  }

  const invitacion = await consumirInvitacion(token);
  if (!invitacion) {
    return { error: "Este enlace ya no es válido: caducó o ya se usó." };
  }

  const pinHash = await hashPin(pin);
  await db
    .update(schema.members)
    .set({ pinHash, intentosFallidos: 0, bloqueadoHasta: null })
    .where(eq(schema.members.id, invitacion.memberId));

  await crearSesion({
    memberId: invitacion.memberId,
    householdId: invitacion.householdId,
  });
  redirect("/");
}
