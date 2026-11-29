import { isSlot } from "@/content/slot";
import type { Item } from "@/content/types";
import { Transcription } from "./Bilingual";
import { CloseView, OpensCloseView } from "./CloseView";
import { Disclosure } from "./Disclosure";
import { Mount } from "./Mount";
import { ProvenanceList } from "./ProvenanceList";
import { SlotText } from "./SlotText";
import { StatusLabel } from "./StatusLabel";
import { ItemCaption } from "./sources/ItemCaption";
import { hiddenProvenance, imageOnlySlots, PROVENANCE_KEYS, sourceAddress } from "./sources/itemFields";

const FIELD = "caps soft mb-1";

// An item: its mount (the image, or a notice that the image is not shown and why), a caption
// line with its title, holder and original source, the close view, then the transcription and
// annotations, open, and the image description and provenance, folded. Slots that only describe
// an image the item does not show are left out (sources/itemFields.ts); every other slot shows,
// marked as not yet written, and every filled field shows.
export function ItemView({ item }: { item: Item }) {
  const imageOnly = new Set(imageOnlySlots(item));
  const omitProvenance = hiddenProvenance(item);
  const source = sourceAddress(item);
  // With an image a filled alt is the image's own; without one it is still shown, as text.
  const showAlt = !imageOnly.has("alt") && (isSlot(item.alt) || item.image === null);
  const showDescription = !imageOnly.has("longDescription");
  const showProvenance = omitProvenance.size < PROVENANCE_KEYS.length;

  // The body sets its own voice and size, so a content-note disclosure around it does not shrink it.
  const body = (
    <div className="flex flex-col gap-5 font-yours text-[1.0625rem] leading-[1.65]">
      <div className="flex flex-col gap-3">
        {item.image ? (
          // The page itself also opens the close view (the button below is the keyboard's way).
          <OpensCloseView>
            <Mount image={item.image} alt={item.alt} />
          </OpensCloseView>
        ) : (
          <Mount image={null} alt={item.alt} gapNote={item.gapNote} notice source={source} />
        )}
        <ItemCaption item={item} source={source} />
      </div>
      <CloseView item={item} />
      {(showAlt || item.transcription !== null || item.annotations.length > 0) && (
        <dl className="flex flex-col gap-5">
          {showAlt && (
            <div>
              <dt className={FIELD}>Alternative text</dt>
              <dd><SlotText value={item.alt} /></dd>
            </div>
          )}
          {item.transcription !== null && (
            <div>
              <dt className={FIELD}>Transcription</dt>
              <dd>
                <Transcription text={item.transcription} translation={item.translation} lang={item.originalLang} />
              </dd>
            </div>
          )}
          {item.annotations.length > 0 && (
            <div>
              <dt className={FIELD}>Annotations</dt>
              <dd>
                <ol className="measure flex list-decimal flex-col gap-2 pl-7 font-yours marker:font-interface marker:text-sm marker:text-ink-soft">
                  {item.annotations.map((a) => (
                    <li key={a.id} id={a.id} className="pl-1"><SlotText value={a.text} /></li>
                  ))}
                </ol>
              </dd>
            </div>
          )}
        </dl>
      )}
      {(showDescription || showProvenance) && (
        <div className="flex flex-col gap-3">
          {showDescription && (
            <Disclosure summary="Image description">
              <p className="measure font-yours text-[1.0625rem] leading-[1.65]"><SlotText value={item.longDescription} /></p>
            </Disclosure>
          )}
          {showProvenance && (
            <Disclosure summary="Provenance">
              <ProvenanceList provenance={item.provenance} omit={omitProvenance} />
            </Disclosure>
          )}
        </div>
      )}
    </div>
  );

  return (
    <article id={item.id} data-item={item.kind} className="leaf flex flex-col gap-5 bg-paper p-5 sm:p-8">
      <StatusLabel status={item.status} />
      {item.contentNote === null ? (
        body
      ) : (
        <Disclosure summary={<>Content note: <SlotText value={item.contentNote} /></>}>{body}</Disclosure>
      )}
    </article>
  );
}
