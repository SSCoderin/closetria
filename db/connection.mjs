/** Connection settings, shared by the app and the migration script.
 *  Any database that is not on this computer must use verified TLS.
 *  @param {{ DB_HOST?: string, DB_PORT?: string | number, DB_USER?: string, DB_PASSWORD?: string, DB_NAME?: string }} env */
export function connectionOptions({ DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME }) {
  const isLocal = ["localhost", "127.0.0.1", "::1"].includes(DB_HOST ?? "");
  return {
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    ssl: isLocal ? false : { rejectUnauthorized: true },
  };
}
