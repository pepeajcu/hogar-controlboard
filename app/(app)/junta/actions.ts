"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aISO, inicioDeSemana } from "@/lib/fecha";

export interface EstadoJunta {
  error?: string;
  guardado?: boolean;
}

export async function guardarJunta(
  _estadoPrevio: EstadoJunta,
  formData: FormData,
): Promise<EstadoJunta> {
  const sesion = await requerirSesion();
  const semanaInicio = aISO(inicioDeSemana(new Date()));

  const cumpliLoPrometido = formData.get("cumpliLoPrometido");
  const notas = formData.get("notas");
  const compromisos = formData.get("compromisos");

  const valores = {
    cumpliLoPrometido: typeof cumpliLoPrometido === "string" ? cumpliLoPrometido : null,
    notas: typeof notas === "string" ? notas : null,
    compromisos: typeof compromisos === "string" ? compromisos : null,
  };

  const [existente] = await db
    .select({ id: schema.weeklyReviews.id })
    .from(schema.weeklyReviews)
    .where(
      and(
        eq(schema.weeklyReviews.householdId, sesion.householdId),
        eq(schema.weeklyReviews.semanaInicio, semanaInicio),
      ),
    )
    .limit(1);

  if (existente) {
    await db.update(schema.weeklyReviews).set(valores).where(eq(schema.weeklyReviews.id, existente.id));
  } else {
    await db.insert(schema.weeklyReviews).values({
      householdId: sesion.householdId,
      semanaInicio,
      ...valores,
    });
  }

  revalidatePath("/junta");
  return { guardado: true };
}
