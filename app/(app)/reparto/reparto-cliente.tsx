"use client";

import { useActionState, useMemo, useState } from "react";
import { cargaSemanal, type TarjetaCarga } from "@/lib/metodo/carga";
import { repartir, type MiembroReparto, type Exclusion } from "@/lib/metodo/reparto";
import { confirmarReparto, type EstadoConfirmacion } from "./actions";

const ESTADO_INICIAL: EstadoConfirmacion = {};

interface TarjetaVista extends TarjetaCarga {
  nombre: string;
  area: string;
}

interface MiembroVista extends MiembroReparto {
  nombre: string;
  color: string;
}

/**
 * Vista previa reactiva: `repartir` es una función pura sin dependencias de
 * Node, así que se ejecuta aquí mismo, en el cliente, para recalcular al
 * instante cuando se fija una tarjeta a mano (product-spec.md, Reparto).
 * Confirmar es lo único que toca el servidor.
 */
export function RepartoCliente({
  tarjetas,
  miembros,
  exclusiones,
  asignacionesActuales,
}: {
  tarjetas: TarjetaVista[];
  miembros: MiembroVista[];
  exclusiones: Exclusion[];
  asignacionesActuales: Record<string, string>;
}) {
  const [fijaciones, setFijaciones] = useState<Record<string, string>>(asignacionesActuales);
  const [estado, accion, pendiente] = useActionState(confirmarReparto, ESTADO_INICIAL);

  const propuesta = useMemo(() => {
    const fijas = tarjetas.filter((t) => fijaciones[t.id]);
    const libres = tarjetas.filter((t) => !fijaciones[t.id]);
    const asignLibres = miembros.length > 0 ? repartir(libres, miembros, exclusiones) : [];
    const mapa = new Map<string, string>();
    for (const t of fijas) mapa.set(t.id, fijaciones[t.id]);
    for (const a of asignLibres) mapa.set(a.taskCardId, a.memberId);
    return mapa;
  }, [tarjetas, miembros, exclusiones, fijaciones]);

  const cargaPorMiembro = useMemo(() => {
    const totales = new Map<string, number>(miembros.map((m) => [m.id, 0]));
    for (const t of tarjetas) {
      const memberId = propuesta.get(t.id);
      if (!memberId) continue;
      totales.set(memberId, (totales.get(memberId) ?? 0) + cargaSemanal(t));
    }
    return totales;
  }, [tarjetas, propuesta, miembros]);

  const paresJson = useMemo(() => {
    const pares = tarjetas
      .map((t) => ({ taskCardId: t.id, memberId: propuesta.get(t.id) }))
      .filter((p): p is { taskCardId: string; memberId: string } => Boolean(p.memberId));
    return JSON.stringify(pares);
  }, [tarjetas, propuesta]);

  if (miembros.length === 0) {
    return <p className="text-neutral-600 dark:text-neutral-400">Configura el aforo de los adultos primero.</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        {miembros.map((m) => {
          const carga = cargaPorMiembro.get(m.id) ?? 0;
          const tension = m.aforoMin > 0 ? carga / m.aforoMin : Infinity;
          return (
            <div key={m.id} className="flex items-center gap-2">
              <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: m.color }} aria-hidden />
              <span className="w-24 shrink-0 text-sm">{m.nombre}</span>
              <div className="h-2 flex-1 rounded-full bg-neutral-200 dark:bg-neutral-800">
                <div
                  className="h-2 rounded-full bg-neutral-900 dark:bg-white"
                  style={{ width: `${Math.min(100, tension * 100)}%` }}
                />
              </div>
              <span className="w-16 shrink-0 text-right text-xs text-neutral-500">
                {Number.isFinite(tension) ? `${(tension * 100).toFixed(0)}%` : "—"}
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setFijaciones({})}
        className="self-start text-sm text-neutral-500 underline"
      >
        Recalcular todo desde cero
      </button>

      <div className="flex flex-col gap-2">
        {tarjetas.map((t) => (
          <div
            key={t.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 p-2 text-sm dark:border-neutral-800"
          >
            <div>
              <p>{t.nombre}</p>
              <p className="text-xs text-neutral-500">{t.area}</p>
            </div>
            <select
              value={fijaciones[t.id] ?? propuesta.get(t.id) ?? ""}
              onChange={(e) =>
                setFijaciones((prev) => ({ ...prev, [t.id]: e.target.value }))
              }
              className="rounded-lg border border-neutral-300 p-1 dark:border-neutral-700 dark:bg-neutral-900"
            >
              {miembros.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <form action={accion}>
        <input type="hidden" name="pares" value={paresJson} readOnly />
        {estado.error && <p className="mb-2 text-sm text-red-600">{estado.error}</p>}
        <button
          type="submit"
          disabled={pendiente}
          className="w-full rounded-lg bg-neutral-900 p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {estado.guardado ? "Reparto guardado ✓" : "Confirmar este reparto"}
        </button>
      </form>
    </div>
  );
}
