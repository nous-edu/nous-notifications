import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { requireApiKey } from "../../src/adapters/in/http/middlewares/requireApiKey.js";
import { TEST_API_KEY } from "../helpers.js";

const app = express();
app.post("/internal/prueba", requireApiKey(TEST_API_KEY), (_req, res) => {
  res.status(204).end();
});

describe("requireApiKey", () => {
  it("deja pasar con la llave correcta", async () => {
    const res = await request(app)
      .post("/internal/prueba")
      .set("x-api-key", TEST_API_KEY);
    expect(res.status).toBe(204);
  });

  it("responde 401 sin llave", async () => {
    const res = await request(app).post("/internal/prueba");
    expect(res.status).toBe(401);
    expect(res.body.type).toBe("invalid_api_key");
  });

  it("responde 401 con una llave incorrecta", async () => {
    const res = await request(app)
      .post("/internal/prueba")
      .set("x-api-key", "otra-llave");
    expect(res.status).toBe(401);
  });
});
