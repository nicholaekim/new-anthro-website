import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Highlight } from "@/content/regions";
import { slot } from "@/content/slot";
import type { Item } from "@/content/types";
import { fixtureItem } from "@/test/fixtures";
import { CloseView } from "./CloseView";

function withImage(): Item {
  const item = fixtureItem("item");
  item.image = { src: "/scan.png", width: 10, height: 10 };
  return item;
}

function dialogOf(container: HTMLElement): HTMLDialogElement {
  const dialog = container.ownerDocument.querySelector("dialog");
  if (!dialog) throw new Error("no dialog");
  return dialog;
}

async function openView(item: Item, highlights?: Highlight[]) {
  const user = userEvent.setup();
  const { container } = render(<CloseView item={item} highlights={highlights} />);
  await user.click(screen.getByRole("button", { name: /open close view/i }));
  return dialogOf(container);
}

describe("CloseView", () => {
  it("moves focus inside when opened and back to its opener when closed", async () => {
    const user = userEvent.setup();
    const { container } = render(<CloseView item={withImage()} />);
    const dialog = dialogOf(container);
    const opener = screen.getByRole("button", { name: /open close view/i });

    await user.click(opener);
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);

    await user.click(within(dialog).getByRole("button", { name: /close/i }));
    expect(dialog).not.toHaveAttribute("open");
    expect(document.activeElement).toBe(opener);
  });

  it("has a visible heading naming it and a close button", async () => {
    const dialog = await openView(withImage());
    const heading = within(dialog).getByRole("heading", { level: 2 });
    expect(heading).toHaveTextContent(/close view/i);
    expect(dialog).toHaveAttribute("aria-labelledby", heading.id);
    expect(within(dialog).getByRole("button", { name: /close/i })).toBeInTheDocument();
  });

  it("names each opener after the item it opens", () => {
    const first = fixtureItem("first");
    const second = fixtureItem("second");
    first.provenance.title = slot("first fixture title");
    second.provenance.title = slot("second fixture title");
    render(
      <>
        <CloseView item={first} />
        <CloseView item={second} />
      </>,
    );
    const names = screen.getAllByRole("button", { name: /open close view/i }).map((b) => b.getAttribute("aria-label"));
    expect(screen.getByRole("button", { name: /open close view.*first fixture title/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /open close view.*second fixture title/i })).toBeInTheDocument();
    expect(new Set(names).size).toBe(2);
  });

  it('shows "Image not shown" in the reading view of an item without an image or a gap note', async () => {
    const dialog = await openView(fixtureItem("item"));
    expect(dialog.querySelector("[data-image-notice]")).toHaveTextContent("Image not shown");
  });

  it("offers no close view for an item with no image, no transcription and no annotations", () => {
    const { container } = render(<CloseView item={fixtureItem("photo", "photograph")} />);
    expect(container.querySelector("[data-close-view-open]")).toBeNull();
    expect(document.querySelector("dialog")).toBeNull();
  });

  it("shows the transcription, the annotations and the source information, in that order, without an image", async () => {
    const item = fixtureItem("item");
    item.provenance.reference = "fixture reference";
    const dialog = await openView(item);
    const text = dialog.textContent ?? "";
    const order = ["fixture transcription", "fixture annotation", "Source information"].map((t) => text.indexOf(t));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(within(dialog).queryByRole("group", { name: "Page image" })).toBeNull();
  });

  it("shows a translated transcription as a labelled original and translation", async () => {
    const item = fixtureItem("item");
    item.translation = slot("fixture translation");
    const dialog = await openView(item);
    const parts = [...dialog.querySelectorAll("[data-language-part]")];
    expect(parts.map((p) => p.getAttribute("data-language-part"))).toEqual(["original", "translation"]);
    expect(parts[0]).toHaveTextContent(/Original.*fixture transcription/);
    expect(parts[1]).toHaveTextContent(/English translation.*fixture translation/);
  });

  it("shows the gap note in the mount of an item without an image", async () => {
    const item = fixtureItem("item");
    item.gapNote = slot("fixture gap note");
    const dialog = await openView(item);
    const mount = dialog.querySelector("[data-empty-mount]");
    expect(mount).toHaveTextContent("fixture gap note");
    expect(mount).not.toHaveTextContent("No image");
  });
});

