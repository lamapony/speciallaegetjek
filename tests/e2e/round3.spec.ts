// Pins the round 3 redesign changes (docs/redesign/ROUNDS.md, INVENTORY.md "Round checks"): accessibility states that
// a plain screenshot does not show.
import { expect, test } from "@playwright/test";
import { STALE_AFTER_DAYS } from "../../src/lib/constants";
import { manifest } from "./helpers";

test.describe("forced colours (Windows contrast themes)", () => {
  test.use({ forcedColors: "active" });

  test("bars and the national tick stay visible", async ({ page }) => {
    await page.goto("/speciale/kunstig-hofte/nordjylland");
    const canvas = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.background = "Canvas";
      document.body.append(probe);
      const c = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return c;
    });
    const bars = await page.locator(".bar-fill").evaluateAll((els) =>
      els.map((el) => ({ mine: el.classList.contains("bar-mine"), bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderTopWidth })),
    );
    expect(bars.length).toBeGreaterThan(0);
    // Every bar has an outline; the chosen region's bar is filled with something other than the page colour.
    for (const b of bars) expect(b.border).toBe("1px");
    expect(bars.filter((b) => b.mine && b.bg !== canvas)).toHaveLength(1);
    const ticks = await page.locator(".tick").evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));
    expect(ticks.length).toBeGreaterThan(0);
    for (const t of ticks) expect(t).not.toBe(canvas);
    // Across the solid bar the tick is Canvas between Highlight stubs, so it never sinks into the fill.
    const solid = await page.locator(".tick-solid").evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundImage));
    for (const g of solid) expect(g).toContain("linear-gradient");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("bars do not animate when the reader asks for less motion", async ({ page }) => {
    await page.goto("/");
    const durations = await page.locator(".bar-fill").evaluateAll((els) => els.map((el) => getComputedStyle(el).transitionDuration));
    for (const d of durations) expect(d).toBe("0s");
  });
});

test("region links sit above the bar, so the bar never covers their focus ring", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte");
  const link = page.getByTestId("wait-row").first().locator("a[href^='/speciale/']");
  await link.focus();
  // The bar track starts within 5 px of the link box, where the bottom of the 3 px ring (2 px offset) is drawn.
  const hit = await link.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const zLink = getComputedStyle(el).zIndex;
    const bar = el.closest("li")!.querySelector(".relative.mt-1")!;
    return { zLink, barOverlaps: bar.getBoundingClientRect().top < r.bottom + 5, position: getComputedStyle(el).position };
  });
  expect(hit.position).toBe("relative");
  expect(Number(hit.zLink)).toBeGreaterThan(0);
  expect(hit.barOverlaps).toBe(true); // the case the z-index is for
});

test("external links open in the same tab, so Back works", async ({ page }) => {
  for (const p of ["/", "/speciale/kunstig-hofte/syddanmark", "/metode"]) {
    await page.goto(p);
    await expect(page.locator('a[target="_blank"]'), p).toHaveCount(0);
  }
});

test("header at 320 px: the menu link never breaks inside its name", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Hovedmenu" }).getByRole("link");
  expect((await nav.boundingBox())!.height).toBeLessThanOrEqual(44);
});

test("method page at desktop: the contents rail is the first stop after the breadcrumb", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/metode");
  // v2 r2: /metode carries a breadcrumb like every inner page; the contents list (now on the right) comes next.
  const navs = await page.evaluate(() => {
    const links = [...document.querySelectorAll("main a")].filter((a) => (a as HTMLElement).offsetParent !== null);
    return [...new Set(links.map((a) => a.closest("nav")?.getAttribute("aria-label") ?? null))].slice(0, 2);
  });
  expect(navs).toEqual(["Brødkrumme", "På denne side"]);
  await expect(page.getByTestId("fetched-at")).not.toContainText("UTC");
});

test("320 px: each list row keeps its date and source link on one line", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  // Old rows are the ones that print a date since 21.11.2026: the date and the link still share a line, the
  // "Ældre tal" flag wraps below them when it does not fit.
  await page.clock.setFixedTime(new Date(Date.parse(`${manifest.sources[0].period.latestEnd}T12:00:00Z`) + (STALE_AFTER_DAYS.value + 1) * 86_400_000));
  await page.goto("/speciale/somatik/nordjylland");
  for (const row of await page.getByTestId("wait-row").all()) {
    const date = (await row.getByTestId("row-date").boundingBox())!;
    const link = (await row.getByTestId("row-link").boundingBox())!;
    expect(Math.abs(date.y + date.height / 2 - (link.y + link.height / 2))).toBeLessThan(4);
  }
});
