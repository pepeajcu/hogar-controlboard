import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { actualizarTarjeta } from "../../actions";
import { FormularioTarjeta } from "../../formulario-tarjeta";

export default async function EditarTarjetaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requerirSesion();
  const { id } = await params;

  const [tarjeta] = await db
    .select()
    .from(schema.taskCards)
    .where(eq(schema.taskCards.id, id))
    .limit(1);

  if (!tarjeta) notFound();

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <h1 className="text-xl font-semibold">Editar tarjeta</h1>
      <FormularioTarjeta
        accion={actualizarTarjeta.bind(null, id)}
        valores={{
          nombre: tarjeta.nombre,
          area: tarjeta.area,
          frecuencia: tarjeta.frecuencia,
          tiempoEstandarMin: tarjeta.tiempoEstandarMin,
          factorInterrupcion: tarjeta.factorInterrupcion,
          definicionTerminado: tarjeta.definicionTerminado,
          pesoMental: tarjeta.pesoMental,
          rotativa: tarjeta.rotativa,
        }}
        textoBoton="Guardar cambios"
      />
    </main>
  );
}
