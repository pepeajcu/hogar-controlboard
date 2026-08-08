"use client";

import { useActionState, useState } from "react";
import { iniciarSesionConPin, type EstadoLogin } from "./actions";

interface Miembro {
  id: string;
  nombre: string;
  color: string;
}

const ESTADO_INICIAL: EstadoLogin = {};

export function SelectorMiembro({ miembros }: { miembros: Miembro[] }) {
  const [seleccionado, setSeleccionado] = useState<Miembro | null>(null);
  const [estado, accion, pendiente] = useActionState(
    iniciarSesionConPin,
    ESTADO_INICIAL,
  );

  if (!seleccionado) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {miembros.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSeleccionado(m)}
            className="flex flex-col items-center gap-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <span
              className="h-12 w-12 rounded-full"
              style={{ backgroundColor: m.color }}
              aria-hidden
            />
            <span className="font-medium">{m.nombre}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-4">
      <input type="hidden" name="memberId" value={seleccionado.id} />
      <div className="flex items-center gap-3">
        <span
          className="h-10 w-10 rounded-full"
          style={{ backgroundColor: seleccionado.color }}
          aria-hidden
        />
        <div>
          <p className="font-medium">{seleccionado.nombre}</p>
          <button
            type="button"
            onClick={() => setSeleccionado(null)}
            className="text-sm text-neutral-500 underline"
          >
            No soy yo
          </button>
        </div>
      </div>
      <input
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        name="pin"
        maxLength={6}
        autoFocus
        placeholder="PIN"
        className="rounded-lg border border-neutral-300 p-3 text-center text-2xl tracking-widest dark:border-neutral-700 dark:bg-neutral-900"
      />
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      <button
        type="submit"
        disabled={pendiente}
        className="rounded-lg bg-neutral-900 p-3 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
      >
        Entrar
      </button>
    </form>
  );
}
