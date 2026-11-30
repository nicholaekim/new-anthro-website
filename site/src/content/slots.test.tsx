import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChapterPage } from "@/components/ChapterPage";
import { chapterImageOnlySlots, imageOnlySlots } from "@/components/sources/itemFields";
import { chapters, person } from "@/content";
import { ending, opening } from "@/content/pages";
import { isSlot, type Text } from "@/content/slot";
import type { Chapter, Item } from "@/content/types";

// The real content, not the fixtures: no development placeholder reaches a served page.

function slotPaths(value: unknown, path: string, out: string[]): string[] {
  if (Array.isArray(value)) value.forEach((v, i) => slotPaths(v, `${path}[${i}]`, out));
  else if (value !== null && typeof value === "object") {
    if (isSlot(value as Text)) out.push(path);
    else for (const [key, v] of Object.entries(value)) slotPaths(v, `${path}.${key}`, out);
  }
  return out;
}

// A chapter's items, with the path each sits at.
function itemsOf(c: Chapter): [string, Item][] {
  return [
    ["photograph", c.photograph],
    ...c.items.map((it, i): [string, Item] => [`items[${i}]`, it]),
    ...(c.present.instrument ? [["present.instrument", c.present.instrument] as [string, Item]] : []),
  ];
}

describe("unfilled slots in the real content", () => {
  it("are all fields the page leaves out because the image they describe is not shown", () => {
    const found = slotPaths({ chapters, person, opening, ending }, "content", []);
    const imageOnly = chapters.flatMap((c, n) => [
      ...itemsOf(c).flatMap(([p, it]) => imageOnlySlots(it).map((f) => `content.chapters[${n}].${p}.${f}`)),
      ...chapterImageOnlySlots(c).map((f) => `content.chapters[${n}].${f}`),
    ]);
    expect(found.length).toBeGreaterThan(0);
    expect([...found].sort()).toEqual([...imageOnly].sort());
  });

  it.each(chapters)("$slug: shows no \"Not yet written\" slot, and each item without its image shows the notice and its gap note", (c) => {
    const { container } = render(<ChapterPage chapter={c} person={person} next={{ href: "/ending", label: "Ending" }} />);
    expect(container.textContent).not.toContain("Not yet written");
    expect(container.querySelector("[data-slot]")).toBeNull();
    for (const [, item] of itemsOf(c)) {
      if (imageOnlySlots(item).length === 0) continue;
      const articles = container.querySelectorAll(`article[id="${item.id}"]`);
      expect(articles.length).toBeGreaterThan(0);
      expect(item.gapNote !== null && !isSlot(item.gapNote)).toBe(true);
      for (const article of articles) {
        const notice = article.querySelector("[data-image-notice]");
        expect(notice).toHaveTextContent("Image not shown");
        expect(notice?.textContent).toContain(item.gapNote as string);
      }
    }
  });
});
