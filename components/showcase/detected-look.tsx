import Image from "next/image";
import type { CSSProperties } from "react";
import type { Look } from "./pieces";

/**
 * An outfit photo. When the spotlight reaches it, the photo brightens and its
 * clothes are outlined one after another. Decorative.
 */
export function DetectedLook({
  look: { photo, pieces },
  sizes,
  order,
  turn,
  className,
}: {
  look: Look;
  sizes: string;
  /** 0 for the first look to slide in, then 1, 2… */
  order: number;
  /** When the spotlight reaches it: 0, 1 or 2. */
  turn: number;
  /** Place and width. The height follows the photo, so the outlines fit. */
  className: string;
}) {
  const vars = (values: Record<string, number>) => values as CSSProperties;
  const height = Math.round((1000 * photo.height) / photo.width);

  return (
    <div aria-hidden className={`arrive absolute ${className}`} style={vars({ "--order": order * 2, "--turn": turn })}>
      <div className="relative overflow-hidden rounded-xl shadow-high">
        <Image src={photo} alt="" sizes={sizes} loading="eager" className="w-full" />
        <div className="unlit absolute inset-0 bg-scrim" />
        <svg viewBox={`0 0 1000 ${height}`} className="spotlit absolute inset-0 size-full">
          {pieces.map(({ name, outline }, step) => (
            <path
              key={name}
              d={outline}
              pathLength={1}
              strokeWidth={6}
              strokeLinejoin="round"
              className="spotlit-line fill-none stroke-knob"
              style={vars({ "--step": step })}
            />
          ))}
        </svg>
      </div>
    </div>
  );
}
