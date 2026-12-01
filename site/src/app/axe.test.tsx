import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ChapterRoute from "@/app/chapters/[slug]/page";
import EndingPage from "@/app/ending/page";
import OpeningPage from "@/app/page";
import { ChapterPage } from "@/components/ChapterPage";
import { MotionSwitch } from "@/components/MotionSwitch";
import { NavMenu } from "@/components/NavMenu";
import { RestartButton } from "@/components/RestartButton";
import { navLinks } from "@/components/navLinks";
import { chapters } from "@/content";
import { MotionProvider } from "@/motion/MotionProvider";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => "/chapters/fixture-1",
}));
// The pages run against the shared fixture, never the live content (the browser scan covers that).
vi.mock("@/content", async () => (await import("@/test/fixtures")).fixtureContent());
vi.mock("@/content/pages", async () => (await import("@/test/fixtures")).fixturePages());

beforeEach(() => sessionStorage.setItem("opmb:motion", "still"));

const params = (slug: string) => ({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });

// The rules jsdom cannot decide, because it has no layout and no painting:
const RULES = {
  // Contrast needs computed colours over painted backgrounds; jsdom computes neither. Measured in the browser.
  "color-contrast": { enabled: false },
  "color-contrast-enhanced": { enabled: false },
  // Target size needs element boxes; every jsdom box is 0 by 0. Measured in the browser.
  "target-size": { enabled: false },
  // Scrollable regions need scroll sizes, which jsdom reports as 0. Checked in the browser.
  "scrollable-region-focusable": { enabled: false },
};

// The page as the layout serves it: html lang, the skip link, the header and the main content target.
function renderInLayout(page: ReactNode) {
  document.documentElement.lang = "en";
  document.title = "Fixture | One Person, Many Boxes";
  return render(
    <MotionProvider>
      <a href="#content">Skip to content</a>
      <header>
        <NavMenu links={navLinks(chapters)} />
        <RestartButton />
        <MotionSwitch />
      </header>
      <div id="content" tabIndex={-1}>
        {page}
      </div>
    </MotionProvider>,
  );
}

async function violations() {
  const result = await axe.run(document, { rules: RULES, resultTypes: ["violations"] });
  return result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(" ")) }));
}

describe("axe-core, every rule jsdom can evaluate", () => {
  it("the opening page", async () => {
    renderInLayout(<OpeningPage />);
    expect(await violations()).toEqual([]);
  });

  it("a chapter page with the person card and an outcome", async () => {
    renderInLayout(await ChapterRoute(params(chapters[0].slug)));
    expect(await violations()).toEqual([]);
  });

  it("a chapter page like Tobique: no person card, no outcome, no images", async () => {
    const slug = chapters.find((c) => !c.showPersonCard)?.slug as string;
    renderInLayout(await ChapterRoute(params(slug)));
    expect(await violations()).toEqual([]);
  });

  it("the ending page", async () => {
    renderInLayout(<EndingPage />);
    expect(await violations()).toEqual([]);
  });

  it("the open menu", async () => {
    const { container } = renderInLayout(<EndingPage />);
    await userEvent.click(container.querySelector("[data-nav-menu] summary") as HTMLElement);
    expect(container.querySelector("[data-nav-menu]")).toHaveAttribute("open");
    expect(await violations()).toEqual([]);
  });

  // The fixture chapters cite no real source, so the chapter here is a live one; its list is opened.
  it("a chapter page with its APA reference list open", async () => {
    const { louisiana } = await import("@/content/chapters/louisiana");
    const { person } = await import("@/content/person");
    const { container } = renderInLayout(<ChapterPage chapter={louisiana} person={person} next={{ href: "/ending", label: "Ending" }} />);
    await userEvent.click(container.querySelector("[data-apa-list] summary") as HTMLElement);
    expect(container.querySelector("[data-apa-list] details")).toHaveAttribute("open");
    expect(container.querySelectorAll("[data-apa-list] li").length).toBeGreaterThan(0);
    expect(await violations()).toEqual([]);
  });

  it("the ending page with its APA reference list open", async () => {
    const { container } = renderInLayout(<EndingPage />);
    await userEvent.click(container.querySelector("[data-apa-list] summary") as HTMLElement);
    expect(container.querySelector("[data-apa-list] details")).toHaveAttribute("open");
    expect(container.querySelectorAll("[data-apa-list] li").length).toBeGreaterThan(0);
    expect(await violations()).toEqual([]);
  });

  it("an open close view", async () => {
    const { container } = renderInLayout(await ChapterRoute(params(chapters[0].slug)));
    await userEvent.click(container.querySelector<HTMLElement>("[data-close-view-open]") as HTMLElement);
    expect(document.querySelector("dialog[open]")).not.toBeNull();
    expect(await violations()).toEqual([]);
  });
});
