import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getEnv } from "../env";
import * as schema from "./schema";

/**
 * Conexión de la aplicación. Sin Row-Level Security ni separación de roles
 * (tech-spec.md, Decisión 1): un solo hogar, un solo rol de base de datos.
 */

const globalForDb = globalThis as unknown as {
  __hogarPool?: ReturnType<typeof postgres>;
};

function getClient() {
  // El recargado en caliente de Next crearía un pool nuevo por cada cambio.
  if (!globalForDb.__hogarPool) {
    globalForDb.__hogarPool = postgres(getEnv().DATABASE_URL, { max: 10 });
  }
  return globalForDb.__hogarPool;
}

export const db = drizzle(getClient(), { schema });

/** Cierra el pool. Sólo para tests y apagado ordenado. */
export async function closeDb() {
  await globalForDb.__hogarPool?.end();
  globalForDb.__hogarPool = undefined;
}

export { schema };
export type Database = PostgresJsDatabase<typeof schema>;
