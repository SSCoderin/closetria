"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import type { AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui";
import { FormMessage } from "./form-message";

/** A form checked in the browser with the same rules the server uses. */
export function CheckedForm({
  action,
  schema,
  submit,
  start = {},
  children,
}: {
  action: (previous: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  schema: z.ZodType;
  submit: string;
  /** A message to show before anything is sent. */
  start?: AuthFormState;
  /** The fields, given any errors and what was typed before. */
  children: (state: AuthFormState) => ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, start);
  const [browserErrors, setBrowserErrors] = useState<AuthFormState["errors"]>();
  const form = useRef<HTMLFormElement>(null);
  const errors = browserErrors ?? state.errors;

  // Take people straight to the first box that needs attention.
  useEffect(() => {
    if (errors) form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [errors]);

  function check(event: FormEvent<HTMLFormElement>) {
    const result = schema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.success) event.preventDefault();
    setBrowserErrors(result.success ? undefined : z.flattenError(result.error).fieldErrors);
  }

  return (
    <form
      ref={form}
      action={formAction}
      onSubmit={check}
      noValidate
      className="flex flex-col gap-5"
    >
      {!browserErrors && <FormMessage state={state} />}
      {children({ ...state, errors })}
      <Button type="submit" size="lg" disabled={pending} className="mt-1 w-full">
        {pending ? "One moment…" : submit}
      </Button>
    </form>
  );
}
