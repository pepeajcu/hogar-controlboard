import { and, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { fechasDeSemana, NOMBRES_DIA } from "@/lib/fecha";
import { generarSemana } from "./actions";

export default async function SemanaPage() {
  const sesion = await requerirSesion();
  const fechas = fechasDeSemana(new Date());
  const hoy = fechas[new Date().getDay()];

  const bloques = await db
    .select({
      id: schema.scheduledBlocks.id,
      fecha: schema.scheduledBlocks.fecha,
      duracionPrevistaMin: schema.scheduledBlocks.duracionPrevistaMin,
      tarjetaNombre: schema.taskCards.nombre,
      memberNombre: schema.members.nombre,
      memberColor: schema.members.color,
      estado: schema.completions.estado,
    })
    .from(schema.scheduledBlocks)
    .innerJoin(schema.taskCards, eq(schema.taskCards.id, schema.scheduledBlocks.taskCardId))
    .innerJoin(schema.members, eq(schema.members.id, schema.scheduledBlocks.memberId))
    .leftJoin(schema.completions, eq(schema.completions.scheduledBlockId, schema.scheduledBlocks.id))
    .where(
      and(
        eq(schema.scheduledBlocks.householdId, sesion.householdId),
        inArray(schema.scheduledBlocks.fecha, fechas),
      ),
    );

  const bloquesPorFecha = new Map<string, typeof bloques>();
  for (const b of bloques) {
    const lista = bloquesPorFecha.get(b.fecha) ?? [];
    lista.push(b);
    bloquesPorFecha.set(b.fecha, lista);
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Semana</h1>
          <p className="text-sm text-neutral-500">Nivelada: ningún día por encima de su aforo.</p>
        </div>
        <form action={generarSemana}>
          <button
            type="submit"
            className="rounded-lg border border-neutral-300 px-3 py-1 text-sm dark:border-neutral-700"
          >
            {bloques.length > 0 ? "Regenerar" : "Generar semana"}
          </button>
        </form>
      </div>

      {bloques.length === 0 && (
        <p className="text-neutral-600 dark:text-neutral-400">
          Todavía no hay bloques esta semana. Confirma el reparto en /reparto y genera la semana.
        </p>
      )}

      {fechas.map((fecha, i) => {
        const delDia = bloquesPorFecha.get(fecha) ?? [];
        return (
          <section key={fecha} className={fecha === hoy ? "rounded-xl border-2 border-neutral-900 p-3 dark:border-white" : "rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"}>
            <h2 className="mb-2 font-medium">
              {NOMBRES_DIA[i]} <span className="text-sm text-neutral-500">{fecha}</span>
            </h2>
            {delDia.length === 0 ? (
              <p className="text-sm text-neutral-400">Sin tareas.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {delDia.map((b) => (
                  <li key={b.id} className="flex items-center gap-2 text-sm">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: b.memberColor }} aria-hidden />
                    <span className="flex-1">{b.tarjetaNombre}</span>
                    <span className="text-neutral-500">{b.duracionPrevistaMin} min</span>
                    {b.estado && (
                      <span className="text-xs text-neutral-400">
                        {b.estado === "hecha" ? "✓" : b.estado === "omitida" ? "omitida" : "reasignada"}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </main>
  );
}
