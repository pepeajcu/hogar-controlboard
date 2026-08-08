"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";

export interface ParConfirmar {
  taskCardId: string;
  memberId: string;
}

export interface EstadoConfirmacion {
  guardado?: boolean;
  error?: string;
}

/**
 * Persiste el reparto: cierra la asignación vigente de una tarjeta solo si
 * cambia de dueño, y abre una nueva. El histórico se conserva (tarjetas
 * rotativas, metodologia.md) en vez de sobrescribirse.
 *
 * Recibe los pares serializados en un `<input type="hidden">` en vez de
 * llamarse de forma imperativa: un `<form>` real es el camino de Server
 * Action más robusto (mismo patrón que aforo y ajustes).
 */
export async function confirmarReparto(
  _estadoPrevio: EstadoConfirmacion,
  formData: FormData,
): Promise<EstadoConfirmacion> {
  await requerirSesion();

  const crudo = formData.get("pares");
  if (typeof crudo !== "string") return { error: "Faltan datos del reparto." };

  let pares: ParConfirmar[];
  try {
    pares = JSON.parse(crudo);
  } catch {
    return { error: "Datos del reparto corruptos." };
  }

  for (const par of pares) {
    const [vigente] = await db
      .select()
      .from(schema.assignments)
      .where(
        and(
          eq(schema.assignments.taskCardId, par.taskCardId),
          isNull(schema.assignments.vigenteHasta),
        ),
      )
      .limit(1);

    if (vigente && vigente.memberId === par.memberId) continue;

    if (vigente) {
      await db
        .update(schema.assignments)
        .set({ vigenteHasta: new Date() })
        .where(eq(schema.assignments.id, vigente.id));
    }

    await db.insert(schema.assignments).values({
      taskCardId: par.taskCardId,
      memberId: par.memberId,
    });
  }

  revalidatePath("/reparto");
  revalidatePath("/semana");
  revalidatePath("/");
  return { guardado: true };
}
