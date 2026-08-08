import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { eq } from "drizzle-orm";
import { db, schema } from "../db";

const scrypt = promisify(scryptCb) as (
  password: string,
  salt: Buffer,
  keylen: number,
) => Promise<Buffer>;

const KEYLEN = 64;

/** Constitución, principio 5: obligatorio, no configurable. */
export const MAX_INTENTOS = 5;

/** Backoff progresivo en minutos, uno por cada tramo de fallos por encima del límite. */
const BACKOFF_MIN = [1, 5, 30, 24 * 60];

export function validarFormatoPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

export async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const derivado = await scrypt(pin, salt, KEYLEN);
  return `${salt.toString("hex")}:${derivado.toString("hex")}`;
}

async function verificarHash(pin: string, hash: string): Promise<boolean> {
  const [saltHex, hashHex] = hash.split(":");
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const esperado = Buffer.from(hashHex, "hex");
  const derivado = await scrypt(pin, salt, esperado.length);
  return derivado.length === esperado.length && timingSafeEqual(derivado, esperado);
}

/**
 * Minutos de bloqueo que corresponden al intento fallido número
 * `intentosFallidos`. Pura: la lectura/escritura de la fila del miembro
 * vive en `intentarPin`, no aquí.
 */
export function minutosDeBloqueo(intentosFallidos: number): number {
  if (intentosFallidos < MAX_INTENTOS) return 0;
  const indice = Math.min(intentosFallidos - MAX_INTENTOS, BACKOFF_MIN.length - 1);
  return BACKOFF_MIN[indice];
}

export type ResultadoIntentoPin =
  | { ok: true }
  | { ok: false; motivo: "bloqueado"; bloqueadoHasta: Date }
  | { ok: false; motivo: "sin_pin" | "incorrecto" };

/**
 * Verifica el PIN de un miembro y aplica el bloqueo progresivo
 * (constitución, principio 5). Todo el estado de intentos vive en la fila
 * del miembro, no en la sesión, para que el bloqueo sobreviva a cualquier
 * dispositivo desde el que se intente.
 */
export async function intentarPin(
  memberId: string,
  pinIngresado: string,
): Promise<ResultadoIntentoPin> {
  const [miembro] = await db
    .select()
    .from(schema.members)
    .where(eq(schema.members.id, memberId))
    .limit(1);

  if (!miembro) return { ok: false, motivo: "incorrecto" };

  const ahora = new Date();
  if (miembro.bloqueadoHasta && miembro.bloqueadoHasta > ahora) {
    return { ok: false, motivo: "bloqueado", bloqueadoHasta: miembro.bloqueadoHasta };
  }

  if (!miembro.pinHash) {
    return { ok: false, motivo: "sin_pin" };
  }

  const correcto = await verificarHash(pinIngresado, miembro.pinHash);

  if (correcto) {
    await db
      .update(schema.members)
      .set({ intentosFallidos: 0, bloqueadoHasta: null })
      .where(eq(schema.members.id, memberId));
    return { ok: true };
  }

  const intentosFallidos = miembro.intentosFallidos + 1;
  const minutos = minutosDeBloqueo(intentosFallidos);
  await db
    .update(schema.members)
    .set({
      intentosFallidos,
      bloqueadoHasta:
        minutos > 0 ? new Date(ahora.getTime() + minutos * 60_000) : null,
    })
    .where(eq(schema.members.id, memberId));

  if (minutos > 0) {
    return {
      ok: false,
      motivo: "bloqueado",
      bloqueadoHasta: new Date(ahora.getTime() + minutos * 60_000),
    };
  }
  return { ok: false, motivo: "incorrecto" };
}
