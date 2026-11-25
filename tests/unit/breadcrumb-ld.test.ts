// Funnel pass 24.11.2026 (j), TASKS.md T3: a search result names a result page by its trail, not by the address.
import { describe, expect, it } from "vitest";
import { breadcrumbLd, ldJson } from "@/lib/seo";

describe("breadcrumbLd", () => {
  const ld = breadcrumbLd(
    [
      { name: "Forside", path: "/" },
      { name: "Kunstig hofte", path: "/speciale/kunstig-hofte" },
      { name: "Region Syddanmark", path: "/speciale/kunstig-hofte/syddanmark" },
    ],
    "https://example.dk",
  );

  it("is a schema.org BreadcrumbList with one ListItem per crumb, positions from 1", () => {
    expect(ld["@context"]).toBe("https://schema.org");
    expect(ld["@type"]).toBe("BreadcrumbList");
    expect(ld.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(ld.itemListElement.every((i) => i["@type"] === "ListItem")).toBe(true);
  });

  it("names each step in the crumb's words and gives it an absolute address", () => {
    expect(ld.itemListElement.map((i) => [i.name, i.item])).toEqual([
      ["Forside", "https://example.dk/"],
      ["Kunstig hofte", "https://example.dk/speciale/kunstig-hofte"],
      ["Region Syddanmark", "https://example.dk/speciale/kunstig-hofte/syddanmark"],
    ]);
  });
});

describe("ldJson", () => {
  it("never lets a value close the script element", () => {
    const s = ldJson({ name: "</script><script>alert(1)</script>" });
    expect(s).not.toContain("<");
    expect(JSON.parse(s).name).toBe("</script><script>alert(1)</script>");
  });
});
