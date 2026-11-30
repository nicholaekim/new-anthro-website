import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { fixtureChapters } from "@/test/fixtures";
import { NavMenu } from "./NavMenu";
import { navLinks } from "./navLinks";
import { PlaceDateTag } from "./PlaceDateTag";

vi.mock("next/navigation", () => ({ usePathname: () => "/chapters/fixture-2" }));

const chapters = fixtureChapters();
const menuLinks = navLinks(chapters);

function openMenu() {
  const utils = render(
    <>
      <NavMenu links={menuLinks} />
      <button type="button">After the menu</button>
    </>,
  );
  const details = utils.container.querySelector("details");
  const summary = utils.container.querySelector("summary");
  if (!details || !summary) throw new Error("menu missing");
  details.open = true;
  return { ...utils, details, summary };
}

describe("NavMenu", () => {
  it("opens from one control", () => {
    const { container } = render(<NavMenu links={menuLinks} />);
    expect(container.querySelectorAll("summary, button")).toHaveLength(1);
  });

  // At 320 by 568 with 200% text the panel ran 200px past the window, sideways and below, with
  // nothing to scroll: its least width now gives way to the window's, and it scrolls inside.
  // jsdom has no layout, so this only guards that the limits are present; the real check, that the
  // panel stays on screen at 320 by 568 with 200% text, is the browser sweep recorded in the README.
  it("keeps its panel within the window, scrolling inside it", () => {
    const { container } = render(<NavMenu links={menuLinks} />);
    const panel = container.querySelector('nav[aria-label="Site"]');
    expect(panel).toHaveClass("min-w-[min(16rem,calc(100vw-1rem))]", "max-w-[calc(100vw-1rem)]", "overflow-y-auto", "overscroll-contain");
    expect(panel?.className).toMatch(/max-h-\[calc\(100svh-/);
  });

  it("lists the opening, the four chapters and the ending, in order", () => {
    const { container } = render(<NavMenu links={menuLinks} />);
    const links = [...container.querySelectorAll("a")];
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      "/",
      "/chapters/fixture-1",
      "/chapters/fixture-2",
      "/chapters/fixture-3",
      "/chapters/fixture-4",
      "/ending",
    ]);
    chapters.forEach((c, i) => {
      const text = links[i + 1].textContent ?? "";
      expect(text).toContain(c.place);
      expect(text).toContain(String(c.historicalYear));
      expect(text).toContain(String(c.presentYear));
    });
  });

  it("shows the journey in the menu without repeating the chapter links", () => {
    const { container } = render(<NavMenu links={menuLinks} />);
    const nav = container.querySelector('nav[aria-label="Site"]');
    expect(nav?.querySelectorAll("[data-journey]")).toHaveLength(1);
    // Every link in the panel is one of the journey's stops, and each page appears once.
    const links = [...container.querySelectorAll("a")];
    expect(links).toHaveLength(6);
    for (const a of links) expect(a.closest("[data-journey]")).not.toBeNull();
    expect(new Set(links.map((a) => a.getAttribute("href"))).size).toBe(links.length);
    chapters.forEach((c) => {
      expect(container.querySelector(`a[href="/chapters/${c.slug}"]`)).toHaveAccessibleName(
        `${c.place}, ${c.historicalYear} to ${c.presentYear}`,
      );
    });
  });

  it("marks exactly the current page's link with aria-current", () => {
    const { container } = render(<NavMenu links={menuLinks} />);
    const current = container.querySelectorAll('a[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", "/chapters/fixture-2");
  });

  it("closes on Escape and returns focus to its summary", async () => {
    const user = userEvent.setup();
    const { details, summary, container } = openMenu();
    container.querySelector<HTMLAnchorElement>('a[href="/ending"]')?.focus();
    await user.keyboard("{Escape}");
    expect(details.open).toBe(false);
    expect(document.activeElement).toBe(summary);
  });

  it("closes when focus leaves it", async () => {
    const user = userEvent.setup();
    const { details, container } = openMenu();
    container.querySelector<HTMLAnchorElement>('a[href="/ending"]')?.focus();
    await user.tab();
    expect(document.activeElement).toHaveTextContent("After the menu");
    expect(details.open).toBe(false);
  });

  it("closes when the link to the current page is chosen", () => {
    const { details, container } = openMenu();
    const link = container.querySelector('a[aria-current="page"]');
    if (!link) throw new Error("no current link");
    link.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(link);
    expect(details.open).toBe(false);
  });
});

describe("NavMenu layering", () => {
  // At 320px the place-and-date tag (fixed, z-30) sat over the open panel's first stops.
  it("lifts the header above the place-and-date tag and the fixed chapter controls while the menu is open", () => {
    const css = readFileSync(resolve(process.cwd(), "src/app/styles/journey.css"), "utf8");
    const rule = css.match(/body > header:has\(> \[data-nav-menu\]\[open\]\) \{\s*z-index: (\d+);/);
    expect(rule).not.toBeNull();
    const { container } = render(<PlaceDateTag place="Fixture" historicalYear={1900} presentYear={2020} position={{ number: 1, count: 4 }} />);
    const tagLayer = Number(/\bz-(\d+)\b/.exec((container.firstElementChild as HTMLElement).className)?.[1]);
    expect(tagLayer).toBe(30);
    expect(Number(rule?.[1])).toBeGreaterThan(tagLayer);
  });
});
