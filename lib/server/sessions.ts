import "server-only";
import type { PoolClient } from "pg";
import type { SessionTokens } from "./cookies";
import { db, transaction } from "./db";
import { keyedHash, randomToken, signAccessToken } from "./tokens";

/* After this, people sign in again however active they have been. */
const sessionDays = 30;

/* A page load sends several requests at once, all with the same refresh token.
   Within this window that is normal; after it, the token has been copied. */
const reuseGraceSeconds = 20;

async function addRefreshToken(client: PoolClient, sessionId: string) {
  const token = randomToken();
  await client.query(
    "insert into refresh_tokens (token_hash, session_id) values ($1, $2)",
    [keyedHash(token), sessionId],
  );
  return token;
}

export function createSession(userId: string): Promise<SessionTokens> {
  return transaction(async (client) => {
    await client.query("delete from sessions where expires_at < now()");
    const { rows } = await client.query<{ id: string; expires_at: Date }>(
      `insert into sessions (user_id, expires_at)
       values ($1, now() + make_interval(days => $2)) returning id, expires_at`,
      [userId, sessionDays],
    );
    const session = rows[0];
    return {
      accessToken: await signAccessToken(userId, session.id),
      refreshToken: await addRefreshToken(client, session.id),
      expiresAt: session.expires_at,
    };
  });
}

/** Swaps a refresh token for new tokens. Null means: sign in again. */
export function refreshSession(refreshToken: string): Promise<SessionTokens | null> {
  const hash = keyedHash(refreshToken);

  return transaction(async (client) => {
    const { rows } = await client.query<{
      session_id: string;
      user_id: string;
      expires_at: Date;
      active: boolean;
      used: boolean;
      in_grace: boolean;
    }>(
      `select t.session_id, s.user_id, s.expires_at,
              s.revoked_at is null and s.expires_at > now() as active,
              t.used_at is not null as used,
              coalesce(t.used_at > clock_timestamp() - make_interval(secs => $2), false) as in_grace
       from refresh_tokens t join sessions s on s.id = t.session_id
       where t.token_hash = $1
       for update of t`,
      [hash, reuseGraceSeconds],
    );
    const found = rows[0];
    if (!found?.active) return null;

    if (found.used && !found.in_grace) {
      await client.query("update sessions set revoked_at = now() where id = $1", [
        found.session_id,
      ]);
      await client.query(
        "insert into auth_events (user_id, type) values ($1, 'refresh_token_reused')",
        [found.user_id],
      );
      return null;
    }

    const accessToken = await signAccessToken(found.user_id, found.session_id);
    if (found.used) return { accessToken, expiresAt: found.expires_at };

    await client.query(
      "update refresh_tokens set used_at = clock_timestamp() where token_hash = $1",
      [hash],
    );
    return {
      accessToken,
      refreshToken: await addRefreshToken(client, found.session_id),
      expiresAt: found.expires_at,
    };
  });
}

export async function revokeSession(sessionId: string) {
  await db().query(
    "update sessions set revoked_at = now() where id = $1 and revoked_at is null",
    [sessionId],
  );
}

export async function revokeAllSessions(userId: string, client: PoolClient | null = null) {
  await (client ?? db()).query(
    "update sessions set revoked_at = now() where user_id = $1 and revoked_at is null",
    [userId],
  );
}
