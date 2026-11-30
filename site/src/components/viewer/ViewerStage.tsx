"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Highlight } from "@/content/regions";
import type { ImageRef } from "@/content/types";
import { DURATION, gsap, HOUSE_EASE, useGSAP } from "@/motion/gsap";
import { useMotionMode } from "@/motion/MotionProvider";
import { SourceLink } from "../sources/SourceLink";
import {
  firstView,
  fitSize,
  MAX_SCALE,
  MIN_SCALE,
  fitWidthView,
  panBy,
  panIntoView,
  regionRect,
  resizeView,
  viewForRegion,
  wholePage,
  zoomAt,
  type Point,
  type Size,
  type View,
} from "./transform";

// A point of an event in the viewport's own coordinates: inside its border, where the page is drawn.
function inside(el: HTMLElement, e: { clientX: number; clientY: number }): Point {
  const box = el.getBoundingClientRect();
  return { x: e.clientX - box.left - el.clientLeft, y: e.clientY - box.top - el.clientTop };
}

interface Layout {
  viewport: Size;
  content: Size;
  view: View;
}

// One step of the zoom buttons and the plus and minus keys; one arrow-key step, as a share of
// the viewport; how far a pointer moves before a press becomes a drag, in pixels.
const ZOOM_STEP = 1.25;
const PAN_STEP = 0.1;
const DRAG_THRESHOLD = 4;
// A double-click zooms in this much about the point, and back to the whole page at the largest zoom.
const DOUBLE_CLICK_ZOOM = 2;

// A request from the panel to show a highlight; seq makes choosing the same one again count.
export interface ZoomRequest {
  id: string;
  seq: number;
}

