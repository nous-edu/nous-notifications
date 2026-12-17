import { z } from "zod";

/**
 * Único punto de lectura de variables de entorno. Si falta algo obligatorio, el servicio no arranca.
 * Los valores de ejemplo están en .env.example (nunca se suben secretos reales).
 */
const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET debe tener al menos 32 caracteres"),
  JWT_ISSUER: z.string().min(1).default("nous-api-core"),
  INTERNAL_API_KEY: z
    .string()
    .min(16, "INTERNAL_API_KEY debe tener al menos 16 caracteres"),
});

export interface AppConfig {
  port: number;
  jwt: { secret: string; issuer: string };
  internalApiKey: string;
}

export function loadConfig(source: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    const detalle = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Configuración inválida: ${detalle}`);
  }

  const env = parsed.data;
  return {
    port: env.PORT,
    jwt: { secret: env.JWT_SECRET, issuer: env.JWT_ISSUER },
    internalApiKey: env.INTERNAL_API_KEY,
  };
}
