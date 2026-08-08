import { and, eq, inArray, isNull } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aforoMinutos } from "@/lib/metodo/aforo";
import { indiceDeCarga, type CategoriaCarga } from "@/lib/metodo/indice";
import { RepartoCliente } from "./reparto-cliente";

const ETIQUETA_CATEGORIA: Record<CategoriaCarga, string> = {
  sano: "Sano",
  tenso: "Tenso",
  limite: "Al límite",
  muri: "Sobrecarga (muri)",
};

export default async function RepartoPage() {
  const sesion = await requerirSesion();

  const tarjetas = await db
    .select()
    .from(schema.taskCards)
    .where(and(eq(schema.taskCards.householdId, sesion.householdId), eq(schema.taskCards.activa, true)));

  const adultos = await db
    .select()
    .from(schema.members)
    .where(and(eq(schema.members.householdId, sesion.householdId), eq(schema.members.rol, "adulto")));

  const perfiles = await db
    .select()
    .from(schema.capacityProfiles)
    .where(eq(schema.capacityProfiles.householdId, sesion.householdId));
  const perfilPorMiembro = new Map(perfiles.map((p) => [p.memberId, p]));

  const exclusionesFilas =
    tarjetas.length > 0
      ? await db
          .select()
          .from(schema.cardExclusions)
          .where(
            inArray(
              schema.cardExclusions.taskCardId,
              tarjetas.map((t) => t.id),
            ),
          )
      : [];

  const asignacionesVigentes =
    tarjetas.length > 0
      ? await db
          .select()
          .from(schema.assignments)
          .where(
            and(
              isNull(schema.assignments.vigenteHasta),
              inArray(
                schema.assignments.taskCardId,
                tarjetas.map((t) => t.id),
              ),
            ),
          )
      : [];
  const asignacionesActuales = Object.fromEntries(
    asignacionesVigentes.map((a) => [a.taskCardId, a.memberId]),
  );

  const miembrosConAforo = adultos
    .filter((m) => perfilPorMiembro.has(m.id))
    .map((m) => {
      const perfil = perfilPorMiembro.get(m.id)!;
      return {
        id: m.id,
        nombre: m.nombre,
        color: m.color,
        aforoMin: aforoMinutos(perfil),
      };
    });

  const resultado = indiceDeCarga(
    tarjetas,
    [...perfilPorMiembro.values()],
  );

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-semibold">Reparto</h1>
        <p className="text-sm text-neutral-500">
          Equidad proporcional: se iguala la tensión (carga ÷ aforo), no los minutos.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <div>
          <p className="text-sm text-neutral-500">Índice de carga (ρ)</p>
          <p className="text-2xl font-semibold">{resultado.rho.toFixed(2)}</p>
        </div>
        <span
          className="rounded-full px-3 py-1 text-sm font-medium text-white"
          style={{ backgroundColor: `var(--rho-${resultado.categoria})` }}
        >
          {ETIQUETA_CATEGORIA[resultado.categoria]}
        </span>
      </div>

      {adultos.length > miembrosConAforo.length && (
        <p className="text-sm text-amber-600">
          Falta configurar el aforo de {adultos.length - miembrosConAforo.length} adulto(s) en /aforo.
        </p>
      )}

      <RepartoCliente
        tarjetas={tarjetas}
        miembros={miembrosConAforo}
        exclusiones={exclusionesFilas.map((e) => ({ taskCardId: e.taskCardId, memberId: e.memberId }))}
        asignacionesActuales={asignacionesActuales}
      />
    </main>
  );
}
