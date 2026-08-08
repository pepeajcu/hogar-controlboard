import { describe, expect, it } from "vitest";
import { cargaSemanal, cargaTotal, type TarjetaCarga } from "@/lib/metodo/carga";

function tarjeta(overrides: Partial<TarjetaCarga> = {}): TarjetaCarga {
  return {
    id: "t1",
    tiempoEstandarMin: 20,
    factorInterrupcion: 1,
    vecesPorSemana: 7,
    ...overrides,
  };
}

describe("cargaSemanal", () => {
  it("multiplica tiempo estándar × factor de interrupción × veces por semana", () => {
    const t = tarjeta({ tiempoEstandarMin: 20, factorInterrupcion: 1.6, vecesPorSemana: 7 });
    expect(cargaSemanal(t)).toBeCloseTo(20 * 1.6 * 7, 6);
  });

  it("con factor de interrupción 1, la carga es simplemente tiempo × frecuencia", () => {
    const t = tarjeta({ tiempoEstandarMin: 90, factorInterrupcion: 1, vecesPorSemana: 0.5 });
    expect(cargaSemanal(t)).toBe(45);
  });
});

describe("cargaTotal", () => {
  it("suma la carga semanal de todas las tarjetas", () => {
    const tarjetas = [
      tarjeta({ id: "a", tiempoEstandarMin: 20, factorInterrupcion: 1, vecesPorSemana: 7 }),
      tarjeta({ id: "b", tiempoEstandarMin: 60, factorInterrupcion: 1, vecesPorSemana: 1 }),
    ];
    expect(cargaTotal(tarjetas)).toBe(20 * 7 + 60 * 1);
  });

  it("con una lista vacía, la carga total es cero", () => {
    expect(cargaTotal([])).toBe(0);
  });
});
