import { NextResponse, type NextRequest } from "next/server";
import { NOMBRE_COOKIE_SESION, verificarTokenSesion } from "@/lib/auth/sesion";

/**
 * En Next.js 16 esto se llama Proxy, no Middleware (ver
 * node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md).
 *
 * Chequeo OPTIMISTA (guía oficial de autenticación): solo verifica la firma
 * de la cookie, sin tocar la base de datos. La verificación fuerte —si el
 * miembro sigue existiendo, si está bloqueado— vive en las Server Actions y
 * en `lib/auth/sesion.ts#obtenerSesion`.
 */

const RUTAS_PUBLICAS = ["/entrar"];

function esRutaPublica(pathname: string): boolean {
  return RUTAS_PUBLICAS.some(
    (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`),
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(NOMBRE_COOKIE_SESION)?.value;
  const sesion = await verificarTokenSesion(token);

  if (!esRutaPublica(pathname) && !sesion) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  if (pathname === "/entrar" && sesion) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
