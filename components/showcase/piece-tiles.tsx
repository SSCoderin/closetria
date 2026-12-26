import Image from "next/image";
import type { Piece } from "./pieces";

/** Close-ups of clothes with their names. The caller sets the columns. */
export function PieceTiles({
  pieces,
  sizes,
  className,
}: {
  pieces: Piece[];
  /** How wide one tile is on screen. */
  sizes: string;
  className: string;
}) {
  return (
    <ul className={`grid ${className}`}>
      {pieces.map(({ name, image }) => (
        <li key={name} className="text-center text-caption font-medium">
          <Image
            src={image}
            alt=""
            sizes={sizes}
            className="mb-1.5 aspect-square w-full rounded-md object-cover"
          />
          {name}
        </li>
      ))}
    </ul>
  );
}
