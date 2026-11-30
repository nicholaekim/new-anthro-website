"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EraSwitch } from "@/components/EraSwitch";
import { useSetEraInView } from "@/components/StoryProgress";
import type { Era } from "@/content/types";
import { eraFromProgress, progressFromYear, scrollForProgress, scrollTargetForEra, yearFromProgress } from "./era";
import { gsap, HOUSE_EASE, MOTION_QUERY, pinStart, ScrollTrigger, useGSAP } from "./gsap";
import { holdPlace, restorePlace } from "./keepPlace";
import { useMotionMode } from "./MotionProvider";
import { panelFits, ROOM_ATTR } from "./room";
import { usePinsFit } from "./usePinsFit";

const ERAS: readonly Era[] = ["historical", "present"];

// The text and controls of the pinned section, the hidden era's panel included (it is laid out in
// the same place, only not shown). What a clipping box inside the section cuts off (the
// shortened quotation) and the divider's year labels are left out.
const CONTENT = "p, h2, h3, dt, dd, a, button, input, li, blockquote, summary, figcaption";

// The bottom of the pinned section's lowest content and the bottom of its slot, both from the
// wrapper's top. In the pinned layout the wrapper is exactly the slot's height (globals.css).
export function pinnedContent(wrapper: HTMLElement): { content: number; slot: number } {
  const top = wrapper.getBoundingClientRect().top;
  let content = 0;
  for (const el of wrapper.querySelectorAll<HTMLElement>(CONTENT)) {
    if (el.closest("[data-divider]")) continue;
    let clipped = false;
    for (let p = el.parentElement; p && p !== wrapper; p = p.parentElement) {
      if (/hidden|clip/.test(getComputedStyle(p).overflowY)) {
        clipped = true;
        break;
      }
    }
    if (clipped) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) content = Math.max(content, r.bottom - top);
  }
  return { content, slot: wrapper.clientHeight };
}

// After the last resize event, how long to wait before trying the pin again.
export const RETRY_AFTER_RESIZE_MS = 200;

// What the fit check's answer depends on besides the content: when any of it changes, the pin is
// tried again (and measured again).
const roomNow = () =>
  `${window.innerWidth}x${window.innerHeight} ${getComputedStyle(document.documentElement).fontSize} ${document.documentElement.getAttribute(ROOM_ATTR)} ${document.fonts?.status}`;

// clearProps leaves an empty style attribute behind; remove it.
const tidy = (targets: unknown[]) =>
  targets.forEach((t) => {
    if (t instanceof Element && t.getAttribute("style") === "") t.removeAttribute("style");
  });

// How long a year button takes to carry the comparison across when nothing is pinned.
const CROSSING_SECONDS = 1.4;

// Near either end of the wipe, the divider's year label on the outer side would run past the
// frame: hidden while the wipe is within this share of that end (a label and its gap are about
// 3rem, under a sixth of the narrowest frame).
const LABEL_EDGE = 0.16;

// Within this of either end, the value is the end.
const SNAP = 0.001;

// How far ahead of the view the documents start loading: both are fetched before the wipe can
// uncover the one behind (a lazy image is not fetched while clipped or hidden).
const PRELOAD_MARGIN = "150% 0px";

