import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonCardButton, PersonCardPanel } from "./PersonCardPanel";
import { StoryProgressProvider } from "./StoryProgress";

afterEach(() => vi.restoreAllMocks());

// jsdom has no popover API: the sheet is "shown" by answering :popover-open, and hidePopover is a spy.
function openSheet() {
  const realMatches = Element.prototype.matches;
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
    if (selector === ":popover-open") return this.id === "person-card-panel";
    return realMatches.call(this, selector);
  });
  const hide = vi.fn();
  Object.defineProperty(HTMLElement.prototype, "hidePopover", { configurable: true, writable: true, value: hide });
  return hide;
}

function renderSheet() {
  render(
    <StoryProgressProvider slug="fixture" beats={[1, 2]} className="">
      <PersonCardButton uses={{ basis: null, present: { basis: null } }} />
      <PersonCardPanel>
        <a href="#beat-1">First inside</a>
        <a href="#beat-2">Last inside</a>
      </PersonCardPanel>
      <a href="#elsewhere">A control under the sheet</a>
    </StoryProgressProvider>,
  );
  return { last: screen.getByText("Last inside"), first: screen.getByText("First inside"), outside: screen.getByText("A control under the sheet") };
}

describe("the person card sheet", () => {
  it("closes when keyboard focus leaves it, so focus never ends on a control hidden under it", () => {
    const hide = openSheet();
    const { last, outside } = renderSheet();
    fireEvent.focusOut(last, { relatedTarget: outside });
    expect(hide).toHaveBeenCalledTimes(1);
  });

  it("closes when focus goes back to its own button (Shift+Tab from its first control)", () => {
    const hide = openSheet();
    const { first } = renderSheet();
    const button = screen.getByRole("button", { name: /person card/i });
    fireEvent.focusOut(first, { relatedTarget: button });
    expect(hide).toHaveBeenCalledTimes(1);
  });

  it("stays open while focus moves within it, and when focus goes nowhere (a press outside closes it by itself)", () => {
    const hide = openSheet();
    const { first, last } = renderSheet();
    fireEvent.focusOut(first, { relatedTarget: last });
    fireEvent.focusOut(last, { relatedTarget: null });
    expect(hide).not.toHaveBeenCalled();
  });
});
