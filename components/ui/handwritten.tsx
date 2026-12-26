import type { ReactNode } from "react";
import { cx } from "./cx";

/** A handwritten phrase for one accent in a heading, or a short side note. */
export function Handwritten({
  underline = false,
  className,
  children,
}: {
  underline?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cx(
        "relative inline-block font-hand text-[1.15em] leading-none font-semibold tracking-normal text-brand-text",
        className,
      )}
    >
      {children}
      {underline && (
        <svg
          aria-hidden
          viewBox="0 0 300 12"
          preserveAspectRatio="none"
          className="absolute -bottom-2 left-0 h-2.5 w-full text-brand"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path d="M4 8C80 2 200 2 296 5M40 10c70-4 140-4 210-3" />
        </svg>
      )}
    </span>
  );
}
