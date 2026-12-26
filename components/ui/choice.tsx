import Image, { type StaticImageData } from "next/image";
import { CheckIcon } from "./icons";
import { cx } from "./cx";

/** A photo or a colour that can be ticked. A real checkbox, so keyboards work. */
export function Choice({
  label,
  checked,
  onChange,
  ...look
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
} & (
  | { image: StaticImageData }
  /** A CSS colour, normally a var() from tokens.css. */
  | { color: string }
)) {
  const isPhoto = "image" in look;

  return (
    <label className="group pressable flex flex-col items-center gap-2 text-callout font-medium text-ink">
      <span
        className={cx(
          "relative block ring-brand ring-offset-3 ring-offset-canvas transition-shadow group-has-checked:ring-3 group-has-focus-visible:outline-3 group-has-focus-visible:outline-offset-6 group-has-focus-visible:outline-brand-text",
          isPhoto ? "aspect-4/5 w-full rounded-lg" : "size-20 rounded-full sm:size-24",
        )}
      >
        <input
          type="checkbox"
          className="sr-only"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {isPhoto ? (
          <Image
            src={look.image}
            alt=""
            sizes="(min-width: 48rem) 15rem, 50vw"
            loading="eager"
            className="size-full rounded-[inherit] object-cover"
          />
        ) : (
          <span
            className="swatch block size-full rounded-[inherit]"
            style={{ backgroundColor: look.color }}
          />
        )}
        <span
          className={cx(
            "glass-brand absolute grid size-7 scale-50 place-items-center rounded-full text-on-brand opacity-0 transition group-has-checked:scale-100 group-has-checked:opacity-100",
            isPhoto ? "top-2.5 right-2.5" : "-top-0.5 -right-0.5",
          )}
        >
          <CheckIcon className="size-4" />
        </span>
      </span>
      {label}
    </label>
  );
}
