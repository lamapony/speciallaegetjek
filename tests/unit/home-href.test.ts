import { describe, expect, it } from "vitest";
import { homeHref, isToolHash, parseHash } from "../../src/lib/url-state";

const GROUPS = ["somatik", "kunstig-hofte", "brok"];
const REGIONS = ["hele-landet", "sjaelland", "syddanmark"];
const DEFAULT = { group: "somatik", region: "hele-landet" };

describe("homeHref (funnel pass 23.11.2026 d)", () => {
  it("carries the treatment, and the region when there is one", () => {
    expect(homeHref({ group: "kunstig-hofte" })).toBe("/#behandling=kunstig-hofte");
    expect(homeHref({ group: "brok", region: "sjaelland" })).toBe("/#behandling=brok&region=sjaelland");
  });

  it("is read back by home's own parser, falling back to home's default region", () => {
    const hash = (href: string) => href.slice(href.indexOf("#"));
    expect(isToolHash(hash(homeHref({ group: "kunstig-hofte" })))).toBe(true);
    expect(parseHash(hash(homeHref({ group: "kunstig-hofte" })), GROUPS, REGIONS, DEFAULT)).toEqual({ group: "kunstig-hofte", region: "hele-landet" });
    expect(parseHash(hash(homeHref({ group: "brok", region: "syddanmark" })), GROUPS, REGIONS, DEFAULT)).toEqual({ group: "brok", region: "syddanmark" });
  });

  it("keeps the choice in the hash, never in a path or query the server sees", () => {
    const href = homeHref({ group: "brok", region: "sjaelland" });
    expect(href.split("#")[0]).toBe("/");
  });
});
