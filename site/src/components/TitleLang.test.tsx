import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { chapters } from "@/content";
import { isSlot } from "@/content/slot";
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
});
