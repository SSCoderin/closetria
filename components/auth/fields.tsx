import type { AuthFormState } from "@/app/(auth)/actions";
import { PasswordField, TextField } from "@/components/ui";
import { passwordRule } from "@/lib/validation";

export function EmailField({ state }: { state: AuthFormState }) {
  return (
    <TextField
      label="Email"
      name="email"
      type="email"
      autoComplete="email"
      maxLength={254}
      required
      defaultValue={state.values?.email}
      error={state.errors?.email?.[0]}
    />
  );
}

export function NewPasswordField({ state, label }: { state: AuthFormState; label: string }) {
  return (
    <PasswordField
      label={label}
      name="password"
      autoComplete="new-password"
      maxLength={128}
      required
      hint={passwordRule}
      error={state.errors?.password?.[0]}
    />
  );
}
