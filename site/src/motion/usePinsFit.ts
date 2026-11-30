import { useSyncExternalStore } from "react";
import { holdPlace } from "./keepPlace";
import { COMPACT_QUERY, MOTION_QUERY, pinsFit, ROOM_ATTR, roomFor, SHORT_QUERY, XL_QUERY } from "./room";

// The motion layer's side of room.ts (kept apart from it: the root layout, a server component,
// imports room.ts for its inline scripts).
// The room measured here, as the head script measures it: where matchMedia is missing the media
// queries set no limit (the script's catch), so the measure alone decides.
export function measureRoom(): string {
  const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
  if (typeof window.matchMedia !== "function") return roomFor(window.innerWidth, window.innerHeight, root);
  const media = (query: string) => window.matchMedia(query).matches;
  return roomFor(window.innerWidth, window.innerHeight, root, {
    wide: media(MOTION_QUERY),
    xl: media(XL_QUERY),
    short: media(SHORT_QUERY),
    compact: media(COMPACT_QUERY),
  });
}

// The attribute's observer is enough wherever the head script runs (it measures on resize); the
// resize listener is for the page without the attribute, where the hook measures for itself.
// When the answer is about to flip, the reader's place is held first, while the old layout is
// still there (keepPlace.ts; PlacePhotographMotion restores it once the pins have changed).
function subscribe(onChange: () => void) {
  let last = pinsFit(snapshot());
  const changed = () => {
    const next = pinsFit(snapshot());
    if (next !== last) holdPlace();
    last = next;
    onChange();
  };
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [ROOM_ATTR] });
  window.addEventListener("resize", changed);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", changed);
  };
}

// The attribute the inline script keeps; measured here only where it is missing (the tests).
const snapshot = () => document.documentElement.getAttribute(ROOM_ATTR) ?? measureRoom();

// Whether the pinned layouts fit, from the same attribute the CSS reads. On the server, and in
// the first render, nothing pins.
export function usePinsFit(): boolean {
  return pinsFit(useSyncExternalStore(subscribe, snapshot, () => "narrow tall"));
}
