// Which of an item's unfilled fields only describe an image that is not there, and where the
// document itself can be read. Shared by the item display and by scripts/placeholder-audit.mjs,
// which loads this file with Node's own type stripping: keep the imports relative and erasable.
import { isSlot, type Text } from "../../content/slot";
import type { Chapter, Item, Provenance } from "../../content/types";
import { linkSegments } from "../ending/references";

export const PROVENANCE_KEYS = ["creator", "title", "holder", "reference", "rights", "alterations"] as const;

// The field paths (relative to the item) of slots that depend on an image the item does not
// show: its alternative text, its description and the alterations made to it, and, when not one
// provenance field is filled, every provenance field, since the image's source is not yet known.
// An item with an image has none: everything it has unfilled is unfinished work. A filled field
// is never listed.
export function imageOnlySlots(item: Item): string[] {
  if (item.image !== null) return [];
  const out: string[] = [];
  if (isSlot(item.alt)) out.push("alt");
  if (isSlot(item.longDescription)) out.push("longDescription");
  const noProvenance = PROVENANCE_KEYS.every((key) => isSlot(item.provenance[key]));
  for (const key of PROVENANCE_KEYS) {
    if (!isSlot(item.provenance[key])) continue;
    if (noProvenance || key === "alterations") out.push(`provenance.${key}`);
  }
  return out;
}

// The chapter-level field paths (relative to the chapter) of slots that depend on an image that
// is not shown: the place photograph's context, while the chapter has no photograph and the
// context is unfilled. A filled context always shows.
export function chapterImageOnlySlots(chapter: Pick<Chapter, "photograph" | "photographContext">): string[] {
  return chapter.photograph.image === null && isSlot(chapter.photographContext) ? ["photographContext"] : [];
}

// The provenance fields the page leaves out for this item (a subset of imageOnlySlots).
export function hiddenProvenance(item: Item): Set<keyof Provenance> {
  const hidden = new Set<keyof Provenance>();
  for (const path of imageOnlySlots(item)) {
    if (path.startsWith("provenance.")) hidden.add(path.slice("provenance.".length) as keyof Provenance);
  }
  return hidden;
}

// The first web address written in a text, or null for a slot or a text without one.
function firstAddress(text: Text | null): string | null {
  if (text === null || isSlot(text)) return null;
  return linkSegments(text).find((s) => s.href)?.href ?? null;
}

// Where a sourced item's document can be read: the address in its provenance reference, or else
// the one in its gap note. Null for an item that is not sourced, or names no address.
export function sourceAddress(item: Item): string | null {
  if (item.status !== "sourced") return null;
  return firstAddress(item.provenance.reference) ?? firstAddress(item.gapNote);
}
