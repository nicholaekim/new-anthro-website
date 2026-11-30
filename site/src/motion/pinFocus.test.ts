import { describe, expect, it, vi } from "vitest";
import { focusWithoutScroll, isQuietFocus, scrollTargetForFocus } from "./pinFocus";

// The visible slot while pinned: between the header (40) and the beat bar (768).
const slot = { top: 40, bottom: 768 };

describe("scrollTargetForFocus", () => {
  it("leaves the page where it is when the focused element is wholly in the slot", () => {
    expect(scrollTargetForFocus({ top: 300, bottom: 330 }, slot, 2000, 16)).toBeNull();
  });

  it("scrolls past the pin's end by how far the element lies below the slot, plus the margin", () => {
    expect(scrollTargetForFocus({ top: 900, bottom: 930 }, slot, 2000, 16)).toBe(2000 + (930 - 768) + 16);
  });

  it("leaves the page where it is when the element is not below the slot, even if it starts above it", () => {
    expect(scrollTargetForFocus({ top: 10, bottom: 60 }, slot, 2000, 16)).toBeNull();
    expect(scrollTargetForFocus({ top: 700, bottom: 768 }, slot, 2000, 16)).toBeNull();
  });

  it("brings in an element that is only partly below the slot", () => {
    expect(scrollTargetForFocus({ top: 750, bottom: 780 }, slot, 2000, 16)).toBe(2000 + 12 + 16);
  });
});

describe("focusWithoutScroll", () => {
  it("marks the element as quietly focused during its focus event only, and does not scroll", () => {
    const button = document.createElement("button");
    document.body.append(button);
    const seen: boolean[] = [];
    button.addEventListener("focusin", () => seen.push(isQuietFocus(button)));
    const focus = vi.spyOn(button, "focus");
    focusWithoutScroll(button);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(seen).toEqual([true]);
    expect(document.activeElement).toBe(button);
    expect(isQuietFocus(button)).toBe(false);
    button.focus();
    expect(seen).toEqual([true]);
    button.blur();
    button.focus();
    expect(seen).toEqual([true, false]);
    button.remove();
  });
});
