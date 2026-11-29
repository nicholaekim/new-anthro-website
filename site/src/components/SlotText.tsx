import { isSlot, type Text } from "@/content/slot";

// A slot is a visibly marked placeholder; a string is the student's text. Inside one dashed
// outline, the label "Not yet written" (real text, so every screen reader reads it; styled in
// styles/sources.css), then the note in brackets ([data-slot], the note alone). It never looks
// like a field left out on purpose.
export function SlotText({ value }: { value: Text }) {
  if (!isSlot(value)) return <>{value}</>;
  return (
    <span className="slot-text outline-1 outline-offset-2 outline-dashed">
      <span className="slot-text__label">
        Not yet written<span className="sr-only">:</span>
      </span>{" "}
      <span data-slot>[{value.slot}]</span>
    </span>
  );
}
