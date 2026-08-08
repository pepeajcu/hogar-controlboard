import { describe, expect, it } from "vitest";
import { vecesPorSemana } from "@/lib/metodo/frecuencia";

describe("vecesPorSemana", () => {
  it("convierte cada frecuencia declarativa a su valor numérico", () => {
    expect(vecesPorSemana("diaria")).toBe(7);
    expect(vecesPorSemana("semanal")).toBe(1);
    expect(vecesPorSemana("quincenal")).toBe(0.5);
    expect(vecesPorSemana("mensual")).toBeCloseTo(0.2308, 3);
    expect(vecesPorSemana("trimestral")).toBeCloseTo(0.0769, 3);
  });

  it("ordena las frecuencias de mayor a menor exigencia", () => {
    const orden: Array<ReturnType<typeof vecesPorSemana>> = [
      vecesPorSemana("diaria"),
      vecesPorSemana("semanal"),
      vecesPorSemana("quincenal"),
      vecesPorSemana("mensual"),
      vecesPorSemana("trimestral"),
    ];
    for (let i = 1; i < orden.length; i++) {
      expect(orden[i]).toBeLessThan(orden[i - 1]);
    }
  });
});
