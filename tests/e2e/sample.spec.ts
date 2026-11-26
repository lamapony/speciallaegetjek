// The banner "Eksempeldata, ikke rigtige tal" must render on every screen whenever the manifest has sample: true,
// and never otherwise. The committed manifest decides which branch runs; tests/unit/sample-banner.test.tsx covers
// the component for both values.
import { expect, test } from "@playwright/test";
import { manifest } from "./helpers";

const PAGES = ["/", "/speciale/brok", "/speciale/brok/syddanmark", "/metode", "/findes-ikke"];

test(`sample banner matches manifest.sample (${manifest.sample})`, async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p);
    const banner = page.getByTestId("sample-banner");
    if (manifest.sample) await expect(banner, p).toHaveText("Eksempeldata, ikke rigtige tal");
    else await expect(banner, p).toHaveCount(0);
  }
  await page.goto("/metode");
  await expect(page.getByTestId("sample-flag")).toContainText(manifest.sample ? "Ja" : "Nej");
});
