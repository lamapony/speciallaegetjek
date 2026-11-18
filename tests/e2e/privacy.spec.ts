import { expect, test } from "@playwright/test";

test("no request leaves the origin; choices never travel in a request, cookie or storage", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(`${r.method()} ${r.url()} ${r.postData() ?? ""}`));
  for (const p of ["/", "/speciale/galdesten", "/speciale/galdesten/midtjylland", "/metode"]) await page.goto(p);
  await page.goto("/");
  const before = requests.length;
  await page.getByLabel("Behandling", { exact: true }).selectOption("menisk");
  await page.getByLabel("Din region", { exact: true }).selectOption("nordjylland");
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");

  for (const r of requests) expect(r, r).toMatch(/^(GET|HEAD) http:\/\/localhost:\d+\//);
  // Choosing only re-renders in the browser. Next.js may prefetch static pages linked from the header; no request may
  // name the chosen treatment or region (links built from the choice have prefetch off).
  for (const r of requests.slice(before)) expect(r).toMatch(/^GET http:\/\/localhost:\d+\/[\w/-]*\.(txt|js)(\?\S*)? $/);
  for (const r of requests.slice(before)) expect(r).not.toMatch(/menisk|nordjylland/);
  const storage = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }) + document.cookie);
  expect(storage).toBe("{}{}");
  expect(await page.context().cookies()).toEqual([]);
});

test("CSP is self-only and there are no forms that submit anywhere", async ({ page }) => {
  const res = await page.goto("/");
  const csp = res?.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).not.toMatch(/https?:\/\//);
  expect(await page.locator("form[action]").count()).toBe(0);
  expect(await page.locator("input:not([type=hidden]), textarea").count()).toBe(0);
});
