import { NextResponse, type NextRequest } from "next/server";
import {
  accessCookie,
  clearSession,
  refreshCookie,
  writeSession,
  type SessionTokens,
} from "@/lib/server/cookies";
import { env, isHttps } from "@/lib/server/env";
import { logError } from "@/lib/server/log";
import { refreshSession } from "@/lib/server/sessions";
import { randomToken, readAccessToken } from "@/lib/server/tokens";

const privatePaths = /^\/(account|onboarding)(\/|$)/;

function contentSecurityPolicy(nonce: string) {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'", // next/image sets a style attribute
    "img-src 'self' blob: data:",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isHttps() ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

/**
 * Runs before every page. Renews an expired access token, sends signed-out
 * people to sign in, and sets the content security policy. This is only the
 * first check: private pages and actions also call requireUser().
 */
export async function proxy(request: NextRequest) {
  let signedIn = Boolean(
    await readAccessToken(request.cookies.get(accessCookie())?.value),
  );
  let renewed: SessionTokens | null = null;
  let ended = false;

  const refreshToken = request.cookies.get(refreshCookie())?.value;
  if (!signedIn && refreshToken) {
    try {
      renewed = await refreshSession(refreshToken);
      ended = !renewed;
    } catch (error) {
      // Keep the cookies, so a brief database outage signs nobody out.
      logError("Could not refresh a session", error);
    }
    if (renewed) {
      signedIn = true;
      request.cookies.set(accessCookie(), renewed.accessToken); // for this render
    }
  }

  const { pathname } = request.nextUrl;
  const nonce = randomToken();
  const policy = contentSecurityPolicy(nonce);
  let response: NextResponse;

  if (!signedIn && privatePaths.test(pathname)) {
    const signIn = new URL("/sign-in", env().APP_URL);
    signIn.searchParams.set("next", pathname);
    response = NextResponse.redirect(signIn);
  } else {
    const headers = new Headers(request.headers);
    headers.set("Content-Security-Policy", policy); // Next reads the nonce from here
    response = NextResponse.next({ request: { headers } });
  }

  response.headers.set("Content-Security-Policy", policy);
  if (renewed) writeSession(response.cookies, renewed);
  if (ended) clearSession(response.cookies);
  return response;
}

export const config = {
  matcher: ["/((?!api/auth/|_next/static|_next/image|favicon.ico).*)"],
};
