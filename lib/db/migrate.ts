import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Falta MIGRATION_DATABASE_URL (o DATABASE_URL).");
  }

  const client = postgres(url, { max: 1 });
  try {
    await migrate(drizzle(client), { migrationsFolder: "./lib/db/migrations" });
    console.log("Migraciones aplicadas.");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error("Fallo al migrar:", err);
  process.exit(1);
});
