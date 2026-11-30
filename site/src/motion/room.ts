// How much room the window has, measured in the reader's own text size: the window's width and
// height divided by the root font size. Text can be enlarged three ways, and only this measure
// follows all three: browser zoom (the window shrinks in CSS pixels), a larger default font size
// (em media queries follow it) and a root font size forced by a user stylesheet or an extension
// (no media query sees it; only script does).
// - wide: the two-column layout with the person card's column.
// - pins: wide, and tall enough for the pinned sections (beats 2 and 6, in full motion): 46em,
//   49em where the window is also xl. Section 6's pinned panel needs that height: at 1024 by 700
//   and 1280 by 720, and at 2048 by 1100 with 200% text, the longest panels ran 22 to 250 pixels
//   under the story bar; at 1024 by 768 (48em) and 1280 by 800 (50em) they fit.
// - xl: the pinned section 6 puts its document beside the stacked heading, control and panel.
// - short (under 20em tall): the header, the place-and-date tag and the story bar scroll with the
//   page instead of staying fixed: they (6.4em with a mouse, about 9em on touch) took a third of
//   the window or more (102 of the 256 pixels at 320 by 256). Nothing pins.
// - compact (under 18em wide, which only large text reaches; 320px is 20em): the same, as the
//   header and story bar wrap onto several rows there (430 of 812 pixels at 375 by 812 with 200%
//   text); the header's row holds "1 of 4" rather than "Chapter 1 of 4", and the place-and-date
//   tag takes a row of its own below the person card button instead of sharing its row.
// The inline script (roomScript) writes the result to ROOM_ATTR on <html> before first paint and
// on every resize; the CSS (globals.css, the lg, max-lg, short and compact variants) and the
// motion layer (usePinsFit.ts) both read that one attribute, so they cannot disagree. Without
// scripts the attribute is never set and the CSS falls back to the em media queries below, which
// give the same answer at any default font size and zoom.
export const WIDE_EM = 64;
export const XL_EM = 80;
export const SHORT_EM = 20;
// Once short, the window is tall again only from this height: a phone's address bar showing and
// hiding (about 56px, 3.5em at the default size) changes the height by less than the gap, so
// scrolling never toggles the fixed parts on and off (at 568 by 316 and 324 that moved the text
// 77px each time). Without scripts the media query has no such memory.
export const TALL_AGAIN_EM = 24;
export const COMPACT_EM = 18;
export const PIN_EM = 46;
export const PIN_XL_EM = 49;

export const MOTION_QUERY = `(min-width: ${WIDE_EM}em)`;
export const XL_QUERY = `(min-width: ${XL_EM}em)`;
export const SHORT_QUERY = `not all and (min-height: ${SHORT_EM}em)`;
export const COMPACT_QUERY = `not all and (min-width: ${COMPACT_EM}em)`;

export const ROOM_ATTR = "data-room";

// What the em media queries say (they follow zoom and the default font size).
export type RoomMedia = { wide: boolean; xl: boolean; short: boolean; compact: boolean };
// Media that never limits: the room is then decided by the measure alone.
const OPEN: RoomMedia = { wide: true, xl: true, short: false, compact: false };

// The room as space-separated words: "wide" or "narrow", "xl" and "pins" when they apply,
// "short" or "tall", "compact" when it applies. Wide needs the media query and the measure both.
// previous: the room as it was (the attribute), for the short window's memory (TALL_AGAIN_EM).
export function roomFor(width: number, height: number, rootFontSize: number, media: RoomMedia = OPEN, previous = ""): string {
  const ems = (px: number) => px / (rootFontSize > 0 ? rootFontSize : 16);
  const wide = media.wide && ems(width) >= WIDE_EM;
  const xl = media.xl && ems(width) >= XL_EM;
  const words = [wide ? "wide" : "narrow"];
  if (xl) words.push("xl");
  if (wide && ems(height) >= (xl ? PIN_XL_EM : PIN_EM)) words.push("pins");
  const wasShort = previous.split(" ").includes("short");
  words.push(media.short || ems(height) < (wasShort ? TALL_AGAIN_EM : SHORT_EM) ? "short" : "tall");
  if (media.compact || ems(width) < COMPACT_EM) words.push("compact");
  return words.join(" ");
}

// Pins need the wide layout and the height the pinned sections take (roomFor).
export function pinsFit(room: string): boolean {
  return room.split(" ").includes("pins");
}

// The inline script in the root layout's head. It runs before first paint and cannot import, so
// it restates roomFor (room.test.ts runs it against roomFor). It measures again on resize, when
// any of the queries changes (a new default font size) and once the page has loaded (a style
// added late).
export function roomScript(): string {
  const q = JSON.stringify([MOTION_QUERY, XL_QUERY, SHORT_QUERY, COMPACT_QUERY]);
  return `(function(){try{var d=document.documentElement,q=${q};function m(i){try{return matchMedia(q[i]).matches}catch(e){return i<2}}function u(){var r=parseFloat(getComputedStyle(d).fontSize);if(!(r>0))r=16;var w=innerWidth/r,h=innerHeight/r,W=m(0)&&w>=${WIDE_EM},X=m(1)&&w>=${XL_EM},t=[W?"wide":"narrow"];if(X)t.push("xl");if(W&&h>=(X?${PIN_XL_EM}:${PIN_EM}))t.push("pins");var o=(" "+(d.getAttribute(${JSON.stringify(ROOM_ATTR)})||"")+" ").indexOf(" short ")>=0;t.push(m(2)||h<(o?${TALL_AGAIN_EM}:${SHORT_EM})?"short":"tall");if(m(3)||w<${COMPACT_EM})t.push("compact");t=t.join(" ");if(d.getAttribute(${JSON.stringify(ROOM_ATTR)})!==t)d.setAttribute(${JSON.stringify(ROOM_ATTR)},t)}u();addEventListener("resize",u);addEventListener("DOMContentLoaded",u);addEventListener("load",u);for(var i=0;i<q.length;i++){try{matchMedia(q[i]).addEventListener("change",u)}catch(e){}}}catch(e){}})()`;
}

// The header's height, for the rows fixed under it (the place-and-date tag, the person card
// button) and the scroll padding: with large text the header's controls wrap onto more rows.
// Runs right after the header, before first paint, and again whenever the header changes size.
// It finds the header as pinStart (gsap.ts) does, as body > header, whatever sits between them.
export const HEADER_VAR = "--header-h";
export function headerScript(): string {
  return `(function(){try{var h=document.querySelector("body > header"),d=document.documentElement;if(!h)return;function u(){d.style.setProperty(${JSON.stringify(HEADER_VAR)},h.getBoundingClientRect().height+"px")}u();if(typeof ResizeObserver!=="undefined")new ResizeObserver(u).observe(h)}catch(e){}})()`;
}

// Whether a pinned section's content fits the slot the pin leaves it (from under the header to
// the story bar): the bottom of its lowest visible content against the slot's bottom, both
// measured from the pinned wrapper's top, with half a pixel for rounding. Text made taller by the
// reader's own styles (letter, word and line spacing, a minimum font size), which the room does
// not see, is caught here: a section that does not fit is not pinned.
export function panelFits(contentBottom: number, slotBottom: number): boolean {
  return contentBottom <= slotBottom + 0.5;
}
