import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { slot } from "@/content/slot";
import type { Item } from "@/content/types";
import { fixtureItem } from "@/test/fixtures";
import { ItemView } from "./ItemView";
import { imageOnlySlots, sourceAddress } from "./sources/itemFields";

const READ_AT = "https://example.org/archive/act-1950.pdf";
const REFERENCE_AT = "https://example.org/catalogue/item-7";

function withImage(item: Item = fixtureItem("item")): Item {
  item.image = { src: "/scan.png", width: 10, height: 10 };
  return item;
}

// An item without an image whose provenance is partly filled, as a sourced document can be.
function documentWithoutImage(): Item {
  const item = fixtureItem("item");
  item.provenance = {
    creator: "fixture creator text",
    title: "fixture title text",
    holder: "fixture holder text",
    reference: `fixture reference; ${REFERENCE_AT}`,
    rights: "fixture rights text (https://example.org/terms).",
    alterations: slot("fixture alterations"),
  };
  item.gapNote = `fixture reason; the text can be read at ${READ_AT}.`;
  return item;
}

function renderItem(item: Item) {
  const { container } = render(<ItemView item={item} />);
  const article = container.querySelector("article");
  if (!article) throw new Error("no article");
  return article;
}

const slotNotes = (el: Element) => [...el.querySelectorAll("[data-slot]")].map((s) => s.textContent);

