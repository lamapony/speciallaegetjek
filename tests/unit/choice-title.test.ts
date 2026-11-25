// Funnel pass 24.11.2026 (i): home names the tab after a choice the address carries, in the result page's own title.
import { describe, expect, it } from "vitest";
import { DATA, placeRegions } from "@/lib/data";
import { groupTitle, regionTitle, withSiteName } from "@/lib/seo";
import { choiceTitle } from "@/lib/share";

describe("choiceTitle", () => {
  it("is the treatment page's full title for 'hele-landet' and the region page's for every region", () => {
    for (const g of DATA.groups) {
      expect(choiceTitle(g.slug, "hele-landet")).toBe(`${groupTitle(g)} | Speciallægetjek`);
      for (const r of placeRegions()) expect(choiceTitle(g.slug, r.slug)).toBe(`${regionTitle(g, r)} | Speciallægetjek`);
    }
  });

  it("names a real choice in plain words", () => {
    expect(choiceTitle("kunstig-hofte", "nordjylland")).toBe("Ventetid på kunstig hofte i Region Nordjylland | Speciallægetjek");
  });

  it("is null for an unknown treatment or region, so the tab keeps the title it had", () => {
    expect(choiceTitle("findes-ikke", "nordjylland")).toBeNull();
    expect(choiceTitle("kunstig-hofte", "aalborg")).toBeNull();
  });

  it("uses the same site name as the layout's title template", () => {
    expect(withSiteName("%s")).toBe("%s | Speciallægetjek");
  });
});
