// Pins funnel pass 24.11.2026 a: the next planned edition comes from the release calendar, read with the data.
import { expect, test } from "@playwright/test";
import { formatDate } from "../../src/lib/format";
import { manifest } from "./helpers";

const next = manifest.sources[0].nextRelease as { date: string; period: string | null } | null;

test("/metode's source table names the next edition, its quarter and the calendar it came from", async ({ page }) => {
  await page.goto("/metode");
  const row = page.getByTestId("next-release-row");
  await expect(row).toBeVisible();
  await expect(row.getByRole("link", { name: "Sundhedsdatabankens udgivelseskalender" })).toHaveAttribute("href", "https://sundhedsdatabank.dk/udgivelseskalender");
  if (next) {
    await expect(row).toContainText(formatDate(next.date));
    if (next.period) await expect(row).toContainText(`tal til og med ${next.period}`);
    await expect(row).toContainText("kontrolleret");
  } else {
    await expect(row).toContainText("Ingen planlagt dato fundet");
  }
  // Not twice: the hand-kept constant left the list of fixed values.
  await expect(page.getByTestId("constants")).not.toContainText("Næste planlagte udgivelse");
});

test("every result block's source line carries the calendar's date before that day", async ({ page }) => {
  test.skip(!next, "the release calendar listed no next edition at the last fetch");
  await page.clock.setFixedTime(new Date(Date.parse(`${next!.date}T00:00:00Z`) - 7 * 86_400_000));
  for (const path of ["/", "/speciale/kunstig-hofte", "/speciale/kunstig-hofte/nordjylland"]) {
    await page.goto(path);
    await expect(page.getByTestId("source").first().getByTestId("next-release"), path).toHaveText(`Næste udgivelse er planlagt til ${formatDate(next!.date)}.`);
  }
});
