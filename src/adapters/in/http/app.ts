import express, { type ErrorRequestHandler, type Express } from "express";
import type { JwtSettings } from "./middlewares/requireJwt.js";
import { sendProblem } from "./problemDetails.js";
import { healthRouter } from "./routes/health.js";

export interface HttpDependencies {
  jwt: JwtSettings;
  internalApiKey: string;
}

/**
 * Crea la aplicación Express. No arranca el servidor: así las pruebas la usan con supertest.
 * Las rutas de imágenes (#4) y correos (#5) se agregan aquí recibiendo sus casos de uso.
 */
export function createApp(_deps: HttpDependencies): Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));

  app.use(healthRouter());

  app.use((_req, res) => {
    sendProblem(res, 404, "not_found", "El recurso no existe");
  });

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error?.type === "entity.parse.failed") {
      sendProblem(
        res,
        400,
        "invalid_json",
        "El cuerpo de la petición no es JSON válido",
      );
      return;
    }
    console.error(error);
    sendProblem(res, 500, "internal_error", "Ocurrió un error inesperado");
  };
  app.use(errorHandler);

  return app;
}
