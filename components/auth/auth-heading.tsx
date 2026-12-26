import type { ReactNode } from "react";

export function AuthHeading({
  title,
  text,
}: {
  /** Put one word or phrase in <Handwritten> as the accent. */
  title: ReactNode;
  text: string;
}) {
  return (
    <div className="mb-8">
      <h1 className="text-headline text-balance">{title}</h1>
      <p className="mt-4 wrap-anywhere text-ink-muted">{text}</p>
    </div>
  );
}
