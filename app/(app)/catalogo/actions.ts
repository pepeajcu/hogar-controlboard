"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { vecesPorSemana, type Frecuencia } from "@/lib/metodo/frecuencia";

export interface EstadoTarjeta {
  error?: string;
}

const FRECUENCIAS: Frecuencia[] = ["diaria", "semanal", "quincenal", "mensual", "trimestral"];

interface DatosTarjeta {
  nombre: string;
  area: string;
  frecuencia: Frecuencia;
  tiempoEstandarMin: number;
  factorInterrupcion: number;
  definicionTerminado: string;
  pesoMental: number;
  rotativa: boolean;
}

function leerFormulario(formData: FormData): DatosTarjeta | { error: string } {
  const nombre = formData.get("nombre");
  const area = formData.get("area");
  const frecuencia = formData.get("frecuencia");
  const tiempoEstandarMin = Number(formData.get("tiempoEstandarMin"));
  const factorInterrupcion = Number(formData.get("factorInterrupcion"));
  const definicionTerminado = formData.get("definicionTerminado");
  const pesoMental = Number(formData.get("pesoMental"));
  const rotativa = formData.get("rotativa") === "on";

  if (typeof nombre !== "string" || !nombre.trim()) return { error: "El nombre es obligatorio." };
  if (typeof area !== "string" || !area.trim()) return { error: "El área es obligatoria." };
  if (typeof frecuencia !== "string" || !FRECUENCIAS.includes(frecuencia as Frecuencia)) {
    return { error: "Frecuencia inválida." };
  }
  if (!Number.isFinite(tiempoEstandarMin) || tiempoEstandarMin <= 0) {
    return { error: "El tiempo estándar debe ser un número positivo." };
  }
  if (!Number.isFinite(factorInterrupcion) || factorInterrupcion < 1) {
    return { error: "El factor de interrupción debe ser al menos 1." };
  }
  if (typeof definicionTerminado !== "string" || !definicionTerminado.trim()) {
    return { error: "La definición de terminado es obligatoria." };
  }
  if (!Number.isFinite(pesoMental) || pesoMental < 1 || pesoMental > 3) {
    return { error: "El peso mental debe estar entre 1 y 3." };
  }

  return {
    nombre: nombre.trim(),
    area: area.trim(),
    frecuencia: frecuencia as Frecuencia,
    tiempoEstandarMin,
    factorInterrupcion,
    definicionTerminado: definicionTerminado.trim(),
    pesoMental,
    rotativa,
  };
}

export async function crearTarjeta(
  _estadoPrevio: EstadoTarjeta,
  formData: FormData,
): Promise<EstadoTarjeta> {
  const sesion = await requerirSesion();
  const datos = leerFormulario(formData);
  if ("error" in datos) return datos;

  await db.insert(schema.taskCards).values({
    householdId: sesion.householdId,
    ...datos,
    vecesPorSemana: vecesPorSemana(datos.frecuencia),
  });

  revalidatePath("/catalogo");
  revalidatePath("/reparto");
  return {};
}

export async function actualizarTarjeta(
  taskCardId: string,
  _estadoPrevio: EstadoTarjeta,
  formData: FormData,
): Promise<EstadoTarjeta> {
  await requerirSesion();
  const datos = leerFormulario(formData);
  if ("error" in datos) return datos;

  await db
    .update(schema.taskCards)
    .set({ ...datos, vecesPorSemana: vecesPorSemana(datos.frecuencia) })
    .where(eq(schema.taskCards.id, taskCardId));

  revalidatePath("/catalogo");
  revalidatePath("/reparto");
  redirect("/catalogo");
}

/** No se borran tarjetas con historial: se archivan (product-spec.md, Catálogo). */
export async function alternarActiva(taskCardId: string, activa: boolean) {
  await requerirSesion();
  await db.update(schema.taskCards).set({ activa }).where(eq(schema.taskCards.id, taskCardId));
  revalidatePath("/catalogo");
  revalidatePath("/reparto");
}
