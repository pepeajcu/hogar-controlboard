import { describe, expect, it } from "vitest";
import { repartir, type MiembroReparto } from "@/lib/metodo/reparto";
import type { TarjetaCarga } from "@/lib/metodo/carga";
import { cargaSemanal } from "@/lib/metodo/carga";

function tarjeta(
  id: string,
  tiempoEstandarMin: number,
  vecesPorSemana = 1,
): TarjetaCarga {
  return { id, tiempoEstandarMin, factorInterrupcion: 1, vecesPorSemana };
}

describe("repartir", () => {
  it("iguala la tensión (carga ÷ aforo), no los minutos absolutos", () => {
    const miembros: MiembroReparto[] = [
      { id: "trabaja-mucho", aforoMin: 1000 },
      { id: "trabaja-poco", aforoMin: 3000 },
    ];
    // Diez tarjetas idénticas: con tensión igualada, quien tiene 3x el
    // aforo debe terminar con aproximadamente 3x la carga.
    const tarjetas = Array.from({ length: 10 }, (_, i) => tarjeta(`t${i}`, 100));

    const asignaciones = repartir(tarjetas, miembros);
    const cargaPorMiembro = new Map<string, number>();
    for (const a of asignaciones) {
      const t = tarjetas.find((t) => t.id === a.taskCardId)!;
      cargaPorMiembro.set(
        a.memberId,
        (cargaPorMiembro.get(a.memberId) ?? 0) + cargaSemanal(t),
      );
    }

    const tensionMucho =
      (cargaPorMiembro.get("trabaja-mucho") ?? 0) / 1000;
    const tensionPoco = (cargaPorMiembro.get("trabaja-poco") ?? 0) / 3000;

    // Margen estrecho: con 10 tarjetas de 100 min cada una, el desajuste
    // máximo posible es una tarjeta (100 min ÷ el menor aforo = 0.1).
    expect(Math.abs(tensionMucho - tensionPoco)).toBeLessThan(0.15);
  });

  it("respeta las exclusiones declaradas", () => {
    const miembros: MiembroReparto[] = [
      { id: "a", aforoMin: 1000 },
      { id: "b", aforoMin: 1000 },
    ];
    const tarjetas = [tarjeta("solo-b", 60)];
    const asignaciones = repartir(tarjetas, miembros, [
      { taskCardId: "solo-b", memberId: "a" },
    ]);
    expect(asignaciones).toEqual([{ taskCardId: "solo-b", memberId: "b" }]);
  });

  it("lanza si una tarjeta excluye a todos los miembros posibles", () => {
    const miembros: MiembroReparto[] = [{ id: "a", aforoMin: 1000 }];
    const tarjetas = [tarjeta("imposible", 30)];
    expect(() =>
      repartir(tarjetas, miembros, [
        { taskCardId: "imposible", memberId: "a" },
      ]),
    ).toThrow();
  });

  it("conserva toda la carga: la suma asignada es igual a la carga total", () => {
    const miembros: MiembroReparto[] = [
      { id: "a", aforoMin: 1500 },
      { id: "b", aforoMin: 2500 },
    ];
    const tarjetas = [
      tarjeta("a1", 45, 7),
      tarjeta("a2", 90, 1),
      tarjeta("a3", 20, 0.5),
    ];
    const asignaciones = repartir(tarjetas, miembros);
    expect(asignaciones).toHaveLength(tarjetas.length);
    expect(new Set(asignaciones.map((a) => a.taskCardId)).size).toBe(
      tarjetas.length,
    );
  });

  it("con una lista de tarjetas vacía, no asigna nada", () => {
    const miembros: MiembroReparto[] = [{ id: "a", aforoMin: 1000 }];
    expect(repartir([], miembros)).toEqual([]);
  });
});
