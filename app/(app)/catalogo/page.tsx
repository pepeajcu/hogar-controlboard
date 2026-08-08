import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { crearTarjeta } from "./actions";
import { FormularioTarjeta } from "./formulario-tarjeta";
import { FilaTarjeta } from "./fila-tarjeta";

export default async function CatalogoPage() {
  const sesion = await requerirSesion();

  const tarjetas = await db
    .select()
    .from(schema.taskCards)
    .where(eq(schema.taskCards.householdId, sesion.householdId));

  const porArea = new Map<string, typeof tarjetas>();
  for (const t of tarjetas) {
    const lista = porArea.get(t.area) ?? [];
    lista.push(t);
    porArea.set(t.area, lista);
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-semibold">Catálogo</h1>
        <p className="text-sm text-neutral-500">
          {tarjetas.filter((t) => t.activa).length} tarjetas activas de {tarjetas.length}.
        </p>
      </div>

      {[...porArea.entries()].map(([area, tarjetasArea]) => (
        <section key={area} className="flex flex-col gap-2">
          <h2 className="font-medium text-neutral-500">{area}</h2>
          {tarjetasArea.map((t) => (
            <FilaTarjeta
              key={t.id}
              id={t.id}
              nombre={t.nombre}
              frecuencia={t.frecuencia}
              tiempoEstandarMin={t.tiempoEstandarMin}
              pesoMental={t.pesoMental}
              rotativa={t.rotativa}
              activa={t.activa}
            />
          ))}
        </section>
      ))}

      <section className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <h2 className="font-medium">Añadir tarjeta</h2>
        <FormularioTarjeta accion={crearTarjeta} textoBoton="Añadir" />
      </section>
    </main>
  );
}
