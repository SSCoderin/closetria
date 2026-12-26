import "server-only";
import { createHash } from "node:crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { z } from "zod";
import { env } from "./env";

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

const callbackUrl = () => `${env().APP_URL}/api/auth/google/callback`;

export const isGoogleReady = () =>
  Boolean(env().GOOGLE_CLIENT_ID && env().GOOGLE_CLIENT_SECRET);

export function googleSignInUrl(state: string, nonce: string, verifier: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: env().GOOGLE_CLIENT_ID!,
    redirect_uri: callbackUrl(),
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return url;
}

const claims = z.object({
  sub: z.string().min(1),
  nonce: z.string(),
  email: z.email().max(254).toLowerCase(),
  email_verified: z.literal(true),
  name: z.string().optional(),
});

/** Swaps Google's one-time code for a profile, checking Google's signature. */
export async function googleProfile(code: string, verifier: string, nonce: string) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = env();
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    body: new URLSearchParams({
      code,
      client_id: GOOGLE_CLIENT_ID!,
      client_secret: GOOGLE_CLIENT_SECRET!,
      redirect_uri: callbackUrl(),
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
  });
  if (!response.ok) throw new Error(`Google refused the code (${response.status})`);

  const { id_token } = z.object({ id_token: z.string() }).parse(await response.json());
  const { payload } = await jwtVerify(id_token, googleKeys, {
    algorithms: ["RS256"],
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    audience: GOOGLE_CLIENT_ID,
  });
  const profile = claims.parse(payload);
  if (profile.nonce !== nonce) throw new Error("Google nonce did not match");

  const name = profile.name?.replace(/\p{C}/gu, "").trim().slice(0, 80);
  return {
    googleId: profile.sub,
    email: profile.email,
    name: name || profile.email.split("@")[0].slice(0, 80),
  };
}
