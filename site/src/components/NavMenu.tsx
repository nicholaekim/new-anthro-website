"use client";

import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { ChapterJourney } from "./journey/ChapterJourney";
import type { NavLink } from "./navLinks";
import { useDismiss } from "./useDismiss";

// A native disclosure: the links are in the HTML and work without scripts. With scripts the
// panel closes on Escape, when focus leaves it, on a press outside it (useDismiss), and when any
// of its links is chosen. The panel holds the journey (ChapterJourney): the opening, the four
// chapters with both years, the ending.
// The links come from the server (navLinks), so the chapter content stays out of the client bundle.
export function NavMenu({ links }: { links: readonly NavLink[] }) {
  const pathname = usePathname();
  const { ref, onKeyDown, onBlur } = useDismiss();

  function onClick(e: MouseEvent<HTMLDetailsElement>) {
    if ((e.target as Element).closest("a")) e.currentTarget.open = false;
  }

  return (
    <details ref={ref} data-nav-menu className="relative" onKeyDown={onKeyDown} onBlur={onBlur} onClick={onClick}>
      <summary className="target quiet px-2 hover:text-interface">Menu</summary>
      {/* The shadow is the sheets' low shadow, deeper, so the panel reads as lifted above the page.
          At most the viewport's width less the header's gutters, so it never overflows at 320px (its
          least width gives way too: at 200% text, 16rem was 512px); and at most the view's height
          below the header, scrolling inside, since the sticky header carries it along with the page
          (100% is the disclosure's own height, which grows when large text wraps the header). */}
      <nav
        aria-label="Site"
        className="absolute left-0 top-full z-30 mt-2 max-h-[calc(100svh-100%-3rem)] w-max min-w-[min(16rem,calc(100vw-1rem))] max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain border border-rule bg-raised p-2 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.8)]"
      >
        <ChapterJourney links={links} current={pathname} />
      </nav>
    </details>
  );
}