// The zoomable page. The image is laid out at its fitted size in the top left of the viewport and
// drawn with translate and scale (transform.ts). The outlines are not inside that transform: each
// is placed from the same view by regionRect, so it sits on its region at every scale and keeps a
// thin, even line. Gestures and keys move the view at once; in full motion Reset, Fit width and a
// chosen highlight glide there. A document opens at fit width where its whole page would be
// small (firstView). Until the file has loaded and decoded, the image area says so (visibly and
// through a live region); if it fails, it says that, with the link to the original source.
export function ViewerStage({
  image,
  src,
  alt,
  isDocument,
  source,
  highlights,
  selectedId,
  request,
  showOutlines,
  onChoose,
}: {
  image: ImageRef;
  src: string;
  alt: string;
  isDocument: boolean;
  source: string | null;
  highlights: Highlight[];
  selectedId: string | null;
  request: ZoomRequest | null;
  showOutlines: boolean;
  onChoose: (id: string) => void;
}) {
  const { mode } = useMotionMode();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const layoutRef = useRef<Layout | null>(null);
  const tweenRef = useRef<gsap.core.Tween | null>(null);
  const [zoomMessage, setZoomMessage] = useState("");
  const [file, setFile] = useState<"loading" | "loaded" | "failed">("loading");
  // The live region is in the page empty first, then says "Loading", so that it is announced.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  const instructionsId = useId();

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  // Measure the viewport, and keep the view sensible when it changes size.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const viewport = { width: el.clientWidth, height: el.clientHeight };
      // Nothing to lay out until both the viewport and the image have a size.
      if (viewport.width === 0 || viewport.height === 0 || !(image.width > 0 && image.height > 0)) return;
      const content = fitSize(image, viewport);
      setLayout((prev) => {
        if (prev && prev.viewport.width === viewport.width && prev.viewport.height === viewport.height) return prev;
        // A glide under way was planned for the old size; the view for the new size replaces it.
        if (prev) {
          tweenRef.current?.kill();
          tweenRef.current = null;
        }
        const view = prev
          ? resizeView(prev.view, prev.content, prev.viewport, content, viewport)
          : firstView(content, viewport, isDocument);
        return { viewport, content, view };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // Once per image: isDocument is fixed for an item.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [image]);

  const stopTween = () => {
    tweenRef.current?.kill();
    tweenRef.current = null;
  };

  // In full motion only: a glide from one view to another. It tweens a plain object, never an
  // element, so nothing is left inline; it is killed on a mode change and on unmount.
  const glide = useRef<((from: View, to: View) => void) | null>(null);
  useGSAP(
    (context) => {
      if (mode !== "full") return;
      glide.current = context.add("glide", (from: View, to: View) => {
        const proxy = { ...from };
        tweenRef.current = gsap.to(proxy, {
          ...to,
          duration: DURATION.glide,
          ease: HOUSE_EASE,
          onUpdate: () => setLayout((cur) => cur && { ...cur, view: { ...proxy } }),
        });
      }) as (from: View, to: View) => void;
      return () => {
        stopTween();
        glide.current = null;
      };
    },
    { dependencies: [mode], revertOnUpdate: true },
  );

  // Set the view at once (gestures, keys, the zoom buttons).
  const update = (next: (l: Layout) => View) => {
    stopTween();
    setLayout((l) => l && { ...l, view: next(l) });
  };

  const announceZoom = (view: View) => setZoomMessage(`Zoom ${Math.round(view.scale * 100)} percent`);

  // Go to a view chosen through a control (Reset, Fit width, a highlight): glides in full motion,
  // instant in still. announce: say the zoom it ends at (Reset and Fit width; a chosen highlight
  // says its own name).
  const moveTo = (next: (l: Layout) => View, announce = false) => {
    const l = layoutRef.current;
    if (!l) return;
    stopTween();
    const view = next(l);
    if (glide.current) glide.current(l.view, view);
    else setLayout((cur) => cur && { ...cur, view });
    if (announce) announceZoom(view);
  };

  // A highlight chosen in the panel or on the page: centre and zoom to it, once the viewport is known.
  const handled = useRef(0);
  const measured = layout !== null;
  const showRegion = useEffectEvent((h: Highlight) => moveTo((l) => viewForRegion(h.region, l.content, l.viewport)));
  useEffect(() => {
    if (!request || !measured || handled.current === request.seq) return;
    const h = highlights.find((x) => x.id === request.id);
    if (!h) return;
    handled.current = request.seq;
    showRegion(h);
  }, [request, measured, highlights]);

  // Wheel and trackpad zoom about the pointer. Not a React listener: those are passive, and while
  // zooming the page behind must not scroll. But while the page is whole and the dialog is one
  // scrolling column (below the breakpoint), a plain wheel scrolls the dialog past the image, as
  // anywhere else; a trackpad pinch (ctrlKey) and the buttons still zoom, and once zoomed the
  // wheel zooms until the page is whole again.
  const onWheel = useEffectEvent((e: WheelEvent, el: HTMLDivElement) => {
    const l = layoutRef.current;
    const dialog = el.closest("dialog");
    const columnScrolls = !!dialog && dialog.scrollHeight > dialog.clientHeight + 1;
    if (!e.ctrlKey && columnScrolls && (!l || l.view.scale <= MIN_SCALE)) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
    // A trackpad pinch arrives as a wheel with ctrlKey and small deltas.
    const factor = Math.exp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.002));
    const point = inside(el, e);
    update((cur) => zoomAt(cur.view, factor, point, cur.content, cur.viewport));
  });
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const listener = (e: WheelEvent) => onWheel(e, el);
    el.addEventListener("wheel", listener, { passive: false });
    return () => el.removeEventListener("wheel", listener);
  }, []);

  // Drag with one pointer, pinch with two. A press that does not move stays a click on whatever
  // it landed on (a highlight's outline); once it moves the viewport captures it, so the click
  // that follows a drag lands on the viewport, not on an outline.
  const pointers = useRef(new Map<number, Point>());
  const dragging = useRef(false);
  // Presses on the image area since the close view opened (the stage is new each time it opens).
  const presses = useRef(0);
  const local = (e: PointerEvent<HTMLDivElement>) => inside(e.currentTarget, e);
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    presses.current += 1;
    stopTween();
    pointers.current.set(e.pointerId, local(e));
    if (pointers.current.size === 1) dragging.current = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const p = local(e);
    if (pointers.current.size === 1) {
      if (!dragging.current && Math.hypot(p.x - prev.x, p.y - prev.y) < DRAG_THRESHOLD) return;
      if (!dragging.current) {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      pointers.current.set(e.pointerId, p);
      update((l) => panBy(l.view, p.x - prev.x, p.y - prev.y, l.content, l.viewport));
      return;
    }
    // Two pointers: zoom about their midpoint by the change in their distance, and follow the midpoint.
    const [a, b] = [...pointers.current.entries()].map(([id, q]) => (id === e.pointerId ? p : q));
    const [a0, b0] = [...pointers.current.values()];
    pointers.current.set(e.pointerId, p);
    dragging.current = true;
    const before = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 };
    const after = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
    const d1 = Math.hypot(a.x - b.x, a.y - b.y);
    if (d0 === 0) return;
    update((l) => {
      const zoomed = zoomAt(l.view, d1 / d0, before, l.content, l.viewport);
      return panBy(zoomed, after.x - before.x, after.y - before.y, l.content, l.viewport);
    });
  };
  const onPointerEnd = (e: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
  };

  const zoomBy = (factor: number) => {
    const l = layoutRef.current;
    if (!l) return;
    const centre = { x: l.viewport.width / 2, y: l.viewport.height / 2 };
    const view = zoomAt(l.view, factor, centre, l.content, l.viewport);
    update(() => view);
    announceZoom(view);
  };

  // A double-click (not on an outline: that chooses it) zooms in about the point; at the
  // largest zoom it goes back to the whole page. Only after two presses here: a double-click on a
  // page image opens the close view with its first click, and the browser fires the dblclick on
  // the image area that its second lands on; the page must still open at its first view.
  const onDoubleClick = (e: MouseEvent<HTMLDivElement>) => {
    const l = layoutRef.current;
    if (!l || presses.current < 2 || (e.target as Element).closest("[data-highlight]")) return;
    const view =
      l.view.scale >= MAX_SCALE - 1e-6
        ? wholePage(l.content, l.viewport)
        : zoomAt(l.view, DOUBLE_CLICK_ZOOM, inside(e.currentTarget, e), l.content, l.viewport);
    update(() => view);
    announceZoom(view);
  };

  // Keys only while the image area itself has focus; an outline inside it keeps its own keys.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
    const l = layoutRef.current;
    if (!l) return;
    const step = { x: l.viewport.width * PAN_STEP, y: l.viewport.height * PAN_STEP };
    const pans: Record<string, [number, number]> = {
      ArrowLeft: [step.x, 0],
      ArrowRight: [-step.x, 0],
      ArrowUp: [0, step.y],
      ArrowDown: [0, -step.y],
    };
    if (e.key in pans) {
      const [dx, dy] = pans[e.key];
      update((cur) => panBy(cur.view, dx, dy, cur.content, cur.viewport));
    } else if (e.key === "+" || e.key === "=") {
      zoomBy(ZOOM_STEP);
    } else if (e.key === "-" || e.key === "_") {
      zoomBy(1 / ZOOM_STEP);
    } else {
      return;
    }
    e.preventDefault();
  };

  const view = layout?.view;
  const content = layout?.content;
  const percent = view ? Math.round(view.scale * 100) : 100;
  // At either limit the button that would go further is marked unavailable; it keeps its focus.
  const atMin = !view || view.scale <= MIN_SCALE + 1e-6;
  const atMax = !!view && view.scale >= MAX_SCALE - 1e-6;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div role="group" aria-label="Zoom" data-zoom-controls className="viewer-zoom -mx-2 flex flex-wrap items-center gap-x-1 gap-y-1">
        <button
          type="button"
          aria-disabled={atMax || undefined}
          onClick={() => !atMax && zoomBy(ZOOM_STEP)}
          className="target quiet px-2 text-sm"
        >
          Zoom in
        </button>
        <button
          type="button"
          aria-disabled={atMin || undefined}
          onClick={() => !atMin && zoomBy(1 / ZOOM_STEP)}
          className="target quiet px-2 text-sm"
        >
          Zoom out
        </button>
        <button
          type="button"
          onClick={() => moveTo((l) => fitWidthView(l.content, l.viewport), true)}
          className="target quiet px-2 text-sm"
        >
          Fit width
        </button>
        <button
          type="button"
          onClick={() => moveTo((l) => wholePage(l.content, l.viewport), true)}
          className="target quiet px-2 text-sm"
        >
          Reset <span className="sr-only">to the whole page</span>
        </button>
        <p data-zoom-level className="soft px-2 font-interface text-sm tabular-nums">
          <span className="sr-only">Zoom </span>
          {percent}%{atMin && <span className="viewer-zoom-whole">, whole page</span>}
        </p>
        <span aria-live="polite" className="sr-only">
          {zoomMessage}
        </span>
      </div>
      <div
        ref={viewportRef}
        data-viewer-viewport
        role="group"
        aria-label="Page image"
        aria-describedby={instructionsId}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onDoubleClick={onDoubleClick}
        aria-busy={file === "loading" || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        // While the page is whole a one-finger drag scrolls the dialog past it (a phone); once
        // zoomed, every touch gesture is the viewer's, to pan and pinch.
        style={
          {
            touchAction: !view || view.scale <= MIN_SCALE ? "pan-y" : "none",
            // The page's proportions, for sizing the stage on phones (viewer.css).
            "--page-ratio": image.width > 0 && image.height > 0 ? image.width / image.height : 0.75,
          } as CSSProperties
        }
        className="relative min-h-0 flex-1 cursor-grab overflow-hidden border border-(--hair) bg-paper-deep select-none active:cursor-grabbing"
      >
        <div
          data-viewer-page
          className={`absolute top-0 left-0 origin-top-left ${layout ? "" : "invisible"}`}
          style={
            view && content
              ? {
                  width: content.width,
                  height: content.height,
                  transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
                }
              : undefined
          }
        >
          <Image
            src={src}
            width={image.width}
            height={image.height}
            alt={alt}
            unoptimized
            loading="eager"
            draggable={false}
            // Next calls onLoad once the image has also decoded.
            onLoad={() => setFile("loaded")}
            onError={() => setFile("failed")}
            className="block h-full w-full"
          />
        </div>
        {showOutlines &&
          view &&
          content &&
          highlights.map((h, i) => {
            const r = regionRect(h.region, view, content);
            const selected = h.id === selectedId;
            return (
              <button
                key={h.id}
                type="button"
                data-highlight={h.id}
                // Named by the number drawn on it, then the label (as the list under the image is),
                // so the visible text is in the name (WCAG 2.5.3).
                aria-label={`${i + 1}. ${h.label}`}
                aria-current={selected ? "true" : undefined}
                // Tabbing to an outline out of view: the browser would scroll the overflow-hidden
                // viewport to show it, out of step with the drawn page. Undo that and move the
                // page instead, at once, so the outline and its focus ring are in view.
                onFocus={(e) => {
                  const vp = viewportRef.current;
                  if (vp) {
                    vp.scrollTop = 0;
                    vp.scrollLeft = 0;
                  }
                  // Only for keyboard focus: a press with the mouse or a finger also focuses the
                  // button, and moving the page then would pull it from under the pointer.
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  const l = layoutRef.current;
                  if (!l) return;
                  const next = panIntoView(l.view, regionRect(h.region, l.view, l.content), l.content, l.viewport);
                  if (next !== l.view) update(() => next);
                }}
                onClick={(e) => {
                  // detail 0: chosen from the keyboard, whatever the pointer did before.
                  if (e.detail === 0 || !dragging.current) onChoose(h.id);
                }}
                className="viewer-outline absolute top-0 left-0"
                // Placed by transform; its size follows the zoom so the line stays thin.
                style={{ width: r.width, height: r.height, transform: `translate(${r.x}px, ${r.y}px)` }}
              >
                <span aria-hidden data-outline-line />
                <span aria-hidden data-outline-number>
                  {i + 1}
                </span>
              </button>
            );
          })}
        {file !== "loaded" && (
          // Over the image area while the page is not drawn yet (or could not be): it covers nothing.
          <div data-page-status className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center font-interface text-sm [&_a]:pointer-events-auto">
            <p role="status">{!mounted ? "" : file === "failed" ? "The page could not be loaded." : "Loading the page…"}</p>
            {file === "failed" && source !== null && <SourceLink href={source} />}
          </div>
        )}
      </div>
      <p id={instructionsId} className="soft font-interface text-xs leading-snug">
        Drag to move the page; scroll, pinch, double-click or use the buttons to zoom. With the image
        area selected, the arrow keys move the page and plus and minus zoom.
      </p>
    </div>
  );
}
