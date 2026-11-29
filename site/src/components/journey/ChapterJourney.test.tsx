import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import OpeningPage from "@/app/page";
import { CloseBeat } from "@/components/beats/CloseBeat";
import { fixtureChapters } from "@/test/fixtures";
import { navLinks } from "../navLinks";
import { ChapterJourney } from "./ChapterJourney";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => "/chapters/fixture-3",
}));
// The opening page and beat 8 run against the shared fixture, never the live content.
vi.mock("@/content", async () => (await import("@/test/fixtures")).fixtureContent());
vi.mock("@/content/pages", async () => (await import("@/test/fixtures")).fixturePages());

const chapters = fixtureChapters();
const links = navLinks(chapters);

function stops(root: HTMLElement = document.body) {
  return [...root.querySelectorAll<HTMLAnchorElement>("[data-journey] a")];
}

describe("ChapterJourney", () => {
  it("lists the four chapters in order with both years, between the opening and the ending", () => {
    render(<ChapterJourney links={links} />);
    const list = document.querySelector("[data-journey]");
    expect(list?.tagName).toBe("OL");
    const all = stops();
    expect(all.map((a) => a.getAttribute("href"))).toEqual([
      "/",
      ...chapters.map((c) => `/chapters/${c.slug}`),
      "/ending",
    ]);
    expect(all[0]).toHaveTextContent("Opening");
    expect(all.at(-1)).toHaveTextContent("Ending");
    chapters.forEach((c, i) => {
      // As shown: the place, the historical year, an arrow, the present year.
      expect(all[i + 1].textContent).toBe(`${c.place}, ${c.historicalYear} → ${c.presentYear}`);
    });
  });

  it("marks the current chapter with aria-current and a visible mark, and only that one", () => {
    render(<ChapterJourney links={links} current="/chapters/fixture-2" />);
    const current = document.querySelectorAll('[data-journey] a[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "/chapters/fixture-2");
    // The mark is part of the link, so its filled style (journey.css) follows aria-current.
    expect(current[0].querySelector("[data-journey-mark]")).not.toBeNull();
    for (const a of stops()) expect(a.querySelector("[data-journey-mark]")).toHaveAttribute("aria-hidden", "true");
  });

  it("marks the current chapter from the path shown when none is given", () => {
    render(<ChapterJourney links={links} />);
    const current = document.querySelector('[data-journey] a[aria-current="page"]');
    expect(current).toHaveAttribute("href", "/chapters/fixture-3");
  });

  it("reads the years as a range for screen readers, without the arrow", () => {
    render(<ChapterJourney links={links} />);
    chapters.forEach((c) => {
      expect(screen.getByRole("link", { name: `${c.place}, ${c.historicalYear} to ${c.presentYear}` })).toHaveAttribute(
        "href",
        `/chapters/${c.slug}`,
      );
    });
    for (const a of stops()) expect(a).not.toHaveAccessibleName(/→/);
    expect(screen.getByRole("link", { name: "Opening" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ending" })).toBeInTheDocument();
  });

  it("takes places and years from the content it is given", () => {
    const changed = fixtureChapters();
    changed[0].place = "Another place";
    changed[0].historicalYear = 1911;
    render(<ChapterJourney links={navLinks(changed)} />);
    expect(screen.getByRole("link", { name: "Another place, 1911 to 2020" })).toBeInTheDocument();
  });

  it("is a named navigation when labelled, and a plain list when not", () => {
    const { unmount } = render(<ChapterJourney links={links} label="All chapters" />);
    const nav = screen.getByRole("navigation", { name: "All chapters" });
    expect(within(nav).getAllByRole("link")).toHaveLength(6);
    unmount();
    render(<ChapterJourney links={links} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("the journey on the pages", () => {
  it("stands under Begin on the opening, once, with the opening marked", () => {
    const { container } = render(<OpeningPage />);
    expect(container.querySelectorAll("[data-journey]")).toHaveLength(1);
    const part = container.querySelector('[data-opening-part="begin"]');
    const [begin, journey] = [...(part?.children ?? [])];
    expect(begin).toHaveTextContent(/^Begin:/);
    expect(journey.querySelector("[data-journey]")).not.toBeNull();
    expect(container.querySelector('[data-journey] a[aria-current="page"]')).toHaveAttribute("href", "/");
  });

  it("closes beat 8, once, after the next-chapter link, with this chapter marked", () => {
    const { container } = render(<CloseBeat next={{ href: "/chapters/fixture-4", label: "Next chapter" }} />);
    expect(container.querySelectorAll("[data-journey]")).toHaveLength(1);
    const all = [...container.querySelectorAll("a")];
    expect(all[0]).toHaveTextContent("Next chapter");
    expect(all[0].closest("[data-journey]")).toBeNull();
    expect(stops(container)).toHaveLength(6);
    expect(container.querySelector('[data-journey] a[aria-current="page"]')).toHaveAttribute("href", "/chapters/fixture-3");
  });
});
