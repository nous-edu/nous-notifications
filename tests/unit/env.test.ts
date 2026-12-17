import { describe, expect, it } from "vitest";
import { loadConfig } from "../../src/config/env.js";
import { TEST_API_KEY, TEST_SECRET } from "../helpers.js";

describe("loadConfig", () => {
  it("lee la configuración y aplica los valores por defecto", () => {
    const config = loadConfig({
      JWT_SECRET: TEST_SECRET,
      INTERNAL_API_KEY: TEST_API_KEY,
    });
    expect(config).toEqual({
      port: 3001,
      jwt: { secret: TEST_SECRET, issuer: "nous-api-core" },
      internalApiKey: TEST_API_KEY,
    });
  });

  it("usa el PORT que da el entorno (Azure lo define)", () => {
    const config = loadConfig({
      PORT: "8080",
      JWT_SECRET: TEST_SECRET,
      INTERNAL_API_KEY: TEST_API_KEY,
    });
    expect(config.port).toBe(8080);
  });

  it("no arranca si falta JWT_SECRET", () => {
    expect(() => loadConfig({ INTERNAL_API_KEY: TEST_API_KEY })).toThrow(
      /JWT_SECRET/,
    );
  });

  it("no arranca si JWT_SECRET es demasiado corto", () => {
    expect(() =>
      loadConfig({ JWT_SECRET: "corto", INTERNAL_API_KEY: TEST_API_KEY }),
    ).toThrow(/32/);
  });
});
