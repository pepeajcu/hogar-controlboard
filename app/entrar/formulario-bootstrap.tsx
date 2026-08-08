"use client";

import { useActionState } from "react";
import { crearPrimerAdulto, type EstadoBootstrap } from "./bootstrap-actions";

const ESTADO_INICIAL: EstadoBootstrap = {};
const COLORES = ["#f97316", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#14b8a6"];

export function FormularioBootstrap() {
  const [estado, accion, pendiente] = useActionState(crearPrimerAdulto, ESTADO_INICIAL);

  return (
    <form action={accion} className="flex flex-col gap-3">
      <p className="text-sm text-neutral-500">
        Todavía no hay nadie dado de alta. Crea el primer adulto para empezar; desde Ajustes
        podrás invitar al resto de la familia.
      </p>
      <input
        name="nombre"
        placeholder="Tu nombre"
        required
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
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
      <input
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        name="pin"
        maxLength={6}
        placeholder="Elige un PIN (4-6 dígitos)"
        required
        className="rounded-lg border border-neutral-300 p-3 text-center text-2xl tracking-widest dark:border-neutral-700 dark:bg-neutral-900"
      />
      <input
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        name="confirmacion"
        maxLength={6}
        placeholder="Repite el PIN"
        required
        className="rounded-lg border border-neutral-300 p-3 text-center text-2xl tracking-widest dark:border-neutral-700 dark:bg-neutral-900"
      />
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Empezar
      </button>
    </form>
  );
}
