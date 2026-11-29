import { chapters } from "@/content";
import type { TitleCard } from "@/motion/cover";
import { CoverLink } from "@/motion/CoverLink";
import { BeatHeading } from "../BeatHeading";
import { ChapterJourney } from "../journey/ChapterJourney";
import { navLinks, type NavLink } from "../navLinks";

// The chapter's close: the link to the next chapter (or the ending), the primary action, then the
// whole journey below it, quieter, with this chapter marked. journey defaults to the journey built
// from the content, so a caller that passes only next gets it too.
export function CloseBeat({
  next,
  journey = navLinks(chapters),
}: {
  next: { href: string; label: string; card?: TitleCard };
  journey?: readonly NavLink[];
}) {
  return (
    <section
      data-beat="8"
      id="beat-8"
      aria-labelledby="beat-8-heading"
      className="beat flex min-h-[50svh] flex-col justify-center gap-10 text-paper"
    >
      <BeatHeading beat={8} />
      <CoverLink
        href={next.href}
        card={next.card}
        className="target self-start font-title text-[1.625rem] leading-snug underline decoration-1 underline-offset-[0.2em] hover:text-interface sm:text-3xl"
      >
        {next.label}
      </CoverLink>
      <ChapterJourney links={journey} label="All chapters" className="border-t border-rule pt-6" />
    </section>
  );
}
