import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MOTION_QUERY as GSAP_MOTION_QUERY } from "./gsap";
import {
  COMPACT_QUERY,
  headerScript,
  MOTION_QUERY,
  panelFits,
  pinsFit,
  ROOM_ATTR,
  roomFor,
  roomScript,
  SHORT_QUERY,
  XL_QUERY,
  type RoomMedia,
} from "./room";
import { measureRoom, usePinsFit } from "./usePinsFit";

afterEach(() => document.documentElement.removeAttribute(ROOM_ATTR));

describe("the breakpoint", () => {
  it("is 64em, in the reader's text size rather than in pixels, wherever the motion layer reads it", () => {
    expect(MOTION_QUERY).toBe("(min-width: 64em)");
    expect(GSAP_MOTION_QUERY).toBe(MOTION_QUERY);
  });
});

describe("roomFor: the room measured in the reader's text size", () => {
  it.each([
    // width, height, root font size, room
    [1024, 768, 16, "wide pins tall"],
    // Wide but not tall enough for section 6's pinned panel.
    [1024, 700, 16, "wide tall"],
    [1280, 720, 16, "wide xl tall"],
    [1023, 768, 16, "narrow tall"],
    [1280, 800, 16, "wide xl pins tall"],
    [1440, 900, 16, "wide xl pins tall"],
    // A root font size forced to 200%: the same window has half the room.
    [1280, 800, 32, "narrow tall"],
    [1440, 900, 32, "narrow tall"],
    [2048, 1100, 32, "wide tall"],
    [2048, 1500, 32, "wide pins tall"],
    [2560, 1440, 32, "wide xl tall"],
    [2560, 1600, 32, "wide xl pins tall"],
    [768, 1024, 32, "narrow tall"],
    [375, 812, 32, "narrow tall compact"],
    [320, 568, 32, "narrow short compact"],
    // Zoom: the window itself shrinks in CSS pixels.
    [640, 400, 16, "narrow tall"],
    [320, 256, 16, "narrow short"],
    [320, 200, 16, "narrow short"],
    [320, 320, 16, "narrow tall"],
    [320, 568, 16, "narrow tall"],
    [287, 568, 16, "narrow tall compact"],
  ])("%ipx by %ipx at a %ipx root: %s", (width, height, root, room) => {
    expect(roomFor(width, height, root)).toBe(room);
  });

  it("is never wide or xl where the em media queries say the window is narrower, and is short or compact where they say so", () => {
    const media: RoomMedia = { wide: false, xl: false, short: true, compact: true };
    expect(roomFor(4000, 3000, 16, media)).toBe("narrow short compact");
  });

  it("treats a root font size it cannot read as the default 16px", () => {
    expect(roomFor(1024, 768, Number.NaN)).toBe("wide pins tall");
    expect(roomFor(1024, 768, 0)).toBe("wide pins tall");
  });
});

describe("roomFor: a short window's memory", () => {
  it("becomes short under 20em but is tall again only from 24em, so an address bar cannot toggle it", () => {
    const short = roomFor(568, 300, 16);
    expect(short).toBe("narrow short");
    // 340px (21.25em) after the bar hides: still short, as it was.
    expect(roomFor(568, 340, 16, undefined, short)).toBe("narrow short");
    expect(roomFor(568, 383, 16, undefined, short)).toBe("narrow short");
    expect(roomFor(568, 384, 16, undefined, short)).toBe("narrow tall");
    // Tall stays tall down to 20em.
    expect(roomFor(568, 324, 16, undefined, "narrow tall")).toBe("narrow tall");
    expect(roomFor(568, 319, 16, undefined, "narrow tall")).toBe("narrow short");
  });
});

describe("panelFits", () => {
  it("fits while the lowest content ends at or above the slot's bottom (half a pixel for rounding)", () => {
    expect(panelFits(700, 728)).toBe(true);
    expect(panelFits(728, 728)).toBe(true);
    expect(panelFits(728.5, 728)).toBe(true);
    expect(panelFits(729, 728)).toBe(false);
    // The text-spacing override at 1280 by 800: São Paulo's panel ended 375 to 425px under the bar.
    expect(panelFits(1142 - 40, 767 - 40)).toBe(false);
  });
});

describe("pinsFit", () => {
  it("needs the wide layout and the height the pinned sections take", () => {
    expect(pinsFit(roomFor(1024, 768, 16))).toBe(true);
    expect(pinsFit(roomFor(1280, 800, 16))).toBe(true);
    expect(pinsFit(roomFor(1024, 700, 16))).toBe(false);
    expect(pinsFit(roomFor(1280, 800, 32))).toBe(false);
    expect(pinsFit(roomFor(1440, 900, 32))).toBe(false);
    expect(pinsFit(roomFor(320, 568, 32))).toBe(false);
  });
});

