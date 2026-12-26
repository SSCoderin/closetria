import { useId, type ComponentProps, type ReactNode } from "react";
import { cx } from "./cx";

export function TextField({
  label,
  hint,
  error,
  action,
  id,
  className,
  ...props
}: {
  label: string;
  hint?: string;
  error?: string;
  /** A small button inside the right edge of the box. */
  action?: ReactNode;
} & Omit<ComponentProps<"input">, "action">) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const message = error ?? hint;
  const messageId = `${inputId}-message`;

  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-subhead font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={cx(
            "h-control-md w-full rounded-md border bg-surface pl-4 text-body text-ink placeholder:text-ink-muted disabled:opacity-45",
            action ? "pr-12" : "pr-4",
            error ? "border-danger" : "border-control-line",
          )}
          {...props}
        />
        {action && <div className="absolute inset-y-0 right-0">{action}</div>}
      </div>
      {message && (
        <p
          id={messageId}
          className={cx("text-footnote", error ? "text-danger" : "text-ink-muted")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
