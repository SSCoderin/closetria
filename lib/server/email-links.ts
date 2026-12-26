import "server-only";
import { db, transaction } from "./db";
import { sendEmail } from "./email";
import { revokeAllSessions } from "./sessions";
import { keyedHash, randomToken } from "./tokens";

type Purpose = "confirm_email" | "reset_password";

const lifetimeMinutes: Record<Purpose, number> = {
  confirm_email: 24 * 60,
  reset_password: 30,
};

// Including the purpose stops one kind of link from working as the other.
const hashLink = (purpose: Purpose, token: string) => keyedHash(`${purpose}:${token}`);

async function createLink(userId: string, purpose: Purpose) {
  const token = randomToken();
  await db().query("delete from email_links where expires_at < now()");
  await db().query(
    `insert into email_links (user_id, purpose, token_hash, expires_at)
     values ($1, $2, $3, now() + make_interval(mins => $4))
     on conflict (user_id, purpose) do update
       set token_hash = excluded.token_hash, expires_at = excluded.expires_at`,
    [userId, purpose, hashLink(purpose, token), lifetimeMinutes[purpose]],
  );
  return token;
}

export async function sendConfirmation(userId: string, email: string) {
  const token = await createLink(userId, "confirm_email");
  await sendEmail({
    to: email,
    subject: "Confirm your email",
    lines: [
      "Confirm this is your email address so you can always get back into your Closetria account.",
      "This link works for 24 hours. If you didn’t create an account, you can ignore this email.",
    ],
    link: { label: "Confirm email", path: `/confirm-email/${token}` },
  });
}

/** Does nothing when there is no such account. Never tell the visitor which. */
export async function sendPasswordReset(email: string) {
  const { rows } = await db().query<{ id: string }>("select id from users where email = $1", [
    email,
  ]);
  if (!rows[0]) return;
  const token = await createLink(rows[0].id, "reset_password");
  await sendEmail({
    to: email,
    subject: "Reset your password",
    lines: [
      "Use the button below to choose a new password for Closetria.",
      "This link works once, for 30 minutes. If you didn’t ask for it, you can ignore this email and your password won’t change.",
    ],
    link: { label: "Choose a new password", path: `/reset-password/${token}` },
  });
}

export const sendPasswordChanged = (email: string) =>
  sendEmail({
    to: email,
    subject: "Your password was changed",
    lines: [
      "The password for your Closetria account was just changed, and every device was signed out.",
      "If this wasn’t you, reset your password now.",
    ],
    link: { label: "Reset password", path: "/forgot-password" },
  });

/** The account a live reset link belongs to. Does not use the link up. */
export async function findPasswordReset(token: string) {
  const { rows } = await db().query<{ email: string }>(
    `select u.email from email_links l join users u on u.id = l.user_id
     where l.token_hash = $1 and l.purpose = 'reset_password' and l.expires_at > now()`,
    [hashLink("reset_password", token)],
  );
  return rows[0] ?? null;
}

/** Uses up the link. Returns the person, or null if it no longer works. */
export function resetPassword(token: string, passwordHash: string) {
  return transaction(async (client) => {
    const used = await client.query<{ user_id: string }>(
      `delete from email_links
       where token_hash = $1 and purpose = 'reset_password' and expires_at > now()
       returning user_id`,
      [hashLink("reset_password", token)],
    );
    const userId = used.rows[0]?.user_id;
    if (!userId) return null;

    // Opening the link also proves the email address is theirs.
    await client.query(
      `update users set password_hash = $2, email_verified_at = coalesce(email_verified_at, now())
       where id = $1`,
      [userId, passwordHash],
    );
    await client.query("delete from email_links where user_id = $1", [userId]);
    await revokeAllSessions(userId, client);
    return userId;
  });
}

/** Works only for the account that is signed in. */
export function confirmEmail(userId: string, token: string) {
  return transaction(async (client) => {
    const used = await client.query(
      `delete from email_links
       where token_hash = $1 and purpose = 'confirm_email' and user_id = $2 and expires_at > now()`,
      [hashLink("confirm_email", token), userId],
    );
    if (!used.rowCount) return false;
    await client.query("update users set email_verified_at = now() where id = $1", [userId]);
    return true;
  });
}
