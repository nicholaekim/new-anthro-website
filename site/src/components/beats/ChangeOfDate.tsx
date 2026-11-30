import type { Basis, Chapter, Era, EraSummary, Item, Outcome } from "@/content/types";
import type { ReactNode } from "react";
import { ChangeOfDateMotion } from "@/motion/ChangeOfDateMotion";
import { BeatHeading } from "../BeatHeading";
import { Bilingual } from "../Bilingual";
import { CloseView } from "../CloseView";
import { ConfidenceMeter } from "../ConfidenceMeter";
import { Disclosure } from "../Disclosure";
import { Mount } from "../Mount";
import { SlotText } from "../SlotText";
import { LinkedText } from "../sources/LinkedText";
import { CONFIDENCE_WORDS, NO_PERSON_PLACED, sectionTag } from "../story";

// Beat 6: the two dates side by side in time. Each era is a complete panel: its year, its
// document ([data-document]) and what the rule says ([data-info]): the instrument's title, who
// decides, on what evidence, the rule as quoted and, where the chapter has outcomes, the outcome's
// confidence. Server-rendered and still, the two panels follow one another. ChangeOfDateMotion
// turns them into one stage with one control once its script runs; nothing here needs a script.
// After the stage, a compact "then and now" (EraComparison) sets the two eras' answers side by
// side, from the chapter's stored summaries and quotations only.
export function ChangeOfDate({ chapter, historical, present }: { chapter: Chapter; historical: Item; present: Item }) {
  return (
    <ChangeOfDateMotion
      historicalYear={chapter.historicalYear}
      presentYear={chapter.presentYear}
      intro={<BeatHeading beat={6} rule={false} />}
      // An empty frame's note would be cut by the wipe: swap the documents at the midpoint instead.
      swap={!historical.image || !present.image}
      comparison={<EraComparison chapter={chapter} />}
      eras={{
        historical: (
          <EraPanel
            year={chapter.historicalYear}
            item={historical}
            summary={chapter.summary.historical}
            basis={chapter.basis}
            outcome={chapter.outcome}
            outcomeBeat={5}
            ruleBeat={4}
            placesPerson={chapter.showPersonCard}
          />
        ),
        present: (
          <EraPanel
            year={chapter.presentYear}
            item={present}
            summary={chapter.summary.present}
            basis={chapter.present.basis}
            outcome={chapter.present.outcome}
            outcomeBeat={7}
            ruleBeat={7}
            placesPerson={chapter.showPersonCard}
          />
        ),
      }}
    />
  );
}

function EraPanel({
  year,
  item,
  summary,
  basis,
  outcome,
  outcomeBeat,
  ruleBeat,
  placesPerson,
}: {
  year: number;
  item: Item;
  summary: EraSummary;
  basis: Basis | null;
  outcome: Outcome | null;
  outcomeBeat: 5 | 7;
  ruleBeat: 4 | 7;
  placesPerson: boolean;
}) {
  return (
    <>
      <h3 data-era-year className="font-title text-3xl tabular-nums">{year}</h3>
      <div data-document className="leaf bg-paper p-4">
        {!item.image && (
          <p aria-hidden data-frame-year className="soft pb-3 font-title text-5xl font-light tabular-nums">
            {year}
          </p>
        )}
        {/* Lazy here; ChangeOfDateMotion loads both as the stage nears the view. */}
        <Mount image={item.image} alt={item.alt} gapNote={item.gapNote} />
      </div>
      <div data-info className="flex flex-col gap-4 font-interface text-sm">
        <div>
          {/* The way to read this era's document: the close view, offered as items offer it (an
              item with nothing more to show close up has none). Only the era in view's is
              reachable: the other panel is hidden and inert (ChangeOfDateMotion). */}
          <div data-info-instrument className="flex flex-wrap items-center justify-between gap-x-3">
            <p className="caps soft">Instrument</p>
            <CloseView item={item} opener={`Read the ${year} document`} />
          </div>
          <p data-info-title lang={item.provenance.titleLang} className="mt-1 font-title text-[1.0625rem] leading-snug"><SlotText value={item.provenance.title} /></p>
        </div>
        <dl data-info-answers className="grid gap-3 border-t border-(--hair) pt-3">
          <div>
            <dt className="caps soft">Who decides</dt>
            <dd className="mt-1 font-yours text-base leading-normal"><SlotText value={summary.decides} /></dd>
          </div>
          <div>
            <dt className="caps soft">On what evidence</dt>
            <dd className="mt-1 font-yours text-base leading-normal"><SlotText value={summary.evidence} /></dd>
          </div>
        </dl>
        {basis && (
          <div data-info-rule className="flex flex-col gap-3 border-t border-(--hair) pt-3">
            <p className="caps soft">The rule, as quoted</p>
            <Bilingual
              original={basis.quote}
              translation={basis.quoteTranslation}
              lang={basis.originalLang}
              render={(text, part) => (
                <blockquote
                  data-rule-quote
                  className={`border-l-2 border-paper/40 pl-4 leading-[1.6] whitespace-pre-line ${part === "original" ? "font-source text-[0.875rem]" : "font-yours text-[0.9375rem]"}`}
                >
                  {text}
                </blockquote>
              )}
            />
            {/* While pinned the quotation is shortened to fit the view (globals.css) and this link
                takes its place's citation's: the section it goes to quotes the rule in full. */}
            <a data-full-rule href={`#beat-${ruleBeat}`} className="target quiet self-start hover:text-interface">
              Read the full rule: {sectionTag(ruleBeat)}
            </a>
            <div data-rule-citation>
              <Disclosure summary="Citation">
                <span className="soft source-citation block"><LinkedText value={basis.citation} /></span>
              </Disclosure>
            </div>
          </div>
        )}
        {outcome ? (
          <div data-info-outcome className="border-t border-(--hair) pt-3">
            <p className="caps soft">Outcome confidence</p>
            <p className="mt-1 flex items-center gap-2">
              <ConfidenceMeter level={outcome.level} />
              <span>{CONFIDENCE_WORDS[outcome.level]}</span>
            </p>
            <a href={`#beat-${outcomeBeat}`} aria-label={`See the outcome (${year})`} className="target quiet mt-1 hover:text-interface">
              See the outcome
            </a>
          </div>
        ) : (
          !placesPerson && (
            <p className="soft border-t border-(--hair) pt-3">{NO_PERSON_PLACED}</p>
          )
        )}
      </div>
    </>
  );
}

