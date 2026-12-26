"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { firstStep } from "@/lib/onboarding";
import { getCurrentUser, requireUser, startSession } from "@/lib/server/auth";
import { clearSession } from "@/lib/server/cookies";
import { isEmailReady } from "@/lib/server/email";
import {
  confirmEmail,
  findPasswordReset,
  resetPassword,
  sendConfirmation,
  sendPasswordChanged,
  sendPasswordReset,
} from "@/lib/server/email-links";
import { allowAttempt, clearAttempts, clientIp, logEvent } from "@/lib/server/guard";
import { logError } from "@/lib/server/log";
import { checkPassword, hashPassword } from "@/lib/server/passwords";
import { revokeAllSessions, revokeSession } from "@/lib/server/sessions";
import { createUser, findLogin } from "@/lib/server/users";
import {
  forgotPasswordSchema,
  linkToken,
  passwordUsesEmail,
  resetPasswordSchema,
  safePath,
  signInSchema,
  signUpSchema,
  usesEmail,
} from "@/lib/validation";

export type AuthFormState = {
  /** Something went wrong. */
  message?: string;
  /** It worked, and this is what happens next. */
  done?: string;
  errors?: { name?: string[]; email?: string[]; password?: string[] };
  /** What was typed, so the form keeps it. Never the password. */
  values?: { name?: string; email?: string };
};

const tooMany = { message: "Too many attempts. Please wait a few minutes and try again." };

const noEmail = { message: "We can’t send email yet. Please try again later." };

/** Runs after the reply is sent, so its speed says nothing about the account. */
const inBackground = (what: string, work: () => Promise<void>) =>
  after(() => work().catch((error) => logError(what, error)));

const typed = (formData: FormData, field: string) => {
  const value = formData.get(field);
  return typeof value === "string" ? value.slice(0, 300) : undefined;
};

/**
 * Checks a form on the server, then runs `work` with the clean values.
 * `work` returns what to show on the form, or a path to go to when it is done.
 */
async function submit<Values>(
  formData: FormData,
  schema: z.ZodType<Values>,
  work: (values: Values, ip: string) => Promise<AuthFormState | string>,
): Promise<AuthFormState> {
  const values = { name: typed(formData, "name"), email: typed(formData, "email") };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { values, errors: z.flattenError(parsed.error).fieldErrors };
  }

  let result: AuthFormState | string;
  try {
    result = await work(parsed.data, await clientIp());
  } catch (error) {
    logError("Account form failed", error);
    result = { message: "Something went wrong on our side. Please try again." };
  }
  if (typeof result === "string") redirect(result);
  return { values, ...result };
}

export async function signUp(_previous: AuthFormState, formData: FormData) {
  return submit(formData, signUpSchema, async ({ name, email, password }, ip) => {
    if (!(await allowAttempt(`sign-up:${ip}`, 10, 60))) return tooMany;

    const userId = await createUser(name, email, await hashPassword(password));
    if (!userId) {
      return {
        errors: {
          email: ["We couldn’t create an account with this email. Try signing in instead."],
        },
      };
    }
    await startSession(userId);
    await logEvent("sign_up", userId, ip);
    if (isEmailReady()) {
      inBackground("Confirmation email failed", () => sendConfirmation(userId, email));
    }
    return firstStep;
  });
}

export async function signIn(_previous: AuthFormState, formData: FormData) {
  return submit(formData, signInSchema, async ({ email, password }, ip) => {
    const person = `sign-in:${email}:${ip}`;
    const allowed =
      (await allowAttempt(`sign-in-ip:${ip}`, 50, 15)) &&
      (await allowAttempt(person, 5, 15)) &&
      // Catches guesses at one account spread over many addresses.
      (await allowAttempt(`sign-in-email:${email}`, 100, 60));
    if (!allowed) return tooMany;

    const user = await findLogin(email);
    if (!(await checkPassword(user?.password_hash, password))) {
      await logEvent("sign_in_failed", user?.id ?? null, ip);
      return { message: "That email and password don’t match." };
    }
    await clearAttempts(person);
    await startSession(user.id);
    await logEvent("sign_in", user.id, ip);
    return safePath(formData.get("next"), "/account");
  });
}

export async function signOut() {
  const user = await getCurrentUser();
  if (user) await revokeSession(user.sessionId);
  clearSession(await cookies());
  redirect("/");
}

export async function signOutEverywhere() {
  const user = await getCurrentUser();
  if (user) await revokeAllSessions(user.id);
  clearSession(await cookies());
  redirect("/sign-in");
}

export async function requestPasswordReset(_previous: AuthFormState, formData: FormData) {
  return submit(formData, forgotPasswordSchema, async ({ email }, ip) => {
    if (!isEmailReady()) return noEmail;
    if (!(await allowAttempt(`forgot-ip:${ip}`, 10, 60))) return tooMany;

    // Past this limit the reply stays the same, but no more email is sent.
    if (await allowAttempt(`forgot-email:${email}`, 3, 60)) {
      inBackground("Password reset email failed", () => sendPasswordReset(email));
    }
    return {
      done: "If there’s an account with that email, a reset link is on its way. It works for 30 minutes.",
    };
  });
}

export async function chooseNewPassword(_previous: AuthFormState, formData: FormData) {
  return submit(formData, resetPasswordSchema, async ({ token, password }, ip) => {
    if (!(await allowAttempt(`reset:${ip}`, 20, 60))) return tooMany;

    const expired = { message: "This link has expired or was already used. Ask for a new one." };
    const account = await findPasswordReset(token);
    if (!account) return expired;
    if (usesEmail(password, account.email)) {
      return { errors: { password: [passwordUsesEmail] } };
    }

    const userId = await resetPassword(token, await hashPassword(password));
    if (!userId) return expired;
    await logEvent("password_reset", userId, ip);
    await clearAttempts(`sign-in:${account.email}:${ip}`);
    inBackground("Password changed email failed", () => sendPasswordChanged(account.email));
    clearSession(await cookies());
    return "/sign-in?notice=password-changed";
  });
}

export async function resendConfirmation(): Promise<AuthFormState> {
  const user = await requireUser("/account");
  if (user.emailConfirmed) return { done: "Your email is already confirmed." };
  if (!isEmailReady()) return noEmail;
  try {
    if (!(await allowAttempt(`confirm:${user.id}`, 3, 60))) return tooMany;
    await sendConfirmation(user.id, user.email);
    return { done: "Sent. Check your inbox, and your spam folder too." };
  } catch (error) {
    logError("Confirmation email failed", error);
    return { message: "We couldn’t send that email. Please try again." };
  }
}

export async function confirmMyEmail(
  token: string,
  _previous: AuthFormState,
): Promise<AuthFormState> {
  const user = await requireUser("/account");
  const link = linkToken.safeParse(token);
  if (!link.success || !(await confirmEmail(user.id, link.data))) {
    return {
      message:
        "This link has expired, was already used, or is for a different account. You can send a new one from your account.",
    };
  }
  await logEvent("email_confirmed", user.id, await clientIp());
  redirect("/account");
}
