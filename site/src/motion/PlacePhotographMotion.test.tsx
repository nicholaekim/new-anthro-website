import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MOTION_QUERY } from "@/motion/room";

// Beat 2's pin brings a control focused below the visible slot into view by scrolling. Focus the
// browser itself gives back to the opener as a modal dialog closes must not move the page.
// jsdom has no layout: the control reports itself below the slot, and the window is wide.

beforeEach(() => {
  sessionStorage.clear();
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
});
afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

const twoFrames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

async function renderPin() {
  sessionStorage.setItem("opmb:motion", "full");
  vi.resetModules();
  const [{ MotionProvider }, { PlacePhotographMotion }] = await Promise.all([
    import("./MotionProvider"),
    import("./PlacePhotographMotion"),
  ]);
  const utils = render(
    <MotionProvider>
      <PlacePhotographMotion>
        <button type="button">Open close view</button>
      </PlacePhotographMotion>
    </MotionProvider>,
  );
  const opener = utils.getByRole("button", { name: "Open close view" });
  const below = window.innerHeight + 100;
  vi.spyOn(opener, "getBoundingClientRect").mockReturnValue({
    top: below,
    bottom: below + 24,
    left: 0,
    right: 100,
    width: 100,
    height: 24,
    x: 0,
    y: below,
    toJSON: () => ({}),
  });
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  // ScrollTrigger's own refreshes scroll to where the page already is (0); a move goes elsewhere.
  const moves = () => scrollTo.mock.calls.filter((args) => args[1] !== 0 && args[1] !== undefined);
  return { opener, moves };
}

async function focusIn(target: Element, relatedTarget: Element | null) {
  await act(async () => {
    target.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget }));
    await twoFrames();
  });
}

describe("beat 2's pin and focus", () => {
  it("scrolls to a control focused below the slot", async () => {
    const { opener, moves } = await renderPin();
    await focusIn(opener, null);
    expect(moves()).toHaveLength(1);
  });

  it("leaves the page where it is when focus comes back from a dialog (the browser's own restore on close)", async () => {
    const { opener, moves } = await renderPin();
    const dialog = document.createElement("dialog");
    const close = document.createElement("button");
    dialog.append(close);
    document.body.append(dialog);
    await focusIn(opener, close);
    expect(moves()).toEqual([]);
    dialog.remove();
  });
});
