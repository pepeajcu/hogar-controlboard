import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aISO, inicioDeSemana } from "@/lib/fecha";
import { Cronometro } from "./cronometro";
import { FormularioJunta } from "./formulario-junta";

export default async function JuntaPage() {
  const sesion = await requerirSesion();
  const semanaInicio = aISO(inicioDeSemana(new Date()));

  const [wigActiva] = await db
    .select()
    .from(schema.wigs)
    .where(and(eq(schema.wigs.householdId, sesion.householdId), eq(schema.wigs.activa, true)))
    .limit(1);

  const [review] = await db
    .select()
    .from(schema.weeklyReviews)
    .where(
      and(
        eq(schema.weeklyReviews.householdId, sesion.householdId),
        eq(schema.weeklyReviews.semanaInicio, semanaInicio),
      ),
    )
    .limit(1);

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-semibold">Junta semanal</h1>
        <p className="text-sm text-neutral-500">20 minutos, mismo día, misma hora.</p>
      </div>

      <Cronometro />

      {wigActiva && (
        <div className="rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          <span className="text-xs font-medium text-neutral-500">MCI VIGENTE</span>
          <p>{wigActiva.enunciado}</p>
        </div>
      )}

      <FormularioJunta
        valoresIniciales={{
          cumpliLoPrometido: review?.cumpliLoPrometido ?? "",
          notas: review?.notas ?? "",
          compromisos: review?.compromisos ?? "",
        }}
      />
    </main>
  );
}
