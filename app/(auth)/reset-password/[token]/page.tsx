import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-heading";
import { NewPasswordForm } from "@/components/auth/password-forms";
import { buttonStyle, Handwritten } from "@/components/ui";
import { findPasswordReset } from "@/lib/server/email-links";
import { linkToken } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Choose a new password | Closetria",
  robots: { index: false },
};

export default async function ResetPasswordPage({
  params,
}: PageProps<"/reset-password/[token]">) {
  const token = linkToken.safeParse((await params).token);
  const account = token.success && (await findPasswordReset(token.data));

  if (!account) {
    return (
      <>
        <AuthHeading
          title="This link doesn’t work"
          text="It has expired or was already used. You can ask for a new one."
        />
        <Link href="/forgot-password" className={buttonStyle({ size: "lg" })}>
          Send a new link
        </Link>
      </>
    );
  }
  return (
    <>
      <AuthHeading title={<>Choose a new <Handwritten underline>password</Handwritten></>} text={`For ${account.email}`} />
      <NewPasswordForm token={token.data!} />
    </>
  );
}
