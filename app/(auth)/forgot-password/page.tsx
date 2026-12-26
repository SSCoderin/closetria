import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { ForgotPasswordForm } from "@/components/auth/password-forms";
import { buttonStyle, Handwritten } from "@/components/ui";

export const metadata: Metadata = { title: "Forgot password | Closetria" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading
        title={<>Forgot your <Handwritten underline>password?</Handwritten></>}
        text="Enter your email and we’ll send you a link to choose a new one."
      />
      <ForgotPasswordForm />
      <Link href="/sign-in" className={`${buttonStyle({ variant: "plain" })} mt-4`}>
        Back to sign in
      </Link>
    </>
  );
}
