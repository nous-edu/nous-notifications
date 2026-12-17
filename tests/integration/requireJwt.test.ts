import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { requireJwt } from "../../src/adapters/in/http/middlewares/requireJwt.js";
import { signToken, TEST_ISSUER, TEST_SECRET } from "../helpers.js";

function appWith(roles: Parameters<typeof requireJwt>[1] = []) {
  const app = express();
  app.get(
    "/privada",
    requireJwt({ secret: TEST_SECRET, issuer: TEST_ISSUER }, roles),
    (_req, res) => {
      res.json(res.locals.user);
    },
  );
  return app;
}

describe("requireJwt", () => {
  it("deja pasar un token válido y expone el usuario", async () => {
    const token = await signToken({ role: "University", sub: "usuario-1" });
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: "usuario-1", role: "University" });
  });

  it("responde 401 si no hay token", async () => {
    const res = await request(appWith()).get("/privada");
    expect(res.status).toBe(401);
    expect(res.body.type).toBe("unauthorized");
  });

  it("responde 401 si el token está firmado con otro secreto", async () => {
    const token = await signToken({
      secret: "otro-secreto-que-no-es-el-del-servicio-1234",
    });
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(401);
    expect(res.body.type).toBe("invalid_token");
  });

  it("responde 401 si el emisor no es nous-api-core", async () => {
    const token = await signToken({ issuer: "otro-emisor" });
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it("responde 401 token_expired si el token expiró", async () => {
    const token = await signToken({
      expiresIn: Math.floor(Date.now() / 1000) - 60,
    });
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(401);
    expect(res.body.type).toBe("token_expired");
  });

  it("responde 401 si el rol no es uno de los de Nous", async () => {
    const token = await signToken({ role: "SuperUsuario" });
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(401);
  });

  it("rechaza un token sin firmar (alg none)", async () => {
    const header = Buffer.from(
      JSON.stringify({ alg: "none", typ: "JWT" }),
    ).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        iss: TEST_ISSUER,
        sub: "x",
        role: "Admin",
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString("base64url");
    const res = await request(appWith())
      .get("/privada")
      .set("authorization", `Bearer ${header}.${payload}.`);
    expect(res.status).toBe(401);
  });

  it("responde 403 si el rol no está permitido", async () => {
    const token = await signToken({ role: "Student" });
    const res = await request(appWith(["University", "Admin"]))
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.type).toBe("forbidden");
  });

  it("deja pasar si el rol está permitido", async () => {
    const token = await signToken({ role: "Admin" });
    const res = await request(appWith(["University", "Admin"]))
      .get("/privada")
      .set("authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
  });
});
