"use client";

import { useActionState, useState } from "react";
import { generarInvitacionAction, type EstadoInvitacion } from "./actions";

const ESTADO_INICIAL: EstadoInvitacion = {};

export function FilaInvitacion({
  memberId,
  nombre,
  color,
}: {
  memberId: string;
  nombre: string;
  color: string;
}) {
  const accionConId = generarInvitacionAction.bind(null, memberId);
  const [estado, accion, pendiente] = useActionState(accionConId, ESTADO_INICIAL);
  const [copiado, setCopiado] = useState(false);

  const enlace =
    estado.token && typeof window !== "undefined"
      ? `${window.location.origin}/entrar/${estado.token}`
      : null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-6 w-6 rounded-full" style={{ backgroundColor: color }} aria-hidden />
          <span className="font-medium">{nombre}</span>
        </div>
        <form action={accion}>
          <button
            type="submit"
            disabled={pendiente}
            className="rounded-lg border border-neutral-300 px-3 py-1 text-sm disabled:opacity-50 dark:border-neutral-700"
          >
            Generar invitación
          </button>
        </form>
      </div>
      {estado.error && <p className="text-sm text-red-600">{estado.error}</p>}
      {enlace && (
        <div className="flex items-center gap-2 rounded-lg bg-neutral-100 p-2 text-xs dark:bg-neutral-900">
          <code className="flex-1 truncate">{enlace}</code>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(enlace);
              setCopiado(true);
            }}
            className="shrink-0 underline"
          >
            {copiado ? "¡Copiado!" : "Copiar"}
          </button>
        </div>
      )}
    </div>
  );
}
