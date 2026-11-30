import { CONFIDENCE_LEVELS, type Basis, type Chapter, type ConfidenceLevel, type Era } from "@/content/types";

// The chapter's sections, named once: the beat headings and the story bar both read this list.
// Beat 1's heading is the chapter's own title, so its label is used by the story bar only.
export const SECTION_LABELS = {
  1: "Title",
  2: "Place",
  3: "Items",
  4: "Basis",
  5: "Outcome",
  6: "Change of date",
  7: "Present day",
  8: "Next",
} as const;

export type Beat = keyof typeof SECTION_LABELS;

// What each section does in the chapter's sequence, shown beside its number above the heading
// (BeatHeading). Interface labels only: they name the section's job, never what it finds. Beat 1
// has none: its heading is the chapter's own title.
export const SECTION_DESCRIPTORS: Record<Exclude<Beat, 1>, string> = {
  2: "The setting",
  3: "The documents",
  4: "The rule, then",
  5: "The rule applied",
  6: "Then and now",
  7: "The rule, now",
  8: "Where to go next",
};

// The sections a chapter has, in order: beat 4 only with a historical basis, beat 5 only with a
// historical outcome, beat 6 only when both of its documents are there. The chapter page and
// scripts/check-site.mjs (every link to a section must find it) both read this.
export function chapterBeats(chapter: Pick<Chapter, "items" | "basis" | "outcome" | "changeOfDate" | "present">): Beat[] {
  const pair = chapter.changeOfDate;
  const historical = pair && chapter.items.some((i) => i.id === pair.historicalItemId);
  const present = pair && chapter.present.instrument?.id === pair.presentItemId;
  const beats: (Beat | false)[] = [1, 2, 3, !!chapter.basis && 4, !!chapter.outcome && 5, !!(historical && present) && 6, 7, 8];
  return beats.filter((b): b is Beat => b !== false);
}

export const sectionNumber = (beat: number) => String(beat).padStart(2, "0");

// "04 Basis"
export const sectionTag = (beat: Beat) => `${sectionNumber(beat)} ${SECTION_LABELS[beat]}`;

// The active section: the last whose top is at or above the reading line; the first before any
// is reached. tops are in document order. -1 when there are no sections.
export function activeIndex(tops: readonly number[], line: number): number {
  if (tops.length === 0) return -1;
  let active = 0;
  tops.forEach((top, i) => {
    if (top <= line) active = i;
  });
  return active;
}

// How far value is from start to end, clamped to 0..1. 0 when there is nothing to travel.
export function progressBetween(value: number, start: number, end: number): number {
  if (end <= start) return 0;
  return Math.min(1, Math.max(0, (value - start) / (end - start)));
}

// The sections either side of the active one. An unknown active section counts as the first.
export function neighbours(beats: readonly number[], active: number | null) {
  const i = Math.max(0, active === null ? 0 : beats.indexOf(active));
  return { previous: beats[i - 1] ?? null, next: beats[i + 1] ?? null };
}

// Where previous and next go, from where the page is rather than from the active section (whose
// reading line is lower than the line scrollIntoView lands a section on, so a short section could
// be skipped): next is the first section whose top is below line, the scroll-padding line;
// previous the last whose top is above it. A pixel either side is the line itself. tops are in
// document order; -1 when there is no such section.
export function stepIndex(tops: readonly number[], line: number, direction: 1 | -1): number {
  if (direction === 1) return tops.findIndex((top) => top > line + 1);
  for (let i = tops.length - 1; i >= 0; i--) if (tops[i] < line - 1) return i;
  return -1;
}

// Where the reader is, to come back to after the page changes height (Motion switched on or off
// adds or removes the pins' spacing): the section at line (the scroll-padding line) and how far
// into it the line is, as a share of its height. tops are from the view's top, in document order.
export interface Place {
  index: number;
  fraction: number;
}

export function placeAt(tops: readonly number[], heights: readonly number[], line: number): Place {
  const index = Math.max(0, activeIndex(tops, line));
  const height = heights[index] ?? 0;
  const fraction = height > 0 ? Math.min(1, Math.max(0, (line - tops[index]) / height)) : 0;
  return { index, fraction: Math.round(fraction * 1e6) / 1e6 };
}

// The scroll position that puts the line at the same place again. tops are from the document's top.
export function scrollForPlace(place: Place, tops: readonly number[], heights: readonly number[], line: number): number {
  const top = tops[place.index] ?? 0;
  return Math.max(0, top + place.fraction * (heights[place.index] ?? 0) - line);
}

// The parts of a chapter the person card reads: which facts each era's rule uses.
export interface FactUses {
  historicalYear: number;
  presentYear: number;
  basis: Pick<Basis, "cardFactsUsed"> | null;
  present: { basis: Pick<Basis, "cardFactsUsed"> | null };
}

// The section that quotes each era's rule.
export const RULE_BEAT: Record<Era, Beat> = { historical: 4, present: 7 };

export interface FactMark {
  era: Era;
  year: number;
  used: boolean;
  label: string;
  beat: Beat;
}

// For one fact, whether each era's rule uses it: "1930: used", "2020: not used".
export function factMarks(c: FactUses, factId: string): FactMark[] {
  const eras: [Era, number, FactUses["basis"]][] = [
    ["historical", c.historicalYear, c.basis],
    ["present", c.presentYear, c.present.basis],
  ];
  return eras.map(([era, year, basis]) => {
    const used = basis?.cardFactsUsed.includes(factId) ?? false;
    return { era, year, used, label: `${year}: ${used ? "used" : "not used"}`, beat: RULE_BEAT[era] };
  });
}

// Which era's facts the person card emphasises while a section is active: the historical rule
// at the basis and the outcome, the era in view at the change of date (none until its comparison
// has been set up), the 2020 rule at the present day, neither elsewhere.
export function emphasisFor(beat: number | null, eraInView: Era | null = null): Era | null {
  if (beat === 4 || beat === 5) return "historical";
  if (beat === 6) return eraInView;
  if (beat === 7) return "present";
  return null;
}

// The facts the rule in view uses while a section is active.
export function factsUsedAt(
  c: Pick<FactUses, "basis" | "present">,
  beat: number | null,
  eraInView: Era | null = null,
): readonly string[] {
  const era = emphasisFor(beat, eraInView);
  if (era === "historical") return c.basis?.cardFactsUsed ?? [];
  if (era === "present") return c.present.basis?.cardFactsUsed ?? [];
  return [];
}

export { CONFIDENCE_LEVELS };

export const CONFIDENCE_WORDS: Record<ConfidenceLevel, string> = {
  high: "High",
  moderate: "Moderate",
  low: "Low",
  undetermined: "Cannot be determined",
};

// Where a chapter places no person (Tobique), in place of its outcome: beat 6 and the ending.
export const NO_PERSON_PLACED = "No fictional person is placed in this chapter, so no outcome is given.";

// How many of the meter's four steps are filled: four for high, three for moderate, two for low,
// none for cannot be determined (all hollow, beside its word), so it never reads as a low level.
const STEPS: Record<ConfidenceLevel, number> = { high: 4, moderate: 3, low: 2, undetermined: 0 };
export const confidenceSteps = (level: ConfidenceLevel) => STEPS[level];
