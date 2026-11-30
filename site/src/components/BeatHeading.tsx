import type { ReactNode } from "react";
import { SECTION_DESCRIPTORS, SECTION_LABELS, sectionNumber, type Beat } from "./story";

// A section's opening, like a catalogue entry: the beat number (decoration only: the heading
// already names the section) with a short rule and the section's descriptor (its job in the
// sequence, story.ts), the heading, then a thin rule unless the beat draws its own. In the wide
// layout the number, its short rule and the descriptor share one line, so the opening is as tall
// as before (the pins of beats 2 and 6, which run only there, are measured from it). In the narrow
// layout nothing pins, and with large text the line may not fit: there it wraps, never shrinking.
// The number and its rule stay together on the first line; the descriptor stays beside them
// while it fits whole and otherwise takes the next line, wrapping there between its words (never
// inside one; the body lets long words break anywhere), rather than narrowing to a column of
// single words beside the number. The heading's words are the section's label (story.ts),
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
      <p
        data-beat-descriptor
        className="caps soft flex items-center gap-3 whitespace-nowrap max-lg:flex-wrap max-lg:items-start max-lg:gap-y-1 max-lg:whitespace-normal max-lg:[overflow-wrap:normal]"
      >
        <span aria-hidden>{sectionNumber(beat)}</span>
        {/* Top-aligned in the narrow layout, the rule keeps to the middle of the first line. */}
        <span aria-hidden data-beat-tick className="max-lg:mt-2" />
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
