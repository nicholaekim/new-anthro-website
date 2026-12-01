import type { Chapter, PersonCard } from "@/content/types";
import type { TitleCard } from "@/motion/cover";
import { SectionReveals } from "@/motion/SectionReveals";
import { Backdrop, cardUses } from "./Backdrop";
import { BeatTicks } from "./BeatTicks";
import { PersonCardButton } from "./PersonCardPanel";
import { PlaceDateTag } from "./PlaceDateTag";
import { StartAtTop } from "./StartAtTop";
import { StoryProgressProvider } from "./StoryProgress";
import { chapterBeats } from "./story";
import { chapterReferences } from "./ending/apa";
import { ApaList } from "./ending/ApaList";
import { BasisBeat } from "./beats/BasisBeat";
import { ChangeOfDate } from "./beats/ChangeOfDate";
import { ChapterCard } from "./beats/ChapterCard";
import { CloseBeat } from "./beats/CloseBeat";
import { ItemsBeat } from "./beats/ItemsBeat";
import { OutcomeBeat } from "./beats/OutcomeBeat";
import { PlacePhotograph } from "./beats/PlacePhotograph";
import { PresentDay } from "./beats/PresentDay";

export function ChapterPage({
  chapter,
  person,
  next,
  position,
}: {
  chapter: Chapter;
  person: PersonCard;
  next: { href: string; label: string; card?: TitleCard };
  // Which chapter this is, for the tag beside the place and date ("Chapter 1 of 4").
  position?: { number: number; count: number };
}) {
  // No person card at all (no column, no button, no facts listed) when the chapter does not show it.
  const card = chapter.showPersonCard ? person : null;
  const historical = chapter.changeOfDate && chapter.items.find((i) => i.id === chapter.changeOfDate?.historicalItemId);
  const instrument = chapter.present.instrument;
  const present = instrument && instrument.id === chapter.changeOfDate?.presentItemId ? instrument : null;
  const beats = chapterBeats(chapter);
  const references = chapterReferences(chapter);

  return (
    // The bottom padding (7rem) keeps the last content clear of the fixed story bar, one row of
    // 2rem, 3.25rem on touch (BeatTicks); in a short or compact
    // window the bar follows the content instead. Keyed by the chapter, so moving to another chapter
    // starts its progress afresh and measures it again.
    <StoryProgressProvider
      key={chapter.slug}
      slug={chapter.slug}
      beats={beats}
      className={`grid pb-28 flow:pb-0 ${card ? "lg:grid-cols-[21rem_1fr]" : ""}`}
    >
      <StartAtTop />
      {/* The person card's button (below the breakpoint) and the place-and-date tag come before the
          sections in the page, as they are seen: under the header, first by keyboard and to a
          screen reader. Fixed, they take no place in the grid; in a short or compact window they
          are in the page above the first section. The card itself (Backdrop) follows the
          sections, so the h1 stays the page's first heading. */}
      {card && <PersonCardButton uses={cardUses(chapter)} />}
      <PlaceDateTag
        place={chapter.place}
        historicalYear={chapter.historicalYear}
        presentYear={chapter.presentYear}
        position={position}
      />
      {/* min-w-0: a pin's spacer has a whole-pixel width (870px in an 869.6px column at 1280); as the
          grid item's least width it widened the column past the window, a 0.8px sideways scroll. */}
      <SectionReveals className={card ? "min-w-0 lg:col-start-2" : "min-w-0"}>
        <ChapterCard chapter={chapter} number={position?.number} />
        <PlacePhotograph chapter={chapter} />
        <ItemsBeat items={chapter.items} />
        {chapter.basis && <BasisBeat basis={chapter.basis} person={card} />}
        {chapter.outcome && <OutcomeBeat outcome={chapter.outcome} />}
        {historical && present && <ChangeOfDate chapter={chapter} historical={historical} present={present} />}
        <PresentDay chapter={chapter} person={card} />
        <CloseBeat next={next} />
        {/* After the last section and outside every section[data-beat]: not a section of the
            story bar, not revealed or pinned. Its list starts closed. */}
        {references.length > 0 && (
          <div className="chapter-references">
            <ApaList
              id="apa"
              heading="References for this chapter (APA style)"
              level="h2"
              note="The same sources as the citations above, in APA 7th edition form."
              references={references}
            />
          </div>
        )}
      </SectionReveals>
      <Backdrop person={card} chapter={chapter} />
      <BeatTicks beats={beats} />
    </StoryProgressProvider>
  );
}
