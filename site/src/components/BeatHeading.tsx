import type { ReactNode } from "react";
import { SECTION_DESCRIPTORS, SECTION_LABELS, sectionNumber, type Beat } from "./story";

// A section's opening, like a catalogue entry: the beat number (decoration only: the heading
// already names the section) with a short rule and the section's descriptor (its job in the
// sequence, story.ts), the heading, then a thin rule unless the beat draws its own. The number,
// its short rule and the descriptor share one line, so the opening is as tall as before (the pins
// of beats 2 and 6 are measured from it). The heading's words are the section's label (story.ts),
// shared with the story bar; before and after add to it (a mark, a year).
export function BeatHeading({
  beat,
  rule = true,
  className = "",
  before,
  after,
}: {
  beat: Exclude<Beat, 1>;
  rule?: boolean;
  className?: string;
  before?: ReactNode;
  after?: ReactNode;
}) {
  // data-beat-opening: its parts (number line, heading, rule) arrive in turn as the section enters,
  // in full motion (SectionReveals); mt-2 and the gap put the rule 1rem below the heading.
  return (
    <div data-beat-opening className={rule ? "opening" : "flex flex-col gap-2"}>
      <p data-beat-descriptor className="caps soft flex items-center gap-3 whitespace-nowrap">
        <span aria-hidden>{sectionNumber(beat)}</span>
        <span aria-hidden data-beat-tick />
        <span>{SECTION_DESCRIPTORS[beat]}</span>
      </p>
      <h2 id={`beat-${beat}-heading`} className={`font-title type-heading ${className}`}>
        {before}
        {SECTION_LABELS[beat]}
        {after}
      </h2>
      {rule && <span aria-hidden data-rule className="mt-2" />}
    </div>
  );
}
