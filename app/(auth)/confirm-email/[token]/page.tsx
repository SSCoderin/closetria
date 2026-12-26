import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { confirmMyEmail } from "@/app/(auth)/actions";
import { ActionForm } from "@/components/auth/action-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Handwritten } from "@/components/ui";
import { requireUser } from "@/lib/server/auth";
import { linkToken } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Confirm your email | Closetria",
  robots: { index: false },
};

/* Needs a signed-in person and a click. Otherwise someone could sign up with
   a stranger's address, and the stranger (or their email scanner) opening the
   link would approve that account. */
export default async function ConfirmEmailPage({
  params,
}: PageProps<"/confirm-email/[token]">) {
  const token = linkToken.safeParse((await params).token);
  const user = await requireUser(
    token.success ? `/confirm-email/${token.data}` : "/account",
  );
  if (!token.success || user.emailConfirmed) redirect("/account");

  return (
    <>
      <AuthHeading title={<>Confirm your <Handwritten underline>email</Handwritten></>} text={`Is ${user.email} your email address?`} />
      <ActionForm
        action={confirmMyEmail.bind(null, token.data)}
        submit="Yes, confirm it"
        size="lg"
        className="w-full"
      />
    </>
  );
}
