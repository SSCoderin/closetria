import { z } from "zod";

/* Shared by the forms and the server, so both apply the same rules.
   The browser check is for convenience; the server check is the real one. */

const email = z
  .string("Enter your email address.")
  .trim()
  .toLowerCase()
  .max(254, "Enter a shorter email address.")
  .pipe(z.email("Enter a full email address, like name@example.com."));

export const passwordRule = "At least 10 characters.";

const commonPasswords =
  /^(password|passw0rd|qwerty|qwertyuiop|letmein|welcome|iloveyou|admin|abc|closetria)[\W\d_]*$|^(\d)\2+$|^(0?123456789\d*|9876543210)$/i;

const newPassword = z
  .string("Choose a password.")
  .min(10, "Use at least 10 characters.")
  .max(128, "Use 128 characters or fewer.")
  .refine((value) => !commonPasswords.test(value) && new Set(value).size > 4, {
    error: "This password is too easy to guess. Try a few random words.",
  });

export const passwordUsesEmail = "Don’t use your email address as your password.";

export const usesEmail = (password: string, address: string) =>
  password.toLowerCase().includes(address) ||
  password.toLowerCase() === address.split("@")[0];

export const signUpSchema = z
  .object({
    name: z
      .string("Enter your name.")
      .trim()
      .min(1, "Enter your name.")
      .max(80, "Use 80 characters or fewer.")
      .regex(/^\P{C}*$/u, "Remove any special control characters."),
    email,
    password: newPassword,
  })
  .refine(({ email, password }) => !usesEmail(password, email), {
    path: ["password"],
    error: passwordUsesEmail,
  });

export const forgotPasswordSchema = z.object({ email });

export const linkToken = z.string().regex(/^[\w-]{43}$/);

export const resetPasswordSchema = z.object({ token: linkToken, password: newPassword });

export const signInSchema = z.object({
  email,
  password: z
    .string("Enter your password.")
    .min(1, "Enter your password.")
    .max(128, "That password is too long."),
});

/** Allows only paths on this site, so links can't send people elsewhere. */
export function safePath(value: unknown, fallback: string) {
  if (typeof value !== "string" || !/^\/(?![/\\])[\w\-./]*$/.test(value)) return fallback;
  return value.startsWith("/api/") ? fallback : value;
}
