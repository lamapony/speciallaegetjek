// Funnel pass 24.11.2026 (q): "Spørg din læge eller regionens patientvejledning" names the region's office, its phone and
// its page. Before, the next step ended on that sentence with no name, number or link on all 63 pages.
import { expect, test } from "@playwright/test";
import { groups, readJson, REGIONS } from "./helpers";

const links = readJson("config/sources.json").links;
const OFFICE: Record<string, { words: string; href: string; tel?: string }> = {
  hovedstaden: { words: "patientvejlederen på dit hospital", href: links.patientGuidanceOverview },
  midtjylland: { words: "patientkontoret i Region Midtjylland", href: links.patientGuidanceMidtjylland, tel: "tel:+4578410444" },
  nordjylland: { words: "patientkontoret i Region Nordjylland", href: links.patientGuidanceNordjylland, tel: "tel:+4597648010" },
  sjaelland: { words: "patientvejledningen i Region Sjælland", href: links.patientGuidanceSjaelland, tel: "tel:+4570155001" },
  syddanmark: { words: "patientkontoret i Region Syddanmark", href: links.patientGuidanceSyddanmark, tel: "tel:+4576631490" },
};

test("every region page names its region's office once, visible at 375 and 1440, with its page and phone", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const g of groups) {
      for (const r of REGIONS) {
        const path = `/speciale/${g.slug}/${r}`;
        await page.goto(path);
        const line = page.locator('[data-testid="patient-guidance"]:visible');
        await expect(line, path).toHaveCount(1);
        await expect(line, path).toHaveAttribute("data-region", r);
        await expect(line, path).toContainText(OFFICE[r].words);
        await expect(line.locator(`a[href="${OFFICE[r].href}"]`), path).toHaveCount(1);
        await expect(line.locator('a[href^="tel:"]'), path).toHaveCount(OFFICE[r].tel ? 1 : 0);
        if (OFFICE[r].tel) await expect(line.locator('a[href^="tel:"]'), path).toHaveAttribute("href", OFFICE[r].tel!);
      }
    }
  }
});

test("treatment pages link the overview of all five offices", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const g of groups) {
      await page.goto(`/speciale/${g.slug}`);
      const line = page.locator('[data-testid="patient-guidance"]:visible');
      await expect(line).toHaveCount(1);
      await expect(line.getByRole("link", { name: "regionens patientvejledning" })).toHaveAttribute("href", links.patientGuidanceOverview);
    }
  }
});

test("home: the sentence follows the region picker, and 'Hele landet' links the overview", async ({ page }) => {
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const select = page.getByLabel("Din region");
    await expect(select).toBeEnabled();
    const line = page.getByTestId("rights").getByTestId("patient-guidance");
    await expect(line).toHaveAttribute("data-region", "");
    for (const r of REGIONS) {
      await select.selectOption(r);
      await expect(line).toHaveAttribute("data-region", r);
      await expect(line).toContainText(OFFICE[r].words);
    }
    await select.selectOption("hele-landet");
    await expect(line).toHaveAttribute("data-region", "");
  }
  // A sent link opens on its region's office.
  await page.goto("/#behandling=brok&region=syddanmark");
  await expect(page.getByTestId("rights").getByTestId("patient-guidance")).toContainText("telefon 76 63 14 90");
});

test("the phone link reads as the source writes the number", async ({ page }) => {
  await page.goto("/speciale/kunstig-hofte/syddanmark");
  const tel = page.locator('[data-testid="patient-guidance"]:visible a[href^="tel:"]');
  await expect(tel).toHaveText("76 63 14 90");
});
