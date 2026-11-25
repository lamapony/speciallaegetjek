import { expect, test } from "@playwright/test";
import { REGIONS, waits } from "./helpers";

const GROUPS = ["knogler-muskler-led", "alle-operationer", "somatik"];

for (const region of [...REGIONS, "hele-landet"]) {
  test(`closest groups keep the home region: ${region}`, async ({ page }) => {
    await page.goto(`/#behandling=kunstig-hofte&region=${region}`);
    await expect(page.getByLabel("Din region")).toBeEnabled();
    await page.getByTestId("not-listed-link").click();
    const links = page.getByTestId("not-listed-closest").getByRole("link");
    for (const [i, group] of GROUPS.entries()) {
      await expect(links.nth(i)).toHaveAttribute("href", `/speciale/${group}${region === "hele-landet" ? "" : `/${region}`}`);
    }
  });
}

for (const [i, group] of GROUPS.entries()) {
  test(`a closest-group click answers for the chosen region: ${group}`, async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Din region").selectOption("syddanmark");
    await page.getByTestId("not-listed-link").click();
    await page.getByTestId("not-listed-closest").getByRole("link").nth(i).click();
    await expect(page).toHaveURL(new RegExp(`/speciale/${group}/syddanmark$`));
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Region Syddanmark");
    const record = waits.records.find((r) => r.group === group && r.region === "syddanmark" && r.quarter === waits.latestQuarter)!;
    await expect(page.getByTestId("my-region")).toHaveAttribute("data-record-id", record.id);
    await page.goBack();
    await expect(page.getByLabel("Din region")).toHaveValue("syddanmark");
    await expect(page.getByLabel("Behandling", { exact: true })).toHaveValue("somatik");
  });
}

test("links follow hash changes and returning to the national choice without moving the block", async ({ page }) => {
  await page.goto("/#behandling=kunstig-hofte&region=nordjylland");
  const block = page.getByTestId("not-listed-closest");
  const position = () => block.evaluate((el) => ({ top: (el as HTMLElement).offsetTop, height: el.getBoundingClientRect().height }));
  await expect(block.getByRole("link").first()).toHaveAttribute("href", "/speciale/knogler-muskler-led/nordjylland");
  const before = await position();
  await page.evaluate(() => { window.location.hash = "behandling=kunstig-hofte&region=sjaelland"; });
  await expect(block.getByRole("link").first()).toHaveAttribute("href", "/speciale/knogler-muskler-led/sjaelland");
  expect(await position()).toEqual(before);
  await page.getByLabel("Din region").selectOption("hele-landet");
  await expect(block.getByRole("link").first()).toHaveAttribute("href", "/speciale/knogler-muskler-led");
  // A real anchor supports keyboard navigation too.
  await block.getByRole("link").first().focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/speciale\/knogler-muskler-led$/);
});
