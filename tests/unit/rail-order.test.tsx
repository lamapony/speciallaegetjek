import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Rail } from "@/components/Rail";
import { DATA } from "@/lib/data";

describe("Rail side-column order (funnel pass 25.11.2026 o)", () => {
  it("puts 'Andre behandlinger' before 'Regioner' on every treatment page, matching region pages", () => {
    for (const g of DATA.groups) {
      const html = renderToStaticMarkup(<Rail group={g} />);
      const others = html.indexOf('data-testid="other-treatments"');
      const regions = html.indexOf(">Regioner</h2>");
      expect(others, g.slug).toBeGreaterThan(-1);
      expect(regions, g.slug).toBeGreaterThan(others);
    }
  });

  it("keeps 'Andre behandlinger i {region}' before 'Regioner' on region pages", () => {
    const html = renderToStaticMarkup(<Rail group={DATA.groups[0]} current="syddanmark" />);
    const others = html.indexOf('data-testid="other-treatments"');
    const regions = html.indexOf(">Regioner</h2>");
    expect(others).toBeGreaterThan(-1);
    expect(regions).toBeGreaterThan(others);
    expect(html).toContain("Andre behandlinger");
    expect(html).toContain("Region Syddanmark");
  });
});
