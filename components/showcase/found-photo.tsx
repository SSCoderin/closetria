import Image from "next/image";
import look from "@/assets/photos/look.webp";
import { CheckIcon } from "@/components/ui";
import { PieceTiles } from "./piece-tiles";
import { lookPieces } from "./pieces";

/** One outfit photo with its clothes marked, and the pieces lifted out below. */
export function FoundPhoto() {
  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative">
        <Image
          src={look}
          alt="A smiling woman in a printed kurta set with gold earrings, a gold bangle and beige heels"
          sizes="(min-width: 32rem) 28rem, 100vw"
          preload
          className="w-full rounded-xl shadow-high"
        />
        {lookPieces.map(({ name, spot, side }) => (
          <span
            key={name}
            aria-hidden
            className={`absolute flex size-0 items-center gap-2 ${side === "left" ? "flex-row-reverse" : ""}`}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          >
            <span className="-mx-2 size-4 shrink-0 rounded-full border-3 border-knob bg-brand shadow-high" />
            <span className="glass rounded-full px-3 py-1 text-footnote font-semibold">
              {name}
            </span>
          </span>
        ))}
      </div>
      <div className="glass relative mx-3 -mt-14 rounded-xl p-3 sm:mx-6 sm:p-4">
        <p className="mb-3 flex items-center gap-2 text-subhead font-bold">
          <span className="grid size-6 place-items-center rounded-full bg-brand text-on-brand">
            <CheckIcon className="size-3.5" />
          </span>
          {lookPieces.length} pieces from one photo
        </p>
        <PieceTiles pieces={lookPieces} sizes="6rem" className="grid-cols-5 gap-2 sm:gap-3" />
      </div>
    </div>
  );
}
