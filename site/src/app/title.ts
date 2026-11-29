import type { Metadata } from "next";
import { opening } from "@/content/pages";
import { isSlot, type Text } from "@/content/slot";
import type { Chapter } from "@/content/types";

// The working title of the site, and each page's document title after it.
export const SITE_NAME = "One Person, Many Boxes";

export const pageTitle = (name: string) => `${name} | ${SITE_NAME}`;

// Descriptions are built only from the content (the opening's framing, a chapter's place, country
// and years) or plain labels: no new prose. The site's description is the framing's first
// sentence, as written; while the framing is still a slot, a plain label stands in.
function firstSentence(text: Text): string | null {
  if (isSlot(text)) return null;
  const match = /^[\s\S]*?[.!?](?=\s|$)/.exec(text.trim());
  return (match ? match[0] : text).trim() || null;
}

export const SITE_DESCRIPTION = firstSentence(opening.framing) ?? "Opening, four chapters and ending.";

export const ENDING_DESCRIPTION = "Ending: the four chapters compared, then and now, with notes and references.";

export function chapterDescription(chapter: Pick<Chapter, "place" | "country" | "historicalYear" | "presentYear">, number: number, count: number) {
  return `Chapter ${number} of ${count}: ${chapter.place}, ${chapter.country}, ${chapter.historicalYear} and ${chapter.presentYear}.`;
}

// Open Graph basics. No url or images: the deployed address is not recorded in the repository,
// so there is no metadataBase to resolve them against.
const OPEN_GRAPH = { type: "website", siteName: SITE_NAME, locale: "en" } as const;

// The root layout's metadata: the site's name, description and Open Graph basics.
export const siteMetadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { ...OPEN_GRAPH, title: SITE_NAME, description: SITE_DESCRIPTION },
};

// A page's title and description, repeated for Open Graph (a page's openGraph replaces the
// layout's whole, so the basics go with it).
export function pageMetadata(name: string, description: string): Metadata {
  const title = pageTitle(name);
  return { title, description, openGraph: { ...OPEN_GRAPH, title, description } };
}
