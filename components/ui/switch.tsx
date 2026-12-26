import type { ComponentProps } from "react";
import { cx } from "./cx";

export function Switch({
  label,
  className,
  ...props
}: { label: string } & Omit<ComponentProps<"input">, "type" | "role">) {
  return (
    <label
      className={cx(
        "flex min-h-control-md cursor-pointer items-center justify-between gap-4 text-body text-ink has-disabled:cursor-not-allowed has-disabled:opacity-45",
        className,
      )}
    >
      {label}
      <span className="relative inline-flex h-8 w-13 shrink-0">
        <input
          type="checkbox"
          role="switch"
          className="peer size-full cursor-[inherit] appearance-none rounded-full border border-control-line bg-fill transition-colors checked:border-brand-text checked:bg-brand"
          {...props}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute top-1 left-1 size-6 rounded-full bg-knob shadow-low transition-transform peer-checked:translate-x-5"
        />
      </span>
    </label>
  );
}
