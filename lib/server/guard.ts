import "server-only";
import { headers } from "next/headers";
import { db } from "./db";
import { keyedHash } from "./tokens";

/** The visitor's address, as reported by the reverse proxy nearest to us.
    Earlier entries in the header can be faked by the visitor. */
export async function clientIp() {
  const forwarded = (await headers()).get("x-forwarded-for");
  return forwarded?.split(",").at(-1)?.trim() || "unknown";
}

/** Counts an attempt. False once there have been more than `limit`. */
export async function allowAttempt(name: string, limit: number, minutes: number) {
  const { rows } = await db().query<{ attempts: number }>(
    `insert into rate_limits as r (key, attempts, resets_at)
     values ($1, 1, now() + make_interval(mins => $2))
     on conflict (key) do update set
       attempts = case when r.resets_at < now() then 1 else r.attempts + 1 end,
       resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
     returning attempts`,
    [keyedHash(`limit:${name}`), minutes],
  );
  return rows[0].attempts <= limit;
}

export async function clearAttempts(name: string) {
  await db().query("delete from rate_limits where key = $1 or resets_at < now()", [
    keyedHash(`limit:${name}`),
  ]);
}

export async function logEvent(type: string, userId: string | null, ip: string) {
  await db().query("insert into auth_events (user_id, type, ip_hash) values ($1, $2, $3)", [
    userId,
    type,
    keyedHash(`ip:${ip}`),
  ]);
}
