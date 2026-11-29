import type { Chapter } from "@/content/types";
import type { TitleCard } from "@/motion/cover";

// card: what the cover between pages shows while it is closed (CoverProvider).
// years: a chapter's two years, from the content; the opening and the ending have none.
export type NavLink = { href: string; label: string; card: TitleCard; years?: { from: number; to: number } };

export const OPENING_CARD: TitleCard = { kicker: null, title: "Opening", year: null };
export const ENDING_CARD: TitleCard = { kicker: null, title: "Ending", year: null };

export function chapterTitleCard(chapter: Pick<Chapter, "place" | "historicalYear">, number: number, count: number): TitleCard {
  return { kicker: `Chapter ${number} of ${count}`, title: chapter.place, year: chapter.historicalYear };
}

// The journey's six stops (ChapterJourney: the menu, the opening, beat 8), built on the server so
// the client-side components never import the chapter content. A chapter's label is its place.
export function navLinks(chapters: readonly Chapter[]): NavLink[] {
  return [
    { href: "/", label: "Opening", card: OPENING_CARD },
    ...chapters.map((c, i) => ({
      href: `/chapters/${c.slug}`,
      label: c.place,
      card: chapterTitleCard(c, i + 1, chapters.length),
      years: { from: c.historicalYear, to: c.presentYear },
    })),
    { href: "/ending", label: "Ending", card: ENDING_CARD },
  ];
}
