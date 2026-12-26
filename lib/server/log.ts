import "server-only";

/** Logs what failed, but only the message: full error objects from the
    database and Google can contain people's emails and names. */
export function logError(what: string, error: unknown) {
  const { name, message, code } = error as { name?: string; message?: string; code?: string };
  const safe = name === "ZodError" ? "unexpected data" : message;
  console.error(`${what}: ${name ?? "Error"}${code ? ` ${code}` : ""}: ${safe}`);
}
