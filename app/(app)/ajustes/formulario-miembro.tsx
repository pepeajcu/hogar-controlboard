"use client";

import { useActionState } from "react";
import { crearMiembro, type EstadoCrearMiembro } from "./actions";

const ESTADO_INICIAL: EstadoCrearMiembro = {};
const COLORES = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6"];

export function FormularioMiembro() {
  const [estado, accion, pendiente] = useActionState(crearMiembro, ESTADO_INICIAL);

  return (
    <form action={accion} className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h3 className="font-medium">Añadir miembro</h3>
      <input
        name="nombre"
        placeholder="Nombre"
        required
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <select
        name="rol"
        defaultValue="adulto"
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      >
        <option value="adulto">Adulto</option>
        <option value="nino">Niño</option>
      </select>
      <div className="flex gap-2">
        {COLORES.map((c) => (
          <label key={c} className="cursor-pointer">
            <input type="radio" name="color" value={c} className="peer sr-only" defaultChecked={c === COLORES[0]} />
            <span
              className="block h-8 w-8 rounded-full ring-offset-2 peer-checked:ring-2 peer-checked:ring-neutral-900 dark:peer-checked:ring-white"
              style={{ backgroundColor: c }}
            />
          </label>
        ))}
      </div>
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Añadir
      </button>
    </form>
  );
}
