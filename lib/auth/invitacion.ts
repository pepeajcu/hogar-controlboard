import { randomBytes, createHash } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { db, schema } from "../db";

const CADUCIDAD_HORAS = 72;

function hashToken(token: string): string {
  // El token ya tiene 128 bits de aleatoriedad (constitución, principio 5):
  // a diferencia de un PIN, no hace falta una función lenta para protegerlo.
  return createHash("sha256").update(token).digest("hex");
}

export interface InvitacionGenerada {
  token: string;
  caducaEn: Date;
}

/**
 * Genera una invitación de un solo uso para un miembro. Se guarda el HASH
 * del token, nunca el token en claro: el valor devuelto aquí es la única
 * vez que existe en texto plano, y es responsabilidad de quien llama
 * entregarlo fuera de banda (WhatsApp) y no persistirlo en ningún log.
 */
export async function generarInvitacion(
  householdId: string,
  memberId: string,
): Promise<InvitacionGenerada> {
  const token = randomBytes(16).toString("base64url");
  const caducaEn = new Date(Date.now() + CADUCIDAD_HORAS * 60 * 60 * 1000);

  await db.insert(schema.invites).values({
    householdId,
    memberId,
    tokenHash: hashToken(token),
    caducaEn,
  });

  return { token, caducaEn };
}

export interface InvitacionConsumida {
  memberId: string;
  householdId: string;
}

/**
 * Consume una invitación: solo tiene éxito una vez, sobre un token vigente.
 * La condición `usadoEn IS NULL` en el propio UPDATE hace que dos
 * dispositivos redimiendo el mismo enlace en paralelo no puedan ganar los
 * dos — la base de datos resuelve la carrera, no el código de la aplicación.
 */
export async function consumirInvitacion(
  token: string,
): Promise<InvitacionConsumida | null> {
  const tokenHash = hashToken(token);

  const [invitacion] = await db
    .update(schema.invites)
    .set({ usadoEn: new Date() })
    .where(
      and(
        eq(schema.invites.tokenHash, tokenHash),
        isNull(schema.invites.usadoEn),
        gt(schema.invites.caducaEn, new Date()),
      ),
    )
    .returning();

  if (!invitacion) return null;

  return { memberId: invitacion.memberId, householdId: invitacion.householdId };
}
