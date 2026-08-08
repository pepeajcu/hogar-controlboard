import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT, type JWTPayload } from "jose";
import { getEnv } from "../env";

const COOKIE_NAME = "hogar_session";
const DURACION = "90d";
const DURACION_MS = 90 * 24 * 60 * 60 * 1000;

interface SessionPayload extends JWTPayload {
  memberId: string;
  householdId: string;
}

function claveSecreta() {
  // SESSION_SECRET viene en base64 (lib/env.ts exige ≥32 bytes decodificados).
  return new Uint8Array(Buffer.from(getEnv().SESSION_SECRET, "base64"));
}

async function firmar(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(DURACION)
    .sign(claveSecreta());
}

async function verificar(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, claveSecreta(), {
      algorithms: ["HS256"],
    });
    if (typeof payload.memberId !== "string" || typeof payload.householdId !== "string") {
      return null;
    }
    return { memberId: payload.memberId, householdId: payload.householdId };
  } catch {
    return null;
  }
}

/** Crea la sesión y fija la cookie. Solo se puede llamar desde una Server Action o Route Handler. */
export async function crearSesion(payload: SessionPayload): Promise<void> {
  const token = await firmar(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: getEnv().NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + DURACION_MS),
  });
}

export async function cerrarSesion(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/**
 * Lee y verifica la sesión desde la cookie de la petición actual. Segura de
 * llamar en Server Components (solo lectura) y en Server Actions/Route
 * Handlers (donde además se puede escribir).
 */
export async function obtenerSesion(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verificar(token);
}

/** Verificación optimista para proxy.ts: mismo cifrado, sin tocar la base de datos. */
export async function verificarTokenSesion(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  return verificar(token);
}

/**
 * Para Server Actions: proxy.ts solo hace el chequeo optimista de la
 * cookie, así que cada acción que muta datos vuelve a verificar aquí (guía
 * de autenticación de Next.js, sección Server Actions).
 */
export async function requerirSesion(): Promise<SessionPayload> {
  const sesion = await obtenerSesion();
  if (!sesion) redirect("/entrar");
  return sesion;
}

export const NOMBRE_COOKIE_SESION = COOKIE_NAME;
