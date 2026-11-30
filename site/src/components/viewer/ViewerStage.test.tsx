import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Highlight } from "@/content/regions";
import { slot } from "@/content/slot";
import type { Item } from "@/content/types";
import { fixtureItem } from "@/test/fixtures";

// jsdom has no layout: the viewport reports a fixed size, and a ResizeObserver reports once, on
// observe, as a browser does. The page is 10 by 10, so it is drawn 300 by 300 in a 400 by 300 view.
// dialogScrolls: whether the dialog is one scrolling column (below the breakpoint).
let dialogScrolls = true;
// The image area's size, and a way to report a change of it (a resized window), as a browser would.
let areaSize = { width: 400, height: 300 };
let resized: () => void = () => {};
beforeEach(() => {
  sessionStorage.clear();
  dialogScrolls = true;
  areaSize = { width: 400, height: 300 };
  class Observer {
    constructor(private readonly callback: ResizeObserverCallback) {}
    observe() {
      resized = () => act(() => this.callback([], this as unknown as ResizeObserver));
      this.callback([], this as unknown as ResizeObserver);
    }
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer);
  const size = (el: Element, viewport: number, dialog: number) =>
    el.matches("[data-viewer-viewport]") ? viewport : el.matches("dialog") ? dialog : 0;
  vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
    return size(this, areaSize.width, 1000);
  });
  vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) {
    return size(this, areaSize.height, 800);
  });
  vi.spyOn(Element.prototype, "scrollHeight", "get").mockImplementation(function (this: Element) {
    return this.matches("dialog") && dialogScrolls ? 2000 : size(this, areaSize.height, 800);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  sessionStorage.clear();
});

function scan(): { item: Item; highlights: Highlight[] } {
  const item = fixtureItem("item");
  item.image = { src: "/scan.png", width: 10, height: 10 };
  item.annotations = [{ id: "item-annotation-1", text: slot("first annotation") }];
  const highlights: Highlight[] = [
    { id: "h-1", label: "Paragraph 1", region: { x: 0.1, y: 0.1, w: 0.3, h: 0.1 }, annotationIds: ["item-annotation-1"] },
    { id: "h-2", label: "Paragraph 2", region: { x: 0.1, y: 0.5, w: 0.3, h: 0.1 }, annotationIds: [] },
  ];
  return { item, highlights };
}

// The modules are loaded fresh, as a page load would, so the stored motion mode is read.
async function openViewer(mode: "full" | "still" = "still", change?: (item: Item) => void) {
  sessionStorage.setItem("opmb:motion", mode);
  vi.resetModules();
  const [{ MotionProvider }, { CloseView }, { gsap }] = await Promise.all([
    import("@/motion/MotionProvider"),
    import("../CloseView"),
    import("@/motion/gsap"),
  ]);
  const { item, highlights } = scan();
  change?.(item);
  const user = userEvent.setup();
  render(
    <MotionProvider>
      <CloseView item={item} highlights={highlights} />
    </MotionProvider>,
  );
  await user.click(screen.getByRole("button", { name: /open close view/i }));
  const dialog = document.querySelector("dialog") as HTMLDialogElement;
  const area = within(dialog).getByRole("group", { name: "Page image" });
  const page = () => (area.querySelector("[data-viewer-page]") as HTMLElement).style.transform;
  return { dialog, area, page, user, gsap };
}

// The whole page, centred across the view.
const WHOLE = "translate(50px) scale(1)";

const wheel = (el: Element, init: WheelEventInit) => {
  const event = new WheelEvent("wheel", { cancelable: true, bubbles: true, ...init });
  act(() => {
    el.dispatchEvent(event);
  });
  return event;
};

