"use client";

import { useState } from "react";
import { marcarHecha, marcarOmitida, tirarDeLaCuerda } from "./actions";

type Modo = null | "hecha" | "omitida" | "andon";

export function TarjetaHoy({
  scheduledBlockId,
  nombre,
  duracionPrevistaMin,
  ancla,
}: {
  scheduledBlockId: string;
  nombre: string;
  duracionPrevistaMin: number;
  ancla: string | null;
}) {
  const [modo, setModo] = useState<Modo>(null);

  if (modo === "hecha") {
    return (
      <form
        action={marcarHecha.bind(null, scheduledBlockId)}
        className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
      >
        <p className="font-medium">{nombre}</p>
        <label className="flex items-center gap-2 text-sm">
          ¿Cuánto tardaste? (min)
          <input
            type="number"
            name="duracionRealMin"
            min={1}
            defaultValue={duracionPrevistaMin}
            autoFocus
            required
            className="w-20 rounded-lg border border-neutral-300 p-1 text-center dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-neutral-900 p-2 text-sm font-medium text-white dark:bg-white dark:text-neutral-900">
            Guardar
          </button>
          <button type="button" onClick={() => setModo(null)} className="text-sm text-neutral-500 underline">
            Cancelar
          </button>
        </div>
      </form>
    );
  }

  if (modo === "omitida") {
    return (
      <form
        action={marcarOmitida.bind(null, scheduledBlockId)}
        className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800"
      >
        <p className="font-medium">{nombre}</p>
        <input
          name="nota"
          placeholder="Motivo (opcional)"
          className="rounded-lg border border-neutral-300 p-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-neutral-900 p-2 text-sm font-medium text-white dark:bg-white dark:text-neutral-900">
            Confirmar omisión
          </button>
          <button type="button" onClick={() => setModo(null)} className="text-sm text-neutral-500 underline">
            Cancelar
          </button>
        </div>
      </form>
    );
  }

  if (modo === "andon") {
    return (
      <form
        action={tirarDeLaCuerda.bind(null, scheduledBlockId)}
        className="flex flex-col gap-2 rounded-xl border border-amber-400 p-3"
      >
        <p className="font-medium">{nombre}</p>
        <input
          name="motivo"
          placeholder="¿Qué pasó?"
          required
          autoFocus
          className="rounded-lg border border-neutral-300 p-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-amber-500 p-2 text-sm font-medium text-white">
            Avisar (no se penaliza)
          </button>
          <button type="button" onClick={() => setModo(null)} className="text-sm text-neutral-500 underline">
            Cancelar
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      <div>
        <p className="font-medium">{nombre}</p>
        <p className="text-xs text-neutral-500">
          {duracionPrevistaMin} min{ancla ? ` · ${ancla}` : ""}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => setModo("hecha")}
          className="rounded-lg bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Hecha
        </button>
        <button
          type="button"
          onClick={() => setModo("omitida")}
          className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm dark:border-neutral-700"
        >
          Omitir
        </button>
        <button
          type="button"
          onClick={() => setModo("andon")}
          className="rounded-lg border border-amber-400 px-2 py-1.5 text-sm text-amber-600"
          title="Tirar de la cuerda: no puedo con esta tarea"
        >
          ⚠
        </button>
      </div>
    </div>
  );
}
