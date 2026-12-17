import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../../src/adapters/in/http/app.js";
import { TEST_API_KEY, TEST_ISSUER, TEST_SECRET } from "../helpers.js";

const app = createApp({
  jwt: { secret: TEST_SECRET, issuer: TEST_ISSUER },
  internalApiKey: TEST_API_KEY,
});

describe("GET /health", () => {
  it("responde 200 sin autenticación", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", service: "nous-notifications" });
  });

  it("no expone la cabecera x-powered-by", async () => {
    const res = await request(app).get("/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("errores en formato ProblemDetails", () => {
  it("una ruta que no existe responde 404", async () => {
    const res = await request(app).get("/no-existe");
    expect(res.status).toBe(404);
    expect(res.headers["content-type"]).toContain("application/problem+json");
    expect(res.body).toEqual({
      status: 404,
      type: "not_found",
      title: "El recurso no existe",
    });
  });

  it("un JSON mal formado responde 400", async () => {
    const res = await request(app)
      .post("/health")
      .set("content-type", "application/json")
      .send("{ esto no es json");
    expect(res.status).toBe(400);
    expect(res.body.type).toBe("invalid_json");
  });
});
