import { describe, expect, it } from "vitest";
import { aforoHoras, aforoMinutos, type PerfilAforo } from "@/lib/metodo/aforo";

function perfil(overrides: Partial<PerfilAforo> = {}): PerfilAforo {
  return {
    horasSueno: 49, // 7 h/noche × 7
    horasTrabajo: 40,
    horasCuidadoPersonal: 14,
    horasReservaPersonal: 5,
    horasReservaPareja: 3,
    horasReservaCrianza: 10,
    bufferPct: 0.3,
    ...overrides,
  };
}

describe("aforoHoras", () => {
  it("descuenta lo comprometido de 168 horas y aplica el buffer", () => {
    const p = perfil();
    const comprometido = 49 + 40 + 14 + 5 + 3 + 10; // 121
    const brutas = 168 - comprometido; // 47
    expect(aforoHoras(p)).toBeCloseTo(brutas * 0.7, 6);
  });

  it("nunca es negativo, aunque lo comprometido supere las 168 horas", () => {
    const p = perfil({ horasTrabajo: 200 });
    expect(aforoHoras(p)).toBeGreaterThanOrEqual(0);
  });

  it("sin buffer, el aforo es exactamente las horas brutas", () => {
    const p = perfil({ bufferPct: 0 });
    const comprometido = 49 + 40 + 14 + 5 + 3 + 10;
    expect(aforoHoras(p)).toBeCloseTo(168 - comprometido, 6);
  });
});

describe("aforoMinutos", () => {
  it("es aforoHoras convertido a minutos", () => {
    const p = perfil();
    expect(aforoMinutos(p)).toBeCloseTo(aforoHoras(p) * 60, 6);
  });
});
