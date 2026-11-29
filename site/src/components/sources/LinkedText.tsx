import { Fragment } from "react";
import { isSlot, type Text } from "@/content/slot";
import { linkSegments } from "../ending/references";
import { SlotText } from "../SlotText";

// A stored text with every https:// address in it made a link, the address as its own text.
// The words are rendered exactly as stored; a slot shows as a slot.
export function LinkedText({ value }: { value: Text }) {
  if (isSlot(value)) return <SlotText value={value} />;
  return (
    <>
      {linkSegments(value).map((s, i) =>
        s.href ? (
          <a key={i} href={s.href} data-source-address className="source-address">
            {s.text}
          </a>
        ) : (
          <Fragment key={i}>{s.text}</Fragment>
        ),
      )}
    </>
  );
}
