import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import EndingPage from "@/app/ending/page";
import { chapters, person } from "@/content";
import { ChapterPage } from "./ChapterPage";
import { apaReferences, chapterReferences } from "./ending/apa";
import { chapterBeats } from "./story";

const next = { href: "/ending", label: "Ending" };
const before = (a: Element, b: Element) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

// The live chapters, so each page's list is the one its own content cites.
describe("the APA reference lists", () => {
  it.each(chapters.map((c) => [c.slug, c] as const))(
    "%s: after the last section, closed, outside the sections, with italics as elements and addresses as links",
    (_, chapter) => {
      const { container } = render(<ChapterPage chapter={chapter} person={person} next={next} />);
      const main = container.querySelector("main") as HTMLElement;
      const sections = [...main.querySelectorAll("section[data-beat]")];
      expect(sections.map((s) => Number(s.getAttribute("data-beat")))).toEqual(chapterBeats(chapter));
      expect(container.querySelectorAll("[data-tick]")).toHaveLength(chapterBeats(chapter).length);

      const list = main.querySelector("[data-apa-list]") as HTMLElement;
      expect(list).not.toBeNull();
      expect(list.closest("section[data-beat]")).toBeNull();
      expect(before(sections.at(-1)!, list)).toBe(true);
      // Nothing that is content comes after it in the page's main.
      expect(main.lastElementChild?.contains(list)).toBe(true);

      const heading = within(list).getByRole("heading", { level: 2 });
      expect(heading).toHaveTextContent("References for this chapter (APA style)");
      expect(list).toHaveTextContent("The same sources as the citations above, in APA 7th edition form.");
      const details = list.querySelector("details") as HTMLDetailsElement;
      expect(details.open).toBe(false);

      const items = [...list.querySelectorAll("li")];
      const expected = chapterReferences(chapter);
      expect(items).toHaveLength(expected.length);
      expect(list.querySelectorAll("a[href^='https://']").length).toBeGreaterThanOrEqual(expected.length);
      for (const [i, ref] of expected.entries()) {
        // The text as written, with no marker characters around the italics.
        expect(items[i].textContent).toBe(ref.runs.map((r) => (typeof r === "string" ? r : r.text)).join(""));
        const italic = ref.runs.filter((r) => typeof r !== "string" && r.italic);
        expect([...items[i].querySelectorAll("i")].map((el) => el.textContent)).toEqual(italic.map((r) => (typeof r === "string" ? r : r.text)));
      }
    },
  );

  it("marks a Portuguese title with its language", () => {
    const saoPaulo = chapters.find((c) => c.slug === "sao-paulo")!;
    const { container } = render(<ChapterPage chapter={saoPaulo} person={person} next={next} />);
    expect(container.querySelector("[data-apa-list] i[lang='pt']")).not.toBeNull();
  });

  it("puts every source on the ending page, after the bibliography and the image credits, in one list", () => {
    const { container } = render(<EndingPage />);
    const list = container.querySelector("[data-apa-list]") as HTMLElement;
    const bibliography = container.querySelector("#bibliography-heading")!;
    const credits = container.querySelector("#credits-heading")!;
    expect(before(bibliography, list) && before(credits, list)).toBe(true);
    expect(within(list).getByRole("heading", { level: 3 })).toHaveTextContent("References (APA style)");
    expect(list).toHaveTextContent("The same sources as the bibliography above, in APA 7th edition form.");
    expect(list.querySelectorAll("details")).toHaveLength(1);
    expect(list.querySelectorAll("li")).toHaveLength(apaReferences.length);
  });
});
