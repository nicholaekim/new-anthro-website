import { apaSources, type ApaSource, type Run } from "@/content/apa";
import { ending } from "@/content/pages";
import { isSlot } from "@/content/slot";
import type { Chapter } from "@/content/types";
import { linkSegments, parseReferences } from "./references";

// The APA reference list (content/apa.ts) put in order and lettered, once, over the whole list:
// by author (or, with no author, by title, leaving out a first "A", "An" or "The"), letter by
// letter with spaces, punctuation and accents ignored; then "n.d." before dated works, earliest
// year first; within a year, the year alone before a month and day, then by date; then by the
// rest of the entry (for undated works, the title). One author's works of the same year get
// a, b, c… in that order,
// so a chapter's shorter list carries the same letters as the ending's.

export type ApaReference = { key: string; runs: Run[] };

const plain = (runs: Run[]) => runs.map((r) => (typeof r === "string" ? r : r.text)).join("");

// Letters and digits only, lower case, accents removed: what APA's letter-by-letter order compares.
const letters = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export function authorKey(source: ApaSource): string {
  const lead = plain(source.lead);
  return letters(source.date ? lead : lead.replace(/^(a|an|the)\s+/i, ""));
}

const yearRank = (source: ApaSource) => (source.date ? (source.date.year ?? -Infinity) : -Infinity);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Within a year: a work with the year alone first, then by month and day ("June" before "June 3").
export function dayRank(source: ApaSource): number {
  const detail = source.date?.detail;
  if (!detail) return -1;
  const [month, day] = detail.split(" ");
  const m = MONTHS.indexOf(month);
  if (m < 0) throw new Error(`Unknown month in an APA date: "${detail}"`);
  return (m + 1) * 100 + (day ? Number(day) : 0);
}

export function compareSources(a: ApaSource, b: ApaSource): number {
  const ak = authorKey(a);
  const bk = authorKey(b);
  if (ak !== bk) return ak < bk ? -1 : 1;
  const ay = yearRank(a);
  const by = yearRank(b);
  if (ay !== by) return ay - by;
  const ad = dayRank(a);
  const bd = dayRank(b);
  if (ad !== bd) return ad - bd;
  const at = letters(plain(a.after));
  const bt = letters(plain(b.after));
  return at < bt ? -1 : at > bt ? 1 : 0;
}

function dateText(source: ApaSource, letter: string): string {
  const date = source.date!;
  if (date.year === null) return `(n.d.${letter ? `-${letter}` : ""})`;
  return `(${date.year}${letter}${date.detail ? `, ${date.detail}` : ""})`;
}

function build(sources: readonly ApaSource[]): ApaReference[] {
  const sorted = [...sources].sort(compareSources);
  const same = (a: ApaSource, b: ApaSource) =>
    !!a.date && !!b.date && authorKey(a) === authorKey(b) && a.date.year === b.date.year;
  return sorted.map((source) => {
    const group = sorted.filter((s) => same(s, source));
    const letter = group.length > 1 ? String.fromCharCode(97 + group.indexOf(source)) : "";
    const runs: Run[] = source.date
      ? [...source.lead, ` ${dateText(source, letter)}. `, ...source.after]
      : [...source.lead, ...source.after];
    return { key: source.key, runs };
  });
}

// The whole list, in order, as the ending shows it.
export const apaReferences: readonly ApaReference[] = build(apaSources);

// Every web address in each bibliography entry, by the entry's first address (its key).
export function bibliographyAddresses(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  if (isSlot(ending.bibliography)) return map;
  for (const group of parseReferences(ending.bibliography)) {
    for (const entry of group.entries) {
      const urls = linkSegments(entry).flatMap((s) => (s.href ? [s.href] : []));
      if (urls.length > 0) map.set(urls[0], urls);
    }
  }
  return map;
}

// Every piece of text a chapter's content holds, joined.
export function chapterText(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(chapterText).join("\n");
  if (value && typeof value === "object") return Object.values(value).map(chapterText).join("\n");
  return "";
}

// An address counts only where it ends: "https://tobiquefirstnation.ca/" is not found inside
// "https://tobiquefirstnation.ca/policies/".
function holdsAddress(text: string, url: string): boolean {
  for (let i = text.indexOf(url); i >= 0; i = text.indexOf(url, i + 1)) {
    const next = text[i + url.length];
    if (next === undefined || !/[A-Za-z0-9_\-/%~?#=&+]/.test(next)) return true;
  }
  return false;
}

// The sources a chapter cites: those whose bibliography entry has an address found in the
// chapter's content, or which the chapter names in the words given in the APA entry's named.
export function chapterReferences(chapter: Chapter): ApaReference[] {
  const text = chapterText(chapter);
  const addresses = bibliographyAddresses();
  const cited = new Set(
    apaSources
      .filter(
        (s) =>
          (addresses.get(s.key) ?? [s.key]).some((url) => holdsAddress(text, url)) ||
          (s.named ?? []).some((words) => text.includes(words)),
      )
      .map((s) => s.key),
  );
  return apaReferences.filter((r) => cited.has(r.key));
}