describe("CloseView with highlights", () => {
  function scanWithHighlights(): { item: Item; highlights: Highlight[] } {
    const item = withImage();
    item.annotations = [
      { id: "item-annotation-1", text: slot("first annotation") },
      { id: "item-annotation-2", text: slot("second annotation") },
    ];
    const highlights: Highlight[] = [
      { id: "h-1", label: "Paragraph 1", region: { x: 0.1, y: 0.1, w: 0.3, h: 0.1 }, annotationIds: ["item-annotation-2"] },
      { id: "h-2", label: "Paragraph 2", region: { x: 0.1, y: 0.5, w: 0.3, h: 0.1 }, annotationIds: [] },
    ];
    return { item, highlights };
  }

  it("lists the highlights under the image as buttons that open the close view at that highlight", async () => {
    const user = userEvent.setup();
    const { item, highlights } = scanWithHighlights();
    const { container } = render(<CloseView item={item} highlights={highlights} />);
    const list = screen.getByRole("list", { name: /highlights on this page/i });
    const opener = within(list).getByRole("button", { name: "Paragraph 1" });
    expect(within(list).getAllByRole("button").map((b) => b.textContent)).toEqual(["Paragraph 1", "Paragraph 2"]);

    await user.click(opener);
    const dialog = dialogOf(container);
    expect(dialog).toHaveAttribute("open");
    const chosen = within(dialog).getByRole("list", { name: "Highlights" }).querySelector('[aria-current="true"]');
    expect(chosen).toHaveTextContent("Paragraph 1");
    const marked = [...dialog.querySelectorAll('[data-annotation][aria-current="true"]')];
    expect(marked.map((m) => m.getAttribute("data-annotation"))).toEqual(["item-annotation-2"]);
    // Said a moment after opening, once the live region exists to announce it.
    expect(await within(dialog).findByText(/showing paragraph 1\. annotation 2 marked\./i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /^close$/i }));
    expect(document.activeElement).toBe(opener);
  });

  it("chooses a highlight from an annotation that discusses it, and marks that annotation", async () => {
    const { item, highlights } = scanWithHighlights();
    const user = userEvent.setup();
    const dialog = await openView(item, highlights);
    expect(dialog.querySelector('[aria-current="true"]')).toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "Show on page: Paragraph 1" }));
    expect(dialog.querySelector('[data-annotation="item-annotation-2"]')).toHaveAttribute("aria-current", "true");
    expect(dialog.querySelector('[data-annotation="item-annotation-1"]')).not.toHaveAttribute("aria-current");
    // Only an annotation that a highlight discusses offers to show it.
    expect(within(dialog).getAllByRole("button", { name: /show on page/i })).toHaveLength(1);
  });

  it("chooses a highlight by its name in the dialog and clears the marks of the previous one", async () => {
    const { item, highlights } = scanWithHighlights();
    const user = userEvent.setup();
    const dialog = await openView(item, highlights);
    const names = within(dialog).getByRole("list", { name: "Highlights" });
    // Each name begins with the number shown beside it, as on the outline over the page.
    expect(within(names).getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["1. Paragraph 1", "2. Paragraph 2"]);
    // The same names as the outlines over the page.
    const outlines = [...dialog.querySelectorAll("[data-highlight]")].map((b) => b.getAttribute("aria-label"));
    if (outlines.length) expect(outlines).toEqual(["1. Paragraph 1", "2. Paragraph 2"]);
    await user.click(within(names).getByRole("button", { name: "1. Paragraph 1" }));
    expect(dialog.querySelectorAll('[data-annotation][aria-current="true"]')).toHaveLength(1);
    await user.click(within(names).getByRole("button", { name: "2. Paragraph 2" }));
    expect(within(names).getByRole("button", { name: "2. Paragraph 2" })).toHaveAttribute("aria-current", "true");
    expect(within(names).getByRole("button", { name: "1. Paragraph 1" })).not.toHaveAttribute("aria-current");
    expect(dialog.querySelectorAll('[data-annotation][aria-current="true"]')).toHaveLength(0);
  });

  it("has a pressed toggle for showing the highlights, and a named image area with written instructions", async () => {
    const { item, highlights } = scanWithHighlights();
    const user = userEvent.setup();
    const dialog = await openView(item, highlights);
    const toggle = within(dialog).getByRole("button", { name: "Show highlights" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    const area = within(dialog).getByRole("group", { name: "Page image" });
    expect(area).toHaveAttribute("tabindex", "0");
    expect(area).toHaveAccessibleDescription(/arrow keys/i);
    for (const name of ["Zoom in", "Zoom out", "Fit width", /reset/i]) {
      expect(within(dialog).getByRole("button", { name })).toBeInTheDocument();
    }
  });

  it("lists no highlights, and offers none in the dialog, for an item without an image", async () => {
    const { highlights } = scanWithHighlights();
    const item = fixtureItem("item");
    item.annotations = [{ id: "item-annotation-2", text: slot("second annotation") }];
    const dialog = await openView(item, highlights);
    expect(screen.queryByRole("list", { name: /highlights on this page/i })).toBeNull();
    expect(within(dialog).queryByRole("button", { name: /show on page|show highlights/i })).toBeNull();
    expect(dialog).toHaveTextContent("second annotation");
  });
});

