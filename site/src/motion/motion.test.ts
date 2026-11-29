import { describe, expect, it, vi } from "vitest";
import { eraFromProgress, scrollTargetForEra } from "./era";
import { resolveMotionMode } from "./motionMode";

describe("resolveMotionMode", () => {
  it("follows the system preference when there is no override", () => {
    expect(resolveMotionMode(true, null)).toBe("still");
    expect(resolveMotionMode(false, null)).toBe("full");
  });

  it("lets the visible switch override the system preference", () => {
    expect(resolveMotionMode(true, "full")).toBe("full");
    expect(resolveMotionMode(false, "still")).toBe("still");
  });
});

describe("eraFromProgress", () => {
  it("is historical below half way and present from half way", () => {
    expect(eraFromProgress(0)).toBe("historical");
    expect(eraFromProgress(0.49)).toBe("historical");
    expect(eraFromProgress(0.5)).toBe("present");
    expect(eraFromProgress(1)).toBe("present");
  });
});

describe("scrollTargetForEra", () => {
  it("is the trigger's start for the historical era and its end for the present", () => {
    expect(scrollTargetForEra(100, 900, "historical")).toBe(100);
    expect(scrollTargetForEra(100, 900, "present")).toBe(900);
  });
});

describe("measuring the pins again when something opens or closes", () => {
  // A refresh takes a pinned section out of its spacer and puts it back; a modal dialog inside
  // it (beat 6's close view) would leave the top layer and stop being modal.
  it("measures again for a disclosure in the page, never for a dialog or anything inside one", async () => {
    const { ScrollTrigger } = await import("./gsap");
    const refresh = vi.spyOn(ScrollTrigger, "refresh").mockImplementation(() => {});
    document.body.innerHTML = "<details id='page'></details><dialog><details id='inside'></details></dialog>";
    const toggle = (el: Element) => el.dispatchEvent(new Event("toggle"));
    toggle(document.querySelector("dialog") as Element);
    toggle(document.getElementById("inside") as Element);
    expect(refresh).not.toHaveBeenCalled();
    toggle(document.getElementById("page") as Element);
    expect(refresh).toHaveBeenCalledTimes(1);
    refresh.mockRestore();
    document.body.innerHTML = "";
  });
});
