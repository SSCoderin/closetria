import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { jwtVerify, SignJWT, type JWTPayload } from "jose";
import { env } from "./env";

export const accessTokenSeconds = 15 * 60;

const key = () => new TextEncoder().encode(env().AUTH_ACCESS_SECRET);

/** Random, unguessable, safe in a cookie or URL. */
export const randomToken = () => randomBytes(32).toString("base64url");

/** One-way, keyed hash: a leaked database is no use without the secret. */
export const keyedHash = (value: string) =>
  createHmac("sha256", env().AUTH_REFRESH_SECRET).update(value).digest();

/** `audience` stops a token made for one purpose being used for another. */
export function signToken(payload: JWTPayload, audience: string, seconds: number) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(env().APP_URL)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(`${seconds}s`)
    .sign(key());
}

export async function verifyToken(token: string, audience: string) {
  try {
    const { payload } = await jwtVerify(token, key(), {
      algorithms: ["HS256"],
      issuer: env().APP_URL,
      audience,
      requiredClaims: ["exp"],
    });
    return payload;
  } catch {
    return null;
  }
}

export const signAccessToken = (userId: string, sessionId: string) =>
  signToken({ sub: userId, sid: sessionId }, "access", accessTokenSeconds);

export async function readAccessToken(token: string | undefined) {
  const payload = token ? await verifyToken(token, "access") : null;
  return payload?.sub && typeof payload.sid === "string"
    ? { userId: payload.sub, sessionId: payload.sid }
    : null;
}
