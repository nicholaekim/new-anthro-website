import { describe, expect, it, vi } from "vitest";
import { generateMetadata as chapterMetadata } from "@/app/chapters/[slug]/page";
import { metadata as endingMetadata } from "@/app/ending/page";
import { metadata as siteMetadata } from "@/app/layout";
import { metadata as openingMetadata } from "@/app/page";
import { chapters } from "@/content";
import { opening } from "@/content/pages";
import { isSlot } from "@/content/slot";

// The routes run against the shared fixture, never the live content.
vi.mock("@/content", async () => (await import("@/test/fixtures")).fixtureContent());
vi.mock("@/content/pages", async () => (await import("@/test/fixtures")).fixturePages());
// The layout loads its fonts through next/font, which only the Next compiler can run.
vi.mock("next/font/google", () => {
  const font = () => ({ variable: "font", className: "font", style: {} });
  return { Fraunces: font, IBM_Plex_Mono: font, Inter: font, Source_Serif_4: font };
});

const SITE = "One Person, Many Boxes";
const params = (slug: string) => ({ params: Promise.resolve({ slug }), searchParams: Promise.resolve({}) });

describe("page metadata", () => {
  it("gives the site a description and Open Graph basics, without inventing an address", () => {
    expect(siteMetadata.title).toBe(SITE);
    expect(typeof siteMetadata.description).toBe("string");
    expect(siteMetadata.description).not.toBe("");
    expect(siteMetadata.openGraph).toMatchObject({ siteName: SITE, title: SITE, description: siteMetadata.description });
    expect(siteMetadata.metadataBase).toBeUndefined();
    expect(siteMetadata.openGraph).not.toHaveProperty("url");
  });

  it("takes the site description from the opening's framing, as written, or a plain label while it is a slot", () => {
    const description = String(siteMetadata.description);
    if (isSlot(opening.framing)) expect(description).toBe("Opening, four chapters and ending.");
    else expect(opening.framing.startsWith(description)).toBe(true);
  });

  it("gives the opening, every chapter and the ending a description, a title and the same in Open Graph", async () => {
    const all = [openingMetadata, endingMetadata, ...(await Promise.all(chapters.map((c) => chapterMetadata(params(c.slug)))))];
    for (const meta of all) {
      expect(typeof meta.title).toBe("string");
      expect(String(meta.title).endsWith(` | ${SITE}`)).toBe(true);
      expect(typeof meta.description).toBe("string");
      expect(String(meta.description).length).toBeGreaterThan(0);
      expect(meta.openGraph).toMatchObject({ siteName: SITE, title: meta.title, description: meta.description });
    }
    expect(openingMetadata.title).toBe(`Opening | ${SITE}`);
    expect(endingMetadata.title).toBe(`Ending | ${SITE}`);
  });

  it("builds chapter descriptions from the chapter's own place and years", async () => {
    for (const [i, c] of chapters.entries()) {
      const meta = await chapterMetadata(params(c.slug));
      expect(meta.description).toBe(
        `Chapter ${i + 1} of ${chapters.length}: ${c.place}, ${c.country}, ${c.historicalYear} and ${c.presentYear}.`,
      );
      expect(meta.title).toBe(`${c.place}, ${c.historicalYear} and ${c.presentYear} | ${SITE}`);
    }
  });

  it("gives an unknown chapter no metadata of its own", async () => {
    expect(await chapterMetadata(params("no-such-chapter"))).toEqual({});
  });
});
