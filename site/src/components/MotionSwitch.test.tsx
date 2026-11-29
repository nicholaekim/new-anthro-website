import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { MotionProvider } from "@/motion/MotionProvider";
import { MotionSwitch } from "./MotionSwitch";

afterEach(() => {
  sessionStorage.clear();
  document.documentElement.removeAttribute("data-motion");
});

function renderSwitch() {
  render(
    <MotionProvider>
      <MotionSwitch />
    </MotionProvider>,
  );
  return screen.getByRole("button", { name: "Motion" });
}

describe("MotionSwitch", () => {
  it("says whether motion is on or off, in words", async () => {
    // jsdom reports no reduced-motion preference, so motion starts full.
    const button = renderSwitch();
    expect(button).toHaveTextContent("Motion on");
    await userEvent.click(button);
    expect(button).toHaveTextContent("Motion off");
    await userEvent.click(button);
    expect(button).toHaveTextContent("Motion on");
  });

  it("keeps aria-pressed in step with the mode, and its name stays Motion", async () => {
    const button = renderSwitch();
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-motion", "full");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute("data-motion", "still");
    // The state word is shown, not read: screen readers hear "Motion" and the pressed state.
    expect(button).toHaveAccessibleName("Motion");
    expect(button.querySelector("[data-motion-state]")).toHaveAttribute("aria-hidden", "true");
  });
});
