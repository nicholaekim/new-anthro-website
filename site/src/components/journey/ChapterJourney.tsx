"use client";

import { usePathname } from "next/navigation";
import { useId } from "react";
import { CoverLink } from "@/motion/CoverLink";
import type { NavLink } from "../navLinks";

// The way through the site as one ordered list: the opening, the four chapters with both of their
// years ("Louisiana, 1930 → 2020"), the ending. The stops come from the server (navLinks), so the
// chapter content stays out of the client bundle. The current page is marked with
// aria-current="page", a filled mark and brass type; current defaults to the path shown, so it is
// right without scripts too. The arrow is decoration: a chapter's name reads "1930 to 2020".
// With a label it is its own navigation landmark (the opening, beat 8); the menu gives it none,
// as its panel is already the site's navigation. Styled in app/styles/journey.css.
export function ChapterJourney({
  links,
  current,
  label,
  className = "",
}: {
  links: readonly NavLink[];
  current?: string;
  label?: string;
  className?: string;
}) {
  const pathname = usePathname();
  const labelId = useId();
  const here = current ?? pathname;

  const list = (
    <ol data-journey className="journey">
      {links.map((l) => (
        <li key={l.href} data-journey-stop={l.years ? "chapter" : "end"}>
          <CoverLink
            href={l.href}
            card={l.card}
            aria-current={l.href === here ? "page" : undefined}
            aria-label={l.years ? `${l.label}, ${l.years.from} to ${l.years.to}` : undefined}
            className="journey-link target quiet text-sm hover:text-interface"
          >
            <span aria-hidden="true" data-journey-mark className="journey-mark" />
            {l.years ? (
              <span>
                {l.label},{" "}
                {/* The range stays on one line when a long place name wraps. */}
                <span className="whitespace-nowrap">
                  {l.years.from}
                  <span aria-hidden="true">{" → "}</span>
                  {l.years.to}
                </span>
              </span>
            ) : (
              <span>{l.label}</span>
            )}
          </CoverLink>
        </li>
      ))}
    </ol>
  );

  if (!label) return <div className={className}>{list}</div>;
  return (
    <nav aria-labelledby={labelId} className={`flex flex-col gap-3 ${className}`}>
      <p id={labelId} className="caps soft">
        {label}
      </p>
      {list}
    </nav>
  );
}
