import type { NextFunction, Request, Response } from "express";
import { errors, jwtVerify } from "jose";
import { sendProblem } from "../problemDetails.js";

export type Role = "Student" | "University" | "Admin";

export interface AuthenticatedUser {
  id: string;
  role: Role;
}

export interface JwtSettings {
  secret: string;
  issuer: string;
}

const ROLES: readonly Role[] = ["Student", "University", "Admin"];

function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" && (ROLES as readonly string[]).includes(value)
  );
}

/**
 * Valida el JWT HS256 que emite nous-api-core (mismo JWT_SECRET) y, si se indican roles,
 * exige que el claim `role` sea uno de ellos.
 */
export function requireJwt(
  settings: JwtSettings,
  allowedRoles: readonly Role[] = [],
) {
  const key = new TextEncoder().encode(settings.secret);

  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    const header = req.get("authorization") ?? "";
    const [scheme, token] = header.split(" ");
    if (scheme?.toLowerCase() !== "bearer" || !token) {
      sendProblem(res, 401, "unauthorized", "Falta el token de acceso");
      return;
    }

    try {
      const { payload } = await jwtVerify(token, key, {
        algorithms: ["HS256"],
        issuer: settings.issuer,
        requiredClaims: ["sub", "exp"],
      });

      if (!isRole(payload.role) || typeof payload.sub !== "string") {
        sendProblem(res, 401, "invalid_token", "El token no es válido");
        return;
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(payload.role)) {
        sendProblem(
          res,
          403,
          "forbidden",
          "No tienes permiso para esta acción",
        );
        return;
      }

      res.locals.user = {
        id: payload.sub,
        role: payload.role,
      } satisfies AuthenticatedUser;
      next();
    } catch (error) {
      const expired = error instanceof errors.JWTExpired;
      sendProblem(
        res,
        401,
        expired ? "token_expired" : "invalid_token",
        expired ? "El token expiró" : "El token no es válido",
      );
    }
  };
}