describe("the viewer's page", () => {
  it("draws one outline button per highlight, named by its number and label, over the page at its whole size", async () => {
    const { area, page } = await openViewer();
    expect(page()).toBe(WHOLE);
    // Named by the number drawn on it, then the label: the visible text is in the name (WCAG 2.5.3).
    expect(within(area).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["1. Paragraph 1", "2. Paragraph 2"]);
    for (const outline of within(area).getAllByRole("button")) {
      const number = outline.querySelector("[data-outline-number]")?.textContent ?? "";
      expect(number).not.toBe("");
      expect(outline.getAttribute("aria-label")?.startsWith(`${number}.`)).toBe(true);
    }
  });

  it("marks an outline chosen, zooms to it, and says so", async () => {
    const { dialog, area, page, user } = await openViewer();
    const outline = within(area).getByRole("button", { name: "2. Paragraph 2" });
    await user.click(outline);
    expect(outline).toHaveAttribute("aria-current", "true");
    expect(within(area).getByRole("button", { name: "1. Paragraph 1" })).not.toHaveAttribute("aria-current");
    expect(page()).not.toBe(WHOLE);
    expect(dialog).toHaveTextContent("Showing Paragraph 2.");
  });

  it("moves and zooms by keys only while the image area itself has focus", async () => {
    const { area, page } = await openViewer();
    const outline = within(area).getByRole("button", { name: "1. Paragraph 1" });
    const start = page();
    fireEvent.keyDown(outline, { key: "+" });
    fireEvent.keyDown(outline, { key: "ArrowUp" });
    expect(page()).toBe(start);
    fireEvent.keyDown(area, { key: "+" });
    const zoomed = page();
    expect(zoomed).toContain("scale(1.25)");
    fireEvent.keyDown(area, { key: "ArrowUp" });
    expect(page()).not.toBe(zoomed);
    fireEvent.keyDown(area, { key: "-" });
    expect(page()).toContain("scale(1)");
  });

  it("announces the zoom after Reset and Fit width", async () => {
    const { dialog, user } = await openViewer();
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    expect(dialog).toHaveTextContent("Zoom 133 percent");
    await user.click(within(dialog).getByRole("button", { name: /reset/i }));
    expect(dialog).toHaveTextContent("Zoom 100 percent");
  });

  it("in still mode moves at once and never starts a tween", async () => {
    const { dialog, area, page, user, gsap } = await openViewer("still");
    const to = vi.spyOn(gsap, "to");
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    expect(page()).toContain("scale(1.333");
    await user.click(within(area).getByRole("button", { name: "1. Paragraph 1" }));
    await user.click(within(dialog).getByRole("button", { name: /reset/i }));
    expect(page()).toBe(WHOLE);
    expect(to).not.toHaveBeenCalled();
  });

  it("in full motion glides to a chosen view", async () => {
    const { dialog, user, gsap } = await openViewer("full");
    const to = vi.spyOn(gsap, "to");
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    expect(to).toHaveBeenCalled();
  });
});

describe("keyboard focus on an outline", () => {
  it("brings an outline out of view into view by moving the page, and keeps the viewport itself unscrolled", async () => {
    const { area, page } = await openViewer();
    for (let i = 0; i < 9; i++) fireEvent.keyDown(area, { key: "+" });
    for (let i = 0; i < 9; i++) fireEvent.keyDown(area, { key: "ArrowLeft" });
    for (let i = 0; i < 9; i++) fireEvent.keyDown(area, { key: "ArrowUp" });
    const outline = within(area).getByRole("button", { name: "2. Paragraph 2" });
    const placed = () => {
      const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(outline.style.transform);
      return { x: Number(m?.[1]), y: Number(m?.[2]), w: parseFloat(outline.style.width), h: parseFloat(outline.style.height) };
    };
    expect(placed().y).toBeGreaterThan(300); // below the view
    const before = page();
    area.scrollTop = 120; // what the browser does to show a focused element in an overflow-hidden box
    act(() => outline.focus());
    expect(page()).not.toBe(before);
    const r = placed();
    expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.y + Math.min(r.h, 300)).toBeLessThanOrEqual(300);
    expect(area.scrollTop).toBe(0);
  });
});

describe("scrolling past the page", () => {
  it("lets the wheel scroll the dialog while the page is whole and the dialog scrolls; zooms once zoomed in", async () => {
    const { area, page } = await openViewer();
    expect(wheel(area, { deltaY: 100 }).defaultPrevented).toBe(false);
    expect(wheel(area, { deltaY: -100 }).defaultPrevented).toBe(false);
    expect(page()).toContain("scale(1)");
    // A pinch on a trackpad (ctrl and the wheel) still zooms.
    expect(wheel(area, { deltaY: -50, ctrlKey: true }).defaultPrevented).toBe(true);
    expect(page()).not.toContain("scale(1)");
    expect(wheel(area, { deltaY: -100 }).defaultPrevented).toBe(true);
  });

  it("zooms with the wheel when the dialog does not scroll (side by side)", async () => {
    dialogScrolls = false;
    const { area, page } = await openViewer();
    expect(wheel(area, { deltaY: -100 }).defaultPrevented).toBe(true);
    expect(page()).not.toContain("scale(1)");
  });

  it("leaves vertical touch scrolling to the browser while the page is whole, and pans once zoomed", async () => {
    const { area } = await openViewer();
    expect(area.style.touchAction).toBe("pan-y");
    fireEvent.keyDown(area, { key: "+" });
    expect(area.style.touchAction).toBe("none");
  });
});

