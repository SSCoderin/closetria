import type { Metadata } from "next";
import Link from "next/link";
import { resendConfirmation, signOut, signOutEverywhere } from "@/app/(auth)/actions";
import { ActionForm } from "@/components/auth/action-form";
import { Badge, Button, buttonStyle, Card, Logo } from "@/components/ui";
import { questionOrder, questions, stepPath } from "@/lib/onboarding";
import { requireUser } from "@/lib/server/auth";
import { getAnswers } from "@/lib/server/preferences";

export const metadata: Metadata = { title: "Your account | Closetria" };

export default async function AccountPage() {
  const user = await requireUser("/account");
  const answers = await getAnswers(user.id);
  const methods = [user.hasGoogle && "Google", user.hasPassword && "email and password"];

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-5 pt-5 pb-14 sm:px-8 sm:pt-8">
      <header className="flex items-center justify-between">
        <Link href="/" className="rounded-sm">
          <Logo />
        </Link>
        <form action={signOut}>
          <Button type="submit" variant="glass" size="sm">
            Sign out
          </Button>
        </form>
      </header>

      <main className="mt-12 flex flex-col gap-6">
        <h1 className="text-large-title wrap-anywhere">Hi, {user.name}</h1>

        <Card>
          <h2 className="text-title-3">Your style</h2>
          <dl className="mt-3 divide-y divide-line">
            {questionOrder.map((question) => {
              const { name } = questions[question];
              const labels: Record<string, string> = questions[question].choices;
              return (
                <div key={question} className="flex items-center gap-4 py-4">
                  <dt className="w-24 shrink-0 text-subhead font-medium">{name}</dt>
                  <dd className="flex flex-1 flex-wrap gap-2">
                    {answers[question].length ? (
                      answers[question].map((id) => (
                        <Badge key={id} tone="brand">
                          {labels[id] ?? id}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-subhead text-ink-muted">Not chosen yet</span>
                    )}
                  </dd>
                  <dd>
                    <Link
                      href={stepPath(question)}
                      aria-label={`Edit ${name.toLowerCase()}`}
                      className={buttonStyle({ variant: "soft", size: "sm" })}
                    >
                      {answers[question].length ? "Edit" : "Choose"}
                    </Link>
                  </dd>
                </div>
              );
            })}
          </dl>
        </Card>

        <Card>
          <h2 className="text-title-3">Sign-in and security</h2>
          <p className="mt-3 flex flex-wrap items-center gap-2 wrap-anywhere">
            {user.email}
            <Badge tone={user.emailConfirmed ? "success" : "accent"}>
              {user.emailConfirmed ? "Confirmed" : "Not confirmed"}
            </Badge>
          </p>
          <p className="mt-1 text-subhead text-ink-muted">
            You sign in with {methods.filter(Boolean).join(" or ")}.
          </p>
          {!user.emailConfirmed && (
            <ActionForm
              action={resendConfirmation}
              submit="Send confirmation email"
              variant="soft"
              className="mt-5"
            />
          )}
          <form action={signOutEverywhere} className="mt-5">
            <Button type="submit" variant="danger">
              Sign out on all devices
            </Button>
          </form>
        </Card>
      </main>
    </div>
  );
}
