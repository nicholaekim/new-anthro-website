import { useSyncExternalStore } from "react";
import { COMPACT_QUERY, MOTION_QUERY, pinsFit, ROOM_ATTR, roomFor, SHORT_QUERY, XL_QUERY } from "./room";

// The motion layer's side of room.ts (kept apart from it: the root layout, a server component,
// imports room.ts for its inline scripts).
function measure(): string {
  const media = (query: string) => typeof window.matchMedia === "function" && window.matchMedia(query).matches;
  const root = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return roomFor(window.innerWidth, window.innerHeight, root, {
    wide: media(MOTION_QUERY),
    xl: media(XL_QUERY),
    short: media(SHORT_QUERY),
    compact: media(COMPACT_QUERY),
  });
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: [ROOM_ATTR] });
  window.addEventListener("resize", onChange);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", onChange);
  };
}

// The attribute the inline script keeps; measured here only where it is missing (the tests).
const snapshot = () => document.documentElement.getAttribute(ROOM_ATTR) ?? measure();

// Whether the pinned layouts fit, from the same attribute the CSS reads. On the server, and in
// the first render, nothing pins.
export function usePinsFit(): boolean {
  return pinsFit(useSyncExternalStore(subscribe, snapshot, () => "narrow tall"));
}
