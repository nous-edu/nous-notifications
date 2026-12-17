import { createHash, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { sendProblem } from "../problemDetails.js";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/**
 * Protege las rutas internas (/internal/*): solo las llaman otros servicios de Nous
 * con el header `x-api-key` igual a INTERNAL_API_KEY. La comparación es de tiempo constante.
 */
export function requireApiKey(expectedKey: string) {
  const expected = digest(expectedKey);

  return (req: Request, res: Response, next: NextFunction): void => {
    const received = req.get("x-api-key");
    if (!received || !timingSafeEqual(digest(received), expected)) {
      sendProblem(
        res,
        401,
        "invalid_api_key",
        "La llave de acceso interna no es válida",
      );
      return;
    }
    next();
  };
}
