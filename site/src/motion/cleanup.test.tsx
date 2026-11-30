import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MOTION_QUERY } from "@/motion/room";
import { chapters, person } from "@/content";

// The real chapter pages, in full motion at the breakpoint: every pin, scrub and section reveal is
// set up, then the page goes away or Motion is turned off, and nothing may be left behind.

// jsdom has no layout, so line splitting means nothing here.
vi.mock("gsap/SplitText", () => {
  class SplitText {
    lines: Element[] = [];
    revert() {}
    kill() {}
    static register() {}
  }
  return { SplitText, default: SplitText };
});

beforeEach(() => sessionStorage.clear());
function slotHeight(height: number) {
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.hasAttribute("data-change-of-date") ? height : 0;
  });
}
// A slot beat 6's pinned content fits, unless a test says otherwise.
beforeEach(() => slotHeight(10000));

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-room");
});

// jsdom matches no media query; here the window is wide (the motion query) and nothing asks for
// reduced motion, as in EraSwitch.test.tsx.
function wideWindow() {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (media: string) =>
      ({
        media,
        matches: media === MOTION_QUERY,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  );
}

// Every section after the title page reports its top far below the view, so each one's entrance
// (SectionReveals) is set up with its own trigger, as on a real first load.
function placeLaterSectionsBelowTheView(top = 5000) {
  const real = HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (!this.closest("section[data-beat]:not([data-beat='1'])")) return real.call(this);
    return { top, bottom: top + 100, left: 0, right: 100, width: 100, height: 100, x: 0, y: top, toJSON: () => ({}) };
  });
}

// The motion override lives in module memory, so every test loads the modules fresh, as a page load would.
async function renderFull(slug: string) {
  wideWindow();
  placeLaterSectionsBelowTheView();
  sessionStorage.setItem("opmb:motion", "full");
  vi.resetModules();
  const [{ MotionProvider }, { ChapterPage }, { MotionSwitch }, { gsap, ScrollTrigger }] = await Promise.all([
    import("@/motion/MotionProvider"),
    import("@/components/ChapterPage"),
    import("@/components/MotionSwitch"),
    import("@/motion/gsap"),
  ]);
  const chapter = chapters.find((c) => c.slug === slug);
  if (!chapter) throw new Error(`no chapter ${slug}`);
  const utils = render(
    <MotionProvider>
      <MotionSwitch />
      <ChapterPage chapter={chapter} person={person} next={{ href: "/ending", label: "Ending" }} position={{ number: 1, count: 4 }} />
    </MotionProvider>,
  );
  // Tweens still holding an element of the page (a reverted or killed one is gone from the timeline).
  const elementTweens = () =>
    gsap.globalTimeline
      .getChildren(true, true, false)
      .flatMap((t) => t.targets() as unknown[])
      .filter((x): x is Element => x instanceof Element);
  return { ...utils, chapter, ScrollTrigger, elementTweens };
}

// next/image writes its own color: transparent on every img; anything else inline, even an empty
// style attribute, is a leftover.
const leftoverStyles = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLElement>("[style]")]
    .filter((el) => el.tagName !== "IMG")
    .map((el) => `${el.outerHTML.slice(0, 40)} style=${JSON.stringify(el.getAttribute("style"))}`);

// The pinned sections' triggers: beat 2's, and beat 6's where the chapter has that section.
function expectPins(container: HTMLElement, triggers: { trigger?: Element }[]) {
  const within = (beat: string) => {
    const section = container.querySelector(`section[data-beat="${beat}"]`);
    return triggers.filter((t) => t.trigger && section?.contains(t.trigger)).length;
  };
  expect(within("2")).toBeGreaterThan(0);
  const hasBeat6 = !!container.querySelector('section[data-beat="6"]');
  expect(within("6") > 0).toBe(hasBeat6);
  expect(container.querySelectorAll("[data-pinned]")).toHaveLength(hasBeat6 ? 1 : 0);
}

const twoFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

