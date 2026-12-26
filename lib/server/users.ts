import "server-only";
import { db, transaction } from "./db";
import { revokeAllSessions } from "./sessions";

export async function findLogin(email: string) {
  const { rows } = await db().query<{ id: string; password_hash: string | null }>(
    "select id, password_hash from users where email = $1",
    [email],
  );
  return rows[0];
}

/** Null when the email already has an account. */
export async function createUser(name: string, email: string, passwordHash: string) {
  const { rows } = await db().query<{ id: string }>(
    `insert into users (name, email, password_hash) values ($1, $2, $3)
     on conflict (email) do nothing returning id`,
    [name, email, passwordHash],
  );
  return rows[0]?.id ?? null;
}

type GoogleProfile = { googleId: string; email: string; name: string };

/** Finds or creates the account for a Google profile with a verified email. */
export function signInWithGoogleProfile({ googleId, email, name }: GoogleProfile) {
  return transaction(async (client) => {
    const linked = await client.query<{ user_id: string }>(
      "select user_id from oauth_accounts where provider = 'google' and provider_user_id = $1",
      [googleId],
    );
    if (linked.rows[0]) return { userId: linked.rows[0].user_id, isNew: false };

    const created = await client.query<{ id: string }>(
      `insert into users (name, email, email_verified_at) values ($1, $2, now())
       on conflict (email) do nothing returning id`,
      [name, email],
    );
    let userId = created.rows[0]?.id;

    if (!userId) {
      const existing = await client.query<{ id: string; email_verified_at: Date | null }>(
        "select id, email_verified_at from users where email = $1 for update",
        [email],
      );
      userId = existing.rows[0].id;

      if (!existing.rows[0].email_verified_at) {
        /* Someone signed up with this address but never proved it was theirs.
           Google has now proved who owns it, so drop the unproven password
           and its sessions. Otherwise an attacker could register a victim's
           email first and keep access after the victim joins. */
        await client.query(
          "update users set password_hash = null, email_verified_at = now() where id = $1",
          [userId],
        );
        await revokeAllSessions(userId, client);
      }
    }

    const link = await client.query(
      `insert into oauth_accounts (provider, provider_user_id, user_id)
       values ('google', $1, $2) on conflict do nothing`,
      [googleId, userId],
    );
    // This account is already tied to a different Google identity.
    if (!link.rowCount) throw new Error("Google account could not be linked");

    return { userId, isNew: Boolean(created.rows[0]) };
  });
}
