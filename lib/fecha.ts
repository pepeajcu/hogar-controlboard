/** Fecha en formato YYYY-MM-DD a partir de los componentes locales, sin pasar por UTC. */
export function aISO(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Domingo (00:00 hora local) de la semana que contiene `referencia`. Domingo = día 0, igual que schema.ts. */
export function inicioDeSemana(referencia: Date): Date {
  const d = new Date(referencia);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

/** Las 7 fechas (YYYY-MM-DD) de la semana de `referencia`, domingo a sábado. */
export function fechasDeSemana(referencia: Date): string[] {
  const inicio = inicioDeSemana(referencia);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    return aISO(d);
  });
}

export const NOMBRES_DIA = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];
