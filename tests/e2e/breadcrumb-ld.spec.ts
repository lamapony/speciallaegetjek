// Pins the funnel pass of 24.11.2026 (j), TASKS.md T3: Lise searches "ventetid kunstig hofte Region Syddanmark". Where
// a search engine shows a trail, the result now reads "Forside › Kunstig hofte › Region Syddanmark" from the page's own
// breadcrumb, not the address's "speciale › kunstig-hofte". Same words as the visible trail, canonical addresses only.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { REGIONS, groups } from "./helpers";

const out = path.resolve(__dirname, "../../out");
type Item = { "@type": string; position: number; name: string; item: string };
type Ld = { "@context": string; "@type": string; itemListElement?: Item[] };

const lds = (html: string): Ld[] =>
  [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));
const trail = (html: string) => {
  const list = lds(html).filter((l) => l["@type"] === "BreadcrumbList");
  expect(list).toHaveLength(1);
  return list[0];
};
const canonical = (html: string) => /<link rel="canonical" href="([^"]+)"/.exec(html)![1];

test("all 60 result pages and /metode carry one BreadcrumbList: the visible trail's words, canonical addresses, ending at the page", () => {
  const pages = ["metode.html", ...groups.flatMap((g) => [`speciale/${g.slug}.html`, ...REGIONS.map((r) => `speciale/${g.slug}/${r}.html`)])];
  expect(pages).toHaveLength(61);
  for (const p of pages) {
    const html = readFileSync(path.join(out, p), "utf8");
    const ld = trail(html);
    const items = ld.itemListElement!;
    const origin = new URL(canonical(html)).origin;
    expect(ld["@context"], p).toBe("https://schema.org");
    expect(items.map((i) => i.position), p).toEqual(items.map((_, i) => i + 1));
    expect(items[0], p).toMatchObject({ name: "Forside", item: `${origin}/` });
    expect(items.at(-1)!.item, p).toBe(canonical(html));
    for (const i of items) expect(i.item, p).not.toContain("#");
    const depth = p.split("/").length;
    expect(items, p).toHaveLength(p === "metode.html" ? 2 : depth);
  }
});

test("a region page's markup names the same three steps as the trail on screen", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const ld: Ld = JSON.parse((await page.getByTestId("breadcrumb-ld").textContent())!);
  const shown = (await page.getByTestId("breadcrumb").getByRole("listitem").allInnerTexts()).map((t) => t.replace("/", "").trim());
  expect(ld.itemListElement!.map((i) => i.name)).toEqual(shown);
  expect(shown).toEqual(["Forside", "Kunstig hofte", "Region Syddanmark"]);
  expect(ld.itemListElement!.map((i) => new URL(i.item).pathname)).toEqual(["/", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark"]);
  // The visible way home keeps the reader's choice in its hash; the markup does not.
  await expect(page.getByTestId("breadcrumb").getByRole("link", { name: "Forside" })).toHaveAttribute("href", "/#behandling=kunstig-hofte&region=syddanmark");
});

test("home and the 404 carry no trail, and the script adds no visible text or height", async ({ page }) => {
  for (const f of ["index.html", "404.html"]) {
    const html = readFileSync(path.join(out, f), "utf8");
    expect(lds(html).filter((l) => l["@type"] === "BreadcrumbList"), f).toHaveLength(0);
  }
  await page.goto("/speciale/brok");
  const box = await page.getByTestId("breadcrumb-ld").boundingBox();
  expect(box).toBeNull();
});
