import { describe, expect, it } from "vitest";
import { carriedHomeHref, carriedRegion, choiceToCarry, homeHref } from "../../src/lib/url-state";
import { methodScroll } from "../../src/components/MethodLink";

describe("choiceToCarry (funnel pass 25.11.2026 m)", () => {
  it("on home carries home's own choice, and nothing without one", () => {
    expect(choiceToCarry("/", "#behandling=brok&region=sjaelland")).toBe("#behandling=brok&region=sjaelland");
    expect(choiceToCarry("/", "")).toBe("");
    expect(choiceToCarry("/", "#speciallaeger")).toBe("");
    expect(choiceToCarry("/", "#region=sjaelland")).toBe("");
  });

  it("on a result page carries that page's choice, the same one its breadcrumb's way home carries", () => {
    expect(choiceToCarry("/speciale/kunstig-hofte", "")).toBe(homeHref({ group: "kunstig-hofte" }).slice(1));
    expect(choiceToCarry("/speciale/brok/sjaelland", "")).toBe(homeHref({ group: "brok", region: "sjaelland" }).slice(1));
  });

  it("carries nothing from other pages or from addresses that are not slugs", () => {
    for (const p of ["/metode", "/speciale", "/speciale/brok/sjaelland/x", "/speciale/brok/nordjylland.", "/speciale/Brok%20x"]) {
      expect(choiceToCarry(p, "")).toBe("");
    }
  });
});

describe("carriedHomeHref", () => {
  it("gives back a carried choice, slugs only", () => {
    expect(carriedHomeHref("#behandling=menisk&region=midtjylland")).toBe("/#behandling=menisk&region=midtjylland");
    expect(carriedHomeHref("#behandling=menisk")).toBe("/#behandling=menisk");
    expect(carriedHomeHref("#behandling=menisk&region=%3Cx%3E")).toBe("/#behandling=menisk");
  });

  it("falls back to a bare / for anchors, nothing, or a hash that names no treatment", () => {
    for (const h of ["", "#privatliv", "#region=sjaelland", "#behandling=%3Cscript%3E"]) expect(carriedHomeHref(h)).toBe("/");
  });
});

describe("methodScroll", () => {
  it("turns Next.js's scroll off only for a hash, which it would scroll the header away for", () => {
    expect(methodScroll("/metode#behandling=brok")).toBe(false);
    expect(methodScroll("/metode")).toBeUndefined();
  });
});

describe("carriedRegion (funnel pass 25.11.2026 p)", () => {
  const REGIONS = ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];

  it("returns a known place region from a carried hash", () => {
    expect(carriedRegion("#behandling=brok&region=sjaelland", REGIONS)).toBe("sjaelland");
    expect(carriedRegion("#behandling=kunstig-hofte&region=NORDJYLLAND", REGIONS)).toBe("nordjylland");
  });

  it("returns null for hele-landet, unknown regions, anchors, missing treatment or damaged hashes", () => {
    for (const h of [
      "",
      "#behandlinger",
      "#behandling=brok",
      "#behandling=brok&region=hele-landet",
      "#behandling=brok&region=ukendt",
      "#region=sjaelland",
      "#behandling=%3Cscript%3E&region=sjaelland",
    ]) {
      expect(carriedRegion(h, REGIONS), h).toBeNull();
    }
  });
});
