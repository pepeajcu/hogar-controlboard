import { describe, expect, it } from "vitest";
import { vecesPorSemana } from "@/lib/metodo/frecuencia";
import { cargaSemanal, cargaTotal, type TarjetaCarga } from "@/lib/metodo/carga";
import { aforoMinutos, type PerfilAforo } from "@/lib/metodo/aforo";
import { indiceDeCarga } from "@/lib/metodo/indice";
import { repartir, type MiembroReparto } from "@/lib/metodo/reparto";
import { nivelar, type AforoDiario, type Ocurrencia } from "@/lib/metodo/nivelacion";

/**
 * Caso de referencia (tech-spec.md, sección Verificación): una familia de
 * dos adultos y dos niños pequeños, con un subconjunto representativo del
 * catálogo (no el catálogo semilla completo de scripts/seed-catalogo.ts,
 * que tiene ~65 tarjetas) suficiente para ejercitar el pipeline completo:
 * Catálogo → Aforo → Índice → Reparto → Nivelación.
 *
 * El ρ de este subconjunto sale "sano" porque son solo 10 tarjetas, no las
 * ~65 del catálogo real de un hogar — no es una predicción de que un hogar
 * real esté siempre por debajo de 0.70 (ver roadmap.md, cabo suelto 3).
 */

// --- Aforo: un adulto con jornada larga, otro con jornada parcial ---------

const aforoPersona1: PerfilAforo = {
  horasSueno: 49, // 7 h/noche × 7
  horasTrabajo: 50, // jornada + traslado
  horasCuidadoPersonal: 14,
  horasReservaPersonal: 5,
  horasReservaPareja: 3,
  horasReservaCrianza: 10,
  bufferPct: 0.3,
};

const aforoPersona2: PerfilAforo = {
  ...aforoPersona1,
  horasTrabajo: 20, // jornada parcial
};

// --- Catálogo: 10 tarjetas representativas de las siete áreas del método -

function tarjeta(
  id: string,
  tiempoEstandarMin: number,
  factorInterrupcion: number,
  frec: Parameters<typeof vecesPorSemana>[0],
): TarjetaCarga & { frecuencia: typeof frec } {
  return {
    id,
    tiempoEstandarMin,
    factorInterrupcion,
    vecesPorSemana: vecesPorSemana(frec),
    frecuencia: frec,
  };
}

const catalogo = [
  tarjeta("desayuno", 20, 1.3, "diaria"),
  tarjeta("cena", 35, 1.4, "diaria"),
  tarjeta("platos", 15, 1.2, "diaria"),
  tarjeta("bano_noche", 30, 1.2, "diaria"),
  tarjeta("mochila", 10, 1.1, "diaria"),
  tarjeta("recoger_juguetes", 15, 1.3, "diaria"),
  tarjeta("ropa", 90, 1.3, "semanal"),
  tarjeta("limpieza", 120, 1.5, "semanal"),
  tarjeta("compras", 60, 1.2, "semanal"),
  tarjeta("cuentas", 45, 1.6, "mensual"),
];

