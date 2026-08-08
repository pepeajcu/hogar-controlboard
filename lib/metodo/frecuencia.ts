export type Frecuencia =
  | "diaria"
  | "semanal"
  | "quincenal"
  | "mensual"
  | "trimestral";

/**
 * Conversión a un número que se puede sumar (metodologia.md, etapa
 * Catálogo). Mensual y trimestral usan la fracción de semanas del año, no
 * 1/4 ni 1/12: una tarea mensual no ocurre cada 4 semanas exactas.
 */
const VECES_POR_SEMANA: Record<Frecuencia, number> = {
  diaria: 7,
  semanal: 1,
  quincenal: 0.5,
  mensual: 12 / 52,
  trimestral: 4 / 52,
};

export function vecesPorSemana(frecuencia: Frecuencia): number {
  return VECES_POR_SEMANA[frecuencia];
}
