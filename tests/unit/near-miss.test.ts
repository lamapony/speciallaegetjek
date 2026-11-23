import { describe, expect, it } from "vitest";
import { DATA } from "../../src/lib/data";
import { nearMiss, normalise } from "../../src/lib/near-miss";
import { MUNICIPALITIES } from "../../src/lib/constants";

const pick = (path: string) => {
  const m = nearMiss(path, DATA);
  return m && { group: m.group.slug, region: m.region?.slug, municipality: m.municipality };
};

describe("normalise (funnel pass 23.11.2026 e)", () => {
  it("folds case, æøå, encoded characters, spaces and trailing punctuation", () => {
    expect(normalise("Sjælland")).toBe("sjaelland");
    expect(normalise("Sj%C3%A6lland")).toBe("sjaelland");
    expect(normalise("syddanmark.")).toBe("syddanmark");
    expect(normalise("syddanmark),")).toBe("syddanmark");
    expect(normalise("Region%20Syddanmark")).toBe("region-syddanmark");
    expect(normalise("kunstig-hofte.html")).toBe("kunstig-hofte");
    expect(normalise("K%C3%B8benhavn")).toBe("koebenhavn");
  });

  it("never throws on a broken escape", () => {
    expect(normalise("brok%E0")).toBe("brok-e0");
  });
});

describe("nearMiss", () => {
  it("reads the region page from a link with punctuation, case, æ or 'Region' in it", () => {
    expect(pick("/speciale/kunstig-hofte/syddanmark.")).toEqual({ group: "kunstig-hofte", region: "syddanmark", municipality: undefined });
    expect(pick("/speciale/Kunstig-Hofte/Syddanmark")).toMatchObject({ group: "kunstig-hofte", region: "syddanmark" });
    expect(pick("/speciale/brok/Sj%C3%A6lland")).toMatchObject({ group: "brok", region: "sjaelland" });
    expect(pick("/speciale/brok/region-sjaelland")).toMatchObject({ group: "brok", region: "sjaelland" });
    expect(pick("/Speciale/menisk/nordjylland/")).toMatchObject({ group: "menisk", region: "nordjylland" });
  });

  it("names the region for a municipality in the region slot, from the same list as home", () => {
    expect(pick("/speciale/kunstig-hofte/aalborg")).toEqual({ group: "kunstig-hofte", region: "nordjylland", municipality: "Aalborg" });
    expect(pick("/speciale/brok/k%C3%B8benhavn")).toEqual({ group: "brok", region: "hovedstaden", municipality: "København" });
    expect(pick("/speciale/galdesten/Ringk%C3%B8bing-Skjern")).toMatchObject({ region: "midtjylland", municipality: "Ringkøbing-Skjern" });
    // Every municipality in the list is found, under its own region.
    for (const [region, names] of Object.entries(MUNICIPALITIES.value)) {
      for (const n of names) expect(pick(`/speciale/brok/${encodeURIComponent(n)}`), n).toMatchObject({ region, municipality: n });
    }
  });

  it("reads the treatment from its label or short name, and the treatment page from a bare or unknown region", () => {
    expect(pick("/speciale/Brokoperation")).toEqual({ group: "brok", region: undefined, municipality: undefined });
    expect(pick("/speciale/kunstigt%20kn%C3%A6")).toMatchObject({ group: "kunstigt-knae", region: undefined });
    expect(pick("/speciale/kunstig-hofte.")).toMatchObject({ group: "kunstig-hofte", region: undefined });
    expect(pick("/speciale/kunstig-hofte/hele-landet")).toMatchObject({ group: "kunstig-hofte", region: undefined });
    expect(pick("/speciale/kunstig-hofte/atlantis")).toMatchObject({ group: "kunstig-hofte", region: undefined });
  });

  it("does not guess: no suggestion without an exact treatment match, or outside /speciale", () => {
    expect(pick("/speciale/hofte/syddanmark")).toBeNull();
    expect(pick("/speciale/")).toBeNull();
    expect(pick("/findes-ikke")).toBeNull();
    expect(pick("/kunstig-hofte/syddanmark")).toBeNull();
    expect(pick("/")).toBeNull();
  });

  it("every real page reads back as itself", () => {
    for (const g of DATA.groups) {
      expect(pick(`/speciale/${g.slug}`)).toMatchObject({ group: g.slug, region: undefined });
      for (const r of DATA.regions.filter((x) => x.slug !== "hele-landet")) expect(pick(`/speciale/${g.slug}/${r.slug}`)).toMatchObject({ group: g.slug, region: r.slug });
    }
  });
});
