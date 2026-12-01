import { Fragment } from "react";
import type { Run } from "@/content/apa";
import type { ApaReference } from "./apa";
import { linkSegments } from "./references";

// An APA reference list: its heading, a line saying what it is, then the entries in one group
// that opens from a summary, closed at first, styled as the bibliography's groups (ReferenceList):
// one entry a line with a hanging indent, addresses as links. A run in italics is an <i>; a run
// in another language carries its lang.
export function ApaList({
  id,
  heading,
  level,
  note,
  references,
}: {
  id: string;
  heading: string;
  level: "h2" | "h3";
  note: string;
  references: readonly ApaReference[];
}) {
  const Heading = level;
  return (
    <section aria-labelledby={`${id}-heading`} data-apa-list className="flex flex-col gap-3">
      <Heading id={`${id}-heading`} className="font-title text-xl">
        {heading}
      </Heading>
      <p className="measure soft text-[0.9375rem]">{note}</p>
      <details className="border-t border-(--hair) pt-2 font-interface">
        <summary className="py-1 text-[0.9375rem] underline decoration-transparent underline-offset-4 marker:text-(--soft) hover:decoration-current">
          {references.length === 1 ? "1 source" : `${references.length} sources`}
        </summary>
        <ul className="measure mt-2 mb-3 flex flex-col gap-2 text-[0.9375rem] leading-[1.6]">
          {references.map((reference) => (
            <li key={reference.key} className="pl-6 -indent-6">
              {reference.runs.map((run, i) => (
                <RunView key={i} run={run} />
              ))}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function RunView({ run }: { run: Run }) {
  if (typeof run !== "string") {
    if (run.italic) return <i lang={run.lang}>{run.text}</i>;
    return run.lang ? <span lang={run.lang}>{run.text}</span> : <>{run.text}</>;
  }
  return (
    <>
      {linkSegments(run).map((s, j) =>
        s.href ? (
          <a key={j} href={s.href} className="source-address">
            {s.text}
          </a>
        ) : (
          <Fragment key={j}>{s.text}</Fragment>
        ),
      )}
    </>
  );
}
