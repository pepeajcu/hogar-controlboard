"use client";

import { useActionState } from "react";
import type { EstadoTarjeta } from "./actions";

const ESTADO_INICIAL: EstadoTarjeta = {};

export interface ValoresTarjeta {
  nombre: string;
  area: string;
  frecuencia: string;
  tiempoEstandarMin: number;
  factorInterrupcion: number;
  definicionTerminado: string;
  pesoMental: number;
  rotativa: boolean;
}

type AccionTarjeta = (
  estadoPrevio: EstadoTarjeta,
  formData: FormData,
) => Promise<EstadoTarjeta>;

const VACIOS: ValoresTarjeta = {
  nombre: "",
  area: "",
  frecuencia: "semanal",
  tiempoEstandarMin: 15,
  factorInterrupcion: 1,
  definicionTerminado: "",
  pesoMental: 1,
  rotativa: false,
};

export function FormularioTarjeta({
  accion: accionProp,
  valores = VACIOS,
  textoBoton = "Guardar",
}: {
  accion: AccionTarjeta;
  valores?: ValoresTarjeta;
  textoBoton?: string;
}) {
  const [estado, accion, pendiente] = useActionState(accionProp, ESTADO_INICIAL);

  return (
    <form action={accion} className="flex flex-col gap-3">
      <input
        name="nombre"
        placeholder="Nombre de la tarjeta"
        defaultValue={valores.nombre}
        required
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <input
        name="area"
        placeholder="Área (Cocina, Ropa, Limpieza…)"
        defaultValue={valores.area}
        required
        className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <div className="flex gap-2">
        <label className="flex w-1/2 flex-col gap-1 text-sm">
          Frecuencia
          <select
            name="frecuencia"
            defaultValue={valores.frecuencia}
            className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
          >
            <option value="diaria">Diaria</option>
            <option value="semanal">Semanal</option>
            <option value="quincenal">Quincenal</option>
            <option value="mensual">Mensual</option>
            <option value="trimestral">Trimestral</option>
          </select>
        </label>
        <label className="flex w-1/2 flex-col gap-1 text-sm">
          Tiempo estándar (min)
          <input
            type="number"
            name="tiempoEstandarMin"
            min={1}
            defaultValue={valores.tiempoEstandarMin}
            className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
      </div>
      <div className="flex gap-2">
        <label className="flex w-1/2 flex-col gap-1 text-sm">
          Factor de interrupción
          <input
            type="number"
            name="factorInterrupcion"
            min={1}
            step="0.1"
            defaultValue={valores.factorInterrupcion}
            className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
        <label className="flex w-1/2 flex-col gap-1 text-sm">
          Peso mental (1-3)
          <input
            type="number"
            name="pesoMental"
            min={1}
            max={3}
            defaultValue={valores.pesoMental}
            className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm">
        Definición de terminado
        <textarea
          name="definicionTerminado"
          defaultValue={valores.definicionTerminado}
          required
          rows={2}
          className="rounded-lg border border-neutral-300 p-2 dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="rotativa" defaultChecked={valores.rotativa} />
        Rotativa (cambia de dueño periódicamente)
      </label>
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        {textoBoton}
      </button>
    </form>
  );
}
