import { cx } from "./cx";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx("font-logo text-title-1 text-brand-text italic", className)}>
      Closetria
    </span>
  );
}
