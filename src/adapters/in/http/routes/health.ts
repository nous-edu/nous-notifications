import { Router } from "express";

/** GET /health: lo usan Docker Compose y Azure App Service para saber si el servicio está vivo. */
export function healthRouter(): Router {
  const router = Router();
  router.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "nous-notifications" });
  });
  return router;
}
