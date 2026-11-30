"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Highlight } from "@/content/regions";
import { isSlot } from "@/content/slot";
import type { Item } from "@/content/types";
import { useMotionMode } from "@/motion/MotionProvider";
import { Transcription } from "../Bilingual";
import { Disclosure } from "../Disclosure";
import { Mount } from "../Mount";
import { ProvenanceList } from "../ProvenanceList";
import { SlotText } from "../SlotText";
import { LinkedText } from "../sources/LinkedText";
import { hiddenProvenance, PROVENANCE_KEYS, sourceAddress } from "../sources/itemFields";
import { HighlightList } from "./HighlightList";
import { PassageNav, passagePosition } from "./PassageNav";
import { ViewerStage, type ZoomRequest } from "./ViewerStage";

const PANEL_HEADING = "caps soft mb-2";

const joinNumbers = (ns: number[]) =>
  ns.length < 2 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

// What a screen reader hears when a highlight is chosen: where it is among the passages, then
// its name and the annotations it marks. One live region says it, once per choice.
function choiceMessage(h: Highlight, item: Item, highlights: Highlight[]): string {
  const position = `${passagePosition(highlights.indexOf(h), highlights.length)}.`;
  const numbers = h.annotationIds.map((id) => item.annotations.findIndex((a) => a.id === id) + 1).filter((n) => n > 0);
  if (numbers.length === 0) return `${position} Showing ${h.label}.`;
  return `${position} Showing ${h.label}. ${numbers.length === 1 ? "Annotation" : "Annotations"} ${joinNumbers(numbers)} marked.`;
}

