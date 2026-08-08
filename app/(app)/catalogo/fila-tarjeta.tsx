import Link from "next/link";
import { alternarActiva } from "./actions";

export function FilaTarjeta({
  id,
  nombre,
  frecuencia,
  tiempoEstandarMin,
  pesoMental,
  rotativa,
  activa,
}: {
  id: string;
  nombre: string;
  frecuencia: string;
  tiempoEstandarMin: number;
  pesoMental: number;
  rotativa: boolean;
  activa: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 rounded-lg border border-neutral-200 p-3 dark:border-neutral-800 ${
        activa ? "" : "opacity-50"
      }`}
    >
      <div>
        <p className="font-medium">
          {nombre} {rotativa && <span title="Rotativa">🔄</span>}
        </p>
        <p className="text-xs text-neutral-500">
          {frecuencia} · {tiempoEstandarMin} min · peso mental {pesoMental}
        </p>
      </div>
      <div className="flex shrink-0 gap-3 text-sm">
        <Link href={`/catalogo/${id}/editar`} className="underline">
          Editar
        </Link>
        <form action={alternarActiva.bind(null, id, !activa)}>
          <button type="submit" className="text-neutral-500 underline">
            {activa ? "Archivar" : "Reactivar"}
          </button>
        </form>
      </div>
    </div>
  );
}
