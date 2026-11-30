import { fireEvent, render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Chapter, Era } from "@/content/types";
import { fixtureChapter, fixturePerson } from "@/test/fixtures";
import { NO_PERSON_PLACED } from "../story";

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

const ERAS: Era[] = ["historical", "present"];
const next = { href: "/chapters/fixture-2", label: "Next" };

// The motion override lives in module memory, so every test loads the modules fresh, as a page load would.
async function load() {
  vi.resetModules();
  const [{ MotionProvider }, { ChapterPage }] = await Promise.all([
    import("@/motion/MotionProvider"),
    import("../ChapterPage"),
  ]);
  return { MotionProvider, ChapterPage };
}

// The staged page: once the script has run, in still mode (nothing pins under jsdom anyway).
async function renderStaged(chapter: Chapter) {
  sessionStorage.setItem("opmb:motion", "still");
  const { MotionProvider, ChapterPage } = await load();
  const utils = render(
    <MotionProvider>
      <ChapterPage chapter={chapter} person={fixturePerson()} next={next} />
    </MotionProvider>,
  );
  const beat6 = utils.container.querySelector<HTMLElement>('section[data-beat="6"]') as HTMLElement;
  return { ...utils, beat6, compare: beat6.querySelector<HTMLElement>("[data-compare]") as HTMLElement };
}

// The page as the server sends it, before any script runs.
async function renderServer(chapter: Chapter) {
  const { ChapterPage } = await load();
  const host = document.createElement("div");
  host.innerHTML = renderToString(<ChapterPage chapter={chapter} person={fixturePerson()} next={next} />);
  const beat6 = host.querySelector<HTMLElement>('section[data-beat="6"]') as HTMLElement;
  return { beat6, compare: beat6.querySelector<HTMLElement>("[data-compare]") as HTMLElement };
}

// Plain stored strings for both quotations, so the comparison's text can be checked word for word.
function chapterWithQuotes(c: Chapter = fixtureChapter()): Chapter {
  if (!c.basis || !c.present.basis) throw new Error("fixture needs both bases");
  c.basis.quote = "fixture historical quote, as stored";
  c.present.basis.quote = "fixture present quote, as stored";
  return c;
}

// One cell's answer, without the year it carries for narrow screens and screen readers.
function answer(cell: Element): string {
  const copy = cell.cloneNode(true) as Element;
  copy.querySelectorAll("[data-compare-year], a").forEach((el) => el.remove());
  return copy.textContent ?? "";
}

const cells = (compare: HTMLElement, row: string) =>
  [...compare.querySelectorAll(`[data-compare-row="${row}"] [data-compare-cell]`)];

