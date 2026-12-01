import { expect, test, type Request } from "@playwright/test";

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

test("following a detail link is an ordinary same-origin page request, as the method page says", async ({ page, context }) => {
  await page.goto("/#behandling=menisk&region=nordjylland");
  await expect(page.getByTestId("my-region")).toContainText("Region Nordjylland");
  // Collect synchronously, read headers afterwards: an async push could miss late requests (review of #2).
  const seen: Request[] = [];
  page.on("request", (r) => seen.push(r));

  await page.getByRole("link", { name: "Udvikling over tid i Region Nordjylland" }).click();
  await expect(page).toHaveURL(/\/speciale\/menisk\/nordjylland#udvikling$/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Region Nordjylland");

  const requests = await Promise.all(
    seen.map(async (r) => ({ url: r.url(), method: r.method(), cookie: (await r.allHeaders())["cookie"], body: r.postData() })),
  );
  // The page path names the choice (that is the documented contract); nothing else is sent with it.
  expect(requests.some((r) => /\/speciale\/menisk\/nordjylland/.test(r.url))).toBe(true);
  for (const r of requests) {
    expect(r.method, r.url).toMatch(/^(GET|HEAD)$/);
    expect(r.url, r.url).toMatch(/^http:\/\/localhost:\d+\//);
    expect(r.cookie, r.url).toBeUndefined();
    expect(r.body, r.url).toBeNull();
  }
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

  await page.goto("/metode");
  const privacy = page.locator("section", { has: page.getByRole("heading", { name: "Privatliv" }) });
  await expect(privacy).toContainText("På forsiden står valgene i adressen efter #");
  await expect(privacy).toContainText("serveren kan se, hvilken side der blev vist");
  await expect(page.locator("footer")).toContainText("Valgene på forsiden bliver i din browser.");
});

test("CSP is self-only and there are no forms that submit anywhere", async ({ page }) => {
  const res = await page.goto("/");
  const csp = res?.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).not.toMatch(/https?:\/\//);
  expect(await page.locator("form[action]").count()).toBe(0);
  expect(await page.locator("input:not([type=hidden]), textarea").count()).toBe(0);
});

// Polish pass 30.11.2026 a: scrolling to "Hvis din behandling ikke står på listen" (or clicking "Mangler din
// behandling?") after picking a region on home used to trigger Next.js viewport prefetching of the three
// closest-group region links, sending /speciale/{group}/{region}.txt to the server without the reader clicking them.
test("scrolling home or jumping to 'Mangler din behandling?' never prefetches the chosen region", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));

  await page.goto("/");
  const before = requests.length;
  await page.getByLabel("Behandling", { exact: true }).selectOption("menisk");
  await page.getByLabel("Din region", { exact: true }).selectOption("nordjylland");
  await page.getByTestId("not-listed-link").click();

  // Scroll the full page so every link enters the viewport (including #ikke-paa-listen and the footer).
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
  });
  await page.waitForTimeout(300);

  // Switch through the remaining regions while the closest-group links remain in the viewport.
  for (const region of ["hovedstaden", "midtjylland", "sjaelland", "syddanmark"]) {
    await page.evaluate((r) => {
      window.location.hash = `#behandling=somatik&region=${r}`;
    }, region);
    await expect(page.getByTestId("not-listed-closest").getByRole("link").first()).toHaveAttribute("href", `/speciale/knogler-muskler-led/${region}`);
    await page.waitForTimeout(150);
  }

  const afterPick = requests.slice(before);
  for (const u of afterPick) {
    expect(u, u).not.toMatch(/\/speciale\//);
    expect(u, u).not.toMatch(/hovedstaden|midtjylland|nordjylland|sjaelland|syddanmark|menisk/);
  }

  // Direct load of a shared hash link scrolled down to #ikke-paa-listen must not leak either.
  const beforeHash = requests.length;
  await page.goto("/#behandling=kunstig-hofte&region=syddanmark");
  await expect(page.getByTestId("not-listed-closest").getByRole("link").first()).toHaveAttribute("href", "/speciale/knogler-muskler-led/syddanmark");
  await page.getByTestId("not-listed").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  for (const u of requests.slice(beforeHash)) {
    expect(u, u).not.toMatch(/\/speciale\//);
    expect(u, u).not.toMatch(/kunstig-hofte|syddanmark/);
  }

  // Clicking a closest-group link still navigates normally to the chosen region's page.
  await page.getByTestId("not-listed-closest").getByRole("link").first().click();
  await expect(page).toHaveURL(/\/speciale\/knogler-muskler-led\/syddanmark$/);
});
