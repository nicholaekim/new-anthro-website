import type { Provenance } from "@/content/types";
import { LinkedText } from "./sources/LinkedText";

const PROVENANCE_FIELDS = [
  ["creator", "Creator"],
  ["title", "Title"],
  ["holder", "Holding institution"],
  ["reference", "Reference number"],
  ["rights", "Rights"],
  ["alterations", "Alterations"],
] as const;

// An item's source information, in the page and in the close view: one row a field, its name
// above the value on a phone and beside it from the small breakpoint, each address a link.
// omit: fields the item display leaves out because they only describe an image it does not show
// (see sources/itemFields.ts); every other field is listed, filled or not.
export function ProvenanceList({
  provenance,
  omit,
}: {
  provenance: Provenance;
  omit?: ReadonlySet<keyof Provenance>;
}) {
  return (
    <dl data-provenance className="provenance-list">
      {PROVENANCE_FIELDS.filter(([key]) => !omit?.has(key)).map(([key, label]) => (
        <div key={key} data-field={key} className="provenance-list__row">
          <dt className="caps soft">{label}</dt>
          <dd className="provenance-list__value" lang={key === "title" ? provenance.titleLang : undefined}>
            <LinkedText value={provenance[key]} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
