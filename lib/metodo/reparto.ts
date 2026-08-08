import { cargaSemanal, type TarjetaCarga } from "./carga";

export interface MiembroReparto {
  id: string;
  aforoMin: number;
}

export interface Exclusion {
  taskCardId: string;
  memberId: string;
}

export interface Asignacion {
  taskCardId: string;
  memberId: string;
}

/**
 * Reparte tarjetas entre miembros igualando TENSIÓN (carga asignada ÷ aforo
 * de esa persona), no minutos absolutos — metodologia.md, etapa
 * Sincronización: quien tiene menos aforo no debe recibir los mismos
 * minutos que quien tiene más.
 *
 * Determinista a propósito (constitución, principio 6): es la heurística
 * *Longest Processing Time* — se colocan primero las tarjetas más pesadas,
 * porque dejarlas para el final es cuando ya no queda margen para
 * absorberlas sin disparar la tensión de alguien.
 *
 * Lanza si una tarjeta no tiene ningún candidato posible (todos los
 * miembros excluidos): fallar alto es preferible a asignarla en silencio a
 * quien no debía hacerla.
 */
export function repartir(
  tarjetas: TarjetaCarga[],
  miembros: MiembroReparto[],
  exclusiones: Exclusion[] = [],
): Asignacion[] {
  if (miembros.length === 0) return [];

  const excluidosPorTarjeta = new Map<string, Set<string>>();
  for (const ex of exclusiones) {
    const set = excluidosPorTarjeta.get(ex.taskCardId) ?? new Set<string>();
    set.add(ex.memberId);
    excluidosPorTarjeta.set(ex.taskCardId, set);
  }

  const cargaAsignada = new Map<string, number>(
    miembros.map((m) => [m.id, 0]),
  );
  const tension = (m: MiembroReparto) =>
    m.aforoMin > 0 ? (cargaAsignada.get(m.id) ?? 0) / m.aforoMin : Infinity;

  const ordenadas = [...tarjetas].sort(
    (a, b) => cargaSemanal(b) - cargaSemanal(a),
  );

  const asignaciones: Asignacion[] = [];

  for (const tarjeta of ordenadas) {
    const excluidos = excluidosPorTarjeta.get(tarjeta.id);
    const candidatos = miembros.filter((m) => !excluidos?.has(m.id));
    if (candidatos.length === 0) {
      throw new Error(
        `Ningún miembro puede asignarse a la tarjeta "${tarjeta.id}": todos excluidos.`,
      );
    }

    const elegido = candidatos.reduce((mejor, candidato) =>
      tension(candidato) < tension(mejor) ? candidato : mejor,
    );

    cargaAsignada.set(
      elegido.id,
      (cargaAsignada.get(elegido.id) ?? 0) + cargaSemanal(tarjeta),
    );
    asignaciones.push({ taskCardId: tarjeta.id, memberId: elegido.id });
  }

  return asignaciones;
}
