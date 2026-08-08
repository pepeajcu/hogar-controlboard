import { and, eq, inArray, isNull } from "drizzle-orm";
import Link from "next/link";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { cargaSemanal } from "@/lib/metodo/carga";
import { aforoMinutos } from "@/lib/metodo/aforo";
import { indiceDeCarga, type CategoriaCarga } from "@/lib/metodo/indice";
import { fechasDeSemana } from "@/lib/fecha";

const ETIQUETA_CATEGORIA: Record<CategoriaCarga, string> = {
  sano: "Sano",
  tenso: "Tenso",
  limite: "Al límite",
  muri: "Sobrecarga (muri)",
};

/**
 * Tablero: legible en cinco segundos desde el celular (product-spec.md).
 * MCI, cumplimiento semanal, ρ y equilibrio de tensión entre adultos.
 */
export default async function Tablero() {
  const sesion = await requerirSesion();

  const [wigActiva] = await db
    .select()
    .from(schema.wigs)
    .where(and(eq(schema.wigs.householdId, sesion.householdId), eq(schema.wigs.activa, true)))
    .limit(1);

  const tarjetasActivas = await db
    .select()
    .from(schema.taskCards)
    .where(and(eq(schema.taskCards.householdId, sesion.householdId), eq(schema.taskCards.activa, true)));

  const perfiles = await db
    .select()
    .from(schema.capacityProfiles)
    .where(eq(schema.capacityProfiles.householdId, sesion.householdId));

  const resultado = indiceDeCarga(tarjetasActivas, perfiles);

  const adultos = await db
    .select()
    .from(schema.members)
    .where(and(eq(schema.members.householdId, sesion.householdId), eq(schema.members.rol, "adulto")));
  const perfilPorMiembro = new Map(perfiles.map((p) => [p.memberId, p]));

  const asignaciones =
    tarjetasActivas.length > 0
      ? await db
          .select()
          .from(schema.assignments)
          .where(
            and(
              isNull(schema.assignments.vigenteHasta),
              inArray(
                schema.assignments.taskCardId,
                tarjetasActivas.map((t) => t.id),
              ),
            ),
          )
      : [];
  const tarjetaPorId = new Map(tarjetasActivas.map((t) => [t.id, t]));
  const cargaPorMiembro = new Map<string, number>();
  for (const a of asignaciones) {
    const t = tarjetaPorId.get(a.taskCardId);
    if (!t) continue;
    cargaPorMiembro.set(a.memberId, (cargaPorMiembro.get(a.memberId) ?? 0) + cargaSemanal(t));
  }

  const fechas = fechasDeSemana(new Date());
  const bloquesSemana =
    fechas.length > 0
      ? await db
          .select({ id: schema.scheduledBlocks.id, estado: schema.completions.estado })
          .from(schema.scheduledBlocks)
          .leftJoin(schema.completions, eq(schema.completions.scheduledBlockId, schema.scheduledBlocks.id))
          .where(
            and(
              eq(schema.scheduledBlocks.householdId, sesion.householdId),
              inArray(schema.scheduledBlocks.fecha, fechas),
            ),
          )
      : [];
  const hechas = bloquesSemana.filter((b) => b.estado === "hecha").length;
  const cumplimiento = bloquesSemana.length > 0 ? hechas / bloquesSemana.length : null;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-4 p-4">
      {wigActiva ? (
        <section className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs font-medium text-neutral-500">META CRUCIALMENTE IMPORTANTE</p>
          <p className="font-medium">{wigActiva.enunciado}</p>
          <p className="text-sm text-neutral-500">
            De {wigActiva.valorDesde} a {wigActiva.valorHasta} · para{" "}
            {new Date(wigActiva.fechaLimite).toLocaleDateString("es")}
          </p>
        </section>
      ) : (
        <Link
          href="/ajustes"
          className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-500 dark:border-neutral-700"
        >
          Sin Meta Crucialmente Importante. Definir una en Ajustes →
        </Link>
      )}

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500">Cumplimiento semanal</p>
          <p className="text-2xl font-semibold">
            {cumplimiento !== null ? `${Math.round(cumplimiento * 100)}%` : "—"}
          </p>
          <p className="text-xs text-neutral-500">
            {hechas}/{bloquesSemana.length} tareas
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500">Índice de carga (ρ)</p>
          <p className="text-2xl font-semibold">{resultado.rho.toFixed(2)}</p>
          <span
            className="inline-block rounded-full px-2 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: `var(--rho-${resultado.categoria})` }}
          >
            {ETIQUETA_CATEGORIA[resultado.categoria]}
          </span>
        </div>
      </section>

      <section className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <p className="text-xs font-medium text-neutral-500">EQUILIBRIO ENTRE ADULTOS</p>
        {adultos.map((m) => {
          const perfil = perfilPorMiembro.get(m.id);
          const aforo = perfil ? aforoMinutos(perfil) : 0;
          const carga = cargaPorMiembro.get(m.id) ?? 0;
          const tension = aforo > 0 ? carga / aforo : null;
          return (
            <div key={m.id} className="flex items-center gap-2">
              <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: m.color }} aria-hidden />
              <span className="w-20 shrink-0 text-sm">{m.nombre}</span>
              <div className="h-2 flex-1 rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className="h-2 rounded-full bg-neutral-900 dark:bg-white"
                  style={{ width: `${tension !== null ? Math.min(100, tension * 100) : 0}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right text-xs text-neutral-500">
                {tension !== null ? `${(tension * 100).toFixed(0)}%` : "—"}
              </span>
            </div>
          );
        })}
        {adultos.length === 0 && (
          <p className="text-sm text-neutral-500">Sin adultos dados de alta todavía.</p>
        )}
      </section>

      <nav className="grid grid-cols-2 gap-2 text-center text-sm">
        <Link href="/hoy" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Hoy
        </Link>
        <Link href="/semana" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Semana
        </Link>
        <Link href="/reparto" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Reparto
        </Link>
        <Link href="/junta" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Junta semanal
        </Link>
        <Link href="/catalogo" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Catálogo
        </Link>
        <Link href="/aforo" className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
          Aforo
        </Link>
      </nav>
    </main>
  );
}
