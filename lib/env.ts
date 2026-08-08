import { z } from "zod";

/**
 * Configuración validada al arrancar. Fallar aquí y en voz alta es preferible
 * a descubrirlo a mitad del día con un padre agotado esperando ver sus tareas.
 */
const schema = z.object({
  DATABASE_URL: z.string().url(),
  MIGRATION_DATABASE_URL: z.string().url().optional(),

  /** Clave de firma de sesión: 32 bytes en base64 como mínimo. */
  SESSION_SECRET: z
    .string()
    .min(1, "SESSION_SECRET es obligatoria")
    .refine(
      (v) => Buffer.from(v, "base64").length >= 32,
      "SESSION_SECRET debe tener al menos 32 bytes codificados en base64",
    ),

  /** Fase 2: sin usar todavía, opcional hasta que exista el módulo de IA. */
  OPENROUTER_API_KEY: z.string().optional(),

  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;

  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const detalle = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Configuración inválida:\n${detalle}`);
  }

  cached = parsed.data;
  return cached;
}
