import type { ComponentProps } from "react";
import { cx } from "./cx";

const variants = {
  primary: "glass-brand text-on-brand",
  glass: "glass text-ink",
  soft: "bg-brand-soft text-brand-text",
  plain: "text-brand-text hover:bg-fill",
  danger: "glass text-danger",
};

const sizes = {
  sm: "h-control-sm px-4 text-subhead",
  md: "h-control-md px-5 text-body",
  lg: "h-control-lg px-7 text-body",
};

type ButtonStyle = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Makes a square for a single icon. Also pass an aria-label. */
  iconOnly?: boolean;
};

/** Button styling for other elements, such as <Link className={buttonStyle()}>. */
export function buttonStyle({
  variant = "primary",
  size = "md",
  iconOnly = false,
}: ButtonStyle = {}) {
  return cx(
    "pressable inline-flex shrink-0 items-center justify-center gap-2 rounded-button font-semibold whitespace-nowrap select-none",
    variants[variant],
    sizes[size],
    iconOnly && "aspect-square px-0!",
  );
}

export function Button({
  variant,
  size,
  iconOnly,
  className,
  type = "button",
  ...props
}: ButtonStyle & ComponentProps<"button">) {
  return (
    <button
      type={type}
      className={cx(buttonStyle({ variant, size, iconOnly }), className)}
      {...props}
    />
  );
}
