import { db, schema } from "@/lib/db";
import { SelectorMiembro } from "./selector-miembro";
import { FormularioBootstrap } from "./formulario-bootstrap";

/**
 * Selector de miembro + PIN (tech-spec.md, Decisión 2). Sin correo ni
 * contraseña: los nombres y colores de los miembros no son secretos, así
 * que listarlos aquí no filtra nada que un adulto del hogar no vea ya.
 *
 * Sin `cookies()` propio, Next no detecta esta página como dinámica y
 * probaría a generarla estática en build (contra una base de datos que en
 * ese momento no existe). Forzado explícito: la lista de miembros cambia,
 * así que nunca puede ser estática de todos modos.
 */
export const dynamic = "force-dynamic";

export default async function EntrarPage() {
  const miembros = await db
    .select({
      id: schema.members.id,
      nombre: schema.members.nombre,
      color: schema.members.color,
    })
    .from(schema.members);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">¿Quién eres?</h1>
        <p className="text-sm text-neutral-500">Hogar Controller</p>
      </div>
      {miembros.length === 0 ? (
        <FormularioBootstrap />
      ) : (
        <SelectorMiembro miembros={miembros} />
      )}
    </main>
  );
}
