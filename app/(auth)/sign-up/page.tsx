import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { AuthHeading } from "@/components/auth/auth-heading";
import { Handwritten } from "@/components/ui";
import { getCurrentUser } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Create your account | Closetria" };

export default async function SignUpPage() {
  if (await getCurrentUser()) redirect("/account");

  return (
    <>
      <AuthHeading title={<>Create your <Handwritten underline>account</Handwritten></>} text="Start finding new looks in clothes you own." />
      <AuthForm mode="sign-up" />
    </>
  );
}
