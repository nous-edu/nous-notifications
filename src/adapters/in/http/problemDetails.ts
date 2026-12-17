import type { Response } from "express";

/** Errores en formato ProblemDetails (RFC 9457), igual que el resto de servicios de Nous. */
export interface ProblemDetails {
  status: number;
  type: string;
  title: string;
}

export function sendProblem(
  res: Response,
  status: number,
  type: string,
  title: string,
): void {
  const body: ProblemDetails = { status, type, title };
  res.status(status).type("application/problem+json").json(body);
}
