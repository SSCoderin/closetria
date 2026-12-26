import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { accessCookie, writeSession } from "./cookies";
import { db } from "./db";
import { createSession } from "./sessions";
import { readAccessToken } from "./tokens";

export type CurrentUser = {
  id: string;
  sessionId: string;
  name: string;
  email: string;
  emailConfirmed: boolean;
  hasPassword: boolean;
  hasGoogle: boolean;
};

/** Checks the token and that its session is still live, once per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await readAccessToken((await cookies()).get(accessCookie())?.value);
  if (!token) return null;

  const { rows } = await db().query<CurrentUser>(
    `select u.id, s.id as "sessionId", u.name, u.email,
            u.email_verified_at is not null as "emailConfirmed",
            u.password_hash is not null as "hasPassword",
            exists (select 1 from oauth_accounts o where o.user_id = u.id) as "hasGoogle"
     from sessions s join users u on u.id = s.user_id
     where s.id = $1 and u.id = $2 and s.revoked_at is null and s.expires_at > now()`,
    [token.sessionId, token.userId],
  );
  return rows[0] ?? null;
});

/** Use in every private page and action. Pass the page to return to. */
export async function requireUser(returnTo?: string) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(returnTo ? `/sign-in?next=${encodeURIComponent(returnTo)}` : "/sign-in");
  }
  return user;
}

export async function startSession(userId: string) {
  writeSession(await cookies(), await createSession(userId));
}
