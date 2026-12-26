import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import breakfast from "@/assets/photos/breakfast.webp";
import dinner from "@/assets/photos/dinner.webp";
import kurtaJacket from "@/assets/photos/kurta-jacket.webp";
import lunch from "@/assets/photos/lunch.webp";
import prints from "@/assets/photos/prints.webp";
import rail from "@/assets/photos/rail.webp";
import { FoundPhoto } from "@/components/showcase/found-photo";
import { PieceTiles } from "@/components/showcase/piece-tiles";
import { kurtaPieces } from "@/components/showcase/pieces";
import { ArrowRightIcon, buttonStyle, Card, Handwritten, Logo } from "@/components/ui";
import { questions } from "@/lib/onboarding";
import { getCurrentUser } from "@/lib/server/auth";

/** Square on phones; in a row it grows to line up with the card beside it. */
function StepPhoto({ image, alt, sizes }: { image: StaticImageData; alt: string; sizes: string }) {
  return (
    <div className="relative aspect-square md:aspect-auto">
      <Image src={image} alt={alt} fill sizes={sizes} className="rounded-lg object-cover object-top" />
    </div>
  );
}

const steps = [
  {
    title: "Add a photo of you",
    text: "Use one you already have. A clear shot of your outfit is all it takes.",
    picture: (
      <StepPhoto
        image={kurtaJacket}
        alt="A man in a lilac kurta, a Nehru jacket and black juttis"
        sizes="(min-width: 48rem) 22rem, 90vw"
      />
    ),
  },
  {
    title: "Each piece is picked out",
    text: "Kurtas, jackets and shoes become separate items, each with its own picture.",
    picture: (
      <PieceTiles
        pieces={kurtaPieces}
        sizes="(min-width: 48rem) 11rem, 45vw"
        className="grid-cols-2 gap-3"
      />
    ),
  },
  {
    title: "Your closet fills up",
    text: "Every photo adds to it, until everything you own is in one place.",
    picture: (
      <StepPhoto
        image={prints}
        alt="Printed kurtas and dresses on a clothes rail"
        sizes="(min-width: 48rem) 22rem, 90vw"
      />
    ),
  },
];

const { breakfast: forBreakfast, lunch: forLunch, dinner: forDinner, ...otherOccasions } =
  questions.occasions.choices;

const meals = [
  {
    name: forBreakfast,
    outfit: "White embroidered kurta",
    image: breakfast,
    alt: "A woman in a white embroidered kurta drinking coffee",
  },
  {
    name: forLunch,
    outfit: "Striped shirt and black pants",
    image: lunch,
    alt: "A man in a striped shirt with a cold drink at a restaurant table",
  },
  {
    name: forDinner,
    outfit: "Red saree and gold heels",
    image: dinner,
    alt: "A woman in a red saree on a restaurant terrace in the evening",
  },
];

export default async function WelcomePage() {
  const user = await getCurrentUser();
  const start = user
    ? { href: "/account", label: "Go to my account" }
    : { href: "/sign-up", label: "Get started" };

  return (
    <div className="flex-1 overflow-x-clip">
      <header className="sticky top-0 z-20 px-3 pt-3">
        <nav
          aria-label="Main"
          className="glass mx-auto flex max-w-6xl items-center justify-between rounded-lg py-2 pr-2 pl-5"
        >
          <Link href="/" className="rounded-sm">
            <Logo />
          </Link>
          <div className="flex items-center gap-1">
            <a
              href="#how-it-works"
              className={`${buttonStyle({ variant: "plain", size: "sm" })} max-md:hidden`}
            >
              How it works
            </a>
            {!user && (
              <Link href="/sign-in" className={buttonStyle({ variant: "plain", size: "sm" })}>
                Sign in
              </Link>
            )}
            <Link
              href={start.href}
              className={`${buttonStyle({ size: "sm" })} ${user ? "" : "max-sm:hidden"}`}
            >
              {user ? "My account" : start.label}
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:pb-24">
          <div className="max-lg:text-center">
            <h1 className="text-display text-balance">
              Your photos become{" "}
              <span className="text-brand-text">your closet.</span>
            </h1>
            <p className="mt-5 max-w-md text-ink-muted max-lg:mx-auto">
              Upload a photo of yourself. Closetria turns what you’re wearing into a
              digital closet, then helps you choose the best outfit for breakfast, lunch,
              dinner and everything in between.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 max-lg:justify-center">
              <Link
                href={start.href}
                className={`${buttonStyle({ size: "lg" })} max-sm:w-full`}
              >
                {start.label}
                <ArrowRightIcon className="size-5" />
              </Link>
              <a
                href="#how-it-works"
                className={`${buttonStyle({ variant: "glass", size: "lg" })} max-sm:w-full`}
              >
                See how it works
              </a>
            </div>
          </div>
          <FoundPhoto />
        </section>

        <section
          id="how-it-works"
          className="mx-auto max-w-6xl scroll-mt-20 px-5 py-14 sm:px-8 lg:py-18"
        >
          <h2 className="max-w-2xl text-display text-balance">
            From one photo to a <Handwritten underline>full closet.</Handwritten>
          </h2>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(({ title, text, picture }) => (
              <li key={title}>
                <Card className="flex h-full flex-col">
                  <h3 className="text-title-2">{title}</h3>
                  <p className="mt-2 mb-6 text-subhead text-ink-muted">{text}</p>
                  <div className="grid flex-1">{picture}</div>
                </Card>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-18">
          <div className="grid items-end gap-5 lg:grid-cols-[1.4fr_1fr]">
            <h2 className="text-display text-balance">
              Dressed for breakfast, lunch and dinner.
            </h2>
            <p className="max-w-md text-ink-muted lg:justify-self-end">
              Say where you’re going and see the best outfit from the clothes you already
              own.
            </p>
          </div>
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {meals.map(({ name, outfit, image, alt }) => (
              <li key={name} className="relative">
                <Image
                  src={image}
                  alt={alt}
                  sizes="(min-width: 72rem) 29rem, (min-width: 48rem) 40vw, 100vw"
                  className="aspect-4/5 w-full rounded-xl object-cover shadow-high md:aspect-2/3"
                />
                <div className="glass absolute inset-x-3 bottom-3 rounded-lg px-4 py-3">
                  <h3 className="text-title-3">{name}</h3>
                  <p className="text-subhead">{outfit}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-2 text-subhead font-medium">
            <p className="mr-2 text-ink-muted">Outfits for</p>
            <ul className="contents">
              {Object.values(otherOccasions).map((name) => (
                <li key={name} className="rounded-full bg-brand-soft px-4 py-2 text-brand-text">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Always light, because the photo is. */}
        <section data-theme="light" className="mx-auto max-w-6xl px-5 pb-20 text-ink sm:px-8">
          <div className="relative flex overflow-hidden rounded-xl p-4 max-md:pt-64 md:min-h-112 md:items-center md:p-10">
            <Image
              src={rail}
              alt=""
              fill
              sizes="(min-width: 72rem) 68rem, (min-width: 48rem) 100vw, 200vw"
              className="object-cover"
            />
            <div className="glass relative w-full rounded-xl p-7 md:max-w-md md:p-9">
              <h2 className="text-large-title text-balance">
                Your next outfit <Handwritten>is already in your closet.</Handwritten>
              </h2>
              <Link
                href={start.href}
                className={`${buttonStyle({ size: "lg" })} mt-7 max-sm:w-full`}
              >
                {start.label}
                <ArrowRightIcon className="size-5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <Logo />
        </div>
      </footer>
    </div>
  );
}