// The close view's contents. With an image: the zoomable page with its highlights, the passage
// controls, and beside it (below it on narrower screens) the transcription, the annotations and
// the source information. Choosing a highlight, on the page, by name or by stepping through the
// passages, zooms to it and marks the annotations that discuss it; choosing an annotation's "Show
// on page" does the same from the other side; "Clear highlight" unmarks it. Without an image: a
// reading view of the same text in one column, with the stored gap note and no zoom controls.
export function DocumentViewer({
  item,
  highlights,
  initialId,
  headingId,
  closeRef,
  onCloseClick,
}: {
  item: Item;
  highlights: Highlight[];
  initialId: string | null;
  headingId: string;
  closeRef: RefObject<HTMLButtonElement | null>;
  onCloseClick: () => void;
}) {
  const { mode } = useMotionMode();
  const image = item.image;
  const initial = highlights.find((h) => h.id === initialId) ?? null;
  const [selectedId, setSelectedId] = useState<string | null>(initial?.id ?? null);
  const [request, setRequest] = useState<ZoomRequest | null>(initial ? { id: initial.id, seq: 1 } : null);
  const [showOutlines, setShowOutlines] = useState(true);
  // Empty at first: a live region announces a change, not what it held when it appeared.
  const [message, setMessage] = useState("");
  const seq = useRef(1);
  const panelRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);

  const selected = highlights.find((h) => h.id === selectedId) ?? null;
  const selectedIndex = selected ? highlights.indexOf(selected) : -1;
  const marked = new Set(selected?.annotationIds ?? []);

  // Bring an element into view inside the panel, where the panel scrolls on its own (side by
  // side with the page). Stacked, the panel is part of the dialog's scroll and is left alone,
  // so the page being zoomed stays in view.
  const scrollPanelToElement = (el: Element | null | undefined) => {
    const panel = panelRef.current;
    if (!panel || !el || panel.scrollHeight <= panel.clientHeight) return;
    const box = panel.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top >= box.top && r.bottom <= box.bottom) return;
    panel.scrollTo({ top: panel.scrollTop + r.top - box.top - 16, behavior: mode === "full" ? "smooth" : "auto" });
  };
  const scrollPanelTo = (annotationId: string) =>
    scrollPanelToElement(panelRef.current?.querySelector(`[data-annotation="${annotationId}"]`));

  const choose = (id: string, from: "page" | "annotation") => {
    const h = highlights.find((x) => x.id === id);
    if (!h) return;
    seq.current += 1;
    setSelectedId(id);
    setRequest({ id, seq: seq.current });
    setMessage(choiceMessage(h, item, highlights));
    if (from === "page" && h.annotationIds.length > 0) scrollPanelTo(h.annotationIds[0]);
  };

  // The next or previous passage, in the order of regions.ts; nothing past either end.
  const step = (by: 1 | -1) => {
    const next = selectedIndex === -1 ? (by === 1 ? 0 : -1) : selectedIndex + by;
    if (next < 0 || next >= highlights.length) return;
    choose(highlights[next].id, "page");
  };

  // Unmark the chosen highlight and its annotations; the page stays where it is.
  const clear = () => {
    if (!selected) return;
    setSelectedId(null);
    setMessage("Highlight cleared.");
  };

  // The source information is folded at the foot of the panel; this opens it and moves there.
  const showSource = () => {
    const details = sourceRef.current?.querySelector("details");
    if (!details) return;
    details.open = true;
    details.querySelector("summary")?.focus({ preventScroll: true });
    if (panelRef.current && panelRef.current.scrollHeight > panelRef.current.clientHeight) scrollPanelToElement(details);
    else details.scrollIntoView?.({ block: "nearest", behavior: mode === "full" ? "smooth" : "auto" });
  };

  // Opened at a highlight from the page: its annotations are brought into view as if chosen here.
  const initialAnnotation = initial?.annotationIds[0];
  // This runs before CloseView's own effect opens the dialog (a child's effects run first), when
  // the panel has no height yet: the scroll waits a frame, until the dialog is open and laid out.
  useEffect(() => {
    const frame = initialAnnotation ? requestAnimationFrame(() => scrollPanelTo(initialAnnotation)) : 0;
    // Said a moment after the dialog opens, once the live region is there to announce it.
    const timer = initial ? setTimeout(() => setMessage(choiceMessage(initial, item, highlights)), 100) : 0;
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
    // Once, on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fields that only record an image the item does not show are left out, as on the page; when
  // that is every field, there is no source information to show or to go to.
  const omit = hiddenProvenance(item);
  const hasSource = omit.size < PROVENANCE_KEYS.length;

  const highlightsFor = (annotationId: string) => highlights.filter((h) => h.annotationIds.includes(annotationId));

  // The item's title and holder, as a label beside an exhibit, with the way to its source information.
  const caption = <Caption item={item} onShowSource={hasSource ? showSource : null} />;

  const panel = (
    <>
      {item.transcription !== null && (
        <div data-viewer-transcription>
          <h3 className={PANEL_HEADING}>Transcription</h3>
          <Transcription text={item.transcription} translation={item.translation} lang={item.originalLang} />
        </div>
      )}
      {item.annotations.length > 0 && (
        <div>
          <h3 className={PANEL_HEADING}>Annotations</h3>
          <ol className="flex list-decimal flex-col gap-3 pl-7 font-yours marker:font-interface marker:text-sm marker:text-ink-soft">
            {item.annotations.map((a) => {
              const isMarked = marked.has(a.id);
              return (
                <li
                  key={a.id}
                  data-annotation={a.id}
                  aria-current={isMarked ? "true" : undefined}
                  className="viewer-annotation pl-2"
                >
                  {isMarked && selected && (
                    <span className="caps soft block" data-chosen-label>
                      About the chosen highlight
                      <span className="viewer-chosen-name">: {selected.label}</span>
                    </span>
                  )}
                  <SlotText value={a.text} />
                  {image &&
                    highlightsFor(a.id).map((h) => (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => choose(h.id, "annotation")}
                        className="target quiet -ml-2 block px-2 text-sm"
                      >
                        Show on page: {h.label}
                      </button>
                    ))}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {hasSource && (
        <div ref={sourceRef} data-viewer-source>
          <Disclosure summary="Source information">
            <ProvenanceList provenance={item.provenance} omit={omit} />
          </Disclosure>
        </div>
      )}
    </>
  );

  return (
    <div data-viewer className="flex flex-col gap-4 lg:h-full lg:min-h-0">
      <div className="flex items-start justify-between gap-4 border-b border-(--hair) pb-3">
        <h2 id={headingId} className="font-title text-lg leading-snug sm:text-xl lg:text-2xl">
          Close view: <span lang={item.provenance.titleLang}><SlotText value={item.provenance.title} /></span>
        </h2>
        <button ref={closeRef} type="button" onClick={onCloseClick} className="target quiet shrink-0 px-2 text-sm">
          Close
        </button>
      </div>
      {image ? (
        <div className="flex flex-col gap-6 lg:min-h-0 lg:flex-1 lg:flex-row">
          <figure className="flex flex-col gap-3 lg:min-h-0 lg:min-w-0 lg:flex-1">
            {/* On phones and tablets the stage is as tall as the page needs (viewer.css); beside the panel it fills the column. */}
            <div className="@container flex flex-col lg:min-h-0 lg:flex-1">
              <ViewerStage
                image={image}
                src={image.src}
                alt={isSlot(item.alt) ? `[${item.alt.slot}]` : item.alt}
                isDocument={item.kind === "document"}
                source={sourceAddress(item)}
                highlights={highlights}
                selectedId={selectedId}
                request={request}
                showOutlines={showOutlines}
                onChoose={(id) => choose(id, "page")}
              />
            </div>
            {highlights.length > 0 && (
              <div className="flex flex-col gap-1">
                <PassageNav highlights={highlights} selectedIndex={selectedIndex} onStep={step} onClear={clear} />
                <div className="flex flex-wrap items-center justify-between gap-x-4">
                  <p id={`${headingId}-highlights`} className="caps soft">
                    Highlights
                  </p>
                  <button
                    type="button"
                    aria-pressed={showOutlines}
                    onClick={() => setShowOutlines((v) => !v)}
                    className="target quiet -mr-2 px-2 text-sm"
                  >
                    Show highlights
                  </button>
                </div>
                <HighlightList
                  labelledBy={`${headingId}-highlights`}
                  highlights={highlights}
                  selectedId={selectedId}
                  onChoose={(id) => choose(id, "page")}
                />
              </div>
            )}
            {caption}
          </figure>
          <div
            ref={panelRef}
            data-viewer-panel
            // Wider for a translated item, so its original and translation sit side by side (Bilingual
            // puts them side by side from 32rem); on phones they stack.
            className={`flex min-w-0 flex-col gap-6 lg:shrink-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 ${item.translation ? "lg:w-[min(36rem,50%)]" : "lg:w-[min(28rem,42%)]"}`}
          >
            {panel}
          </div>
        </div>
      ) : (
        // No image: nothing to zoom, so no stage and no zoom controls; one reading column.
        <div
          ref={panelRef}
          data-viewer-panel
          data-viewer-reading
          className="flex min-w-0 flex-col gap-6 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-2"
        >
          <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-6">
            <figure className="flex flex-col gap-2">
              <Mount image={null} alt={item.alt} gapNote={item.gapNote} notice source={sourceAddress(item)} />
              {caption}
            </figure>
            {panel}
          </div>
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}

function Caption({ item, onShowSource }: { item: Item; onShowSource: (() => void) | null }): ReactNode {
  // Only what is filled, as in the caption under the page's mount (sources/ItemCaption.tsx); an
  // unfilled title or holder still shows, marked, in the source information.
  const { title, holder } = item.provenance;
  if (isSlot(title) && isSlot(holder) && !onShowSource) return null;
  return (
    <figcaption data-viewer-caption className="flex flex-wrap items-baseline gap-x-3 text-sm">
      {!isSlot(title) && <span lang={item.provenance.titleLang} className="font-title text-[0.9375rem] leading-snug"><LinkedText value={title} /></span>}
      {!isSlot(holder) && <span className="soft font-interface"><LinkedText value={holder} /></span>}
      {onShowSource && (
        <button type="button" onClick={onShowSource} className="target quiet -mx-2 px-2 text-sm">
          See source information
        </button>
      )}
    </figcaption>
  );
}
