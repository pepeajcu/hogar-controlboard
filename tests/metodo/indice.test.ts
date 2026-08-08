import { describe, expect, it } from "vitest";
import { categorizar, indiceDeCarga } from "@/lib/metodo/indice";
import type { TarjetaCarga } from "@/lib/metodo/carga";
import type { PerfilAforo } from "@/lib/metodo/aforo";

function tarjeta(cargaMin: number, id = "t"): TarjetaCarga {
  return { id, tiempoEstandarMin: cargaMin, factorInterrupcion: 1, vecesPorSemana: 1 };
}

function perfilConAforoMin(minutos: number): PerfilAforo {
  // horasReservaCrianza absorbe el resto de 168h para fijar el aforo bruto
  // exactamente en el valor que necesita el test, sin buffer de por medio.
  const horasBrutas = minutos / 60;
  return {
    horasSueno: 0,
    horasTrabajo: 0,
    horasCuidadoPersonal: 0,
    horasReservaPersonal: 0,
    horasReservaPareja: 0,
    horasReservaCrianza: 168 - horasBrutas,
    bufferPct: 0,
  };
}

describe("categorizar", () => {
  it("clasifica los cuatro regímenes en sus umbrales", () => {
    expect(categorizar(0.7)).toBe("sano");
    expect(categorizar(0.700001)).toBe("tenso");
    expect(categorizar(0.85)).toBe("tenso");
    expect(categorizar(0.850001)).toBe("limite");
    expect(categorizar(1.0)).toBe("limite");
    expect(categorizar(1.000001)).toBe("muri");
  });
});

describe("indiceDeCarga", () => {
  it("calcula ρ = carga total ÷ aforo total", () => {
    const tarjetas = [tarjeta(600, "a"), tarjeta(400, "b")]; // 1000 min/semana
    const perfiles = [perfilConAforoMin(2000)];
    const resultado = indiceDeCarga(tarjetas, perfiles);
    expect(resultado.cargaTotalMin).toBe(1000);
    expect(resultado.aforoTotalMin).toBeCloseTo(2000, 6);
    expect(resultado.rho).toBeCloseTo(0.5, 6);
    expect(resultado.categoria).toBe("sano");
  });

  it("detecta sobrecarga (muri) cuando la carga excede el aforo", () => {
    const tarjetas = [tarjeta(3000, "a")];
    const perfiles = [perfilConAforoMin(2000)];
    const resultado = indiceDeCarga(tarjetas, perfiles);
    expect(resultado.rho).toBeGreaterThan(1);
    expect(resultado.categoria).toBe("muri");
  });

  it("sin aforo y sin carga, ρ es 0 y no se cuenta como sobrecarga", () => {
    const resultado = indiceDeCarga([], [perfilConAforoMin(0)]);
    expect(resultado.rho).toBe(0);
    expect(resultado.categoria).toBe("sano");
  });

  it("sin aforo pero con carga, ρ es infinito y es muri", () => {
    const resultado = indiceDeCarga([tarjeta(100)], [perfilConAforoMin(0)]);
    expect(resultado.rho).toBe(Infinity);
    expect(resultado.categoria).toBe("muri");
  });
});
