import type { StaticImageData } from "next/image";
import active from "@/assets/photos/active.webp";
import boho from "@/assets/photos/boho.webp";
import breakfast from "@/assets/photos/breakfast.webp";
import casual from "@/assets/photos/casual.webp";
import classic from "@/assets/photos/classic.webp";
import dateNight from "@/assets/photos/date-night.webp";
import dinner from "@/assets/photos/dinner.webp";
import lunch from "@/assets/photos/lunch.webp";
import minimal from "@/assets/photos/minimal.webp";
import parties from "@/assets/photos/parties.webp";
import sporty from "@/assets/photos/sporty.webp";
import streetwear from "@/assets/photos/streetwear.webp";
import travel from "@/assets/photos/travel.webp";
import work from "@/assets/photos/work.webp";
import type { questions } from "@/lib/onboarding";

/** One photo per choice; TypeScript reports any that are missing. Colors have
    none: they show the matching --shade-… token from tokens.css. */
export const pictures: {
  [Q in Exclude<keyof typeof questions, "colors">]: Record<
    keyof (typeof questions)[Q]["choices"],
    StaticImageData
  >;
} = {
  styles: { casual, minimal, streetwear, classic, sporty, boho },
  occasions: {
    breakfast,
    lunch,
    dinner,
    work,
    "date-night": dateNight,
    parties,
    travel,
    active,
  },
};