describe("beat 6: then and now", () => {
  it("sets who decides and the evidence of both eras side by side, then the rule as quoted", async () => {
    const c = chapterWithQuotes();
    const { compare } = await renderStaged(c);
    expect(compare).not.toBeNull();
    expect(within(compare).getByRole("heading", { level: 3 })).toHaveTextContent("Then and now");
    expect([...compare.querySelectorAll("[data-compare-row]")].map((r) => r.getAttribute("data-compare-row"))).toEqual([
      "decides",
      "evidence",
      "rule",
    ]);
    for (const [row, label] of [["decides", "Who decides"], ["evidence", "On what evidence"], ["rule", "The rule, as quoted"]]) {
      const el = compare.querySelector(`[data-compare-row="${row}"]`);
      expect(el?.firstElementChild).toHaveTextContent(label);
      // Then on the left, now on the right, each naming its year.
      expect(cells(compare, row).map((x) => x.getAttribute("data-compare-era"))).toEqual(ERAS);
      expect(cells(compare, row).map((x) => x.querySelector("[data-compare-year]")?.textContent)).toEqual([
        `${c.historicalYear}In view`,
        "2020In view",
      ]);
    }
    expect(cells(compare, "decides").map(answer)).toEqual([c.summary.historical.decides, c.summary.present.decides]);
    expect(cells(compare, "evidence").map(answer)).toEqual([c.summary.historical.evidence, c.summary.present.evidence]);
    // Each quotation links to the section that quotes the rule in full.
    const links = cells(compare, "rule").map((x) => x.querySelector("a"));
    expect(links.map((a) => a?.getAttribute("href"))).toEqual(["#beat-4", "#beat-7"]);
    expect(links.map((a) => a?.textContent)).toEqual(["Read the full rule: 04 Basis", "Read the full rule: 07 Present day"]);
    // The years once more above the columns, as decoration.
    const head = compare.querySelector("[data-compare-head]");
    expect(head).toHaveAttribute("aria-hidden", "true");
  });

  it("uses only the chapter's stored summary and quotations, and labels: no wording of its own", async () => {
    const c = chapterWithQuotes();
    const { compare } = await renderStaged(c);
    expect(cells(compare, "rule").map((x) => x.querySelector("blockquote")?.textContent)).toEqual([
      "fixture historical quote, as stored",
      "fixture present quote, as stored",
    ]);
    // Take away every stored string and every label: nothing is left.
    let rest = compare.textContent ?? "";
    const stored = [
      c.summary.historical.decides,
      c.summary.present.decides,
      c.summary.historical.evidence,
      c.summary.present.evidence,
      "fixture historical quote, as stored",
      "fixture present quote, as stored",
    ] as string[];
    for (const s of stored) {
      expect(rest).toContain(s);
      rest = rest.replace(s, "");
    }
    const labels = [
      "Then and now",
      "Who decides",
      "On what evidence",
      "The rule, as quoted",
      "Read the full rule: 04 Basis",
      "Read the full rule: 07 Present day",
      "In view",
      String(c.historicalYear),
      "2020",
    ];
    for (const l of labels) rest = rest.split(l).join("");
    expect(rest.trim()).toBe("");
    // No outcome, confidence or conclusion is drawn here.
    expect(compare).not.toHaveTextContent(/confidence|outcome|High|Low/i);
  });

  it("shows a translated quotation as its original and translation, as stored", async () => {
    const c = chapterWithQuotes();
    if (c.basis) c.basis.quoteTranslation = "fixture historical translation";
    const { compare } = await renderStaged(c);
    const parts = [...cells(compare, "rule")[0].querySelectorAll("[data-language-part]")];
    expect(parts.map((p) => p.textContent)).toEqual([
      "Originalfixture historical quote, as stored",
      "English translationfixture historical translation",
    ]);
  });

  it("is in the page before any script runs, after both panels, with nothing marked", async () => {
    const c = chapterWithQuotes();
    const { beat6, compare } = await renderServer(c);
    expect(compare).not.toBeNull();
    // After the two panels, outside the part of the section that pins.
    const host = compare.closest("[data-compare-host]");
    expect(host?.closest("[data-change-of-date]")).toBeNull();
    expect(host?.previousElementSibling).toHaveAttribute("data-change-of-date");
    expect(host).not.toHaveAttribute("data-era-in-view");
    expect(beat6.querySelector("input")).toBeNull();
    expect(cells(compare, "decides").map(answer)).toEqual([c.summary.historical.decides, c.summary.present.decides]);
    expect(cells(compare, "evidence").map(answer)).toEqual([c.summary.historical.evidence, c.summary.present.evidence]);
    expect(compare).toHaveTextContent("fixture historical quote, as stored");
    expect(compare).toHaveTextContent("fixture present quote, as stored");
  });

  it("marks the era in view, following the range both ways", async () => {
    const c = fixtureChapter();
    const { beat6 } = await renderStaged(c);
    const host = beat6.querySelector("[data-compare-host]");
    expect(host).toHaveAttribute("data-era-in-view", "historical");
    const range = within(beat6).getByRole("slider");
    fireEvent.change(range, { target: { value: "1950" } });
    expect(host).toHaveAttribute("data-era-in-view", "historical");
    fireEvent.change(range, { target: { value: "1961" } });
    expect(host).toHaveAttribute("data-era-in-view", "present");
    await userEvent.click(within(beat6).getByRole("button", { name: `Show ${c.historicalYear}` }));
    expect(host).toHaveAttribute("data-era-in-view", "historical");
    // The comparison is never hidden or made inert: both eras stay readable side by side.
    expect(host?.querySelector("[aria-hidden='true'] [data-compare-cell], [inert]")).toBeNull();
    expect(host?.querySelectorAll("[style]")).toHaveLength(0);
  });

  it("gives no outcome for a chapter that places no person, and says so, as the panels do", async () => {
    const c = fixtureChapter(4, { withOutcome: false, showPersonCard: false });
    for (const { compare } of [await renderServer(c), await renderStaged(c)]) {
      expect(cells(compare, "decides").map(answer)).toEqual([c.summary.historical.decides, c.summary.present.decides]);
      expect(cells(compare, "evidence").map(answer)).toEqual([c.summary.historical.evidence, c.summary.present.evidence]);
      expect(compare).toHaveTextContent(NO_PERSON_PLACED);
      expect(compare).not.toHaveTextContent(/confidence|see the outcome/i);
      expect(within(compare).queryByRole("link", { name: /outcome/i })).toBeNull();
    }
  });

  it("says nothing of a person for a chapter that places one", async () => {
    const { compare } = await renderStaged(fixtureChapter());
    expect(compare).not.toHaveTextContent(NO_PERSON_PLACED);
  });
});

