import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { slot } from "@/content/slot";
import type { Chapter } from "@/content/types";
import { countSlots, fixtureChapter, fixtureChapters, fixturePerson } from "@/test/fixtures";
import { ChapterPage } from "./ChapterPage";
import { chapterImageOnlySlots, imageOnlySlots } from "./sources/itemFields";
import { SECTION_DESCRIPTORS, SECTION_LABELS } from "./story";

const next = { href: "/chapters/fixture-2", label: "Next chapter" };
const person = fixturePerson();

// Beat 6 repeats, for each era, the instrument's title and the rule with its citation, so it can
// compare them side by side, and its then-and-now repeats each era's summary and quotation once
// more; every other slot is shown once.
function beat6Repeats(c: Chapter): number {
  const historical = c.items.find((i) => i.id === c.changeOfDate?.historicalItemId);
  return countSlots([
    historical?.provenance.title,
    c.present.instrument?.provenance.title,
    c.basis?.quote,
    c.basis?.citation,
    c.present.basis?.quote,
    c.present.basis?.citation,
    // The then-and-now.
    c.summary,
    c.basis?.quote,
    c.present.basis?.quote,
  ]);
}

// An item display leaves out the slots that only describe an image it does not show
// (sources/itemFields.ts): the place photograph, the items and the present-day instrument, and
// the photograph's unfilled context while it has no image.
function imageOnly(c: Chapter): number {
  const items = [c.photograph, ...c.items, ...(c.present.instrument ? [c.present.instrument] : [])];
  return items.reduce((n, item) => n + imageOnlySlots(item).length, chapterImageOnlySlots(c).length);
}

function renderChapter(chapter: Chapter) {
  return render(<ChapterPage chapter={chapter} person={person} next={next} />);
}

