import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aISO } from "@/lib/fecha";
import { TarjetaHoy } from "./tarjeta-hoy";

export default async function HoyPage() {
  const sesion = await requerirSesion();
  const hoy = aISO(new Date());

  const bloques = await db
    .select({
      id: schema.scheduledBlocks.id,
      duracionPrevistaMin: schema.scheduledBlocks.duracionPrevistaMin,
      ancla: schema.scheduledBlocks.ancla,
      tarjetaNombre: schema.taskCards.nombre,
      estado: schema.completions.estado,
      duracionRealMin: schema.completions.duracionRealMin,
      nota: schema.completions.nota,
    })
    .from(schema.scheduledBlocks)
    .innerJoin(schema.taskCards, eq(schema.taskCards.id, schema.scheduledBlocks.taskCardId))
    .leftJoin(schema.completions, eq(schema.completions.scheduledBlockId, schema.scheduledBlocks.id))
    .where(
      and(
        eq(schema.scheduledBlocks.memberId, sesion.memberId),
        eq(schema.scheduledBlocks.fecha, hoy),
      ),
    );

  const pendientes = bloques.filter((b) => !b.estado);
  const cerrados = bloques.filter((b) => b.estado);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-semibold">Hoy</h1>
        <p className="text-sm text-neutral-500">
          {pendientes.length} pendiente{pendientes.length === 1 ? "" : "s"}
        </p>
      </div>

      {bloques.length === 0 && (
        <p className="text-neutral-600 dark:text-neutral-400">
          No tienes tareas asignadas hoy. Revisa /semana.
        </p>
      )}

      <div className="flex flex-col gap-2">
        {pendientes.map((b) => (
          <TarjetaHoy
            key={b.id}
            scheduledBlockId={b.id}
            nombre={b.tarjetaNombre}
            duracionPrevistaMin={b.duracionPrevistaMin}
            ancla={b.ancla}
          />
        ))}
      </div>

      {cerrados.length > 0 && (
        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-neutral-500">Ya cerradas</h2>
          {cerrados.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-lg border border-neutral-200 p-2 text-sm opacity-60 dark:border-neutral-800">
              <span>{b.tarjetaNombre}</span>
              <span className="text-neutral-500">
                {b.estado === "hecha"
                  ? `✓ ${b.duracionRealMin} min`
                  : b.estado === "omitida"
                    ? "omitida"
                    : "avisada"}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