describe("motion clean-up on the real chapter pages", () => {
  it.each(chapters.map((c) => c.slug))("%s: removes every scroll trigger when the page unmounts", async (slug) => {
    const { container, unmount, chapter, ScrollTrigger, elementTweens } = await renderFull(slug);
    // Beat 2 pins, and beat 6 too where the chapter has it; the tweens hold the page's elements.
    expectPins(container, ScrollTrigger.getAll());
    expect(elementTweens().length).toBeGreaterThan(0);

    unmount();

    expect(ScrollTrigger.getAll()).toHaveLength(0);
    expect(elementTweens()).toEqual([]);
    expect(chapter.slug).toBe(slug);
  });

  it.each(chapters.map((c) => c.slug))("%s: removes every scroll trigger when motion is turned off", async (slug) => {
    const { container, ScrollTrigger, elementTweens } = await renderFull(slug);
    expectPins(container, ScrollTrigger.getAll());

    await userEvent.click(screen.getByRole("button", { name: "Motion" }));
    await twoFrames();

    expect(screen.getByRole("button", { name: "Motion" })).toHaveAttribute("aria-pressed", "false");
    expect(ScrollTrigger.getAll()).toHaveLength(0);
    expect(elementTweens()).toEqual([]);
    expect(container.querySelectorAll("[data-pinned], [data-entering]")).toHaveLength(0);
    // No pin spacer is left around a section, and nothing a tween wrote is left inline.
    for (const section of container.querySelectorAll("section[data-beat]")) expect(section.parentElement?.tagName).toBe("MAIN");
    expect(leftoverStyles(container)).toEqual([]);
  });

  // The room changes without Motion changing: data-room on <html> (room.ts) loses "pins", as when
  // large text or a short window leaves no room for them. Both pins must be taken down at once.
  it.each(chapters.map((c) => c.slug))("%s: takes the pins down when data-room loses its room for them", async (slug) => {
    const { container, ScrollTrigger, chapter } = await renderFull(slug);
    expectPins(container, ScrollTrigger.getAll());
    const pinTriggers = () =>
      ScrollTrigger.getAll().filter((t) => t.vars.pin && ["2", "6"].some((b) => container.querySelector(`section[data-beat="${b}"]`)?.contains(t.trigger ?? null)));
    expect(pinTriggers().length).toBeGreaterThan(0);
    const range = container.querySelector<HTMLInputElement>('section[data-beat="6"] [data-era-control] input');
    // Beat 6 moved on to 2020 before the room changes.
    if (range) fireEvent.change(range, { target: { value: String(chapter.presentYear) } });

    // Every other trigger is measured again (no resize happens to do it).
    const refresh = vi.spyOn(ScrollTrigger, "refresh");
    await act(async () => {
      document.documentElement.setAttribute("data-room", "wide tall");
      await twoFrames();
    });

    expect(refresh).toHaveBeenCalled();
    expect(pinTriggers()).toEqual([]);
    expect(container.querySelectorAll("[data-pinned], .pin-spacer")).toHaveLength(0);
    // Nothing the pins wrote is left inline on the wrappers they held or the drifting type (the
    // stage's own entrance, a section reveal, is not a pin's).
    const pinned = [
      container.querySelector('section[data-beat="2"] [data-place-figures]')?.parentElement,
      ...container.querySelectorAll('section[data-beat="2"] [data-depth]'),
      container.querySelector("[data-change-of-date]"),
    ].filter((el): el is Element => !!el);
    expect(pinned.length).toBeGreaterThan(0);
    for (const el of pinned) expect(el.getAttribute("style"), el.outerHTML.slice(0, 60)).toBeNull();
    if (range) {
      // Leaving the pin returns beat 6 to the historical date.
      expect(range.value).toBe(String(chapter.historicalYear));
      expect(container.querySelector("[data-date-indicator]")).toHaveTextContent(String(chapter.historicalYear));
    }
  });

  // Beat 6's pinned content must fit the slot the pin leaves it (nothing scrolls inside the pin).
  // jsdom has no layout: the slot's height (the pinned wrapper's clientHeight) is stubbed, and the
  // content's rects are the stub of placeLaterSectionsBelowTheView (100px tall, from the
  // wrapper's own top). Every other test has a slot it fits (beforeEach). The browser sweep is
  // the real check.

  it("keeps beat 6 pinned while its content fits the slot", async () => {
    slotHeight(10000);
    const { container, ScrollTrigger } = await renderFull("louisiana");
    await act(async () => {
      await twoFrames();
      ScrollTrigger.refresh();
      await twoFrames();
    });
    expectPins(container, ScrollTrigger.getAll());
  });

  it("never shows beat 6 pinned when its content does not fit from the start, not for one frame", async () => {
    slotHeight(50);
    const { container } = await renderFull("louisiana");
    // Measured in the set-up itself (a layout effect), before any frame is drawn.
    expect(container.querySelector("[data-change-of-date]")).not.toHaveAttribute("data-pinned");
    expect(container.querySelector('section[data-beat="6"] .pin-spacer')).toBeNull();
  });

  it("takes beat 6's pin down when its content stops fitting, and leaves nothing of it behind", async () => {
    const { container, ScrollTrigger, chapter } = await renderFull("louisiana");
    const beat6 = () => ScrollTrigger.getAll().filter((t) => t.vars.pin && container.querySelector('section[data-beat="6"]')?.contains(t.trigger ?? null));
    expect(beat6().length).toBeGreaterThan(0);
    const range = container.querySelector<HTMLInputElement>('section[data-beat="6"] [data-era-control] input');
    if (range) fireEvent.change(range, { target: { value: String(chapter.presentYear) } });
    // The content grows past the slot (a reader's own text spacing applied late); the next
    // measuring (here a refresh) finds it.
    slotHeight(50);
    await act(async () => {
      ScrollTrigger.refresh();
      await twoFrames();
    });
    expect(beat6()).toEqual([]);
    expect(container.querySelector("[data-change-of-date]")).not.toHaveAttribute("data-pinned");
    expect(container.querySelector('section[data-beat="6"] .pin-spacer')).toBeNull();
    expect(container.querySelector("[data-change-of-date]")?.getAttribute("style")).toBeNull();
    expect(range?.value).toBe(String(chapter.historicalYear));
    expect(container.querySelector("[data-date-indicator]")).toHaveTextContent(String(chapter.historicalYear));
    // Beat 2's pin is not affected.
    expect(ScrollTrigger.getAll().some((t) => t.vars.pin && container.querySelector('section[data-beat="2"]')?.contains(t.trigger ?? null))).toBe(true);
  });

  it("holds the reader's place before the room takes the pins away and restores it after measuring again", async () => {
    const order: string[] = [];
    vi.doMock("@/motion/keepPlace", () => ({
      holdPlace: () => order.push("hold"),
      restorePlace: () => order.push("restore"),
    }));
    try {
      const { ScrollTrigger } = await renderFull("louisiana");
      vi.spyOn(ScrollTrigger, "refresh").mockImplementation(() => void order.push("refresh"));
      order.length = 0;
      await act(async () => {
        document.documentElement.setAttribute("data-room", "wide tall");
        await twoFrames();
      });
      expect(order[0]).toBe("hold");
      const refreshed = order.indexOf("refresh");
      expect(refreshed).toBeGreaterThan(0);
      expect(order.indexOf("restore", refreshed)).toBeGreaterThan(refreshed);
    } finally {
      vi.doUnmock("@/motion/keepPlace");
    }
  });

  // Section 6 fell back because it did not fit: it is tried again only once resizing has stopped,
  // not on every resize event of a drag (each try pins, measures and unpins the section, and
  // measures every trigger again).
  describe("trying beat 6's pin again after a resize", () => {
    const realWidth = window.innerWidth;
    const setWidth = (w: number) => Object.defineProperty(window, "innerWidth", { configurable: true, value: w });
    afterEach(() => {
      setWidth(realWidth);
      vi.useRealTimers();
    });

    async function fallenBack() {
      slotHeight(50);
      const page = await renderFull("louisiana");
      await act(async () => {
        await twoFrames();
      });
      expect(page.container.querySelector("[data-change-of-date]")).not.toHaveAttribute("data-pinned");
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      const refresh = vi.spyOn(page.ScrollTrigger, "refresh");
      return { ...page, refresh };
    }

    it("does not try again on a resize event that leaves the size as it was", async () => {
      const { refresh } = await fallenBack();
      await act(async () => {
        window.dispatchEvent(new Event("resize"));
        vi.advanceTimersByTime(1000);
      });
      expect(refresh).not.toHaveBeenCalled();
    });

    it("tries once, after the last of a burst of resize events", async () => {
      const { refresh, container } = await fallenBack();
      await act(async () => {
        for (let w = 1030; w < 1040; w++) {
          setWidth(w);
          window.dispatchEvent(new Event("resize"));
          vi.advanceTimersByTime(20);
        }
      });
      expect(refresh).not.toHaveBeenCalled();
      await act(async () => {
        vi.advanceTimersByTime(250);
      });
      // One try: pinned and measured again (one refresh), found too tall, unpinned (another).
      expect(refresh).toHaveBeenCalledTimes(2);
      expect(container.querySelector("[data-change-of-date]")).not.toHaveAttribute("data-pinned");
    });

    it("does nothing once the page has gone", async () => {
      const { refresh, unmount } = await fallenBack();
      await act(async () => {
        setWidth(1100);
        window.dispatchEvent(new Event("resize"));
      });
      unmount();
      // The pending try is cancelled with the page.
      expect(vi.getTimerCount()).toBe(0);
      refresh.mockClear();
      vi.advanceTimersByTime(1000);
      expect(refresh).not.toHaveBeenCalled();
    });
  });

  it("leaves no style attribute on the person card's bars once their emphasis has drawn, nor after Motion is turned off", async () => {
    const { container } = await renderFull("louisiana");
    // Scroll to beat 4: sections up to it are at the top of the view, the rest far below.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const beat = Number(this.closest<HTMLElement>("section[data-beat]")?.dataset.beat ?? 0);
      const top = beat > 4 ? 5000 : 0;
      return { top, bottom: top + 100, left: 0, right: 100, width: 100, height: 100, x: 0, y: top, toJSON: () => ({}) };
    });
    await act(async () => {
      window.dispatchEvent(new Event("scroll"));
      await twoFrames();
    });
    expect(container.querySelector("[data-emphasis]")).toHaveAttribute("data-emphasis", "historical");
    // The bars' tween (0.35s) has run to its end.
    await act(() => new Promise((resolve) => setTimeout(resolve, 600)));
    const styledBars = () => [...container.querySelectorAll("[data-fact-bar][style]")].map((b) => b.getAttribute("style"));
    expect(styledBars()).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Motion" }));
    await twoFrames();
    expect(styledBars()).toEqual([]);
  });
});
