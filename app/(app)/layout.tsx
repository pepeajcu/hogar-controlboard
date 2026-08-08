import { redirect } from "next/navigation";
import { obtenerSesion } from "@/lib/auth/sesion";
import { cerrarSesionAction } from "./actions";

/**
 * Segunda comprobación además de proxy.ts (defensa en profundidad, guía de
 * autenticación de Next.js): proxy.ts solo verifica la firma de la cookie,
 * esta capa es la que de verdad protege los datos de cada página.
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect("/entrar");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-neutral-200 p-4 dark:border-neutral-800">
        <span className="font-semibold">Hogar Controller</span>
        <form action={cerrarSesionAction}>
          <button type="submit" className="text-sm text-neutral-500 underline">
            Cerrar sesión
          </button>
        </form>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
