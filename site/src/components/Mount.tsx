import Image from "next/image";
import { isSlot, type Text } from "@/content/slot";
import type { ImageRef } from "@/content/types";
import { LinkedText } from "./sources/LinkedText";
import { SourceLink } from "./sources/SourceLink";

// The frame every item sits in: a mat with a thin keyline around the image; never a stand-in
// picture. Without an image it is, by default, an empty mount holding the gap note (its address
// a link), or "No image" when there is none. With notice (the item's own display) it is the same
// mat holding a plain notice instead: "Image not shown", the stored gap note as the reason, and
// the link to where the document can be read, when an address is known.
//
// MOUNT_SIZES tells the browser how wide the picture is drawn, so it fetches a file to match
// rather than one as wide as the window. Measured in Chrome: inside an item sheet the image is
// the window less 108px below 640px (the section's, the sheet's and the mat's padding and edges)
// and less 172px from 640px, until the 50rem reading column caps it at 692px from a window of
// 864px; beside the person card (1024px and wider) it is narrower still, and beat 6's frames are
// a little wider (724px at most). The close view loads the file itself, at full size.
export const MOUNT_SIZES = "(min-width: 864px) 724px, (min-width: 640px) calc(100vw - 140px), calc(100vw - 100px)";

export function Mount({
  image,
  alt,
  gapNote = null,
  notice = false,
  source = null,
}: {
  image: ImageRef | null;
  alt: Text;
  gapNote?: Text | null;
  notice?: boolean;
  source?: string | null;
}) {
  if (image) {
    return (
      <div data-mount className="mat">
        <Image
          src={image.src}
          width={image.width}
          height={image.height}
          sizes={MOUNT_SIZES}
          alt={isSlot(alt) ? `[${alt.slot}]` : alt}
          className="outline outline-1 outline-ink/25"
        />
      </div>
    );
  }
  if (notice) {
    return (
      <div data-mount data-empty-mount data-image-notice className="mat image-notice">
        <div className="image-notice__body">
          <p className="caps soft">Image not shown</p>
          {gapNote !== null && (
            <p className="image-notice__reason">
              <LinkedText value={gapNote} />
            </p>
          )}
          {source !== null && <SourceLink href={source} />}
        </div>
      </div>
    );
  }
  return (
    <div
      data-mount
      data-empty-mount
      className="flex min-h-48 items-center justify-center soft border border-dashed border-current/45 px-6 py-8 text-center font-interface text-sm"
    >
      <span className="max-w-[40ch] [overflow-wrap:anywhere]">{gapNote === null ? "No image" : <LinkedText value={gapNote} />}</span>
    </div>
  );
}
