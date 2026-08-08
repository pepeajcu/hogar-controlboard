"use client";

import { useActionState } from "react";
import { crearWig, type EstadoWig } from "./actions";

const ESTADO_INICIAL: EstadoWig = {};

export function FormularioWig() {
  const [estado, accion, pendiente] = useActionState(crearWig, ESTADO_INICIAL);

  return (
    <form action={accion} className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <h3 className="font-medium">Nueva Meta Crucialmente Importante</h3>
      <p className="text-xs text-neutral-500">
        Formato &quot;de X a Y para cuándo&quot; (metodologia.md, etapa Ajuste).
      </p>
      <input
        name="enunciado"
        placeholder="Enunciado, ej: cenar juntos en familia"
        required
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <div className="flex gap-2">
        <input
          name="valorDesde"
          placeholder="De: 2 noches/semana"
          required
          className="w-1/2 rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
        <input
          name="valorHasta"
          placeholder="A: 5 noches/semana"
          required
          className="w-1/2 rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Para cuándo
        <input
          type="date"
          name="fechaLimite"
          required
          className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Guardar MCI
      </button>
    </form>
  );
}
