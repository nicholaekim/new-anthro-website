import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { chapters } from "@/content";
import { isSlot } from "@/content/slot";
import { ChangeOfDate } from "./beats/ChangeOfDate";
import { CloseView } from "./CloseView";
import { ItemView } from "./ItemView";

// The real content: an item whose title is not in English names its language (titleLang), and
// the title is then marked with it wherever the page shows it as text (the caption under the
// mount and the source information).
const items = chapters.flatMap((c) => [...c.items, c.photograph, c.present.instrument].filter((i) => i !== null && i !== undefined));

describe("titles in another language", () => {
  it("marks the São Paulo documents' Portuguese titles as Portuguese", () => {
    const portuguese = items.filter((i) => i.provenance.titleLang === "pt").map((i) => i.provenance.title);
    expect(portuguese).toEqual(
      expect.arrayContaining([
        "Censo demográfico: Instruções ao recenseador (Recenseamento Geral de 1950)",
        "Censo demográfico 1950: Código para uso do codificador",
        "Pesquisa Nacional por Amostra de Domicílios Contínua: Manual básico da entrevista (August 2018 edition)",
      ]),
    );
  });

  it("renders such a title with its lang wherever it is shown as text", () => {
    const marked = items.filter((i) => i.provenance.titleLang && !isSlot(i.provenance.title));
    expect(marked.length).toBeGreaterThan(0);
    for (const item of marked) {
      const { container, unmount } = render(<ItemView item={item} />);
      const title = String(item.provenance.title);
      const withTitle = [...container.querySelectorAll("[lang]")].filter((el) => el.textContent === title);
      // The caption under the mount and the title row of the source information.
      expect(withTitle.length, title).toBeGreaterThanOrEqual(2);
      for (const el of withTitle) expect(el).toHaveAttribute("lang", item.provenance.titleLang);
      expect(container.querySelector('[data-field="title"] dd')).toHaveAttribute("lang", item.provenance.titleLang);
      unmount();
    }
  });

  it("marks it in section 6's panel and in the close view's heading and caption too", async () => {
    const sp = chapters.find((c) => c.slug === "sao-paulo")!;
    const historical = sp.items.find((i) => i.id === sp.changeOfDate?.historicalItemId)!;
    const present = sp.present.instrument!;
    expect(historical.provenance.titleLang).toBe("pt");
    const { container, unmount } = render(<ChangeOfDate chapter={sp} historical={historical} present={present} />);
    const titles = [...container.querySelectorAll("[data-info-title]")];
    expect(titles.length).toBeGreaterThan(0);
    for (const t of titles) {
      const item = t.textContent === String(present.provenance.title) ? present : historical;
      if (item.provenance.titleLang) expect(t).toHaveAttribute("lang", item.provenance.titleLang);
      else expect(t).not.toHaveAttribute("lang");
    }
    expect(titles.some((t) => t.getAttribute("lang") === "pt")).toBe(true);
    unmount();

    const user = userEvent.setup();
    render(<CloseView item={historical} />);
    await user.click(screen.getByRole("button", { name: /open close view/i }));
    // The dialog is placed at the end of the page (a portal), not inside the render container.
    const dialog = document.querySelector("dialog[open]")!;
    const title = String(historical.provenance.title);
    const heading = dialog.querySelector("h2 [lang]");
    expect(heading).toHaveTextContent(title);
    expect(heading).toHaveAttribute("lang", "pt");
    const caption = [...dialog.querySelectorAll("[data-viewer-caption] [lang]")].find((e) => e.textContent === title);
    expect(caption).toHaveAttribute("lang", "pt");
  });
});
