import type { ComponentProps } from "react";
import { cx } from "./cx";

const tones = {
  neutral: "bg-fill text-ink",
  brand: "bg-brand-soft text-brand-text",
  accent: "bg-accent text-on-accent",
  success: "bg-success/12 text-success",
  danger: "bg-danger/12 text-danger",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: { tone?: keyof typeof tones } & ComponentProps<"span">) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-caption font-medium",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
