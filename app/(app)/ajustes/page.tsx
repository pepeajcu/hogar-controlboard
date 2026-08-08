import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { FormularioMiembro } from "./formulario-miembro";
import { FilaInvitacion } from "./fila-invitacion";
import { FormularioWig } from "./formulario-wig";
import { finalizarWig } from "./actions";

export default async function AjustesPage() {
  const sesion = await requerirSesion();

  const miembros = await db
    .select()
    .from(schema.members)
    .where(eq(schema.members.householdId, sesion.householdId));

  const [wigActiva] = await db
    .select()
    .from(schema.wigs)
    .where(and(eq(schema.wigs.householdId, sesion.householdId), eq(schema.wigs.activa, true)))
    .limit(1);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <h1 className="text-xl font-semibold">Ajustes</h1>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium text-neutral-500">Miembros del hogar</h2>
        {miembros.map((m) => (
          <FilaInvitacion key={m.id} memberId={m.id} nombre={m.nombre} color={m.color} />
        ))}
        <FormularioMiembro />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-medium text-neutral-500">Meta Crucialmente Importante</h2>
        {wigActiva && (
          <div className="flex items-start justify-between gap-2 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
            <div>
              <p className="font-medium">{wigActiva.enunciado}</p>
              <p className="text-sm text-neutral-500">
                De {wigActiva.valorDesde} a {wigActiva.valorHasta}, para{" "}
                {new Date(wigActiva.fechaLimite).toLocaleDateString("es")}
              </p>
            </div>
            <form action={finalizarWig.bind(null, wigActiva.id)}>
              <button type="submit" className="text-sm text-neutral-500 underline">
                Finalizar
              </button>
            </form>
          </div>
        )}
        <FormularioWig />
      </section>
    </main>
  );
}
