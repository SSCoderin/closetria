"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-5 text-center">
      <h1 className="text-large-title">This page didn’t load</h1>
      <p className="text-ink-muted">The problem is on our side. Please try again.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
