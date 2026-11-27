import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MethodGroupList } from "@/components/MethodLink";
import { DATA, placeRegions } from "@/lib/data";

describe("MethodGroupList (funnel pass 25.11.2026 p)", () => {
  it("links every treatment in static HTML to its treatment page and keeps its official title and sheet", () => {
    const html = renderToStaticMarkup(
      <MethodGroupList groups={DATA.groups} regions={placeRegions().map((r) => r.slug)} />,
    );
    for (const g of DATA.groups) {
      expect(html, g.slug).toContain(`href="/speciale/${g.slug}"`);
      expect(html, g.slug).toContain(g.label);
      expect(html, g.slug).toContain(g.official.title);
      expect(html, g.slug).toContain(g.official.sheet);
    }
  });
});
