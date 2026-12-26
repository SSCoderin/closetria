import Link from "next/link";
import { buttonStyle } from "./button";
import { ChevronLeftIcon } from "./icons";

export function BackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-label="Back"
      className={buttonStyle({ variant: "glass", iconOnly: true })}
    >
      <ChevronLeftIcon className="size-5" />
    </Link>
  );
}
