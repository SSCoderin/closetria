import Link from "next/link";
import { DetectedLook } from "@/components/showcase/detected-look";
import { LookCallouts } from "@/components/showcase/look-callouts";
import { signInLooks } from "@/components/showcase/pieces";
import { Handwritten, Logo } from "@/components/ui";

/* Three looks, back to front: a tall one in the middle and one on each side.
   Places are in percent of a 4:5 stage that fits inside the panel, so the
   arrangement holds on every screen. The side photos cover only the middle
   photo's background, never its clothes. The
   spotlight visits them by `turn`, left to right. */
const looks = [
  {
    look: signInLooks.blockPrint,
    turn: 1,
    className: "top-[4%] left-[26%] w-[48%]",
    sizes: "min(24vw, 39vh)",
  },
  {
    look: signInLooks.streetJacket,
    turn: 0,
    className: "top-[32%] left-[2%] w-[33%]", // no wider: the photo is only 474px
    sizes: "min(17vw, 27vh)",
  },
  {
    look: signInLooks.saree,
    turn: 2,
    className: "top-[37%] right-[2%] w-[34%]",
    sizes: "min(17vw, 28vh)",
  },
];

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="flex flex-col bg-radial-[at_0%_0%] from-brand/10 to-transparent to-60% px-5 pt-5 pb-10 sm:px-10 sm:pt-8">
        <Link href="/" className="self-start rounded-sm">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pt-8">
          {children}
        </main>
      </div>

      <aside className="stage hidden border-l border-line lg:block">
        <div className="sticky top-0 grid h-dvh min-h-160 place-items-center overflow-hidden [container-type:size]">
          <div className="@container relative aspect-4/5 w-[min(100cqw,80cqh)]">
            {looks.map((look, order) => (
              <DetectedLook key={look.className} {...look} order={order} />
            ))}
            <LookCallouts />
            <div className="absolute inset-x-[4%] top-[84%] text-center">
              <p className="text-title-1 @min-[40rem]:text-large-title">
                Clothes you own. <Handwritten underline>Looks you’ll love.</Handwritten>
              </p>
              <p className="mt-4 text-subhead text-ink-muted">
                Turn your photos into a closet, and always know what to wear.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
