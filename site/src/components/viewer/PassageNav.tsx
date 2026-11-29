import type { Highlight } from "@/content/regions";

// "Passage 2 of 3", with the ends named, so a reader knows there is nothing further that way.
export function passagePosition(index: number, total: number): string {
  const base = `Passage ${index + 1} of ${total}`;
  if (total < 2) return base;
  if (index === 0) return `${base}, the first`;
  if (index === total - 1) return `${base}, the last`;
  return base;
}

// Step through a document's highlights in order. Nothing chosen counts as before the first, so
// "Next passage" starts at the first; at either end the button that would go further is marked
// unavailable (aria-disabled, so a keyboard user's focus stays on it) and does nothing. The
// position is shown here; the viewer's one live region says it when a passage is chosen.
export function PassageNav({
  highlights,
  selectedIndex,
  onStep,
  onClear,
}: {
  highlights: Highlight[];
  selectedIndex: number;
  onStep: (by: 1 | -1) => void;
  onClear: () => void;
}) {
  const total = highlights.length;
  const none = selectedIndex === -1;
  const atFirst = none || selectedIndex === 0;
  const atLast = !none && selectedIndex === total - 1;
  return (
    <div role="group" aria-label="Passages" data-passage-nav className="viewer-passages -mx-2 flex flex-wrap items-center gap-x-1">
      <button
        type="button"
        aria-disabled={atFirst || undefined}
        onClick={() => !atFirst && onStep(-1)}
        className="target quiet px-2 text-sm"
      >
        Previous passage
      </button>
      <button
        type="button"
        aria-disabled={atLast || undefined}
        onClick={() => !atLast && onStep(1)}
        className="target quiet px-2 text-sm"
      >
        Next passage
      </button>
      <p data-passage-position className="px-2 font-interface text-sm tabular-nums">
        {none ? `${total} ${total === 1 ? "passage" : "passages"}, none chosen` : (
          <>
            {passagePosition(selectedIndex, total)}
            <span className="soft">: {highlights[selectedIndex].label}</span>
          </>
        )}
      </p>
      <button
        type="button"
        aria-disabled={none || undefined}
        onClick={onClear}
        className="target quiet px-2 text-sm"
      >
        Clear highlight
      </button>
    </div>
  );
}