// Runs the inline script against a stand-in window: the globals it reads come from `win`.
function runRoomScript(start: { width: number; height: number; root: number; media?: Partial<Record<string, boolean>> }) {
  const state = { ...start };
  const attrs = new Map<string, string>();
  const listeners = new Map<string, (() => void)[]>();
  const mediaListeners: (() => void)[] = [];
  const win = {
    document: {
      documentElement: {
        getAttribute: (name: string) => attrs.get(name) ?? null,
        setAttribute: (name: string, value: string) => attrs.set(name, value),
      },
    },
    getComputedStyle: () => ({ fontSize: `${state.root}px` }),
    matchMedia: (query: string) => ({
      matches: state.media?.[query] ?? (query === MOTION_QUERY || query === XL_QUERY),
      addEventListener: (_: string, fn: () => void) => mediaListeners.push(fn),
    }),
    get innerWidth() {
      return state.width;
    },
    get innerHeight() {
      return state.height;
    },
    addEventListener: (type: string, fn: () => void) => listeners.set(type, [...(listeners.get(type) ?? []), fn]),
  };
  new Function("win", `with (win) { ${roomScript()} }`)(win);
  return {
    room: () => attrs.get(ROOM_ATTR),
    set: (next: Partial<typeof state>) => Object.assign(state, next),
    fire: (type: string) => listeners.get(type)?.forEach((fn) => fn()),
    fireMedia: () => mediaListeners.forEach((fn) => fn()),
  };
}

describe("roomScript, the inline script that keeps data-room on <html>", () => {
  const sizes: [number, number][] = [
    [320, 200],
    [320, 256],
    [320, 568],
    [375, 812],
    [640, 400],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [2048, 1100],
    [2560, 1440],
  ];
  it.each([16, 20, 32, 64])("agrees with roomFor at every size, root font size %ipx", (root) => {
    for (const [width, height] of sizes) {
      const { room } = runRoomScript({ width, height, root });
      expect(room(), `${width} by ${height}`).toBe(roomFor(width, height, root));
    }
  });

  it("agrees with roomFor when the em media queries limit it", () => {
    const media = { [MOTION_QUERY]: false, [XL_QUERY]: false, [SHORT_QUERY]: true, [COMPACT_QUERY]: true };
    const { room } = runRoomScript({ width: 1440, height: 900, root: 16, media });
    expect(room()).toBe(roomFor(1440, 900, 16, { wide: false, xl: false, short: true, compact: true }));
  });

  it("sets the attribute at once and updates it on resize, on a media change and once the page has loaded", () => {
    const page = runRoomScript({ width: 1280, height: 800, root: 16 });
    expect(page.room()).toBe("wide xl pins tall");
    page.set({ width: 640, height: 400 });
    page.fire("resize");
    expect(page.room()).toBe("narrow tall");
    // A root font size forced after the script ran (a user stylesheet or an extension).
    page.set({ width: 1280, height: 800, root: 32 });
    page.fire("load");
    expect(page.room()).toBe("narrow tall");
    page.set({ root: 16 });
    page.fireMedia();
    expect(page.room()).toBe("wide xl pins tall");
    page.set({ width: 320, height: 256 });
    page.fire("DOMContentLoaded");
    expect(page.room()).toBe("narrow short");
    // Remembers being short as roomFor does: 340px is still short, 384px tall again.
    page.set({ width: 568, height: 340 });
    page.fire("resize");
    expect(page.room()).toBe(roomFor(568, 340, 16, undefined, "narrow short"));
    expect(page.room()).toBe("narrow short");
    page.set({ height: 384 });
    page.fire("resize");
    expect(page.room()).toBe("narrow tall");
    page.set({ height: 340 });
    page.fire("resize");
    expect(page.room()).toBe("narrow tall");
  });
});

describe("headerScript", () => {
  afterEach(() => {
    document.body.replaceChildren();
    document.documentElement.style.removeProperty("--header-h");
  });

  // Runs the script against the real document: a header with something else after it, as when
  // another element is ever placed between the header and the script.
  function runAfterHeader(between: boolean) {
    const header = document.createElement("header");
    header.getBoundingClientRect = () => ({ height: 72 }) as DOMRect;
    document.body.append(header);
    if (between) document.body.append(document.createElement("div"));
    new Function(headerScript())();
  }

  it("writes the header's height to --header-h on <html>", () => {
    runAfterHeader(false);
    expect(document.documentElement.style.getPropertyValue("--header-h")).toBe("72px");
  });

  it("finds the header as body > header even when another element sits between it and the script", () => {
    runAfterHeader(true);
    expect(document.documentElement.style.getPropertyValue("--header-h")).toBe("72px");
  });
});

describe("usePinsFit", () => {
  it("follows data-room on <html>, the attribute the CSS reads", async () => {
    document.documentElement.setAttribute(ROOM_ATTR, "wide pins tall");
    const { result } = renderHook(() => usePinsFit());
    expect(result.current).toBe(true);
    await act(async () => document.documentElement.setAttribute(ROOM_ATTR, "narrow tall"));
    expect(result.current).toBe(false);
    await act(async () => document.documentElement.setAttribute(ROOM_ATTR, "wide xl pins tall"));
    expect(result.current).toBe(true);
    await act(async () => document.documentElement.setAttribute(ROOM_ATTR, "wide xl tall"));
    expect(result.current).toBe(false);
  });

  it("without the attribute, measures the window as the script would (jsdom matches no media query: nothing pins)", () => {
    const { result } = renderHook(() => usePinsFit());
    expect(result.current).toBe(false);
  });

  it("without matchMedia, sets no limit from the media queries, as the head script does", () => {
    const original = window.matchMedia;
    // @ts-expect-error: a browser without matchMedia
    delete window.matchMedia;
    try {
      // jsdom's window is 1024 by 768 at a 16px root: the measure alone says wide, with room for pins.
      expect(measureRoom()).toBe(roomFor(window.innerWidth, window.innerHeight, 16));
      const { result } = renderHook(() => usePinsFit());
      expect(result.current).toBe(pinsFit(roomFor(window.innerWidth, window.innerHeight, 16)));
      expect(result.current).toBe(true);
    } finally {
      window.matchMedia = original;
    }
  });
});
