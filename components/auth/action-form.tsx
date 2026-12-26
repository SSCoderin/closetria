"use client";

import { useActionState, type ComponentProps } from "react";
import type { AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui";
import { FormMessage } from "./form-message";

/** One button that runs a server action and shows the result. */
export function ActionForm({
  action,
  submit,
  className,
  ...button
}: {
  action: (previous: AuthFormState) => Promise<AuthFormState>;
  submit: string;
} & Pick<ComponentProps<typeof Button>, "variant" | "size" | "className">) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className={`flex flex-col items-start gap-4 ${className ?? ""}`}>
      <FormMessage state={state} />
      {!state.done && (
        <Button type="submit" disabled={pending} {...button}>
          {pending ? "One moment…" : submit}
        </Button>
      )}
    </form>
  );
}
