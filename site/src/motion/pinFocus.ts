type Span = { top: number; bottom: number };

// Focus given back without scrolling (the close view returning focus to its opener) is marked for
// the moment of the focus event, so a pin's focus handler leaves the page where the reader left
// it: beat 2's handler had scrolled 455px at 1280 by 800 after a close view opened from its image.
const QUIET = "data-quiet-focus";
export function focusWithoutScroll(el: HTMLElement) {
  el.setAttribute(QUIET, "");
  try {
    el.focus({ preventScroll: true });
  } finally {
    el.removeAttribute(QUIET);
  }
}
export const isQuietFocus = (el: Element) => el.hasAttribute(QUIET);

// A pinned wrapper can be taller than the slot it is pinned in (between the header and the beat
// bar), so keyboard focus can land on a control below the slot. While pinned, the wrapper sits
// where it will be at the pin's end; after that end it scrolls normally. So the element comes
// into view at the pin's end plus how far it lies below the slot, plus a margin. null: nothing of
// it lies below the slot, so there is nothing to scroll to.
export function scrollTargetForFocus(element: Span, slot: Span, pinEnd: number, margin: number): number | null {
  if (element.bottom <= slot.bottom) return null;
  return pinEnd + (element.bottom - slot.bottom) + margin;
}
