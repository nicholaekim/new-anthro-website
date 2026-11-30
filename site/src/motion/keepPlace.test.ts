import { afterEach, describe, expect, it, vi } from "vitest";
import { holdPlace, restorePlace } from "./keepPlace";

// jsdom has no layout: each element's top on screen is set by hand, as the pins would move it.
const tops = new Map<Element, number>();
function place(el: Element, top: number) {
  tops.set(el, top);
  el.getBoundingClientRect = () => ({ top: tops.get(el) ?? 0, bottom: (tops.get(el) ?? 0) + 50, height: 50, width: 100, left: 0, right: 100, x: 0, y: tops.get(el) ?? 0, toJSON: () => ({}) }) as DOMRect;
}

function page() {
  document.body.innerHTML = `<header></header><div data-chapter><main><section><h2>Earlier</h2></section><section><div class="pin-spacer"><div data-stage-head>Stage</div></div><p>Then and now</p></section></main></div>`;
  const [header, earlier, stage, after] = ["header", "h2", "[data-stage-head]", "p"].map((s) => document.querySelector(s)!);
  header.getBoundingClientRect = () => ({ top: 0, bottom: 40 }) as DOMRect;
  return { earlier, stage, after, spacer: document.querySelector(".pin-spacer")! };
}

afterEach(() => {
  vi.restoreAllMocks();
  tops.clear();
  restorePlace();
});

describe("keeping the reader's place when pins come or go", () => {
  it("puts the element that was at the top of the view back where it was", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { earlier, stage, after, spacer } = page();
    place(earlier, -900);
    place(stage, -300);
    place(after, 120);
    place(spacer, -300);
    holdPlace(); // "Then and now" is the first element below the header, at 120px
    place(after, 937); // the pin came back above it: it is now 817px lower down
    restorePlace();
    expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 817, behavior: "instant" });
  });

  it("brings an element that is now inside a pin to the pin's start", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { earlier, stage, after, spacer } = page();
    // Unpinned: the stage is not inside a spacer yet.
    spacer.replaceWith(stage);
    place(earlier, -900);
    place(stage, 60);
    place(after, 400);
    holdPlace(); // the stage, unpinned, at 60px
    stage.replaceWith(spacer); // a pin was made around it, its start 300px down the view
    spacer.append(stage);
    place(spacer, 300);
    restorePlace();
    expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 300 - 40, behavior: "instant" });
  });

  it("leaves an element in a pin that was already there where it is on screen (beat 2's, while beat 6's pin changes)", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { earlier, stage, after, spacer } = page();
    place(earlier, -900);
    place(spacer, -400); // the pin is running: its spacer has scrolled up, the pinned part stays
    place(stage, 60); // halfway through the pin, held under the header
    place(after, 900);
    holdPlace();
    place(after, 1700); // a pin further down came or went; this one did not move
    restorePlace();
    expect(scroll).not.toHaveBeenCalled();
  });

  it("replaces a place held for an element that has left the page, whose restore never came", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    let { after, earlier, stage, spacer } = page();
    place(earlier, -900);
    place(stage, -300);
    place(spacer, -300);
    place(after, 120);
    holdPlace(); // held, then the page changed before any restore
    ({ after, earlier, stage, spacer } = page()); // the old elements are gone
    place(earlier, -900);
    place(stage, -300);
    place(spacer, -300);
    place(after, 200);
    holdPlace(); // the new page's place, not blocked by the stale one
    place(after, 500);
    restorePlace();
    expect(scroll).toHaveBeenCalledWith({ top: window.scrollY + 300, behavior: "instant" });
  });

  it("does not scroll when nothing above the place moved", () => {
    const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const { earlier, stage, after } = page();
    place(earlier, 100);
    place(stage, 2000);
    place(after, 3000);
    holdPlace();
    restorePlace();
    expect(scroll).not.toHaveBeenCalled();
  });
});