describe("beat 6: each era's citation", () => {
  it("makes the address in a stored citation a link, the words as stored, as beats 4, 5 and 7 do", async () => {
    const c = fixtureChapter();
    if (!c.basis || !c.present.basis) throw new Error("fixture needs both bases");
    c.basis.citation = "Fixture Act, s. 1, https://example.org/act.";
    c.present.basis.citation = "Fixture Code, https://example.org/code";
    const { beat6 } = await renderServer(c);
    for (const [era, href, text] of [
      ["historical", "https://example.org/act", "Fixture Act, s. 1, https://example.org/act."],
      ["present", "https://example.org/code", "Fixture Code, https://example.org/code"],
    ] as const) {
      const citation = beat6.querySelector<HTMLElement>(`[data-era="${era}"] [data-rule-citation]`) as HTMLElement;
      expect(citation.querySelector(`a[href="${href}"]`)).toHaveTextContent(href);
      expect(citation.querySelector("details > :not(summary)")?.textContent).toBe(text);
    }
  });
});

describe("beat 2: the photograph's context", () => {
  it("leaves out an unfilled context while the photograph is not shown, and always shows a filled one", async () => {
    const c = fixtureChapter();
    expect(c.photograph.image).toBeNull();
    const { ChapterPage } = await load();
    const beat2 = (chapter: Chapter) => {
      const host = document.createElement("div");
      host.innerHTML = renderToString(<ChapterPage chapter={chapter} person={fixturePerson()} next={next} />);
      return host.querySelector<HTMLElement>('section[data-beat="2"]') as HTMLElement;
    };
    expect(beat2(c)).not.toHaveTextContent("fixture context");
    c.photographContext = "A filled fixture context.";
    expect(beat2(c)).toHaveTextContent("A filled fixture context.");
    const withPhoto = fixtureChapter();
    withPhoto.photograph.image = { src: "/photo.jpg", width: 10, height: 10 };
    expect(beat2(withPhoto).querySelector("[data-slot]")).not.toBeNull();
    expect(beat2(withPhoto)).toHaveTextContent("[fixture context]");
  });
});

describe("beat 6: reading the document in view", () => {
  // The two documents beat 6 compares.
  const documents = (c: Chapter) => [
    c.items.find((i) => i.id === c.changeOfDate?.historicalItemId),
    c.present.instrument,
  ];

  it("offers the era in view's document in the close view, by one labelled control; the hidden era's cannot be reached", async () => {
    const c = fixtureChapter();
    const { beat6 } = await renderStaged(c);
    const readers = () => within(beat6).getAllByRole("button", { name: /^Read the \d+ document/ });
    expect(readers()).toHaveLength(1);
    expect(readers()[0]).toHaveAccessibleName(new RegExp(`^Read the ${c.historicalYear} document`));
    // The other era's control is in the page but hidden and inert.
    const hidden = beat6.querySelector('[data-era="present"]') as HTMLElement;
    expect(hidden).toHaveAttribute("inert");
    expect(hidden.querySelector("[data-close-view-open]")).not.toBeNull();

    fireEvent.change(within(beat6).getByRole("slider"), { target: { value: String(c.presentYear) } });
    expect(readers()).toHaveLength(1);
    const opener = readers()[0];
    expect(opener).toHaveAccessibleName(new RegExp(`^Read the ${c.presentYear} document`));

    await userEvent.click(opener);
    const dialog = document.querySelector("dialog[open]") as HTMLDialogElement;
    expect(dialog).not.toBeNull();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    await userEvent.keyboard("{Enter}"); // focus starts on Close
    expect(dialog).not.toHaveAttribute("open");
    expect(document.activeElement).toBe(opener);
  });

  it("offers no such control for a document with nothing more to show close up, as items do", async () => {
    const c = fixtureChapter();
    for (const item of documents(c)) {
      if (!item) throw new Error("fixture needs both documents");
      item.image = null;
      item.transcription = null;
      item.annotations = [];
    }
    const { beat6 } = await renderStaged(c);
    expect(beat6.querySelector("[data-close-view-open]")).toBeNull();
  });
});
