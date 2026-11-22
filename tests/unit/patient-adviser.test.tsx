// Pins the funnel pass of 22.11.2026 (e): the next step links the patient adviser instead of naming
// "regionens patientvejledning" bare. borger.dk: a patient adviser informs "bredt om fx sygehusvalg, ventetider og
// patientrettigheder", and "Der findes et eller flere patientkontorer i hver region" (re-read 22.11.2026).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RightsBox } from "@/components/InfoBlocks";
import { LINKS } from "@/lib/constants";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("the next step links the patient adviser", () => {
  const html = renderToStaticMarkup(<RightsBox />);
  it("links borger.dk's patient adviser page in its own words", () => {
    expect(LINKS.patientvejledere).toBe("https://www.borger.dk/sundhed-og-sygdom/dine-rettigheder-som-patient/Patientvejledere");
    const link = html.match(new RegExp(`<a[^>]*href="${LINKS.patientvejledere}"[^>]*>([\\s\\S]*?)</a>`));
    expect(link).not.toBeNull();
    expect(text(link![1]).trim()).toBe("Råd om sygehusvalg og ventetider: patientvejledere på borger.dk");
  });
  it("keeps the earlier two links first", () => {
    const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual([LINKS.fritSygehusvalg, LINKS.mitSygehusvalg, LINKS.patientvejledere]);
  });
  it("no longer points at 'regionens' adviser, which on a region page reads as the region on screen", () => {
    const t = text(html);
    expect(t).toContain("Spørg også din læge, hvis du er i tvivl om dine muligheder.");
    expect(t).not.toContain("regionens");
    expect(t).not.toContain("din region");
  });
});
