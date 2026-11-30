"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { highlights as allHighlights, type Highlight } from "@/content/regions";
import { isSlot } from "@/content/slot";
import type { Item } from "@/content/types";
import { focusWithoutScroll } from "@/motion/pinFocus";
import { DocumentViewer } from "./viewer/DocumentViewer";
import { HighlightList } from "./viewer/HighlightList";

// The close view: a modal native dialog holding the document viewer, opened by "Open close view"
// or, under a document image, by the name of one of its highlights, which opens it at that
// highlight. Its contents (and so the full-size image) render only while it is open; an item
// with nothing to read or zoom beyond its display in the page has none. The
// dialog's own Escape handling closes it; either way focus returns to the control that opened it.
// opener (beat 6's stage): the control alone, with these words, and no highlight list beside it.
// The same item can have a close view in its section and in beat 6, so the ids are the hook's own.
// The dialog is rendered at the end of the body (a portal, once the script runs), not beside its
// control: a pin (beats 2 and 6) takes its section out of the page and back on a refresh or when
// the window crosses 1024px, and a modal dialog moved that way stops being modal.
export function CloseView({
  item,
  highlights = allHighlights[item.id] ?? [],
  opener,
}: {
  item: Item;
  highlights?: Highlight[];
  opener?: string;
}) {
  const [open, setOpen] = useState<{ at: string | null } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const headingId = `${id}-close-view-heading`;
  const listId = `${id}-highlights-label`;
  const title = item.provenance.title;
  // A highlight is a place on the image: without one there is nothing to point at.
  const pageHighlights = item.image ? highlights : [];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
  }, [open]);

  function openAt(at: string | null, event: MouseEvent<HTMLButtonElement>) {
    openerRef.current = event.currentTarget;
    setOpen({ at });
  }

  function handleClose() {
    setOpen(null);
    // Without scrolling: in beat 6's pin, or after a click on a tall page image, the page stays
    // where the reader left it.
    if (openerRef.current) focusWithoutScroll(openerRef.current);
  }

  // An item with no image, no transcription and no annotations has nothing more to show close
  // up than the page already shows: no control is offered.
  if (!item.image && item.transcription === null && item.annotations.length === 0) return null;

  const words = opener ?? "Open close view";
  return (
    // Beside its label in beat 6 the opener wraps to a row of its own when there is no room, and
    // its words wrap there too (at 200% text it ran 100px past the window at 1280).
    <div className={opener ? "min-w-0" : "flex flex-col gap-3"}>
      <div className="-mx-2 flex flex-wrap gap-x-2">
        <button
          type="button"
          data-close-view-open
          aria-haspopup="dialog"
          aria-label={`${words}: ${isSlot(title) ? `[${title.slot}]` : title}`}
          onClick={(e) => openAt(null, e)}
          className="target quiet gap-1.5 px-2 text-sm"
        >
          {/* A magnifier: the same mark on every way into the close view. */}
          <svg aria-hidden viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="6.5" cy="6.5" r="4.75" />
            <path d="M10 10l4.5 4.5M4.5 6.5h4M6.5 4.5v4" />
          </svg>
          {words}
        </button>
      </div>
      {!opener && pageHighlights.length > 0 && (
        <div className="flex flex-col gap-1">
          <p id={listId} className="caps soft">
            Highlights on this page
          </p>
          <HighlightList labelledBy={listId} highlights={pageHighlights} onChoose={openAt} opensDialog />
        </div>
      )}
      {hydrated &&
        createPortal(
          <dialog
            ref={dialogRef}
            data-close-view
            aria-labelledby={headingId}
            onClose={handleClose}
            // Its own voice and size: beat 6 opens it from a smaller interface panel.
            className="leaf m-auto h-full max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-paper p-4 text-left font-yours text-[1.0625rem] leading-[1.65] backdrop:bg-surround/85 sm:h-auto sm:max-h-[94svh] sm:w-[calc(100%-2rem)] sm:max-w-6xl sm:p-6 lg:h-[92svh] lg:overflow-hidden"
          >
            {open && (
              <DocumentViewer
                item={item}
                highlights={pageHighlights}
                initialId={open.at}
                headingId={headingId}
                closeRef={closeRef}
                onCloseClick={() => dialogRef.current?.close()}
              />
            )}
          </dialog>,
          document.body,
        )}
    </div>
  );
}

const noSubscription = () => () => {};

// A page image that also opens its item's close view, by a click or a tap. It is no control of
// its own (no role, not in the tab order): the labelled "Open close view" button under it is the
// way in by keyboard and screen reader, and the one focus returns to. It covers nothing; once its
// script runs it is marked (data-opens-close-view) for its zoom cursor and hover edge (viewer.css).
export function OpensCloseView({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(noSubscription, () => true, () => false);
  return (
    <div
      data-opens-close-view={ready ? "" : undefined}
      onClick={(e) => {
        if ((e.target as Element).closest("a, button")) return;
        e.currentTarget.closest("[data-item]")?.querySelector<HTMLButtonElement>("[data-close-view-open]")?.click();
      }}
    >
      {children}
    </div>
  );
}
