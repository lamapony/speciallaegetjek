// Pins the round 3 redesign changes (docs/redesign/ROUNDS.md, INVENTORY.md "Round checks"): accessibility states that
// a plain screenshot does not show.
import { expect, test } from "@playwright/test";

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
