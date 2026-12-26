import type { StaticImageData } from "next/image";
import blockPrint from "@/assets/photos/block-print.webp";
import bangle from "@/assets/photos/piece-bangle.webp";
import earrings from "@/assets/photos/piece-earrings.webp";
import heels from "@/assets/photos/piece-heels.webp";
import jacket from "@/assets/photos/piece-jacket.webp";
import juttis from "@/assets/photos/piece-juttis.webp";
import kurta from "@/assets/photos/piece-kurta.webp";
import lilacKurta from "@/assets/photos/piece-lilac-kurta.webp";
import pants from "@/assets/photos/piece-pants.webp";
import watch from "@/assets/photos/piece-watch.webp";
import saree from "@/assets/photos/saree.webp";
import streetJacket from "@/assets/photos/street-jacket.webp";
import { blockPrintOutlines, sareeOutlines, streetJacketOutlines } from "./outlines";

/* Example outfits for the welcome screens. The home page's close-ups are cut
   from the photo they are shown with. */

export type Piece = { name: string; image: StaticImageData };

/** Pieces in look.webp. `spot` is the marker's place, in percent of the photo. */
export const lookPieces: (Piece & { spot: { x: number; y: number }; side: "left" | "right" })[] =
  [
    { name: "Earrings", image: earrings, spot: { x: 61, y: 19 }, side: "right" },
    { name: "Kurta", image: kurta, spot: { x: 54, y: 37 }, side: "left" },
    { name: "Bangle", image: bangle, spot: { x: 75, y: 51.5 }, side: "right" },
    { name: "Pants", image: pants, spot: { x: 43, y: 69 }, side: "left" },
    { name: "Heels", image: heels, spot: { x: 69, y: 87 }, side: "right" },
  ];

/** Pieces in kurta-jacket.webp. */
export const kurtaPieces: Piece[] = [
  { name: "Nehru jacket", image: jacket },
  { name: "Lilac kurta", image: lilacKurta },
  { name: "Watch", image: watch },
  { name: "Juttis", image: juttis },
];

export type Look = {
  photo: StaticImageData;
  pieces: {
    name: string;
    /** The garment's edge in the photo, from outlines.ts. */
    outline: string;
  }[];
};

/** The sign-in panel's outfits. */
export const signInLooks = {
  blockPrint: {
    photo: blockPrint,
    pieces: [
      { name: "Top", outline: blockPrintOutlines.top },
      { name: "Palazzos", outline: blockPrintOutlines.palazzos },
      { name: "Handbag", outline: blockPrintOutlines.handbag },
      { name: "Bangles", outline: blockPrintOutlines.bangles },
    ],
  },
  saree: {
    photo: saree,
    pieces: [
      { name: "Blouse", outline: sareeOutlines.blouse },
      { name: "Saree", outline: sareeOutlines.saree },
      { name: "Bangle", outline: sareeOutlines.bangle },
      { name: "Heels", outline: sareeOutlines.heels },
    ],
  },
  streetJacket: {
    photo: streetJacket,
    pieces: [
      { name: "Jacket", outline: streetJacketOutlines.jacket },
      { name: "Cargo pants", outline: streetJacketOutlines.pants },
      { name: "Crop top", outline: streetJacketOutlines.top },
      { name: "Sneakers", outline: streetJacketOutlines.sneakers },
    ],
  },
} satisfies Record<string, Look>;
