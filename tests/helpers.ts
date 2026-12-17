import { SignJWT } from "jose";

export const TEST_SECRET = "secreto-de-prueba-solo-para-tests-0123456789";
export const TEST_ISSUER = "nous-api-core";
export const TEST_API_KEY = "llave-interna-de-prueba-123";

interface TokenOptions {
  role?: string;
  sub?: string;
  issuer?: string;
  secret?: string;
  expiresIn?: string | number;
}

/** Firma un JWT con la misma forma que emite nous-api-core (HS256, iss, sub, role, exp). */
export async function signToken(options: TokenOptions = {}): Promise<string> {
  const jwt = new SignJWT({ role: options.role ?? "University" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(options.issuer ?? TEST_ISSUER)
    .setSubject(options.sub ?? "6f1c2d3e-0000-4000-8000-000000000001")
    .setIssuedAt()
    .setExpirationTime(options.expiresIn ?? "1h");
  return jwt.sign(new TextEncoder().encode(options.secret ?? TEST_SECRET));
}