// Beat 6. Without its script (and on the server) the two era panels follow one another and none
// of the controls below exists. Once the script runs, at every width and in both modes, it is one
// stage: the two documents in one frame, the information panel of the era in view, a date
// indicator and one control (EraSwitch). Everything follows one value, the progress from the
// historical date (0) to 2020 (1); see era.ts.
// - paint(progress) draws it: the wipe and its divider (--wipe and data-wipe on [data-stage],
//   read by globals.css), the date indicator, and the era in view (the midpoint), which picks
//   the panel, tells the live region and the person card, and fades the panel in, in full motion.
//   If focus is inside the panel being hidden, it moves to the range first (inert would drop it).
//   The live region is quiet while the range has focus: its value text already says the era.
// - swap: when either document has no image, the documents swap at the midpoint instead of
//   wiping, so an empty frame's note is never cut in two.
// - Full motion at the breakpoint: the section pins and scroll scrubs a timeline that paints. The
//   range follows the scroll position itself (not the scrub's eased copy), so dragging it scrolls
//   the page to the matching place and the scroll then sets the range to the year it was given;
//   the year buttons scroll there smoothly.
// - The comparison after the stage is told the era in view (data-era-in-view on its host, while
//   enhanced); story.css marks that era's answers. It sits outside the wrapper, so it never pins.
// - Otherwise nothing pins: the range paints at once, and the year buttons carry the value
//   across with a tween in full motion and at once in still mode. Switching Motion or crossing
//   the breakpoint between two such set-ups keeps the value; leaving the pin returns it to the
//   historical date, since the page is no longer scrolled through the pin.
export function ChangeOfDateMotion({
  historicalYear: from,
  presentYear: to,
  intro,
  eras,
  swap,
  comparison,
}: {
  historicalYear: number;
  presentYear: number;
  intro: ReactNode;
  eras: Record<Era, ReactNode>;
  swap: boolean;
  // The then-and-now summary (EraComparison): after the stage, outside the pinned wrapper, so
  // the pin's measured height is unchanged.
  comparison?: ReactNode;
}) {
  const { mode, ready } = useMotionMode();
  const enhanced = ready;
  // The room for the pin, in the reader's text size (room.ts): with large text the stage stays unpinned.
  const fits = usePinsFit();
  const wrapper = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const date = useRef<HTMLParagraphElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const cross = useRef<((progress: number) => void) | null>(null);
  const stopCrossing = useRef<(() => void) | null>(null);
  const progress = useRef(0);
  const painted = useRef<Era>("historical");
  const [year, setYear] = useState(from);
  const [eraInView, setEraInView] = useState<Era>("historical");
  const [message, setMessage] = useState("");
  const setStoryEra = useSetEraInView();
  // The room in which the pinned section was measured and did not fit; not pinned again until the
  // room changes (a resize, fonts loaded), so a section near the line cannot switch to and fro.
  const [tooTall, setTooTall] = useState<string | null>(null);

  function paint(raw: number) {
    // On the stage, not the wrapper: the pin writes and restores the wrapper's own inline style.
    const el = stage.current;
    if (!el) return;
    // A scrub or a tween can stop a hair short of an end; that would leave the divider at the
    // frame's edge.
    const p = raw < SNAP ? 0 : raw > 1 - SNAP ? 1 : raw;
    progress.current = p;
    // At the start nothing is written inline: the page at rest carries no style attribute.
    if (p > 0) el.style.setProperty("--wipe", String(p));
    else el.style.removeProperty("--wipe");
    if (el.style.length === 0) el.removeAttribute("style");
    el.dataset.wipe = p <= 0 ? "start" : p >= 1 ? "end" : "between";
    if (p > 0 && p < LABEL_EDGE) el.dataset.wipeEdge = "start";
    else if (p < 1 && p > 1 - LABEL_EDGE) el.dataset.wipeEdge = "end";
    else delete el.dataset.wipeEdge;
    if (date.current) date.current.textContent = String(yearFromProgress(p, from, to));
    const era = eraFromProgress(p);
    if (era !== painted.current) {
      const leaving = el.querySelector(`[data-era="${painted.current}"]`);
      painted.current = era;
      const range = wrapper.current?.querySelector<HTMLInputElement>("[data-era-control] input");
      if (range && leaving?.contains(document.activeElement)) range.focus({ preventScroll: true });
      setEraInView(era);
      setMessage(range && document.activeElement === range ? "" : `Now showing ${era === "present" ? to : from}.`);
    }
  }

  // Unpinned, the range and the painting are the same value.
  function apply(p: number) {
    paint(p);
    setYear(yearFromProgress(p, from, to));
  }

  useGSAP(
    (context) => {
      const el = wrapper.current;
      if (!el || !enhanced) return;
      // Copies the matchMedia pattern of the other pins: recorded by useGSAP, set up outside its
      // context (ignore), reverted once on a mode change, a breakpoint change or unmount.
      const mm = gsap.matchMedia(el);
      context.ignore(() =>
        mm.add({ all: "all", wide: MOTION_QUERY }, (media) => {
          const blocked = tooTall !== null && tooTall === roomNow();
          const pinned = mode === "full" && !!media.conditions?.wide && fits && !blocked;
          let stopChecking = () => {};
          if (pinned) {
            // The scroll position sets the value from here on; it starts from the historical date.
            apply(0);
            el.setAttribute("data-pinned", "");
            const value = { p: 0 };
            const follow = (self: ScrollTrigger) => setYear(yearFromProgress(self.progress, from, to));
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                pin: true,
                start: pinStart,
                end: "+=150%",
                scrub: 0.6,
                // Measured before the section entrances below, as beat 2's pin (PlacePhotographMotion).
                refreshPriority: 1,
                onUpdate: follow,
                onRefresh: follow,
              },
            });
            tl.fromTo(value, { p: 0 }, { p: 1, ease: "none", duration: 1, onUpdate: () => paint(value.p) });
            pin.current = tl.scrollTrigger ?? null;
            // Nothing scrolls inside the pin, so its content must fit the slot. Measured in the
            // pinned layout once it is drawn, after every refresh, once the fonts are in and when
            // the panels change size; if it does not fit, the section is not pinned (as with too
            // little room), and stays so until the room changes.
            let frame = 0;
            const check = () => {
              if (!el.hasAttribute("data-pinned")) return;
              const { content, slot } = pinnedContent(el);
              if (panelFits(content, slot)) return;
              holdPlace();
              setTooTall(roomNow());
            };
            // At once as well as on the next frame: this runs in useGSAP's layout effect, so a
            // section that does not fit is unpinned before the pinned layout is ever painted.
            check();
            frame = requestAnimationFrame(check);
            ScrollTrigger.addEventListener("refresh", check);
            document.fonts?.ready.then(check);
            const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => check());
            el.querySelectorAll("[data-info], [data-stage-head], [data-era-control]").forEach((n) => observer?.observe(n));
            stopChecking = () => {
              cancelAnimationFrame(frame);
              ScrollTrigger.removeEventListener("refresh", check);
              observer?.disconnect();
            };
          } else if (mode === "full") {
            let running: gsap.core.Tween | null = null;
            stopCrossing.current = () => running?.kill();
            cross.current = media.add("cross", (target: number) => {
              running?.kill();
              const value = { p: progress.current };
              running = gsap.to(value, {
                p: target,
                duration: CROSSING_SECONDS * Math.abs(target - value.p),
                ease: HOUSE_EASE,
                onUpdate: () => apply(value.p),
              });
            }) as (progress: number) => void;
          }
          return () => {
            stopChecking();
            el.removeAttribute("data-pinned");
            pin.current = null;
            cross.current = null;
            stopCrossing.current = null;
            if (pinned) apply(0);
            // Reverting the pin restores the wrapper's style to an empty attribute: remove it.
            tidy([el]);
          };
        }),
      );
    },
    { scope: wrapper, dependencies: [mode, enhanced, fits, tooTall], revertOnUpdate: true },
  );

  // Once the room changes the pin is tried again; while it has not, nothing is measured in the
  // unpinned layout, so the two cannot alternate.
  useEffect(() => {
    if (tooTall === null) return;
    // Once resizing has stopped (about as ScrollTrigger waits before measuring again), not on every
    // resize event of a drag: each would pin, measure and unpin the section again.
    let live = true;
    let timer = 0;
    const retry = () => {
      if (!live || roomNow() === tooTall) return;
      holdPlace();
      setTooTall(null);
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(retry, RETRY_AFTER_RESIZE_MS);
    };
    window.addEventListener("resize", later);
    document.fonts?.ready.then(retry);
    return () => {
      live = false;
      window.clearTimeout(timer);
      window.removeEventListener("resize", later);
    };
  }, [tooTall]);

  // The fit check added or took away this pin: every trigger is measured again and the reader is
  // put back where they were (keepPlace.ts), as when the room does it (PlacePhotographMotion).
  const checked = useRef(tooTall);
  useEffect(() => {
    if (checked.current === tooTall) return;
    checked.current = tooTall;
    ScrollTrigger.refresh();
    restorePlace();
  }, [tooTall]);

  // In full motion the panel coming into view rises a little and fades in; the other is hidden at once.
  const faded = useRef<Era>("historical");
  useGSAP(
    () => {
      const before = faded.current;
      faded.current = eraInView;
      if (mode !== "full" || before === eraInView) return;
      const tween = gsap.fromTo(
        `[data-era="${eraInView}"] [data-info]`,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: HOUSE_EASE,
          clearProps: "opacity,transform",
          onComplete: () => tidy(tween.targets()),
        },
      );
      // Reverting (a mode change, or the era changing again) also leaves nothing inline.
      return () => tidy(tween.targets());
    },
    { scope: wrapper, dependencies: [eraInView, mode], revertOnUpdate: true },
  );

  // Both documents load early: at low priority once the page has loaded and the browser is idle,
  // so a reader scrolling down at a normal pace on a slow connection does not meet an empty stage
  // (on an emulated slow 4G connection, reading from section 3 at 1000px a second, the 2020 scan
  // had not arrived by the midpoint of the pin when it was fetched only as the stage neared); and
  // at once if the stage nears the view first (a jump straight to beat 6). They stay lazy in the
  // markup: without scripts they follow one another and load as they are reached; eager, Next
  // would preload both with the page, and Chrome reports the preloads as unused.
  useEffect(() => {
    const el = stage.current;
    if (!enhanced || !el) return;
    const load = (priority: "low" | "auto") =>
      el.querySelectorAll<HTMLImageElement>("[data-document] img").forEach((img) => {
        if (img.loading === "eager") return;
        img.fetchPriority = priority;
        img.loading = "eager";
      });
    if (typeof IntersectionObserver === "undefined") return load("auto");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        load("auto");
        observer.disconnect();
      },
      { rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(el);
    let idle = 0;
    const whenIdle = () => {
      idle = window.requestIdleCallback ? window.requestIdleCallback(() => load("low")) : window.setTimeout(() => load("low"), 1);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("load", whenIdle);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [enhanced]);

  // The era in view is passed to the person card while enhanced.
  useEffect(() => {
    if (enhanced) setStoryEra(eraInView);
  }, [enhanced, eraInView, setStoryEra]);
  useEffect(() => () => setStoryEra(null), [setStoryEra]);

  function onYear(y: number) {
    setYear(y);
    const p = progressFromYear(y, from, to);
    const st = pin.current;
    if (st) {
      window.scrollTo({ top: scrollForProgress(p, st.start, st.end), behavior: "instant" });
      return;
    }
    stopCrossing.current?.();
    paint(p);
  }

  function onEra(era: Era) {
    const st = pin.current;
    if (st) {
      window.scrollTo({ top: scrollTargetForEra(st.start, st.end, era), behavior: "smooth" });
      return;
    }
    const p = era === "present" ? 1 : 0;
    if (cross.current) cross.current(p);
    else apply(p);
  }

  return (
    <section data-beat="6" id="beat-6" aria-labelledby="beat-6-heading" className="beat">
      <div ref={wrapper} data-change-of-date data-enhanced={enhanced ? "" : undefined} className="flex flex-col gap-5">
        {/* flex-wrap: with large text the date takes a line of its own rather than widening the page
            (at 200% text it ran 86px past the window at 1280 in Tobique's pin). */}
        <div data-stage-head className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          {intro}
          {enhanced && (
            <p ref={date} aria-hidden data-date-indicator className="font-title font-light leading-none tabular-nums">
              {from}
            </p>
          )}
        </div>
        {/* The rule under the heading; drawn as the section enters, like the others (SectionReveals). */}
        <div aria-hidden data-date-line data-rule />
        {enhanced && (
          <EraSwitch from={from} to={to} year={year} eraInView={eraInView} onYear={onYear} onEra={onEra} />
        )}
        {/* data-enter: in full motion below 1024px the stage enters with the section (SectionReveals:
            it fades in, and rises too where it holds no scan). From 1024px the section is pinned and
            the stage is display: contents (globals.css), with no box of its own, so its entrance is
            dropped: nothing of it shows and nothing is left hidden. */}
        <div ref={stage} data-stage data-swap={swap ? "" : undefined} data-enter className="flex flex-col gap-14">
          {ERAS.map((era) => {
            const hidden = enhanced && era !== eraInView;
            return (
              <div
                key={era}
                data-era={era}
                data-in-view={enhanced ? String(!hidden) : undefined}
                aria-hidden={hidden || undefined}
                inert={hidden}
                className="flex flex-col gap-5"
              >
                {eras[era]}
              </div>
            );
          })}
          {enhanced && (
            <div aria-hidden data-divider>
              <div data-divider-line>
                <span data-divider-label="present">{to}</span>
                <span data-divider-label="historical">{from}</span>
              </div>
            </div>
          )}
        </div>
        {enhanced && (
          <p aria-live="polite" className="sr-only">
            {message}
          </p>
        )}
      </div>
      {comparison && (
        // data-enter: it rises in as it enters, in full motion (SectionReveals).
        <div data-compare-host data-era-in-view={enhanced ? eraInView : undefined} data-enter className="mt-16">
          {comparison}
        </div>
      )}
    </section>
  );
}
