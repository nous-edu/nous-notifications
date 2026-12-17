import type { Express } from "express";
import { createApp } from "./adapters/in/http/app.js";
import type { AppConfig } from "./config/env.js";

/**
 * Raíz de composición: aquí se unen los puertos con sus adaptadores.
 * Cuando existan, se crean aquí AzureBlobImageStorage (#4) y ResendEmailSender (#5)
 * y se pasan a los casos de uso, que a su vez se pasan a createApp.
 */
export function buildContainer(config: AppConfig): { app: Express } {
  const app = createApp({
    jwt: config.jwt,
    internalApiKey: config.internalApiKey,
  });
  return { app };
}
