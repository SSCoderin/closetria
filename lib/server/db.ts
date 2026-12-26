import "server-only";
import { Pool, type PoolClient } from "pg";
import { connectionOptions } from "@/db/connection.mjs";
import { env } from "./env";

const store = globalThis as typeof globalThis & { closetriaPool?: Pool };

export function db() {
  if (!store.closetriaPool) {
    store.closetriaPool = new Pool({
      ...connectionOptions(env()),
      max: 10,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 10_000,
    });
    // Without a listener, a dropped idle connection would crash the server.
    store.closetriaPool.on("error", (error) => {
      console.error("Database connection lost:", error.message);
    });
  }
  return store.closetriaPool;
}

export async function transaction<T>(work: (client: PoolClient) => Promise<T>) {
  const client = await db().connect();
  try {
    await client.query("begin");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
