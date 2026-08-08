"use client";

import { useActionState } from "react";
import { guardarJunta, type EstadoJunta } from "./actions";

const ESTADO_INICIAL: EstadoJunta = {};

export function FormularioJunta({
  valoresIniciales,
}: {
  valoresIniciales: { cumpliLoPrometido: string; notas: string; compromisos: string };
}) {
  const [estado, accion, pendiente] = useActionState(guardarJunta, ESTADO_INICIAL);

  return (
    <form action={accion} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">1. ¿Cumplí lo que me comprometí la semana pasada?</span>
        <textarea
          name="cumpliLoPrometido"
          defaultValue={valoresIniciales.cumpliLoPrometido}
          rows={2}
          className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">2. ¿Qué dice el tablero hoy?</span>
        <textarea
          name="notas"
          defaultValue={valoresIniciales.notas}
          rows={2}
          className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">3. ¿A qué me comprometo esta semana?</span>
        <textarea
          name="compromisos"
          defaultValue={valoresIniciales.compromisos}
          rows={2}
          className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
      {estado.guardado && <p className="text-sm text-green-600">Guardado.</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Guardar junta
      </button>
    </form>
  );
}