const ERAS: readonly Era[] = ["historical", "present"];

// Then and now, side by side: who decides, on what evidence and the rule as quoted, for both eras,
// each answer the chapter's own stored text (summary.*, the two bases' quotations, which link to
// the sections that quote them in full). Labels only; it draws no conclusion. A grid of three
// columns (question, then, now) from 640px; narrower, each question's two answers follow one
// another, each with its year. Every cell carries its era (data-compare-era) and an "In view" label
// that story.css shows only for the era the stage has in view (ChangeOfDateMotion sets
// data-era-in-view on the comparison's host once its script runs; without it nothing is marked).
export function EraComparison({ chapter }: { chapter: Chapter }) {
  const years: Record<Era, number> = { historical: chapter.historicalYear, present: chapter.presentYear };
  const summary = chapter.summary;
  const bases: Record<Era, Basis | null> = { historical: chapter.basis, present: chapter.present.basis };
  const ruleBeat: Record<Era, 4 | 7> = { historical: 4, present: 7 };
  const noOutcome = !chapter.showPersonCard && !chapter.outcome && !chapter.present.outcome;
  const inView = <span data-in-view-label>In view</span>;

  const rows: { key: string; label: string; cell: (era: Era) => ReactNode }[] = [
    {
      key: "decides",
      label: "Who decides",
      cell: (era) => <p className="font-yours text-base leading-normal"><SlotText value={summary[era].decides} /></p>,
    },
    {
      key: "evidence",
      label: "On what evidence",
      cell: (era) => <p className="font-yours text-base leading-normal"><SlotText value={summary[era].evidence} /></p>,
    },
  ];
  if (bases.historical || bases.present) {
    rows.push({
      key: "rule",
      label: "The rule, as quoted",
      cell: (era) => {
        const basis = bases[era];
        if (!basis) return null;
        return (
          <div className="flex flex-col gap-2">
            <Bilingual
              original={basis.quote}
              translation={basis.quoteTranslation}
              lang={basis.originalLang}
              render={(text, part) => (
                <blockquote
                  data-compare-quote
                  className={`border-l-2 border-paper/40 pl-3 leading-[1.6] whitespace-pre-line ${part === "original" ? "font-source text-[0.8125rem]" : "font-yours text-[0.9375rem]"}`}
                >
                  {text}
                </blockquote>
              )}
            />
            <a href={`#beat-${ruleBeat[era]}`} className="target quiet self-start text-xs hover:text-interface">
              Read the full rule: {sectionTag(ruleBeat[era])}
            </a>
          </div>
        );
      },
    });
  }

  return (
    <div data-compare className="flex flex-col gap-4 font-interface text-sm">
      <h3 className="caps soft">Then and now</h3>
      <div data-compare-grid>
        {/* The years once, above their columns, from 640px; each cell also names its year (shown
            narrower, read at every width), so this row is decoration. */}
        <div aria-hidden data-compare-head>
          <span />
          {ERAS.map((era) => (
            <p key={era} data-compare-era={era} className="caps soft tabular-nums">
              {years[era]}
              {inView}
            </p>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.key} data-compare-row={row.key}>
            <p className="caps soft">{row.label}</p>
            {ERAS.map((era) => (
              <div key={era} data-compare-era={era} data-compare-cell className="flex min-w-0 flex-col gap-1">
                <p data-compare-year className="caps soft tabular-nums">
                  {years[era]}
                  {inView}
                </p>
                {row.cell(era)}
              </div>
            ))}
          </div>
        ))}
      </div>
      {noOutcome && <p className="soft">{NO_PERSON_PLACED}</p>}
    </div>
  );
}
