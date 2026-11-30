"use client";

import type { FocusEvent, MouseEvent, ReactNode } from "react";
import { factsUsedAt, type FactUses } from "./story";
import { useActiveBeat } from "./StoryProgress";

// Below the breakpoint: the fixed button (under the header, --header-h; in a short or compact
// window it is in the page instead, under the header) that opens the person card, with the number
// of facts the section in view uses. It comes before the sections in the page (ChapterPage), as it
// is seen, so the keyboard and a screen reader meet it first; the card itself (with its heading)
// comes after them, as complementary content, so the page's h1 is still its first heading.
export function PersonCardButton({ uses }: { uses: Pick<FactUses, "basis" | "present"> }) {
  const { activeBeat, eraInView } = useActiveBeat();
  const count = factsUsedAt(uses, activeBeat, eraInView).length;
  return (
    <button
      type="button"
      popoverTarget="person-card-panel"
      aria-label={count > 0 ? `Person card, ${count === 1 ? "1 fact" : `${count} facts`} used in this section` : undefined}
      className="target quiet fixed left-2 top-[calc(var(--header-h,2.5rem)+0.25rem)] z-20 gap-1.5 whitespace-nowrap bg-raised px-2 text-xs text-paper hover:text-interface pointer-coarse:top-[calc(var(--header-h,3.75rem)+0.25rem)] flow:static flow:mt-1 flow:ml-2 flow:justify-self-start lg:hidden"
    >
      Person card
      {count > 0 && (
        <>
          <span aria-hidden className="border border-current/60 px-1 tabular-nums">{count}</span>
        </>
      )}
    </button>
  );
}

// The card as a bottom sheet below the breakpoint (a native popover, so it opens without
// scripts) with its own Close control. A link chosen inside the sheet closes it, so the section
// it goes to is not covered, and so does the sheet when keyboard focus leaves it (Tab past its
// last control, Shift+Tab before its first): the sheet is not modal, and the control focus moves
// to would otherwise sit hidden under it. At the breakpoint globals.css shows the card in its column instead;
// a sheet left open as the width crosses it (a rotated tablet) dims nothing there (max-lg:backdrop).
// Whether the element is the sheet, shown (a browser without popovers has no such state).
function isOpenSheet(el: HTMLElement) {
  try {
    return el.matches(":popover-open");
  } catch {
    return false;
  }
}

export function PersonCardPanel({ children }: { children: ReactNode }) {
  function onBlur(e: FocusEvent<HTMLDivElement>) {
    const panel = e.currentTarget;
    const next = e.relatedTarget;
    // Only a move to another control: a press outside closes it by itself (light dismiss).
    if (!(next instanceof Node) || panel.contains(next) || !isOpenSheet(panel)) return;
    panel.hidePopover();
  }

  function onClick(e: MouseEvent<HTMLDivElement>) {
    const panel = e.currentTarget;
    if (!(e.target as Element).closest("a")) return;
    try {
      if (panel.matches(":popover-open")) panel.hidePopover();
    } catch {
      // a browser without popovers shows the card in place: nothing to close
    }
  }

  return (
    <>
      <div
        id="person-card-panel"
        popover="auto"
        data-person-card
        onClick={onClick}
        onBlur={onBlur}
        className="inset-x-0 top-auto bottom-0 m-0 max-h-[85svh] w-full max-w-none overflow-y-auto overscroll-contain border-0 border-t border-rule bg-raised px-3 pb-4 text-paper max-lg:backdrop:bg-surround/80"
      >
        <div className="sticky top-0 z-10 -mx-3 mb-1 flex justify-end bg-raised px-3 py-1 lg:hidden">
          <button
            type="button"
            popoverTarget="person-card-panel"
            popoverTargetAction="hide"
            className="target quiet px-2 text-sm hover:text-interface"
          >
            Close
          </button>
        </div>
        <div className="mx-auto max-w-md">{children}</div>
      </div>
    </>
  );
}
