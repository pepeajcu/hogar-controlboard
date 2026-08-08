"use client";

import { useActionState } from "react";
import { guardarAforo, type EstadoAforo } from "./actions";

const ESTADO_INICIAL: EstadoAforo = {};

export interface ValoresIniciales {
  suenoPorNoche: number;
  trabajoSemana: number;
  cuidadoPersonalPorDia: number;
  reservaPersonal: number;
  reservaPareja: number;
  reservaCrianza: number;
  bufferPorcentaje: number;
}

function Campo({
  name,
  label,
  defaultValue,
  step = "0.5",
}: {
  name: string;
  label: string;
  defaultValue: number;
  step?: string;
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <input
        type="number"
        name={name}
        step={step}
        min={0}
        defaultValue={defaultValue}
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
    </label>
  );
}

export function FormularioAforo({
  memberId,
  valores,
}: {
  memberId: string;
  valores: ValoresIniciales;
}) {
  const accionConId = guardarAforo.bind(null, memberId);
  const [estado, accion, pendiente] = useActionState(accionConId, ESTADO_INICIAL);

  return (
    <form action={accion} className="grid grid-cols-2 gap-3">
      <Campo name="suenoPorNoche" label="Horas de sueño / noche" defaultValue={valores.suenoPorNoche} />
      <Campo name="trabajoSemana" label="Trabajo + traslado / semana" defaultValue={valores.trabajoSemana} />
      <Campo
        name="cuidadoPersonalPorDia"
        label="Comidas y cuidado personal / día"
        defaultValue={valores.cuidadoPersonalPorDia}
      />
      <Campo name="reservaPersonal" label="Reserva personal / semana" defaultValue={valores.reservaPersonal} />
      <Campo name="reservaPareja" label="Reserva de pareja / semana" defaultValue={valores.reservaPareja} />
      <Campo name="reservaCrianza" label="Crianza dedicada / semana" defaultValue={valores.reservaCrianza} />
      <Campo name="bufferPorcentaje" label="Buffer (%)" defaultValue={valores.bufferPorcentaje} step="5" />
      {estado.error && <p className="col-span-2 text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="col-span-2 rounded-lg bg-neutral-900 p-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Guardar
      </button>
    </form>
  );
}
