/**
 * Forma mínima de una tarjeta que necesita este módulo. Las páginas pasan la
 * fila completa de `task_cards`; aquí solo se exige lo que se usa, para que
 * los tests no dependan del esquema de base de datos.
 */
export interface TarjetaCarga {
  id: string;
  tiempoEstandarMin: number;
  factorInterrupcion: number;
  vecesPorSemana: number;
}

/**
 * Minutos por semana que exige una tarjeta. El factor de interrupción se
 * aplica aquí, no en el tiempo estándar guardado: así el estándar sigue
 * representando la tarea "en condiciones normales" y el factor queda
 * auditable por separado.
 */
export function cargaSemanal(tarjeta: TarjetaCarga): number {
  return (
    tarjeta.tiempoEstandarMin *
    tarjeta.factorInterrupcion *
    tarjeta.vecesPorSemana
  );
}

export function cargaTotal(tarjetas: TarjetaCarga[]): number {
  return tarjetas.reduce((total, t) => total + cargaSemanal(t), 0);
}
