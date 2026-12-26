"use client";

import Link from "next/link";
import { signIn, signUp, type AuthFormState } from "@/app/(auth)/actions";
import { buttonStyle, GoogleIcon, PasswordField, TextField } from "@/components/ui";
import { signInSchema, signUpSchema } from "@/lib/validation";
import { CheckedForm } from "./checked-form";
import { EmailField, NewPasswordField } from "./fields";

const forms = {
  "sign-up": {
    action: signUp,
    schema: signUpSchema,
    submit: "Create account",
    question: "Already a member?",
    other: { label: "Sign in", href: "/sign-in" },
  },
  "sign-in": {
    action: signIn,
    schema: signInSchema,
    submit: "Sign in",
    question: "New here?",
    other: { label: "Create an account", href: "/sign-up" },
  },
};

const linkStyle = "font-bold text-brand-text underline-offset-4 hover:underline";

export function AuthForm({
  mode,
  next,
  start,
}: {
  mode: keyof typeof forms;
  /** Page to open afterwards. */
  next?: string;
  /** A message to show first, such as a failed Google sign-in. */
  start?: AuthFormState;
}) {
  const { action, schema, submit, question, other } = forms[mode];
  const query = next ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <div>
      {/* A plain link: this leaves the site, so it must not be prefetched. */}
      <a
        href={`/api/auth/google${query}`}
        className={`${buttonStyle({ variant: "glass", size: "lg" })} w-full`}
      >
        <GoogleIcon className="size-5" />
        Continue with Google
      </a>

      <div className="my-6 flex items-center gap-4 text-footnote text-ink-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or
      </div>

      <CheckedForm action={action} schema={schema} submit={submit} start={start}>
        {(state) => (
          <>
            {next && <input type="hidden" name="next" value={next} />}
            {mode === "sign-up" && (
              <TextField
                label="Name"
                name="name"
                autoComplete="name"
                maxLength={80}
                required
                defaultValue={state.values?.name}
                error={state.errors?.name?.[0]}
              />
            )}
            <EmailField state={state} />
            {mode === "sign-up" ? (
              <NewPasswordField state={state} label="Password" />
            ) : (
              <div>
                <PasswordField
                  label="Password"
                  name="password"
                  autoComplete="current-password"
                  maxLength={128}
                  required
                  error={state.errors?.password?.[0]}
                />
                <p className="mt-2 text-right text-subhead">
                  <Link href="/forgot-password" className={linkStyle}>
                    Forgot password?
                  </Link>
                </p>
              </div>
            )}
          </>
        )}
      </CheckedForm>

      <p className="mt-7 text-center text-subhead text-ink-muted">
        {question}{" "}
        <Link href={`${other.href}${query}`} className={linkStyle}>
          {other.label}
        </Link>
      </p>
    </div>
  );
}
