import { cargaTotal, type TarjetaCarga } from "./carga";
import { aforoMinutos, type PerfilAforo } from "./aforo";

export type CategoriaCarga = "sano" | "tenso" | "limite" | "muri";

export interface IndiceDeCarga {
  /** Carga total ÷ aforo total. > 1 significa que el plan pide más tiempo del que existe. */
  rho: number;
  categoria: CategoriaCarga;
  cargaTotalMin: number;
  aforoTotalMin: number;
}

/** Umbrales de metodologia.md, etapa Aforo. */
export function categorizar(rho: number): CategoriaCarga {
  if (rho <= 0.7) return "sano";
  if (rho <= 0.85) return "tenso";
  if (rho <= 1.0) return "limite";
  return "muri";
}

export function indiceDeCarga(
  tarjetas: TarjetaCarga[],
  perfiles: PerfilAforo[],
): IndiceDeCarga {
  const cargaTotalMin = cargaTotal(tarjetas);
  const aforoTotalMin = perfiles.reduce(
    (total, p) => total + aforoMinutos(p),
    0,
  );

  // Sin aforo, cualquier carga > 0 es sobrecarga por definición; con carga 0
  // el sistema no tiene nada que repartir, así que no cuenta como muri.
  const rho =
    aforoTotalMin > 0
      ? cargaTotalMin / aforoTotalMin
      : cargaTotalMin > 0
        ? Infinity
        : 0;

  return { rho, categoria: categorizar(rho), cargaTotalMin, aforoTotalMin };
}
