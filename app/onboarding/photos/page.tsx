import type { Metadata } from "next";
import Link from "next/link";
import { PhotoPicker } from "@/components/onboarding/photo-picker";
import { FoundPhoto } from "@/components/showcase/found-photo";
import { BackLink, buttonStyle, Logo } from "@/components/ui";
import { lastQuestionPath, photoStep } from "@/lib/onboarding";
import { requireUser } from "@/lib/server/auth";
import { listPhotos } from "@/lib/server/photos";

export const metadata: Metadata = { title: "Build your closet from photos | Closetria" };

export default async function Page() {
  const user = await requireUser(photoStep);
  const saved = await listPhotos(user.id);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pt-4 pb-10 sm:px-8 sm:pt-6">
      <header className="flex items-center gap-3">
        <BackLink href={lastQuestionPath} />
        <Logo />
      </header>
      <main className="grid flex-1 content-center items-center gap-8 pt-6 lg:grid-cols-2 lg:gap-16">
        <div className="sm:max-lg:text-center">
          <h1 className="text-display">Build your closet from photos</h1>
          <p className="mt-4 mb-8 max-w-md sm:max-lg:mx-auto text-ink-muted">
            Choose photos that show you and your outfit clearly. Good light and your whole look in the frame work best.
          </p>
          <PhotoPicker saved={saved} />
          <Link
            href="/account"
            className={`${buttonStyle({ variant: "plain" })} mt-4 w-full sm:w-auto`}
          >
            Go to my account
          </Link>
        </div>
        <FoundPhoto />
      </main>
    </div>
  );
}