describe("ChapterPage", () => {
  it("renders the eight beats in order, starting with place and date", () => {
    const c = fixtureChapter();
    const { container } = renderChapter(c);
    const beats = [...container.querySelectorAll("section[data-beat]")];
    expect(beats.map((b) => b.getAttribute("data-beat"))).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
    expect(beats.map((b) => b.id)).toEqual(["beat-1", "beat-2", "beat-3", "beat-4", "beat-5", "beat-6", "beat-7", "beat-8"]);
    for (const beat of beats) expect(beat.querySelector("h1, h2")).not.toBeNull();
    const firstHeading = container.querySelector("h1, h2, h3, h4, h5, h6");
    expect(firstHeading).toHaveTextContent(c.place);
    expect(firstHeading).toHaveTextContent(String(c.historicalYear));
  });

  it("puts the person card button and the place-and-date tag before the first section, and the card itself after the sections", () => {
    // As they are seen (under the header): first by keyboard and to a screen reader. The card,
    // with its own heading, follows the sections, so the h1 stays the page's first heading.
    const { container } = renderChapter(fixtureChapter());
    const first = container.querySelector("section[data-beat]");
    const last = [...container.querySelectorAll("section[data-beat]")].at(-1);
    const button = container.querySelector("button[popovertarget='person-card-panel']:not([popovertargetaction])");
    const tag = container.querySelector("aside[aria-label='Where you are']");
    const card = container.querySelector("[data-person-card]");
    expect(first && button && tag && card && last).toBeTruthy();
    const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(before(button!, first!)).toBe(true);
    expect(before(tag!, first!)).toBe(true);
    expect(before(last!, card!)).toBe(true);
    expect(container.querySelector("h1, h2, h3, h4, h5, h6")?.tagName).toBe("H1");
  });

  it("gives a chapter without an outcome no outcome beat and no mark", () => {
    const { container } = renderChapter(fixtureChapter(1, { withOutcome: false }));
    expect(container.querySelector('[data-beat="5"]')).toBeNull();
    expect(container.querySelector("[data-mark]")).toBeNull();
  });

  it("renders a chapter with no basis, items, change of date or instrument", () => {
    const c = fixtureChapter();
    c.basis = null;
    c.items = [];
    c.changeOfDate = null;
    c.present.instrument = null;
    const { container } = renderChapter(c);
    expect(container.querySelector('[data-beat="4"]')).toBeNull();
    expect(container.querySelector('[data-beat="6"]')).toBeNull();
    const beat7 = container.querySelector('[data-beat="7"]');
    expect(beat7).not.toBeNull();
    expect(beat7?.querySelectorAll("[data-empty-mount]")).toHaveLength(1);
  });

  it("shows the gap note in the empty mount of an item without an image", () => {
    const c = fixtureChapter();
    c.items[0].gapNote = slot("fixture gap note");
    const { container } = renderChapter(c);
    const mount = container.querySelector(`#${c.items[0].id} [data-empty-mount]`);
    expect(mount).toHaveTextContent("fixture gap note");
    expect(mount).not.toHaveTextContent("No image");
  });

  it('says "Image not shown" in the mount of an item without an image or a gap note', () => {
    const c = fixtureChapter();
    const { container } = renderChapter(c);
    expect(container.querySelector(`#${c.items[0].id} [data-empty-mount]`)).toHaveTextContent("Image not shown");
  });

  it("shows a sensitive item closed, with its content note as the summary", () => {
    const c = fixtureChapter();
    c.items[0].contentNote = slot("fixture content note");
    const { container } = renderChapter(c);
    const item = container.querySelector(`#${c.items[0].id}`);
    const details = item?.querySelector("details");
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute("open");
    expect(details?.querySelector(":scope > summary")).toHaveTextContent("fixture content note");
    expect(details).toHaveTextContent("fixture transcription");
  });

  it("server-renders both eras and one marked slot per slot in the content, plus beat 6's repeats, less the image-only ones", () => {
    const c = fixtureChapter();
    const html = renderToString(<ChapterPage chapter={c} person={person} next={next} />);
    expect(html).toContain('data-era="historical"');
    expect(html).toContain('data-era="present"');
    expect(html.match(/data-slot=/g)?.length ?? 0).toBe(countSlots(c) + countSlots(person) + beat6Repeats(c) - imageOnly(c));
  });

  it("gives every details summary an accessible name", () => {
    const c = fixtureChapter();
    c.items[0].contentNote = slot("fixture content note");
    const { container } = renderChapter(c);
    const summaries = [...container.querySelectorAll("details > summary")];
    expect(summaries.length).toBeGreaterThan(0);
    for (const s of summaries) expect(s.textContent?.trim()).not.toBe("");
  });

  it("lists the person-card facts a basis uses as plain text, not as links", () => {
    const c = fixtureChapter();
    if (!c.basis) throw new Error("fixture needs a basis");
    c.basis.cardFactsUsed = ["fact-1"];
    const { container } = renderChapter(c);
    const beat4 = container.querySelector('[data-beat="4"]');
    expect(beat4).toHaveTextContent("Person-card facts used:");
    expect(beat4).toHaveTextContent("fixture fact 1 label");
    expect(beat4?.querySelector('a[href^="#person-"]')).toBeNull();
  });

  it("shows the person card, with its button and its column, when the chapter shows it", () => {
    const { container } = renderChapter(fixtureChapter());
    expect(container.querySelector("[data-person-card]")).not.toBeNull();
    expect(container.querySelector('button[popovertarget="person-card-panel"]')).not.toBeNull();
    expect(container.querySelector("[data-chapter]")?.className).toMatch(/lg:grid-cols-/);
  });

  it("shows no person card at any width, and no facts in beat 4, when the chapter does not show it", () => {
    const c = fixtureChapter(1, { showPersonCard: false });
    // Even if a basis names a fact (the content check reports that), none is listed.
    if (!c.basis) throw new Error("fixture needs a basis");
    c.basis.cardFactsUsed = ["fact-1"];
    const { container } = renderChapter(c);
    expect(container.querySelector("[data-person-card]")).toBeNull();
    expect(container.querySelector("[popovertarget]")).toBeNull();
    expect(container.querySelector("#person-card-heading")).toBeNull();
    expect(container.querySelector("[data-chapter]")?.className).not.toMatch(/lg:grid-cols-/);
    expect(container.querySelector("main")?.className ?? "").not.toMatch(/lg:col-start-2/);
    expect(container.querySelector('[data-beat="4"]')).not.toHaveTextContent("Person-card facts used:");
    // Every slot shown is the chapter's own.
    const html = renderToString(<ChapterPage chapter={c} person={person} next={next} />);
    expect(html.match(/data-slot=/g)?.length ?? 0).toBe(countSlots(c) + beat6Repeats(c) - imageOnly(c));
  });

  it("shows a translated quotation and transcription as labelled original and translation in beats 3, 4, 6 and 7", () => {
    const c = fixtureChapter();
    c.items[0].translation = slot("fixture item translation");
    c.present.instrument!.translation = slot("fixture instrument translation");
    if (c.basis) c.basis.quoteTranslation = slot("fixture quote translation");
    if (c.present.basis) c.present.basis.quoteTranslation = slot("fixture present quote translation");
    const { container } = renderChapter(c);
    // Each slot here reads "Not yet written: [note]"; the label is checked in ItemView.test.tsx.
    const pairsIn = (selector: string) =>
      [...container.querySelectorAll(selector)].map((p) => [
        p.getAttribute("data-language-part"),
        p.textContent?.replaceAll("Not yet written: ", ""),
      ]);
    const beat = (n: number) => `section[data-beat="${n}"] [data-language-part]`;
    expect(pairsIn(beat(3))).toEqual([
      ["original", "Original[fixture transcription]"],
      ["translation", "English translation[fixture item translation]"],
    ]);
    expect(pairsIn(beat(4))).toEqual([
      ["original", "Original[fixture quote]"],
      ["translation", "English translation[fixture quote translation]"],
    ]);
    // Beat 6: each era’s rule, original and translation, in its panel and again in the then-and-now.
    expect(pairsIn('section[data-beat="6"] [data-compare] [data-language-part]').map(([, t]) => t)).toEqual([
      "Original[fixture quote]",
      "English translation[fixture quote translation]",
      "Original[fixture quote]",
      "English translation[fixture present quote translation]",
    ]);
    expect(pairsIn('section[data-beat="6"] [data-era] [data-language-part]').map(([, t]) => t)).toEqual([
      "Original[fixture quote]",
      "English translation[fixture quote translation]",
      "Original[fixture quote]",
      "English translation[fixture present quote translation]",
    ]);
    expect(pairsIn(beat(7)).map(([, t]) => t)).toEqual([
      "Original[fixture transcription]",
      "English translation[fixture instrument translation]",
      "Original[fixture quote]",
      "English translation[fixture present quote translation]",
    ]);
  });

  it("gives each section a short descriptor beside its number, the same in every chapter", () => {
    // The four fixture chapters; the last, like Tobique, has no outcome and places no person.
    for (const c of fixtureChapters()) {
      const { container, unmount } = renderChapter(c);
      const sections = [...container.querySelectorAll<HTMLElement>("section[data-beat]:not([data-beat='1'])")];
      const expected = c.outcome ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 6, 7, 8];
      expect(sections.map((s) => Number(s.dataset.beat))).toEqual(expected);
      for (const section of sections) {
        const beat = Number(section.dataset.beat) as keyof typeof SECTION_DESCRIPTORS;
        const opening = section.querySelector("[data-beat-opening]");
        const line = opening?.querySelector("[data-beat-descriptor]");
        expect(line).toHaveTextContent(`${String(beat).padStart(2, "0")}${SECTION_DESCRIPTORS[beat]}`);
        // The heading is still the section's label alone (beat 7 adds its year).
        expect(opening?.querySelector("h2")?.textContent).toMatch(new RegExp(`^${SECTION_LABELS[beat]}`));
      }
      unmount();
    }
  });

  // Layout guards found in the responsive sweep (measured in Chrome; jsdom only sees the classes).
  it("keeps the reading column, the year tag and the card's marks from widening or moving the page", () => {
    for (const c of [fixtureChapter(), fixtureChapter(1, { withOutcome: false })]) {
      const { container, unmount } = renderChapter(c);
      // The column may be narrower than a pin's whole-pixel spacer: no sideways scroll at 1280.
      expect(container.querySelector("main")).toHaveClass("min-w-0");
      // Beat 2's photograph column gives way before the page widens.
      expect(container.querySelector('section[data-beat="2"] .grid')).toHaveClass("lg:grid-cols-[minmax(0,1fr)_8rem]");
      // The year changes in place.
      expect(container.querySelector("[data-place-date-tag]")).toHaveClass("tabular-nums");
      // Each mark's words are kept for the width of their bold form.
      for (const label of container.querySelectorAll<HTMLElement>("[data-mark-label]")) {
        expect(label.dataset.markLabel).toBe(label.textContent);
      }
      unmount();
    }
    const { container } = renderChapter(fixtureChapter());
    expect(container.querySelectorAll("[data-mark-label]").length).toBeGreaterThan(0);
    // The outcome's sheet keeps the items' sheet padding, at every width.
    const sheets = [...container.querySelectorAll('section[data-beat="3"] [data-item], section[data-beat="5"] .leaf')];
    expect(sheets.length).toBeGreaterThan(1);
    for (const sheet of sheets) expect(sheet).toHaveClass("p-5", "sm:p-8");
    // The person card's sheet scrolls without carrying the page behind it.
    expect(container.querySelector("#person-card-panel")).toHaveClass("overscroll-contain");
  });
});
