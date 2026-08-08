const HORAS_SEMANALES = 168;

/**
 * Todos los campos son totales SEMANALES en horas (no por día): la
 * conversión de "7 horas de sueño por noche" a "49 horas/semana" ocurre en
 * el formulario de aforo, no aquí.
 */
export interface PerfilAforo {
  horasSueno: number;
  horasTrabajo: number;
  horasCuidadoPersonal: number;
  horasReservaPersonal: number;
  horasReservaPareja: number;
  horasReservaCrianza: number;
  /** 0.30 de referencia con niños pequeños (metodologia.md, etapa Aforo). */
  bufferPct: number;
}

/**
 * Horas semanales realmente disponibles para tarjetas del catálogo, ya
 * descontadas las reservas innegociables y el buffer de variabilidad.
 * Nunca negativo: un perfil mal cargado no debe producir un aforo que
 * vuelva sano un ρ que en realidad es imposible.
 */
export function aforoHoras(perfil: PerfilAforo): number {
  const comprometido =
    perfil.horasSueno +
    perfil.horasTrabajo +
    perfil.horasCuidadoPersonal +
    perfil.horasReservaPersonal +
    perfil.horasReservaPareja +
    perfil.horasReservaCrianza;

  const brutas = Math.max(0, HORAS_SEMANALES - comprometido);
  return brutas * (1 - perfil.bufferPct);
}

export function aforoMinutos(perfil: PerfilAforo): number {
  return aforoHoras(perfil) * 60;
}
