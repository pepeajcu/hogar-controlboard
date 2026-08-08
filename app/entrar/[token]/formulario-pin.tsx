"use client";

import { useActionState } from "react";
import { activarInvitacion, type EstadoActivacion } from "./actions";

const ESTADO_INICIAL: EstadoActivacion = {};

export function FormularioPin({ token }: { token: string }) {
  const accionConToken = activarInvitacion.bind(null, token);
  const [estado, accion, pendiente] = useActionState(
    accionConToken,
    ESTADO_INICIAL,
  );

  return (
    <form action={accion} className="flex flex-col gap-4">
      <div>
        <label className="text-sm font-medium" htmlFor="pin">
          Elige tu PIN (4 a 6 dígitos)
        </label>
        <input
          id="pin"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          name="pin"
          maxLength={6}
          autoFocus
          className="mt-1 w-full rounded-lg border border-neutral-300 p-3 text-center text-2xl tracking-widest dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>
      <div>
        <label className="text-sm font-medium" htmlFor="confirmacion">
          Repítelo
        </label>
        <input
          id="confirmacion"
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          name="confirmacion"
          maxLength={6}
          className="mt-1 w-full rounded-lg border border-neutral-300 p-3 text-center text-2xl tracking-widest dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Guardar y entrar
      </button>
    </form>
  );
}