describe("the zoom controls", () => {
  it("shows the current zoom as text, beside the controls, not hidden from anyone", async () => {
    const { dialog, user } = await openViewer();
    const level = dialog.querySelector("[data-zoom-level]") as HTMLElement;
    expect(level).toHaveTextContent("Zoom 100%, whole page");
    expect(level.closest("[aria-hidden]")).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Zoom in" }));
    expect(level).toHaveTextContent("Zoom 125%");
    expect(level).not.toHaveTextContent("whole page");
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    expect(level).toHaveTextContent("Zoom 133%");
  });

  it("names every zoom control and shows when one can go no further", async () => {
    const { dialog, area, user } = await openViewer();
    const group = within(dialog).getByRole("group", { name: "Zoom" });
    const buttons = within(group).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Zoom in", "Zoom out", "Fit width", "Reset to the whole page"]);
    expect(within(group).getByRole("button", { name: "Reset to the whole page" })).toBeInTheDocument();
    for (const b of buttons) expect(b.textContent?.trim()).not.toBe("");
    const zoomIn = within(group).getByRole("button", { name: "Zoom in" });
    const zoomOut = within(group).getByRole("button", { name: "Zoom out" });
    // At the whole page there is no further out.
    expect(zoomOut).toHaveAttribute("aria-disabled", "true");
    expect(zoomIn).not.toHaveAttribute("aria-disabled");
    for (let i = 0; i < 12; i++) fireEvent.keyDown(area, { key: "+" });
    expect(zoomIn).toHaveAttribute("aria-disabled", "true");
    expect(zoomOut).not.toHaveAttribute("aria-disabled");
    expect(dialog.querySelector("[data-zoom-level]")).toHaveTextContent("800%");
    await user.click(zoomIn);
    expect(dialog.querySelector("[data-zoom-level]")).toHaveTextContent("800%");
    // The image area itself and its instructions are named too.
    expect(area).toHaveAccessibleName("Page image");
    expect(area).toHaveAccessibleDescription(/plus and minus zoom/i);
  });

  it("keeps the image's aspect ratio at every zoom: one scale for both axes, the page box in the image's proportions", async () => {
    const { area, user, dialog } = await openViewer();
    const box = area.querySelector("[data-viewer-page]") as HTMLElement;
    const check = () => {
      expect(parseFloat(box.style.width) / parseFloat(box.style.height)).toBeCloseTo(10 / 10, 6);
      // translate(...) scale(s): a single scale factor, never scale(x, y).
      expect(box.style.transform).toMatch(/scale\([\d.]+\)$/);
      const img = box.querySelector("img") as HTMLImageElement;
      expect(img.getAttribute("width")).toBe("10");
      expect(img.getAttribute("height")).toBe("10");
    };
    check();
    for (let i = 0; i < 5; i++) {
      fireEvent.keyDown(area, { key: "+" });
      check();
    }
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    check();
    await user.click(within(area).getByRole("button", { name: "2. Paragraph 2" }));
    check();
  });
});

describe("stepping through passages", () => {
  it("moves at once with motion off, never starting a tween", async () => {
    const { dialog, page, user, gsap } = await openViewer("still");
    const to = vi.spyOn(gsap, "to");
    await user.click(within(dialog).getByRole("button", { name: "Next passage" }));
    const first = page();
    expect(first).not.toBe(WHOLE);
    await user.click(within(dialog).getByRole("button", { name: "Next passage" }));
    expect(page()).not.toBe(first);
    expect(to).not.toHaveBeenCalled();
  });

  it("glides with motion on, as choosing a highlight does", async () => {
    const { dialog, user, gsap } = await openViewer("full");
    const to = vi.spyOn(gsap, "to");
    await user.click(within(dialog).getByRole("button", { name: "Next passage" }));
    expect(to).toHaveBeenCalled();
  });
});

// Where the page is drawn (its transform and laid-out size), and where each outline is drawn.
const numbers = (transform: string) => {
  const m = /translate\(([-\d.e]+)px(?:, ([-\d.e]+)px)?\)(?: scale\(([-\d.e]+)\))?/.exec(transform);
  if (!m) throw new Error(`no transform in "${transform}"`);
  return { x: Number(m[1]), y: Number(m[2] ?? 0), scale: Number(m[3] ?? 1) };
};
function expectOutlinesOnPassages(area: HTMLElement) {
  const pageEl = area.querySelector("[data-viewer-page]") as HTMLElement;
  const view = numbers(pageEl.style.transform);
  const width = parseFloat(pageEl.style.width);
  const height = parseFloat(pageEl.style.height);
  for (const h of scan().highlights) {
    const outline = area.querySelector<HTMLElement>(`[data-highlight="${h.id}"]`) as HTMLElement;
    const at = numbers(outline.style.transform);
    expect(at.x).toBeCloseTo(view.x + h.region.x * width * view.scale, 2);
    expect(at.y).toBeCloseTo(view.y + h.region.y * height * view.scale, 2);
    expect(parseFloat(outline.style.width)).toBeCloseTo(h.region.w * width * view.scale, 2);
    expect(parseFloat(outline.style.height)).toBeCloseTo(h.region.h * height * view.scale, 2);
  }
}

