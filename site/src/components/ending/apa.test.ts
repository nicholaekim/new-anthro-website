import { describe, expect, it } from "vitest";
import { chapters } from "@/content";
import { apaSources, type Run } from "@/content/apa";
import { ending } from "@/content/pages";
import { isSlot } from "@/content/slot";
import { apaReferences, chapterReferences, chapterText } from "./apa";
import { linkSegments, parseReferences } from "./references";

const text = (runs: Run[]) => runs.map((r) => (typeof r === "string" ? r : r.text)).join("");

// The bibliography's entries, each with its group and every address it holds.
function bibliography() {
  if (isSlot(ending.bibliography)) throw new Error("the bibliography is still a slot");
  return parseReferences(ending.bibliography).flatMap((group) =>
    group.entries.map((entry) => ({
      group: group.heading,
      entry,
      urls: linkSegments(entry).flatMap((s) => (s.href ? [s.href] : [])),
    })),
  );
}

// The chapter's text holds the address as a whole address, not as the start of a longer one.
const cites = (body: string, url: string) =>
  new RegExp(`${url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w/%~?#=&+-])`).test(body);

describe("APA reference list (content/apa.ts)", () => {
  it("restates every bibliography entry exactly once, and nothing else", () => {
    const entries = bibliography();
    expect(entries.length).toBeGreaterThan(0);
    for (const { entry, urls } of entries) {
      expect(urls.length, entry).toBeGreaterThan(0);
      expect(apaSources.filter((s) => s.key === urls[0]), entry).toHaveLength(1);
    }
    const keys = new Set(entries.map((e) => e.urls[0]));
    for (const source of apaSources) expect(keys.has(source.key), source.key).toBe(true);
    expect(apaSources).toHaveLength(entries.length);
    expect(apaReferences).toHaveLength(entries.length);
  });

  it("puts each source in the bibliography's group for it", () => {
    for (const { group, urls } of bibliography()) {
      expect(apaSources.find((s) => s.key === urls[0])?.group, urls[0]).toBe(group);
    }
  });

  it("gives each entry at least one of its bibliography entry's addresses", () => {
    for (const { urls } of bibliography()) {
      const reference = apaReferences.find((r) => r.key === urls[0]);
      expect(urls.some((url) => text(reference!.runs).includes(url)), urls[0]).toBe(true);
    }
  });

  it("orders the list by author, then n.d. before dated works and earlier years first, and letters one author's works of a year", () => {
    const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const rows = apaReferences.map((r) => {
      const t = text(r.runs);
      const date = /^(.*?) \((n\.d\.|\d{4})(-?[a-z])?(?:, [A-Za-z]+(?: \d+)?)?\)\. /.exec(t);
      const author = date ? date[1] : t.replace(/^(A|An|The) /, "");
      return { t, author: fold(author), year: date ? (date[2] === "n.d." ? -1 : Number(date[2])) : -1, letter: date?.[3] ?? "" };
    });
    for (let i = 1; i < rows.length; i++) {
      const [a, b] = [rows[i - 1], rows[i]];
      expect(a.author <= b.author, `${a.t}\n  before\n${b.t}`).toBe(true);
      if (a.author === b.author) expect(a.year <= b.year, `${a.t}\n  before\n${b.t}`).toBe(true);
    }
    // Same author and year: a, b, c… in order; a lone work of its year has no letter.
    const groups = new Map<string, typeof rows>();
    for (const row of rows) groups.set(`${row.author}|${row.year}`, [...(groups.get(`${row.author}|${row.year}`) ?? []), row]);
    for (const group of groups.values()) {
      const expected = group.length > 1 ? group.map((_, i) => (group[0].year === -1 ? "-" : "") + "abcdefghij"[i]) : group.map(() => "");
      if (group.some((r) => /\((n\.d\.|\d{4})/.test(r.t))) expect(group.map((r) => r.letter)).toEqual(expected);
    }
  });

  it("names each source a chapter cites without its address in that chapter's own words", () => {
    const all = chapters.map((c) => chapterText(c)).join("\n");
    for (const source of apaSources) for (const words of source.named ?? []) expect(all, words).toContain(words);
  });

  it("lists on each chapter exactly the sources that chapter cites, in the ending's order and with its letters", () => {
    const entries = bibliography();
    for (const chapter of chapters) {
      const body = chapterText(chapter);
      const expected = apaReferences
        .filter((r) => {
          const urls = entries.find((e) => e.urls[0] === r.key)!.urls;
          const named = apaSources.find((s) => s.key === r.key)!.named ?? [];
          return urls.some((url) => cites(body, url)) || named.some((words) => body.includes(words));
        })
        .map((r) => r.key);
      const listed = chapterReferences(chapter);
      expect(listed.map((r) => r.key), chapter.slug).toEqual(expected);
      expect(listed.length, chapter.slug).toBeGreaterThan(0);
      for (const r of listed) expect(r.runs).toEqual(apaReferences.find((a) => a.key === r.key)!.runs);
    }
  });

  it("keeps the sources only the ending's method note cites off every chapter's list", () => {
    const onChapters = new Set(chapters.flatMap((c) => chapterReferences(c).map((r) => r.key)));
    for (const key of ["https://fnigc.ca/ocap-training/", "https://tobiquefirstnation.ca/policies/", "https://ethics.gc.ca/eng/tcps2-eptc2_2022_chapter9-chapitre9.html"])
      expect(onChapters.has(key), key).toBe(false);
  });
});
