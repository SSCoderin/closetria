import "server-only";
import { z } from "zod";

const optional = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

const schema = z
  .object({
    APP_URL: z.url().transform((value) => new URL(value).origin),
    DB_HOST: z.string().min(1),
    DB_PORT: z.coerce.number().int(),
    DB_USER: z.string().min(1),
    DB_PASSWORD: z.string(),
    DB_NAME: z.string().min(1),
    AUTH_ACCESS_SECRET: z.string().min(43),
    AUTH_REFRESH_SECRET: z.string().min(43),
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    RESEND_API_KEY: optional,
    EMAIL_FROM: optional,
    R2_ACCOUNT_ID: optional.pipe(z.string().regex(/^[a-f0-9]{32}$/).optional()),
    R2_ACCESS_KEY_ID: optional,
    R2_SECRET_ACCESS_KEY: optional,
    R2_BUCKET: optional.pipe(z.string().regex(/^[a-z0-9-]{3,63}$/).optional()),
  })
  .refine((env) => env.AUTH_ACCESS_SECRET !== env.AUTH_REFRESH_SECRET, {
    path: ["AUTH_REFRESH_SECRET"],
  })
  .refine(
    (env) =>
      env.APP_URL.startsWith("https://") ||
      ["localhost", "127.0.0.1"].includes(new URL(env.APP_URL).hostname),
    { path: ["APP_URL"] },
  );

let cached: z.infer<typeof schema> | undefined;

/** Checked settings. Names the bad ones, never their values. */
export function env() {
  if (!cached) {
    const result = schema.safeParse(process.env);
    if (!result.success) {
      const names = [...new Set(result.error.issues.map((issue) => issue.path[0]))];
      throw new Error(`Missing or invalid settings in .env: ${names.join(", ")}`);
    }
    cached = result.data;
  }
  return cached;
}

export const isHttps = () => env().APP_URL.startsWith("https://");
