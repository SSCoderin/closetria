import type { CSSProperties, ReactNode } from "react";
import { Badge, Handwritten, SearchIcon, SparkleIcon, TagIcon } from "@/components/ui";

/* Dotted lines from a garment to its label. Drawn on a stage 100 wide and 125
   high, so x is in percent and y is in percent times 1.25. */
const pointers = [
  { turn: 1, spot: [57.2, 22.25], line: "H70" }, // block-print top
  { turn: 0, spot: [24.1, 73.9], line: "V81.9H27" }, // jacket hem
  { turn: 2, spot: [81.3, 57.5], line: "H87V42" }, // saree blouse
];

const vars = (values: Record<string, number>) => values as CSSProperties;

function Label({
  className,
  turn,
  children,
}: {
  className: string;
  /** The look it belongs to. It lights up when the spotlight is there. */
  turn?: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`arrive glass absolute whitespace-nowrap text-caption font-semibold ${className}`}
      style={vars({ "--order": 8 })}
    >
      {children}
      {turn !== undefined && (
        <span
          className="spotlit absolute inset-0 rounded-[inherit] border-2 border-brand"
          style={vars({ "--turn": turn })}
        />
      )}
    </div>
  );
}

/**
 * Glass labels over the sign-in looks: what the app finds in each photo.
 * An illustration, not working controls, so it is hidden from screen readers.
 * Goes inside the looks' stage and depends on where app/(auth)/layout.tsx puts them.
 */
export function LookCallouts() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 100 125" className="arrive absolute inset-0 size-full" style={vars({ "--order": 7 })}>
        {pointers.map(({ turn, spot: [x, y], line }) => (
          <g key={line}>
            <path
              d={`M${x} ${y}${line}`}
              strokeWidth={0.35}
              strokeDasharray="0 0.9"
              strokeLinecap="round"
              className="fill-none stroke-knob"
            />
            <circle
              cx={x}
              cy={y}
              r={1.6}
              className="spotlit fill-brand"
              style={vars({ "--turn": turn })}
            />
            <circle cx={x} cy={y} r={0.75} className="fill-knob" />
          </g>
        ))}
      </svg>

      <Label className="top-[9%] left-[2%] hidden w-[41%] rounded-lg p-2 @min-[35rem]:block">
        <p className="flex items-center gap-2 rounded-full bg-fill px-3 py-2 font-medium">
          <SearchIcon className="size-4 shrink-0" />
          <span className="truncate">Search by occasion, color or vibe…</span>
        </p>
        <p className="mt-2 flex gap-1.5">
          <Badge>Ethnic</Badge>
          <Badge>Streetwear</Badge>
          <span className="hidden @min-[44rem]:block">
            <Badge>Evening</Badge>
          </span>
          <Badge className="gap-1">
            <SparkleIcon className="size-3" />
            AI
          </Badge>
        </p>
      </Label>

      <Label turn={1} className="top-[17.8%] right-[2%] -translate-y-1/2 rounded-md px-3 py-2.5 @min-[35rem]:w-[28%]">
        <p className="@min-[40rem]:text-footnote">Floral co-ord set</p>
        <p className="mt-1.5 flex items-center justify-between gap-2 font-medium">
          <span className="flex gap-1">
            {["bg-look-navy", "bg-look-terracotta", "bg-look-sand"].map((color) => (
              <span key={color} className={`swatch size-3.5 rounded-full ${color}`} />
            ))}
          </span>
          98% match
        </p>
      </Label>

      <Label turn={0} className="top-[65.5%] left-[27%] flex -translate-y-1/2 items-center gap-1.5 rounded-full px-3 py-1.5">
        <TagIcon className="size-3.5" />
        Boho jacket
      </Label>

      <Label turn={2} className="top-[33.6%] right-[2%] flex -translate-y-1/2 items-center gap-1.5 rounded-full px-3 py-1.5">
        <TagIcon className="size-3.5" />
        Crimson blouse
      </Label>

      <Label className="top-[70.5%] right-[32%] flex items-center gap-2.5 rounded-full py-2 pr-5 pl-2">
        <span className="grid size-9 place-items-center rounded-full bg-brand text-on-brand">
          <SparkleIcon className="size-4.5" />
        </span>
        <span>
          <span className="block text-footnote font-bold">Outfit analysis</span>
          <span className="flex items-center gap-1.5 text-callout">
            <span className="size-2 rounded-full bg-success" />
            <Handwritten>active</Handwritten>
          </span>
        </span>
      </Label>
    </div>
  );
}
