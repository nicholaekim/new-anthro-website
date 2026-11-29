import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { slot } from "@/content/slot";
import type { Basis, Outcome } from "@/content/types";
import { BasisView } from "./BasisBeat";
import { OutcomeView } from "./OutcomeBeat";

const ADDRESS = "https://example.org/statutes/act-30-1950.pdf";
const CITATION = `Fixture Act, No. 1 of 1950, s. 5(1), Fixture Archive, ${ADDRESS}, accessed 26 November 2026.`;

function basis(citation: Basis["citation"]): Basis {
  return {
    quote: "fixture quote text",
    quoteTranslation: null,
    citation,
    explanation: "fixture explanation text",
    cardFactsUsed: [],
  };
}

function outcome(citation: Outcome["citation"]): Outcome {
  return { text: "fixture outcome text", confidence: "fixture confidence text", level: "low", citation };
}

const citationOf = (container: HTMLElement) => {
  const details = [...container.querySelectorAll("details")].find((d) => d.querySelector("summary")?.textContent === "Citation");
  if (!details) throw new Error("no citation disclosure");
  return details;
};

describe("citations in beats 4, 5 and 7", () => {
  it("turns the citation's address into a link in the basis", () => {
    const { container } = render(<BasisView basis={basis(CITATION)} person={null} />);
    const citation = citationOf(container);
    const link = within(citation).getByRole("link", { name: ADDRESS });
    expect(link).toHaveAttribute("href", ADDRESS);
    // The citation reads exactly as stored; the comma after the address is not part of it.
    expect(citation).toHaveTextContent(`Citation${CITATION}`);
  });

  it("turns the citation's address into a link in the outcome", () => {
    const { container } = render(<OutcomeView outcome={outcome(CITATION)} />);
    const citation = citationOf(container);
    expect(within(citation).getByRole("link", { name: ADDRESS })).toHaveAttribute("href", ADDRESS);
    expect(citation).toHaveTextContent(`Citation${CITATION}`);
  });

  it("leaves text without an address unchanged", () => {
    const plain = "Fixture Act, No. 1 of 1950, s. 5(1), printed page 279, accessed 26 November 2026.";
    const { container } = render(<BasisView basis={basis(plain)} person={null} />);
    const citation = citationOf(container);
    expect(within(citation).queryByRole("link")).toBeNull();
    expect(citation).toHaveTextContent(`Citation${plain}`);
    // A citation still to be written stays a marked slot.
    const { container: unwritten } = render(<OutcomeView outcome={outcome(slot("fixture citation"))} />);
    const marked = citationOf(unwritten).querySelector("[data-slot]");
    expect(marked).toHaveTextContent("[fixture citation]");
    expect(within(citationOf(unwritten)).queryByRole("link")).toBeNull();
  });
});
