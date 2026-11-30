// Keeps the reader's place when the pins are added or taken away by the room (room.ts) or by the
// fit check (ChangeOfDateMotion), as the Motion button does for its own switch (MotionSwitch):
// the page's height changes by the pins' length, and the scroll position alone would then show
// another part of the chapter. The place is the first element of the chapter at or below the
// header's bottom edge and where it was on screen; afterwards the page is scrolled so the same
// element is there again. An element inside a pin that has just been made is brought to the
// pin's start instead (its place in the pin is set by the scroll position). Above the pins
// nothing moves, so nothing is scrolled. Always at once, never smoothly.

type Anchor = { el: Element; top: number };
let held: Anchor | null = null;

const CANDIDATES = "h1, h2, h3, p, li, dt, dd, figure, blockquote, [data-stage-head], [data-era-control]";
const line = () => document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0;

// Records the place, once until it is restored.
export function holdPlace(): void {
  if (held) return;
  const main = document.querySelector("[data-chapter] main");
  if (!main) return;
  const top = line();
  for (const el of main.querySelectorAll(CANDIDATES)) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > top) {
      held = { el, top: r.top };
      return;
    }
  }
}

// Scrolls back to the held place, once the pins have been made or removed and measured again.
export function restorePlace(): void {
  const anchor = held;
  held = null;
  if (!anchor || !anchor.el.isConnected) return;
  const spacer = anchor.el.closest(".pin-spacer");
  const target = spacer
    ? spacer.getBoundingClientRect().top + window.scrollY - line()
    : anchor.el.getBoundingClientRect().top + window.scrollY - anchor.top;
  if (Math.abs(target - window.scrollY) < 1) return;
  window.scrollTo({ top: Math.max(0, target), behavior: "instant" });
}