describe("ItemView", () => {
  it("shows no image-only placeholder for an item without an image", () => {
    const article = renderItem(fixtureItem("item"));
    const notes = slotNotes(article);
    for (const note of [
      "[fixture alt]",
      "[fixture description]",
      "[fixture creator]",
      "[fixture title]",
      "[fixture holder]",
      "[fixture reference]",
      "[fixture rights]",
      "[fixture alterations]",
    ]) {
      expect(notes).not.toContain(note);
    }
    expect(article).not.toHaveTextContent("Alternative text");
    // With no provenance filled at all, there is no empty provenance list to open.
    expect(within(article).queryByText("Provenance")).toBeNull();
    // With some provenance filled, only the alterations to an image that is not there are left out.
    const partial = renderItem(documentWithoutImage());
    expect(slotNotes(partial)).not.toContain("[fixture alterations]");
    expect(partial.querySelector('[data-provenance] [data-field="alterations"]')).toBeNull();
    expect(imageOnlySlots(documentWithoutImage())).toEqual(["alt", "longDescription", "provenance.alterations"]);
  });

  it("says the image is not shown and gives the stored reason", () => {
    const item = fixtureItem("item");
    item.gapNote = "fixture reason the image is not shown";
    const article = renderItem(item);
    const mount = article.querySelector("[data-mount]");
    expect(mount).toHaveAttribute("data-image-notice");
    expect(mount).toHaveClass("mat");
    expect(mount).toHaveTextContent("Image not shown");
    expect(mount).toHaveTextContent("fixture reason the image is not shown");
    // A notice, not a placeholder: nothing in it is marked as unwritten.
    expect(mount?.querySelector("[data-slot]")).toBeNull();
    // An item that has an image shows the image, with no notice.
    const shown = renderItem(withImage());
    expect(shown.querySelector("[data-image-notice]")).toBeNull();
    expect(shown.querySelector("[data-mount] img")).not.toBeNull();
  });

  it("links to where the document can be read", () => {
    const article = renderItem(documentWithoutImage());
    const mount = article.querySelector("[data-mount]") as HTMLElement;
    // The gap note's own address is a link, its text the address.
    expect(within(mount).getByRole("link", { name: READ_AT })).toHaveAttribute("href", READ_AT);
    // And one named link to the original source, from the provenance reference first.
    const named = within(mount).getByRole("link", { name: /^original source/i });
    expect(named).toHaveAttribute("href", REFERENCE_AT);
    expect(named).toHaveAccessibleName("Original source example.org");
    expect(within(article).getAllByRole("link", { name: /^original source/i })).toHaveLength(1);
    // With no address in the reference, the gap note's address is used.
    const fromNote = documentWithoutImage();
    fromNote.provenance.reference = "fixture reference without an address";
    expect(within(renderItem(fromNote)).getByRole("link", { name: /^original source/i })).toHaveAttribute("href", READ_AT);
    // With no address anywhere, no source link is offered.
    const none = fixtureItem("item");
    none.gapNote = "fixture reason without an address";
    expect(within(renderItem(none)).queryByRole("link", { name: /^original source/i })).toBeNull();
  });

  it("still marks an unfilled slot that does not depend on an image", () => {
    // The transcription, the annotations and a gap note do not describe the image: they still show.
    const item = fixtureItem("item");
    item.gapNote = slot("fixture gap note");
    const notes = slotNotes(renderItem(item));
    expect(notes).toEqual(expect.arrayContaining(["[fixture gap note]", "[fixture transcription]", "[fixture annotation]"]));
    // With some provenance filled, an unfilled field other than the alterations still shows.
    const partial = documentWithoutImage();
    partial.provenance.rights = slot("fixture rights");
    const row = renderItem(partial).querySelector('[data-provenance] [data-field="rights"]');
    expect(row).toHaveTextContent("Rights");
    expect(row?.querySelector("[data-slot]")).toHaveTextContent("[fixture rights]");
    // An item with an image shows every unfilled field, the image's own included.
    const shown = slotNotes(renderItem(withImage()));
    expect(shown).toEqual(
      expect.arrayContaining(["[fixture alt]", "[fixture description]", "[fixture alterations]", "[fixture reference]"]),
    );
    // The marker is the slot style, labelled "Not yet written" in text, unlike the notice.
    for (const s of renderItem(withImage()).querySelectorAll("[data-slot]")) {
      expect(s.parentElement).toHaveClass("slot-text");
      expect(s.parentElement?.querySelector(".slot-text__label")).toHaveTextContent("Not yet written:");
    }
  });

  it("hides nothing that is filled", () => {
    const item = documentWithoutImage();
    item.alt = "fixture alt text";
    item.longDescription = "fixture description text";
    item.provenance.alterations = "fixture alterations text";
    const article = renderItem(item);
    expect(imageOnlySlots(item)).toEqual([]);
    for (const text of [
      "fixture alt text",
      "fixture description text",
      "fixture creator text",
      "fixture title text",
      "fixture holder text",
      "fixture reference",
      "fixture rights text",
      "fixture alterations text",
      "fixture reason",
    ]) {
      expect(article).toHaveTextContent(text);
    }
    expect(slotNotes(article)).toEqual(["[fixture transcription]", "[fixture annotation]"]);
    // A filled image description is folded, not removed.
    const description = within(article).getByText("Image description").closest("details");
    expect(description).not.toHaveAttribute("open");
    expect(description).toHaveTextContent("fixture description text");
  });

  it("turns an address in provenance into a link", () => {
    const article = renderItem(documentWithoutImage());
    const provenance = article.querySelector("[data-provenance]") as HTMLElement;
    expect(within(provenance).getByRole("link", { name: REFERENCE_AT })).toHaveAttribute("href", REFERENCE_AT);
    // The full stop and bracket after an address are the sentence's, not the address's.
    expect(within(provenance).getByRole("link", { name: "https://example.org/terms" })).toHaveAttribute(
      "href",
      "https://example.org/terms",
    );
    expect(provenance.querySelector('[data-field="rights"]')).toHaveTextContent(
      "Rightsfixture rights text (https://example.org/terms).",
    );
  });

  it("names a link to the original source near the caption of an item with an image", () => {
    const item = withImage(documentWithoutImage());
    const article = renderItem(item);
    const caption = article.querySelector("[data-item-caption]") as HTMLElement;
    expect(caption).toHaveTextContent("fixture title text");
    expect(caption).toHaveTextContent("fixture holder text");
    expect(within(caption).getByRole("link", { name: /^original source/i })).toHaveAttribute("href", REFERENCE_AT);
    expect(within(article).getAllByRole("link", { name: /^original source/i })).toHaveLength(1);
    expect(sourceAddress(item)).toBe(REFERENCE_AT);
    // Only a sourced item names an original source.
    const reconstructed = withImage(documentWithoutImage());
    reconstructed.status = "reconstructed";
    expect(within(renderItem(reconstructed)).queryByRole("link", { name: /^original source/i })).toBeNull();
  });

  it("shows a caption line with the filled title and holder only", () => {
    const item = documentWithoutImage();
    item.provenance.holder = slot("fixture holder");
    const caption = renderItem(item).querySelector("[data-item-caption]");
    expect(caption).toHaveTextContent("fixture title text");
    expect(caption?.querySelector("[data-slot]")).toBeNull();
    expect(renderItem(fixtureItem("item")).querySelector("[data-item-caption]")).toBeNull();
  });

  it("keeps the transcription and annotations open and folds the description and provenance", () => {
    const article = renderItem(withImage());
    const summaries = [...article.querySelectorAll("details > summary")].map((s) => s.textContent);
    expect(summaries).toEqual(["Image description", "Provenance"]);
    for (const d of article.querySelectorAll("details")) expect(d).not.toHaveAttribute("open");
    const transcription = screen.getByText("Transcription").closest("div");
    expect(transcription?.closest("details")).toBeNull();
    expect(article.querySelector("ol li")?.closest("details")).toBeNull();
  });
});

describe("opening the close view from the page itself", () => {
  it("opens it by a click on the image, keeping one control in the tab order for it", async () => {
    const user = (await import("@testing-library/user-event")).default.setup();
    const item = withImage();
    item.alt = "fixture alt text";
    render(<ItemView item={item} />);
    const image = screen.getByRole("img", { name: "fixture alt text" });
    // The image is no control of its own: the labelled button is the one way in by keyboard.
    expect(image.closest("button, a, [tabindex]")).toBeNull();
    expect(screen.getAllByRole("button", { name: /open close view/i })).toHaveLength(1);
    await user.click(image);
    const dialog = document.querySelector("dialog") as HTMLDialogElement;
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  });

  it("leaves an item without an image as it was: no click on its notice opens anything", async () => {
    const user = (await import("@testing-library/user-event")).default.setup();
    render(<ItemView item={fixtureItem("item")} />);
    await user.click(screen.getByText(/image not shown/i));
    expect(document.querySelector("dialog[open]")).toBeNull();
  });
});
