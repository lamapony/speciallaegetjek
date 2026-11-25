// Pins the funnel pass of 23.11.2026: home's "Hvilken region hører min kommune til?" lists every municipality once,
// under the region the publisher's figures use, in Danish alphabetical order.
import { describe, expect, it } from "vitest";
import { MUNICIPALITIES } from "../../src/lib/constants";
import waits from "../../data/waits.json";

const lists = MUNICIPALITIES.value;

describe("municipalities by region (Danmarks Statistik, NUTS)", () => {
  it("covers exactly the five regions in the data, no 'hele landet'", () => {
    const dataRegions = (waits as { regions: { slug: string }[] }).regions.map((r) => r.slug).filter((s) => s !== "hele-landet");
    expect(Object.keys(lists).sort()).toEqual([...dataRegions].sort());
  });

  it("has the 98 municipalities, each once, without Christiansø", () => {
    const all = Object.values(lists).flat();
    expect(all).toHaveLength(98);
    expect(new Set(all).size).toBe(98);
    expect(all).not.toContain("Christiansø");
    // DST's counts per region (NUTS level 3 under level 1, Christiansø left out).
    expect(Object.fromEntries(Object.entries(lists).map(([k, v]) => [k, v.length]))).toEqual({
      hovedstaden: 29, midtjylland: 19, nordjylland: 11, sjaelland: 17, syddanmark: 22,
    });
  });

  it("puts the border municipalities a reader is most likely to guess wrong in the right region", () => {
    expect(lists.sjaelland).toEqual(expect.arrayContaining(["Odsherred", "Roskilde", "Greve", "Køge"]));
    expect(lists.hovedstaden).toEqual(expect.arrayContaining(["Bornholm", "Helsingør", "Egedal"]));
    expect(lists.midtjylland).toEqual(expect.arrayContaining(["Hedensted", "Horsens", "Skive"]));
    expect(lists.nordjylland).toEqual(expect.arrayContaining(["Mariagerfjord", "Morsø", "Thisted"]));
    expect(lists.syddanmark).toEqual(expect.arrayContaining(["Vejle", "Fredericia", "Billund"]));
  });

  it("is in Danish alphabetical order (Æ, Ø, Å and 'Aa' last)", () => {
    for (const [region, names] of Object.entries(lists)) {
      expect([...names].sort((a, b) => a.localeCompare(b, "da")), region).toEqual(names);
    }
    expect(lists.syddanmark.at(-1)).toBe("Aabenraa");
  });

  it("names its source and the day it was checked", () => {
    expect(MUNICIPALITIES.sourceUrl).toMatch(/^https:\/\/www\.dst\.dk\//);
    expect(MUNICIPALITIES.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
