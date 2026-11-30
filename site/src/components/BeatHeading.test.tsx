import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BeatHeading } from "./BeatHeading";
import { SECTION_DESCRIPTORS, SECTION_LABELS } from "./story";

const BEATS = [2, 3, 4, 5, 6, 7, 8] as const;

describe("BeatHeading", () => {
  it("gives each section a short descriptor on the number's line, above the heading", () => {
    for (const beat of BEATS) {
      const { container, unmount } = render(<BeatHeading beat={beat} />);
      const line = container.querySelector("[data-beat-descriptor]");
      expect(line).toHaveTextContent(`0${beat}${SECTION_DESCRIPTORS[beat]}`);
      // Before the heading. In the wide layout one line, so the opening keeps its parts and its
      // height (the pins of beats 2 and 6, which run only there, are measured from it); in the
      // narrow layout, where nothing pins, it may wrap between its words with large text. (jsdom
      // has no layout: the classes are the hook here; the browser sweep is the real check.)
      expect(line?.nextElementSibling?.tagName).toBe("H2");
      expect(line?.className).toMatch(/whitespace-nowrap/);
      expect(line?.className).toMatch(/max-lg:whitespace-normal/);
      expect(line?.className).toMatch(/max-lg:flex-wrap/);
      unmount();
    }
  });

  it("keeps the section labels and order: the heading is the label alone, the number and its rule decoration", () => {
    for (const beat of BEATS) {
      const { container, unmount } = render(<BeatHeading beat={beat} />);
      expect(screen.getByRole("heading", { level: 2 })).toHaveAccessibleName(SECTION_LABELS[beat]);
      expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", `beat-${beat}-heading`);
      const parts = [...(container.querySelector("[data-beat-descriptor]")?.children ?? [])];
      expect(parts.map((p) => p.getAttribute("aria-hidden"))).toEqual(["true", "true", null]);
      unmount();
    }
  });

  it("adds before and after to the label, and draws its rule unless told not to", () => {
    const { container } = render(<BeatHeading beat={7} after=", 2020" rule={false} />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Present day, 2020");
    expect(container.querySelector("[data-rule]")).toBeNull();
  });
});
