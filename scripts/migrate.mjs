// Applies any new files in db/migrations, in order. Run: npm run db:migrate
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";
import { connectionOptions } from "../db/connection.mjs";

const client = new pg.Client(connectionOptions(process.env));
const folder = new URL("../db/migrations/", import.meta.url);

await client.connect();
try {
  await client.query("select pg_advisory_lock(727001)"); // one migration run at a time
  await client.query(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  const { rows } = await client.query("select name from schema_migrations");
  const applied = new Set(rows.map((row) => row.name));
  const files = (await readdir(folder)).filter((file) => file.endsWith(".sql")).sort();

  for (const file of files.filter((name) => !applied.has(name))) {
    await client.query("begin");
    try {
      await client.query(await readFile(new URL(file, folder), "utf8"));
      await client.query("insert into schema_migrations (name) values ($1)", [file]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw error;
    }
    console.log(`Applied ${file}`);
  }
  console.log("Database is up to date.");
} finally {
  await client.end();
}
