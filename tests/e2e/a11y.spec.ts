import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function axe(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
  expect(summary, summary.join("\n")).toEqual([]);
}

for (const p of ["/", "/#behandling=boerne-og-ungdomspsykiatri&region=sjaelland", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark", "/metode", "/findes-ikke"]) {
  test(`axe: ${p}`, async ({ page }) => {
    await page.goto(p);
    await axe(page);
  });
}

for (const width of [320, 375]) {
  test(`no horizontal scroll at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    for (const p of ["/", "/speciale/boerne-og-ungdomspsykiatri", "/speciale/knogler-muskler-led/sjaelland", "/metode"]) {
      await page.goto(p);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), p).toBeLessThanOrEqual(width);
    }
  });
}

test("tap targets are at least 44 px (inline links in running text excepted, WCAG 2.5.8)", async ({ page }) => {
  // v2 r2: the secondary pages too (the /metode source-table links and the footer link were 18-21 px).
  for (const p of ["/", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/syddanmark", "/metode", "/findes-ikke"]) {
    await page.goto(p);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll("a, button, select")]
        .filter((el) => getComputedStyle(el).display !== "inline" && (el as HTMLElement).offsetParent !== null)
        .map((el) => {
          // A target widened by an absolute ::after (the label-line link on home, funnel pass 22.11.2026 g) counts at
          // the size of that pseudo-element; the target-size test in funnel.spec.ts checks it really takes the tap.
          const after = getComputedStyle(el, "::after");
          const grow = after.position === "absolute" ? -Math.min(0, parseFloat(after.top) || 0) - Math.min(0, parseFloat(after.bottom) || 0) : 0;
          return { el: el.textContent?.trim().slice(0, 40), h: el.getBoundingClientRect().height + grow };
        })
        .filter((x) => x.h < 44 && x.h > 2), // h <= 2: the visually hidden skip link, which is full size when focused
    );
    expect(small, p).toEqual([]);
  }
});

// v2 r2: the old-figure state and the desktop layout get the same axe run (states checker).
test("axe: old figures on home and a region page", async ({ page }) => {
  const latestEnd = (await import("./helpers")).manifest.sources[0].period.latestEnd;
  await page.clock.setFixedTime(new Date(Date.parse(`${latestEnd}T12:00:00Z`) + 201 * 86_400_000));
  for (const p of ["/#behandling=kunstig-hofte&region=nordjylland", "/speciale/brok/sjaelland"]) {
    await page.goto(p);
    await axe(page);
  }
});

test("axe: desktop layout with the side column", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const p of ["/", "/speciale/brok/sjaelland", "/metode"]) {
    await page.goto(p);
    await axe(page);
  }
});

// a11y pass 22.11.2026: phones show "2. kvt. 2026" in the history table, but an <abbr title> is not read by VoiceOver or
// NVDA, so the row header (announced with every cell) was the abbreviation. Screen readers now hear it written out.
for (const width of [375, 1440]) {
  test(`history row headers are named with the quarter written out at ${width} px`, async ({ page }) => {
    const { byId } = await import("./helpers");
    await page.setViewportSize({ width, height: 800 });
    for (const p of ["/speciale/kunstig-hofte/syddanmark", "/speciale/kunstig-hofte"]) {
      await page.goto(p);
      const rows = page.getByTestId("history-row");
      await expect(rows, p).toHaveCount(8);
      for (const id of await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-record-id")!))) {
        const label = byId.get(id)!.periodLabel;
        await expect(page.getByRole("rowheader", { name: label, exact: true }), `${p} ${id}`).toHaveCount(1);
      }
      await expect(page.getByRole("rowheader", { name: /kvt\./ }), p).toHaveCount(0);
      // Sighted readers on phones still get the short form that fits the column; from 40rem the long form.
      const short = rows.first().locator('th [aria-hidden="true"]');
      await expect(short, p).toHaveText(/^\d\. kvt\. \d{4}$/);
      if (width < 640) await expect(short, p).toBeVisible();
      else await expect(short, p).toBeHidden();
      const long = await rows.first().locator("th span:not([aria-hidden])").evaluate((s) => getComputedStyle(s).position);
      expect(long, p).toBe(width < 640 ? "absolute" : "static");
    }
  });
}
