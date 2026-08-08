import { describe, expect, it } from "vitest";
import { nivelar, type AforoDiario, type Ocurrencia } from "@/lib/metodo/nivelacion";

describe("nivelar", () => {
  it("nunca deja un día por encima de su aforo diario", () => {
    const aforoDiario: AforoDiario[] = Array.from({ length: 7 }, (_, dia) => ({
      memberId: "m1",
      diaSemana: dia,
      minutosDisponibles: 60,
    }));

    // 7 ocurrencias de 60 min: cabe justo una por día si se reparte bien.
    const ocurrencias: Ocurrencia[] = Array.from({ length: 7 }, (_, i) => ({
      taskCardId: `t${i}`,
      memberId: "m1",
      duracionMin: 60,
    }));

    const bloques = nivelar(ocurrencias, aforoDiario);

    const usoPorDia = new Map<number, number>();
    for (const b of bloques) {
      usoPorDia.set(b.diaSemana, (usoPorDia.get(b.diaSemana) ?? 0) + b.duracionMin);
    }
    for (const dia of aforoDiario) {
      expect(usoPorDia.get(dia.diaSemana) ?? 0).toBeLessThanOrEqual(
        dia.minutosDisponibles,
      );
    }
    // Al ser exactamente 7 ocurrencias de 60 en 7 días de 60, cada día debe
    // llevar exactamente una.
    expect([...usoPorDia.values()].every((min) => min === 60)).toBe(true);
  });

  it("evita apilar todo en un solo día cuando hay margen en otros (heijunka)", () => {
    const aforoDiario: AforoDiario[] = [
      { memberId: "m1", diaSemana: 0, minutosDisponibles: 100 },
      { memberId: "m1", diaSemana: 1, minutosDisponibles: 100 },
    ];
    const ocurrencias: Ocurrencia[] = [
      { taskCardId: "a", memberId: "m1", duracionMin: 50 },
      { taskCardId: "b", memberId: "m1", duracionMin: 50 },
    ];

    const bloques = nivelar(ocurrencias, aforoDiario);
    const dias = new Set(bloques.map((b) => b.diaSemana));
    // Con dos huecos iguales y dos tareas iguales, deben repartirse en días
    // distintos, no apilarse ambas en el día 0.
    expect(dias.size).toBe(2);
  });

  it("lanza si el aforo semanal no alcanza para todas las ocurrencias", () => {
    const aforoDiario: AforoDiario[] = [
      { memberId: "m1", diaSemana: 0, minutosDisponibles: 30 },
    ];
    const ocurrencias: Ocurrencia[] = [
      { taskCardId: "a", memberId: "m1", duracionMin: 60 },
    ];
    expect(() => nivelar(ocurrencias, aforoDiario)).toThrow();
  });

  it("conserva el total de minutos programados", () => {
    const aforoDiario: AforoDiario[] = [
      { memberId: "m1", diaSemana: 0, minutosDisponibles: 200 },
      { memberId: "m1", diaSemana: 1, minutosDisponibles: 200 },
    ];
    const ocurrencias: Ocurrencia[] = [
      { taskCardId: "a", memberId: "m1", duracionMin: 80 },
      { taskCardId: "b", memberId: "m1", duracionMin: 40 },
      { taskCardId: "c", memberId: "m1", duracionMin: 30 },
    ];
    const bloques = nivelar(ocurrencias, aforoDiario);
    const total = bloques.reduce((acc, b) => acc + b.duracionMin, 0);
    expect(total).toBe(80 + 40 + 30);
  });
});
