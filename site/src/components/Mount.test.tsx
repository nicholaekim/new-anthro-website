import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MOUNT_SIZES, Mount } from "./Mount";

const image = { src: "/images/fixture/scan.jpg", width: 1600, height: 2400 };

describe("Mount", () => {
  it("gives a document image a sizes hint, so the browser fetches a file as wide as it is drawn", () => {
    const { container } = render(<Mount image={image} alt="A fixture scan" />);
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).toHaveAttribute("sizes", MOUNT_SIZES);
    // With sizes the candidates are widths, not the 1x and 2x of the file's own width.
    const candidates = (img.getAttribute("srcset") ?? "").split(",").map((c) => c.trim().split(/\s+/)[1]);
    expect(candidates.length).toBeGreaterThan(2);
    for (const c of candidates) expect(c).toMatch(/^\d+w$/);
    // The widest the layout draws it, and at most the window less the margins below that.
    expect(MOUNT_SIZES).toMatch(/^\(min-width: 864px\) 724px, \(min-width: 640px\) calc\(100vw - 140px\), calc\(100vw - 100px\)$/);
  });

  it("keeps every page image lazy and unprioritised: no page has one above the fold", () => {
    const { container } = render(<Mount image={image} alt="A fixture scan" />);
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).not.toHaveAttribute("fetchpriority");
    expect(document.head.querySelector('link[rel="preload"][as="image"]')).toBeNull();
  });

  it("reserves the image's own proportions before it loads, so nothing shifts", () => {
    const { container } = render(<Mount image={image} alt="A fixture scan" />);
    const img = container.querySelector("img") as HTMLImageElement;
    expect(img).toHaveAttribute("width", "1600");
    expect(img).toHaveAttribute("height", "2400");
  });
});