describe("CloseView passages", () => {
  // jsdom has no layout: the viewport reports a fixed size and a ResizeObserver reports once, on
  // observe, so the page is laid out and a chosen passage can be seen to move the view.
  beforeEach(() => {
    class Observer {
      constructor(private readonly callback: ResizeObserverCallback) {}
      observe() {
        this.callback([], this as unknown as ResizeObserver);
      }
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", Observer);
    const size = (el: Element, viewport: number) => (el.matches("[data-viewer-viewport]") ? viewport : 0);
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(function (this: Element) {
      return size(this, 400);
    });
    vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(function (this: Element) {
      return size(this, 300);
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  function threePassages(): { item: Item; highlights: Highlight[] } {
    const item = withImage();
    item.annotations = [
      { id: "item-annotation-1", text: slot("first annotation") },
      { id: "item-annotation-2", text: slot("second annotation") },
    ];
    const highlights: Highlight[] = [
      { id: "h-1", label: "Paragraph 1", region: { x: 0.1, y: 0.1, w: 0.3, h: 0.1 }, annotationIds: ["item-annotation-1"] },
      { id: "h-2", label: "Paragraph 2", region: { x: 0.5, y: 0.4, w: 0.3, h: 0.1 }, annotationIds: ["item-annotation-2"] },
      { id: "h-3", label: "Paragraph 3", region: { x: 0.1, y: 0.8, w: 0.3, h: 0.1 }, annotationIds: [] },
    ];
    return { item, highlights };
  }

  async function openPassages() {
    const { item, highlights } = threePassages();
    const user = userEvent.setup();
    const dialog = await openView(item, highlights);
    const nav = within(dialog).getByRole("group", { name: "Passages" });
    const next = within(nav).getByRole("button", { name: "Next passage" });
    const previous = within(nav).getByRole("button", { name: "Previous passage" });
    const clear = within(nav).getByRole("button", { name: "Clear highlight" });
    const position = () => (nav.querySelector("[data-passage-position]") as HTMLElement).textContent;
    const chosen = () => within(dialog).getByRole("list", { name: "Highlights" }).querySelector('[aria-current="true"]')?.textContent ?? null;
    const page = () => (dialog.querySelector("[data-viewer-page]") as HTMLElement).style.transform;
    return { dialog, user, nav, next, previous, clear, position, chosen, page };
  }

  it("moves to the next and the previous passage, in order, zooming to each, by keyboard too", async () => {
    const { dialog, user, next, previous, chosen, page } = await openPassages();
    const whole = page();
    expect(chosen()).toBeNull();
    await user.click(next);
    expect(chosen()).toContain("Paragraph 1");
    expect(within(dialog).getByRole("group", { name: "Page image" }).querySelector('[aria-current="true"]')).toHaveAttribute("data-highlight", "h-1");
    const first = page();
    expect(first).not.toBe(whole);
    await user.click(next);
    expect(chosen()).toContain("Paragraph 2");
    expect(page()).not.toBe(first);
    expect(dialog.querySelector('[data-annotation="item-annotation-2"]')).toHaveAttribute("aria-current", "true");
    await user.click(previous);
    expect(chosen()).toContain("Paragraph 1");
    expect(page()).toBe(first);
    // By keyboard: focus stays on the control, Enter and Space both step.
    next.focus();
    await user.keyboard("{Enter}");
    expect(chosen()).toContain("Paragraph 2");
    await user.keyboard(" ");
    expect(chosen()).toContain("Paragraph 3");
    expect(document.activeElement).toBe(next);
  });

  it("shows the passage position as text", async () => {
    const { user, next, position } = await openPassages();
    expect(position()).toBe("3 passages, none chosen");
    await user.click(next);
    await user.click(next);
    expect(position()).toBe("Passage 2 of 3: Paragraph 2");
  });

  it("announces the passage position once, in the one live region", async () => {
    const { dialog, user, nav, next } = await openPassages();
    await user.click(next);
    await user.click(next);
    const live = [...dialog.querySelectorAll("[aria-live]")];
    const saying = live.filter((el) => el.textContent?.includes("Passage 2 of 3"));
    expect(saying).toHaveLength(1);
    expect(saying[0]).toHaveTextContent("Passage 2 of 3. Showing Paragraph 2. Annotation 2 marked.");
    // The visible position is not itself live, so it is not said a second time.
    expect(nav.querySelector("[data-passage-position]")?.closest("[aria-live]")).toBeNull();
  });

  it("handles the first and last passage: the way past an end is marked unavailable and does nothing", async () => {
    const { user, next, previous, position, chosen } = await openPassages();
    expect(previous).toHaveAttribute("aria-disabled", "true");
    expect(next).not.toHaveAttribute("aria-disabled");
    await user.click(previous);
    expect(chosen()).toBeNull();
    await user.click(next);
    expect(position()).toBe("Passage 1 of 3, the first: Paragraph 1");
    expect(previous).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    await user.click(next);
    expect(position()).toBe("Passage 3 of 3, the last: Paragraph 3");
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(previous).not.toHaveAttribute("aria-disabled");
    await user.click(next);
    expect(chosen()).toContain("Paragraph 3");
    // Still focusable at the end, so keyboard focus is not lost.
    expect(next).not.toHaveAttribute("disabled");
  });

  it("clears the chosen highlight and its marks, and says so", async () => {
    const { dialog, user, next, clear, position, chosen } = await openPassages();
    expect(clear).toHaveAttribute("aria-disabled", "true");
    await user.click(next);
    expect(dialog.querySelectorAll('[data-annotation][aria-current="true"]')).toHaveLength(1);
    expect(dialog).toHaveTextContent("About the chosen highlight: Paragraph 1");
    expect(clear).not.toHaveAttribute("aria-disabled");
    await user.click(clear);
    expect(chosen()).toBeNull();
    expect(dialog.querySelectorAll('[aria-current="true"]')).toHaveLength(0);
    expect(dialog).not.toHaveTextContent("About the chosen highlight");
    expect(position()).toBe("3 passages, none chosen");
    expect(dialog).toHaveTextContent("Highlight cleared.");
    expect(document.activeElement).toBe(clear);
    // After clearing, Next starts again from the first.
    await user.click(next);
    expect(chosen()).toContain("Paragraph 1");
  });
});

describe("CloseView reading view and caption", () => {
  it("opens a reading view without zoom controls when the item has no image", async () => {
    const item = fixtureItem("item");
    item.gapNote = slot("fixture gap note");
    item.provenance.reference = "fixture reference";
    const dialog = await openView(item, [
      { id: "h-1", label: "Paragraph 1", region: { x: 0.1, y: 0.1, w: 0.3, h: 0.1 }, annotationIds: ["item-annotation-1"] },
    ]);
    const reading = dialog.querySelector("[data-viewer-reading]");
    expect(reading).not.toBeNull();
    for (const text of ["fixture gap note", "fixture transcription", "fixture annotation", "Source information"]) {
      expect(reading).toHaveTextContent(text);
    }
    expect(within(dialog).queryByRole("group", { name: "Page image" })).toBeNull();
    expect(within(dialog).queryByRole("group", { name: "Zoom" })).toBeNull();
    expect(within(dialog).queryByRole("group", { name: "Passages" })).toBeNull();
    for (const name of [/zoom/i, /fit width/i, /reset/i, /passage/i, /clear highlight/i]) {
      expect(within(dialog).queryByRole("button", { name })).toBeNull();
    }
    // Never a stand-in picture.
    expect(dialog.querySelector("img")).toBeNull();
  });

  it("shows the item's title and holder as a caption, with the source information one action away", async () => {
    for (const item of [withImage(), fixtureItem("item")]) {
      item.provenance.title = "fixture title";
      item.provenance.holder = "fixture holder";
      const user = userEvent.setup();
      const { container, unmount } = render(<CloseView item={item} />);
      await user.click(screen.getByRole("button", { name: /open close view/i }));
      const dialog = dialogOf(container);
      const caption = dialog.querySelector("figcaption[data-viewer-caption]") as HTMLElement;
      expect(caption).toHaveTextContent("fixture title");
      expect(caption).toHaveTextContent("fixture holder");
      const details = dialog.querySelector("details") as HTMLDetailsElement;
      expect(details.open).toBe(false);
      await user.click(within(caption).getByRole("button", { name: "See source information" }));
      expect(details.open).toBe(true);
      expect(document.activeElement).toBe(details.querySelector("summary"));
      act(() => dialog.close());
      unmount();
    }
  });

  it("leaves out the provenance fields that only record an image it does not show, as the page does", async () => {
    const item = fixtureItem("item");
    item.provenance.reference = "fixture reference";
    const dialog = await openView(item);
    const fields = [...dialog.querySelectorAll("[data-provenance] [data-field]")].map((f) => f.getAttribute("data-field"));
    expect(fields).toEqual(["creator", "title", "holder", "reference", "rights"]);
    // The notice gives the reason the image is not shown.
    expect(dialog.querySelector("[data-image-notice]")).toHaveTextContent("Image not shown");
  });

  it("offers no source information when every field only records an image it does not show", async () => {
    const dialog = await openView(fixtureItem("item"));
    expect(dialog.querySelector("[data-viewer-source]")).toBeNull();
    expect(within(dialog).queryByRole("button", { name: "See source information" })).toBeNull();
    expect(dialog).not.toHaveTextContent("Source information");
  });

  it("puts a sourced item's original source link in its reading view, with the gap note once", async () => {
    const item = fixtureItem("item");
    item.status = "sourced";
    item.gapNote = "Not reproduced here. Read it at https://example.org/doc";
    const dialog = await openView(item);
    expect(within(dialog).getByRole("link", { name: /original source/i })).toHaveAttribute("href", "https://example.org/doc");
    expect(dialog.textContent?.split("Not reproduced here.").length).toBe(2);
  });
});

describe("CloseView opened from beat 6's stage", () => {
  it("is one control with the given words and the item's title, and lists no highlights beside it", async () => {
    const user = userEvent.setup();
    const highlights: Highlight[] = [
      { id: "h-1", label: "Paragraph 1", region: { x: 0.1, y: 0.1, w: 0.3, h: 0.1 }, annotationIds: [] },
    ];
    const item = withImage();
    item.provenance.title = "fixture title text";
    const { container } = render(<CloseView item={item} highlights={highlights} opener="Read the 1930 document" />);
    const opener = screen.getByRole("button", { name: "Read the 1930 document: fixture title text" });
    expect(screen.getAllByRole("button")).toEqual([opener]);
    expect(screen.queryByText(/highlights on this page/i)).toBeNull();
    await user.click(opener);
    const dialog = dialogOf(container);
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    // The page's highlights are still drawn in the close view itself.
    expect(within(dialog).getByRole("button", { name: "1. Paragraph 1" })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: /^close$/i }));
    expect(document.activeElement).toBe(opener);
  });

  it("gives two close views of the same item different heading ids", async () => {
    const user = userEvent.setup();
    const item = withImage();
    render(
      <>
        <CloseView item={item} />
        <CloseView item={item} opener="Read the 1930 document" />
      </>,
    );
    const ids = [...document.querySelectorAll("dialog")].map((d) => d.getAttribute("aria-labelledby"));
    expect(new Set(ids).size).toBe(2);
    await user.click(screen.getByRole("button", { name: /read the 1930 document/i }));
    const open = document.querySelector("dialog[open]") as HTMLDialogElement;
    expect(within(open).getByRole("heading", { level: 2 }).id).toBe(open.getAttribute("aria-labelledby"));
  });
});

describe("CloseView inside a pinned section", () => {
  // A pin takes its section out of the page and puts it back (on a refresh, or when the window
  // crosses 1024px); a modal dialog moved that way stops being modal. The dialog is kept outside.
  it("keeps its dialog outside the markup it is opened from, so moving that markup leaves it open where it was", async () => {
    const user = userEvent.setup();
    const { container } = render(<CloseView item={withImage()} />);
    await user.click(screen.getByRole("button", { name: /open close view/i }));
    const dialog = document.querySelector("dialog[open]") as HTMLDialogElement;
    expect(container).not.toContainElement(dialog);
    const elsewhere = document.createElement("div");
    document.body.append(elsewhere);
    elsewhere.append(container.firstChild as Node);
    expect(dialog).toHaveAttribute("open");
    expect(dialog.parentElement).toBe(document.body);
    container.append(elsewhere.firstChild as Node);
    elsewhere.remove();
  });
});
