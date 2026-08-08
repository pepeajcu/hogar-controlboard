import { eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { requerirSesion } from "@/lib/auth/sesion";
import { aforoHoras } from "@/lib/metodo/aforo";
import { FormularioAforo, type ValoresIniciales } from "./formulario-aforo";

const POR_DEFECTO: ValoresIniciales = {
  suenoPorNoche: 7,
  trabajoSemana: 40,
  cuidadoPersonalPorDia: 2,
  reservaPersonal: 5,
  reservaPareja: 3,
  reservaCrianza: 10,
  bufferPorcentaje: 30,
};

export default async function AforoPage() {
  const sesion = await requerirSesion();

  const adultos = await db
    .select()
    .from(schema.members)
    .where(eq(schema.members.householdId, sesion.householdId));

  const perfiles = await db
    .select()
    .from(schema.capacityProfiles)
    .where(eq(schema.capacityProfiles.householdId, sesion.householdId));
  const perfilPorMiembro = new Map(perfiles.map((p) => [p.memberId, p]));

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4">
      <div>
        <h1 className="text-xl font-semibold">Aforo</h1>
        <p className="text-sm text-neutral-500">
          Cuánto tiempo hay de verdad, por persona (metodologia.md, etapa Aforo).
        </p>
      </div>

      {adultos
        .filter((m) => m.rol === "adulto")
        .map((m) => {
          const perfil = perfilPorMiembro.get(m.id);
          const valores: ValoresIniciales = perfil
            ? {
                suenoPorNoche: perfil.horasSueno / 7,
                trabajoSemana: perfil.horasTrabajo,
                cuidadoPersonalPorDia: perfil.horasCuidadoPersonal / 7,
                reservaPersonal: perfil.horasReservaPersonal,
                reservaPareja: perfil.horasReservaPareja,
                reservaCrianza: perfil.horasReservaCrianza,
                bufferPorcentaje: perfil.bufferPct * 100,
              }
            : POR_DEFECTO;

          const aforo = perfil
            ? aforoHoras({
                horasSueno: perfil.horasSueno,
                horasTrabajo: perfil.horasTrabajo,
                horasCuidadoPersonal: perfil.horasCuidadoPersonal,
                horasReservaPersonal: perfil.horasReservaPersonal,
                horasReservaPareja: perfil.horasReservaPareja,
                horasReservaCrianza: perfil.horasReservaCrianza,
                bufferPct: perfil.bufferPct,
              })
            : null;

          return (
            <section
              key={m.id}
              className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full" style={{ backgroundColor: m.color }} aria-hidden />
                  <h2 className="font-medium">{m.nombre}</h2>
                </div>
                {aforo !== null && (
                  <span className="text-sm font-medium text-neutral-500">
                    Aforo: {aforo.toFixed(1)} h/semana
                  </span>
                )}
              </div>
              <FormularioAforo memberId={m.id} valores={valores} />
            </section>
          );
        })}

      {adultos.filter((m) => m.rol === "adulto").length === 0 && (
        <p className="text-neutral-600 dark:text-neutral-400">
          Da de alta a los adultos del hogar en Ajustes antes de configurar el aforo.
        </p>
      )}
    </main>
  );
}
