import { isSlot } from "@/content/slot";
import type { Item } from "@/content/types";
import { LinkedText } from "./LinkedText";
import { SourceLink } from "./SourceLink";

// The short line under an item's mount: its title and holder as the provenance records them
// (only what is filled; an unfilled field still shows in the provenance list), and, for an item
// with an image, the link to its original source. An item without an image carries that link in
// its mount, beside the reason it is not shown.
export function ItemCaption({ item, source }: { item: Item; source: string | null }) {
  const { title, holder } = item.provenance;
  const showTitle = !isSlot(title);
  const showHolder = !isSlot(holder);
  const showSource = source !== null && item.image !== null;
  if (!showTitle && !showHolder && !showSource) return null;
  return (
    <div data-item-caption className="item-caption">
      {(showTitle || showHolder) && (
        <p className="item-caption__line">
          {showTitle && (
            <span className="item-caption__title" lang={item.provenance.titleLang}>
              <LinkedText value={title} />
            </span>
          )}
          {showHolder && (
            <span className="item-caption__holder">
              <LinkedText value={holder} />
            </span>
          )}
        </p>
      )}
      {showSource && <SourceLink href={source} />}
    </div>
  );
}
