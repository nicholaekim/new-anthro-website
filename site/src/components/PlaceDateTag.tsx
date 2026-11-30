"use client";

import { useActiveBeat } from "./StoryProgress";

// Shows the year of the era the reader is looking at (StoryProgress): the historical year before
// beat 6, the era beat 6's stage shows while it is the active section (so leaving it upward shows
// the historical year again, wherever its range was left), and 2020 from beat 7. Without scripts,
// and before beat 6's stage is set up, it shows the historical year. It never takes clicks. Below the breakpoint it sits on its own row under the header, at the
// right (the person card button is at the left of that row), so it covers no control; at the
// breakpoint it sits in the header's row, which has room for it. The chapter's position
// ("Chapter 1 of 4") sits beside it: in the header's row at every width, at its right end (the
// header's controls are at the left), so below the breakpoint the position is as tall as the header
// (--header-h, measured in the root layout: 2.5rem, 3.75rem on touch, more where large text wraps
// the header's controls, which keep clear of it: journey.css) and the tag follows 0.25rem below.
// In a short or compact window (flow, room.ts) it is not fixed: it is in the page, before the first
// section (ChapterPage), on its own row under the header and the person card button, so it never depends on the
// header's measured height and cannot cover the header, its open menu or the button, scripts or
// not.

export function PlaceDateTag({
  place,
  historicalYear,
  presentYear,
  position,
}: {
  place: string;
  historicalYear: number;
  presentYear: number;
  position?: { number: number; count: number };
}) {
  const { activeBeat, eraInView } = useActiveBeat();
  const present = activeBeat !== null && (activeBeat >= 7 || (activeBeat === 6 && eraInView === "present"));
  return (
    // A named landmark, so its text is not loose outside every landmark (axe: region).
    <aside aria-label="Where you are" className="pointer-events-none fixed right-2 top-0 z-30 flow:static flow:col-span-full flow:px-2 flow:pt-1 flex flex-col items-end gap-1 lg:right-4 lg:top-2 lg:flex-row lg:items-center lg:justify-end lg:gap-3">
      {position && (
        // Below 370px wide (a 360px phone has no room for "Chapter" beside the header's controls), or with large text in a narrow window (compact), "Chapter" is read but not
        // shown, so the row keeps room for the header's controls.
        <p data-chapter-position className="caps soft flex h-[var(--header-h,2.5rem)] items-center whitespace-nowrap [--caps-track:0.06em] pointer-coarse:h-[var(--header-h,3.75rem)] flow:h-auto lg:h-auto">
          <span>
            <span className="max-[369.98px]:sr-only compact:sr-only">Chapter </span>
            {position.number} of {position.count}
          </span>
        </p>
      )}
      <p
        data-place-date-tag
        data-tag-era={present ? "present" : "historical"}
        // Tighter tracking than other labels: the longest tag stays on one line at 320 wide, so it
        // never grows past the top scroll padding. Only where large text leaves no room does it wrap,
        // between its words (never inside one).
        // tabular-nums: the year changes in place (1950 to 2020) without moving the place name.
        className="caps max-w-[calc(100vw-1rem)] tabular-nums [overflow-wrap:normal] border [--caps-track:0.06em] border-rule bg-raised px-2 py-1 text-right text-paper lg:border-0 lg:border-l lg:bg-transparent lg:pl-3 lg:pr-0"
      >
        {place}, {present ? presentYear : historicalYear}
      </p>
    </aside>
  );
}
