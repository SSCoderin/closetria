"use client";

import { chooseNewPassword, requestPasswordReset } from "@/app/(auth)/actions";
import { forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation";
import { CheckedForm } from "./checked-form";
import { EmailField, NewPasswordField } from "./fields";

export function ForgotPasswordForm() {
  return (
    <CheckedForm
      action={requestPasswordReset}
      schema={forgotPasswordSchema}
      submit="Send reset link"
    >
      {(state) => <EmailField state={state} />}
    </CheckedForm>
  );
}

export function NewPasswordForm({ token }: { token: string }) {
  return (
    <CheckedForm
      action={chooseNewPassword}
      schema={resetPasswordSchema}
      submit="Save new password"
    >
      {(state) => (
        <>
          <input type="hidden" name="token" value={token} />
          <NewPasswordField state={state} label="New password" />
        </>
      )}
    </CheckedForm>
  );
}
