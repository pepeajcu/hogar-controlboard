/** Una ejecución concreta de una tarjeta que hay que ubicar en la semana. */
export interface Ocurrencia {
  taskCardId: string;
  memberId: string;
  duracionMin: number;
}

/** Minutos libres de una persona en un día concreto de la semana (0 = domingo … 6 = sábado). */
export interface AforoDiario {
  memberId: string;
  diaSemana: number;
  minutosDisponibles: number;
}

export interface BloqueNivelado {
  taskCardId: string;
  memberId: string;
  diaSemana: number;
  duracionMin: number;
}

/**
 * Distribuye ocurrencias entre los días de la semana sin que ningún día
 * supere su aforo (heijunka — metodologia.md, etapa Sincronización): el
 * objetivo no es solo que la semana cuadre en total, es que no haya un
 * sábado sobrecargado mientras el martes sobra margen.
 *
 * *First-fit decreasing*: las ocurrencias más largas se colocan primero, en
 * el día con más margen relativo disponible en ese momento. Lanza si una
 * ocurrencia no cabe en ningún día: es la señal de que el aforo semanal no
 * alcanza, y hay que volver a la etapa de Aforo o de reparto, no forzar el
 * dato.
 */
export function nivelar(
  ocurrencias: Ocurrencia[],
  aforoDiario: AforoDiario[],
): BloqueNivelado[] {
  const diasPorMiembro = new Map<string, AforoDiario[]>();
  for (const dia of aforoDiario) {
    const lista = diasPorMiembro.get(dia.memberId) ?? [];
    lista.push(dia);
    diasPorMiembro.set(dia.memberId, lista);
  }

  const usoPorDia = new Map<string, number>();
  const claveUso = (memberId: string, diaSemana: number) =>
    `${memberId}:${diaSemana}`;

  const ordenadas = [...ocurrencias].sort(
    (a, b) => b.duracionMin - a.duracionMin,
  );

  const bloques: BloqueNivelado[] = [];

  for (const oc of ordenadas) {
    const dias = diasPorMiembro.get(oc.memberId) ?? [];

    const disponiblesOrdenados = [...dias].sort((a, b) => {
      const usoA = usoPorDia.get(claveUso(oc.memberId, a.diaSemana)) ?? 0;
      const usoB = usoPorDia.get(claveUso(oc.memberId, b.diaSemana)) ?? 0;
      return b.minutosDisponibles - usoB - (a.minutosDisponibles - usoA);
    });

    const dia = disponiblesOrdenados.find((d) => {
      const uso = usoPorDia.get(claveUso(oc.memberId, d.diaSemana)) ?? 0;
      return uso + oc.duracionMin <= d.minutosDisponibles;
    });

    if (!dia) {
      throw new Error(
        `No hay hueco para la tarjeta "${oc.taskCardId}" de "${oc.memberId}": el aforo semanal no alcanza.`,
      );
    }

    const clave = claveUso(oc.memberId, dia.diaSemana);
    usoPorDia.set(clave, (usoPorDia.get(clave) ?? 0) + oc.duracionMin);
    bloques.push({
      taskCardId: oc.taskCardId,
      memberId: oc.memberId,
      diaSemana: dia.diaSemana,
      duracionMin: oc.duracionMin,
    });
  }

  return bloques;
}