describe("caso de referencia: familia de dos adultos y dos niños pequeños", () => {
  it("calcula la carga total esperada a mano (≈ 1502.12 min/semana)", () => {
    // 182 + 343 + 126 + 252 + 117 + 180 + 72 + 16.615 + 77 + 136.5
    expect(cargaTotal(catalogo)).toBeCloseTo(1502.115, 2);
  });

  it("calcula el aforo de cada adulto y el ρ conjunto", () => {
    const aforo1 = aforoMinutos(aforoPersona1);
    const aforo2 = aforoMinutos(aforoPersona2);

    // (168 − 131) × 0.7 × 60 = 1554 min/semana
    expect(aforo1).toBeCloseTo(1554, 1);
    // (168 − 101) × 0.7 × 60 = 2814 min/semana
    expect(aforo2).toBeCloseTo(2814, 1);

    const resultado = indiceDeCarga(catalogo, [aforoPersona1, aforoPersona2]);
    expect(resultado.aforoTotalMin).toBeCloseTo(4368, 1);
    // 1502.115 / 4368 ≈ 0.3439
    expect(resultado.rho).toBeCloseTo(0.3439, 3);
    expect(resultado.categoria).toBe("sano");
  });

  it("reparte igualando la tensión entre los dos adultos", () => {
    const miembros: MiembroReparto[] = [
      { id: "persona1", aforoMin: aforoMinutos(aforoPersona1) },
      { id: "persona2", aforoMin: aforoMinutos(aforoPersona2) },
    ];
    const asignaciones = repartir(catalogo, miembros);

    const cargaPorMiembro = new Map<string, number>();
    for (const a of asignaciones) {
      const t = catalogo.find((c) => c.id === a.taskCardId)!;
      cargaPorMiembro.set(
        a.memberId,
        (cargaPorMiembro.get(a.memberId) ?? 0) + cargaSemanal(t),
      );
    }

    const tension1 =
      (cargaPorMiembro.get("persona1") ?? 0) / miembros[0].aforoMin;
    const tension2 =
      (cargaPorMiembro.get("persona2") ?? 0) / miembros[1].aforoMin;

    // La tensión de ambos adultos queda dentro de un margen estrecho, aunque
    // sus minutos absolutos asignados sean muy distintos (metodologia.md,
    // etapa Sincronización: equidad proporcional, no minutos iguales).
    expect(Math.abs(tension1 - tension2)).toBeLessThan(0.05);

    // Ninguna tarjeta se pierde ni se duplica en el reparto.
    const cargaAsignadaTotal = [...cargaPorMiembro.values()].reduce(
      (a, b) => a + b,
      0,
    );
    expect(cargaAsignadaTotal).toBeCloseTo(cargaTotal(catalogo), 6);
  });

  it("nivela las tareas diarias y semanales sin exceder ningún día", () => {
    const miembros: MiembroReparto[] = [
      { id: "persona1", aforoMin: aforoMinutos(aforoPersona1) },
      { id: "persona2", aforoMin: aforoMinutos(aforoPersona2) },
    ];
    const asignaciones = repartir(catalogo, miembros);
    const duenoDe = new Map(asignaciones.map((a) => [a.taskCardId, a.memberId]));

    // Solo diaria y semanal tienen un número entero de ocurrencias dentro de
    // una semana concreta; a qué semana caen las mensuales/trimestrales es
    // una decisión de programación, no de este módulo puro.
    const ocurrencias: Ocurrencia[] = [];
    for (const t of catalogo) {
      if (t.frecuencia !== "diaria" && t.frecuencia !== "semanal") continue;
      const memberId = duenoDe.get(t.id)!;
      const repeticiones = t.frecuencia === "diaria" ? 7 : 1;
      for (let i = 0; i < repeticiones; i++) {
        ocurrencias.push({
          taskCardId: `${t.id}-${i}`,
          memberId,
          duracionMin: t.tiempoEstandarMin * t.factorInterrupcion,
        });
      }
    }

    // Aforo diario: se reparte el aforo semanal de cada persona en partes
    // iguales entre los 7 días, una simplificación razonable para este test.
    const aforoDiario: AforoDiario[] = miembros.flatMap((m) =>
      Array.from({ length: 7 }, (_, dia) => ({
        memberId: m.id,
        diaSemana: dia,
        minutosDisponibles: m.aforoMin / 7,
      })),
    );

    const bloques = nivelar(ocurrencias, aforoDiario);

    const usoPorDia = new Map<string, number>();
    for (const b of bloques) {
      const clave = `${b.memberId}:${b.diaSemana}`;
      usoPorDia.set(clave, (usoPorDia.get(clave) ?? 0) + b.duracionMin);
    }
    for (const dia of aforoDiario) {
      const uso = usoPorDia.get(`${dia.memberId}:${dia.diaSemana}`) ?? 0;
      expect(uso).toBeLessThanOrEqual(dia.minutosDisponibles);
    }

    const totalProgramado = bloques.reduce((a, b) => a + b.duracionMin, 0);
    const totalOcurrencias = ocurrencias.reduce((a, o) => a + o.duracionMin, 0);
    expect(totalProgramado).toBeCloseTo(totalOcurrencias, 6);
  });
});
