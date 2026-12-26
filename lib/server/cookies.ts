import "server-only";
import { isHttps } from "./env";
import { accessTokenSeconds } from "./tokens";

/* The __Host- prefix makes browsers refuse the cookie unless it is Secure and
   belongs to this exact host. It needs HTTPS, so local development skips it. */
const name = (base: string) => `${isHttps() ? "__Host-" : ""}closetria_${base}`;

export const accessCookie = () => name("access");
export const refreshCookie = () => name("refresh");
export const googleCookie = () => name("google");

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
};

type CookieWriter = {
  set(name: string, value: string, options: CookieOptions): unknown;
};

const options = (maxAge: number): CookieOptions => ({
  httpOnly: true, // page scripts can never read it
  secure: isHttps(),
  sameSite: "lax",
  path: "/",
  maxAge,
});

export type SessionTokens = {
  accessToken: string;
  /** Missing when another request has just refreshed this session. */
  refreshToken?: string;
  expiresAt: Date;
};

export function writeSession(cookies: CookieWriter, tokens: SessionTokens) {
  cookies.set(accessCookie(), tokens.accessToken, options(accessTokenSeconds));
  if (tokens.refreshToken) {
    const seconds = Math.floor((tokens.expiresAt.getTime() - Date.now()) / 1000);
    cookies.set(refreshCookie(), tokens.refreshToken, options(seconds));
  }
}

export function clearSession(cookies: CookieWriter) {
  cookies.set(accessCookie(), "", options(0));
  cookies.set(refreshCookie(), "", options(0));
}

export function writeGoogleCookie(cookies: CookieWriter, value: string, seconds: number) {
  cookies.set(googleCookie(), value, options(seconds));
}
