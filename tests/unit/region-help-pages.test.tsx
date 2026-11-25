// Funnel pass 24.11.2026 (g): treatment and region pages carry home's "Hvilken region hører min kommune til?", so a
// reader who lands from a search or a shared link can check her town, and each region opens its page for the treatment.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RegionHelp } from "@/components/RegionHelp";
import { MUNICIPALITIES } from "@/lib/constants";
import { placeRegions } from "@/lib/data";
import { regionLinks } from "@/lib/seo";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const all = Object.values(MUNICIPALITIES.value).flat();
const hip = { slug: "kunstig-hofte" };

describe("regionLinks", () => {
  it("maps every region to the treatment's page for it, and no 'hele landet'", () => {
    const links = regionLinks(hip, placeRegions());
    expect(Object.keys(links).sort()).toEqual(Object.keys(MUNICIPALITIES.value).sort());
    expect(links.syddanmark).toBe("/speciale/kunstig-hofte/syddanmark");
    expect(links).not.toHaveProperty("hele-landet");
  });
});

describe("RegionHelp", () => {
  it("home: unchanged, closed, every region in data order, bold names, no links but the source", () => {
    const html = renderToStaticMarkup(<RegionHelp />);
    expect(html).toMatch(/^<details class="mt-1" data-testid="region-help">/);
    expect(html).not.toContain(" open");
    expect([...html.matchAll(/data-region="([^"]+)"/g)].map((m) => m[1])).toEqual(["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"]);
    expect([...html.matchAll(/<a /g)]).toHaveLength(1);
    expect(html).toContain(`href="${MUNICIPALITIES.sourceUrl}"`);
    expect(text(html)).toContain("Region Nordjylland: Brønderslev,");
    expect(all).toHaveLength(98);
    for (const m of all) expect(text(html)).toContain(m);
  });

  it("treatment page: every region name opens that region's page for the treatment", () => {
    const html = renderToStaticMarkup(<RegionHelp className="mt-2" links={regionLinks(hip, placeRegions())} />);
    for (const slug of Object.keys(MUNICIPALITIES.value)) expect(html).toContain(`href="/speciale/kunstig-hofte/${slug}"`);
    expect(html).not.toContain("data-current");
    expect(text(html)).toContain("Region Midtjylland: Favrskov, Hedensted,");
    for (const m of all) expect(text(html)).toContain(m);
  });

  it("region page: its own region first, bold and not a link; the other four link; all 98 names and the source", () => {
    const html = renderToStaticMarkup(<RegionHelp className="mt-2" current="syddanmark" links={regionLinks(hip, placeRegions())} />);
    expect([...html.matchAll(/data-region="([^"]+)"/g)].map((m) => m[1])).toEqual(["syddanmark", "hovedstaden", "midtjylland", "nordjylland", "sjaelland"]);
    expect(html).toContain('data-region="syddanmark" data-current=""><span class="font-bold">Region Syddanmark:</span>');
    expect(html).not.toContain('href="/speciale/kunstig-hofte/syddanmark"');
    for (const slug of ["hovedstaden", "midtjylland", "nordjylland", "sjaelland"]) expect(html).toContain(`href="/speciale/kunstig-hofte/${slug}"`);
    for (const m of all) expect(text(html)).toContain(m);
    expect(text(html)).toContain("Kommunerne efter Danmarks Statistik. Tallene gælder den region, patienten bor i.");
  });

  it("home with onPick (no region chosen): every region is a button in data order, no data-current", () => {
    const html = renderToStaticMarkup(<RegionHelp onPick={() => {}} />);
    expect([...html.matchAll(/data-region="([^"]+)"/g)].map((m) => m[1])).toEqual(["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"]);
    expect(html).not.toContain("data-current");
    expect([...html.matchAll(/<button /g)]).toHaveLength(5);
    expect(html).toContain('aria-label="Vælg Region Nordjylland"');
    expect(html).toContain('aria-label="Vælg Region Syddanmark"');
    expect(text(html)).toContain("Region Nordjylland: Brønderslev,");
    for (const m of all) expect(text(html)).toContain(m);
  });

  it("home with onPick and current region: chosen region first in bold without a button, other four as buttons", () => {
    const html = renderToStaticMarkup(<RegionHelp current="syddanmark" onPick={() => {}} />);
    expect([...html.matchAll(/data-region="([^"]+)"/g)].map((m) => m[1])).toEqual(["syddanmark", "hovedstaden", "midtjylland", "nordjylland", "sjaelland"]);
    expect(html).toContain('data-region="syddanmark" data-current=""><span class="font-bold">Region Syddanmark:</span>');
    expect(html).not.toContain('aria-label="Vælg Region Syddanmark"');
    expect([...html.matchAll(/<button /g)]).toHaveLength(4);
    expect(html).toContain('aria-label="Vælg Region Midtjylland"');
  });
});
