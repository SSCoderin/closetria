import { useId, type ComponentProps } from "react";
import { cx } from "./cx";

/** One choice from a few. Built on radio inputs, so arrow keys work. */
export function SegmentedControl({
  label,
  options,
  name,
  className,
  ...props
}: {
  /** Read by screen readers; not shown. */
  label: string;
  options: { value: string; label: string }[];
  name?: string;
  defaultValue?: string;
  value?: string;
  className?: string;
} & Pick<ComponentProps<"input">, "onChange" | "disabled">) {
  const generatedName = useId();
  const { value, defaultValue, ...inputProps } = props;

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cx("inline-flex rounded-full bg-fill p-1", className)}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="flex h-control-sm flex-1 cursor-pointer items-center justify-center rounded-full px-4 text-subhead font-medium whitespace-nowrap text-ink transition-colors has-checked:bg-segment has-checked:shadow-low has-focus-visible:outline-3 has-focus-visible:outline-brand-text has-disabled:cursor-not-allowed has-disabled:opacity-45"
        >
          <input
            type="radio"
            className="sr-only"
            name={name ?? generatedName}
            value={option.value}
            {...(value !== undefined
              ? { checked: value === option.value }
              : { defaultChecked: defaultValue === option.value })}
            {...inputProps}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
