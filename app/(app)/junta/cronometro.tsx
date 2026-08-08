"use client";

import { useEffect, useRef, useState } from "react";

const VEINTE_MINUTOS = 20 * 60;

/** Cronómetro de cuenta atrás: la junta es de 20 minutos, no "lo que haga falta" (metodologia.md). */
export function Cronometro() {
  const [segundos, setSegundos] = useState(VEINTE_MINUTOS);
  const [corriendo, setCorriendo] = useState(false);
  const intervalo = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (corriendo) {
      intervalo.current = setInterval(() => {
        setSegundos((s) => (s > 0 ? s - 1 : 0));
      }, 1000);
    }
    return () => {
      if (intervalo.current) clearInterval(intervalo.current);
    };
  }, [corriendo]);

  const minutos = Math.floor(segundos / 60);
  const segs = segundos % 60;
  const agotado = segundos === 0;

  return (
    <div className="flex items-center justify-between rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <span className={`text-3xl font-mono font-semibold ${agotado ? "text-red-600" : ""}`}>
        {minutos}:{String(segs).padStart(2, "0")}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setCorriendo((c) => !c)}
          className="rounded-lg border border-neutral-300 px-3 py-1 text-sm dark:border-neutral-700"
        >
          {corriendo ? "Pausar" : "Iniciar"}
        </button>
        <button
          type="button"
          onClick={() => {
            setCorriendo(false);
            setSegundos(VEINTE_MINUTOS);
          }}
          className="text-sm text-neutral-500 underline"
        >
          Reiniciar
        </button>
      </div>
    </div>
  );
}
