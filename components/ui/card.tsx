import type { ComponentProps } from "react";
import { cx } from "./cx";

const materials = {
  solid: "bg-surface shadow-low",
  glass: "glass",
  cream: "bg-cream",
};

/** Use glass only over imagery or colour; on a plain page use solid. */
export function Card({
  material = "solid",
  className,
  ...props
}: { material?: keyof typeof materials } & ComponentProps<"div">) {
  return (
    <div
      className={cx("rounded-xl p-6 text-ink", materials[material], className)}
      {...props}
    />
  );
}
