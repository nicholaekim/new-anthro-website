"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, MOTION_QUERY, pinStart, ScrollTrigger, useGSAP } from "./gsap";
import { useMotionMode } from "./MotionProvider";
import { restorePlace } from "./keepPlace";
import { isQuietFocus, scrollTargetForFocus } from "./pinFocus";
import { usePinsFit } from "./usePinsFit";

// Space left between a control brought into view and the beat bar, in pixels.
const FOCUS_MARGIN = 16;

// Beat 2's pin wrapper. In full motion at the breakpoint it pins for one viewport height and,
// scrubbed, moves the side column's two lines of type ([data-depth], PlacePhotograph) up by
// different amounts, the nearer one further, and lets the backdrop's pool of light
// ([data-backdrop-light], Backdrop) drift a little. The photograph and its sheet stay still.
const DEPTH_TRAVEL: [depth: string, y: number][] = [
  ["far", -56],
  ["near", -150],
];
// clearProps and reverts leave an empty style attribute behind; remove it.
const tidy = (targets: (Element | null)[]) =>
  targets.forEach((t) => {
    if (t && t.getAttribute("style") === "") t.removeAttribute("style");
  });

// The light's drift, in percent of its own size.
const LIGHT_DRIFT = { xPercent: 3, yPercent: -5 };

export function PlacePhotographMotion({ children }: { children: ReactNode }) {
  const { mode } = useMotionMode();
  // The room for a pin, in the reader's text size (room.ts): with large text nothing pins.
  const fits = usePinsFit();
  const wrapper = useRef<HTMLDivElement>(null);

  useGSAP(
    (context) => {
      if (mode !== "full" || !fits) return;
      // useGSAP records the matchMedia and reverts it on a mode change, once. Its set-up runs
      // outside useGSAP's context (ignore): run inside, its context became a child whose tweens
      // were reverted twice, and the second revert wrote the fromTo start values back inline
      // (traced in Chrome). A media-query change reverts it once, the same way.
      const el = wrapper.current;
      if (!el) return;
      const mm = gsap.matchMedia(el);
      context.ignore(() =>
        mm.add(MOTION_QUERY, () => {
          const tl = gsap.timeline({
            // refreshPriority: measured before the section entrances below it, which may have been
            // made first (the pins come and go with the room; SectionReveals stays).
            scrollTrigger: { trigger: el, pin: true, start: pinStart, end: "+=100%", scrub: 0.5, refreshPriority: 1 },
          });
          for (const [depth, y] of DEPTH_TRAVEL) {
            tl.fromTo(`[data-depth="${depth}"]`, { y: 0 }, { y, ease: "none", duration: 1 }, 0);
          }
          // Outside the wrapper, so passed as an element; the revert puts it back too.
          const light = document.querySelector("[data-backdrop-light]");
          if (light) tl.fromTo(light, { xPercent: 0, yPercent: 0 }, { ...LIGHT_DRIFT, ease: "none", duration: 1 }, 0);
          // The pinned wrapper is taller than the view: a control focused below the visible slot
          // is brought into view by scrolling to where it shows once the pin has ended.
          // Checked a frame later, after the browser's own scroll to the focused element, which can
          // itself move the page into the pin. The element's place in the pin is measured from the
          // wrapper's top, which sits at the slot's top while pinned, so a pin not yet updated for
          // that scroll does not matter.
          let frame = 0;
          const onFocusIn = (event: FocusEvent) => {
            const focused = event.target;
            if (!(focused instanceof Element)) return;
            // The close view is a dialog in the top layer: its controls are placed by the view,
            // not by the pin, so focus inside it must not move the page behind it.
            if (focused.closest("dialog")) return;
            // Nor does focus the close view gives back as it closes: the page stays put. The browser
            // returns focus to the opener itself before the dialog's close event, unmarked, so
            // focus that comes from inside a dialog is left alone too.
            if (isQuietFocus(focused)) return;
            if (event.relatedTarget instanceof Element && event.relatedTarget.closest("dialog")) return;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
              const st = tl.scrollTrigger;
              if (!st || window.scrollY < st.start || window.scrollY > st.end) return;
              const slot = {
                top: document.querySelector("body > header")?.getBoundingClientRect().bottom ?? 0,
                bottom: document.querySelector("[data-beat-ticks]")?.getBoundingClientRect().top ?? window.innerHeight,
              };
              const box = focused.getBoundingClientRect();
              const offset = box.top - el.getBoundingClientRect().top;
              const inPin = { top: slot.top + offset, bottom: slot.top + offset + box.height };
              const target = scrollTargetForFocus(inPin, slot, st.end, FOCUS_MARGIN);
              if (target !== null) window.scrollTo(0, target);
            });
          };
          el.addEventListener("focusin", onFocusIn);
          return () => {
            cancelAnimationFrame(frame);
            el.removeEventListener("focusin", onFocusIn);
            // Reverting the pin and the tweens restores an empty style attribute on the wrapper,
            // the two lines of type and the light: remove it, so nothing is left inline.
            tidy([el, ...el.querySelectorAll("[data-depth]"), light]);
          };
        }),
      );
    },
    { scope: wrapper, dependencies: [mode, fits], revertOnUpdate: true },
  );

  // When the room alone adds or removes the pins (data-room, without a resize, which would refresh
  // ScrollTrigger itself), every trigger below them is measured again: without it the section
  // entrances below started a whole pin early, or never (measured at 1024 by 700 and 800).
  // After both pins' set-ups (layout effects), so beat 6's is in place too. Then the reader is
  // put back where they were (keepPlace.ts; usePinsFit held the place before the change).
  const measured = useRef(fits);
  useEffect(() => {
    if (measured.current === fits) return;
    measured.current = fits;
    ScrollTrigger.refresh();
    restorePlace();
  }, [fits]);

  return (
    // minmax(0, 1fr): the photograph's column gives way before the page widens (at 200% text), in
    // the one-column layout too, where a line that cannot wrap (the section's opening) would
    // otherwise widen the photograph, its caption and the text under it with it.
    <div ref={wrapper} className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_8rem]">
      {children}
    </div>
  );
}
