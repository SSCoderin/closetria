import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Handwritten } from "@/components/ui";
import { getCurrentUser } from "@/lib/server/auth";
import { safePath } from "@/lib/validation";

export const metadata: Metadata = { title: "Sign in | Closetria" };

const errors: Record<string, string> = {
  google: "Google sign-in didn’t work. Please try again.",
  "google-setup": "Google sign-in isn’t available yet. Please use your email.",
};

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { next, error, notice } = await searchParams;
  const returnTo = safePath(next, "") || undefined;
  if (await getCurrentUser()) redirect(returnTo ?? "/account");

  return (
    <>
      <AuthHeading title={<>Welcome <Handwritten underline>back</Handwritten></>} text="Sign in to open your closet." />
      <AuthForm
        mode="sign-in"
        next={returnTo}
        start={{
          message: typeof error === "string" ? errors[error] : undefined,
          done:
            notice === "password-changed"
              ? "Your password is changed. Sign in with the new one."
              : undefined,
        }}
      />
    </>
  );
}