describe("the first view", () => {
  it("opens a tall document at the width of the image area, from its top, where the whole page would leave the width mostly empty", async () => {
    // 10 by 20 in 400 by 300: whole, the page is 150 wide; at fit width 400 (267%).
    const { dialog, page } = await openViewer("still", (item) => (item.image = { src: "/scan.png", width: 10, height: 20 }));
    expect(numbers(page()).scale).toBeCloseTo(400 / 150, 3);
    expect(numbers(page()).y).toBe(0);
    expect(within(dialog).getByText(/267%/)).toBeInTheDocument();
  });

  it("opens a photograph whole, however tall", async () => {
    const { page } = await openViewer("still", (item) => {
      item.kind = "photograph";
      item.image = { src: "/scan.png", width: 10, height: 20 };
    });
    expect(numbers(page()).scale).toBe(1);
  });

  it("opens a document whole where the whole page already fills most of the width", async () => {
    const { page } = await openViewer();
    expect(page()).toBe(WHOLE);
  });
});

describe("the outlines stay on their passages", () => {
  it("at the whole page, at fit width, at the largest zoom and after the image area changes size", async () => {
    const { dialog, area, user } = await openViewer();
    expectOutlinesOnPassages(area);
    await user.click(within(dialog).getByRole("button", { name: "Fit width" }));
    expectOutlinesOnPassages(area);
    for (let i = 0; i < 12; i++) fireEvent.keyDown(area, { key: "+" });
    expect(within(dialog).getByText(/800%/)).toBeInTheDocument();
    expectOutlinesOnPassages(area);
    // A narrower, taller area (a window resized across the breakpoint): the page is laid out
    // again at its new fitted size, and the outlines follow it.
    areaSize = { width: 250, height: 500 };
    resized();
    expect(parseFloat((area.querySelector("[data-viewer-page]") as HTMLElement).style.width)).toBe(250);
    expectOutlinesOnPassages(area);
    areaSize = { width: 900, height: 600 };
    resized();
    expectOutlinesOnPassages(area);
  });
});

describe("loading the page", () => {
  it("says the page is loading until it has loaded, then says nothing", async () => {
    const { area, dialog } = await openViewer();
    const status = await within(dialog).findByRole("status", { name: "" });
    await vi.waitFor(() => expect(status).toHaveTextContent("Loading the page"));
    expect(status).toHaveTextContent("Loading the page");
    fireEvent.load(area.querySelector("[data-viewer-page] img") as HTMLImageElement);
    await vi.waitFor(() => expect(within(dialog).queryByRole("status", { name: "" })).toBeNull());
    expect(within(dialog).queryByText(/loading the page/i)).toBeNull();
  });

  it("says so, with the original source, when the file cannot be loaded", async () => {
    const { area, dialog } = await openViewer("still", (item) => {
      item.status = "sourced";
      item.provenance.reference = "fixture reference; https://example.org/catalogue/item-7";
    });
    fireEvent.error(area.querySelector("[data-viewer-page] img") as HTMLImageElement);
    await vi.waitFor(() => expect(within(dialog).getByRole("status", { name: "" })).toHaveTextContent("The page could not be loaded."));
    expect(within(dialog).getByRole("link", { name: /original source/i })).toHaveAttribute("href", "https://example.org/catalogue/item-7");
  });
});

describe("double-click", () => {
  // A real double-click on the image area: two presses there, then the dblclick.
  const doubleClick = (area: Element) => {
    for (let i = 0; i < 2; i++) {
      fireEvent.pointerDown(area, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 200, clientY: 150 });
      fireEvent.pointerUp(area, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 200, clientY: 150 });
    }
    fireEvent.doubleClick(area, { clientX: 200, clientY: 150 });
  };

  it("zooms in about the point clicked, and back to the whole page at the largest zoom", async () => {
    const { area, page } = await openViewer();
    doubleClick(area);
    expect(numbers(page()).scale).toBe(2);
    for (let i = 0; i < 2; i++) doubleClick(area);
    expect(numbers(page()).scale).toBe(8);
    doubleClick(area);
    expect(page()).toBe(WHOLE);
  });

  it("does not zoom for a dblclick whose first click opened the close view (one press on the image area)", async () => {
    const { area, page, dialog } = await openViewer();
    fireEvent.pointerDown(area, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 200, clientY: 150 });
    fireEvent.pointerUp(area, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 200, clientY: 150 });
    fireEvent.doubleClick(area, { clientX: 200, clientY: 150 });
    expect(page()).toBe(WHOLE);
    expect(within(dialog).getByRole("group", { name: "Zoom" })).not.toHaveTextContent(/Zoom \d+ percent/);
    // A real double-click after it still zooms.
    doubleClick(area);
    expect(numbers(page()).scale).toBe(2);
  });
});
