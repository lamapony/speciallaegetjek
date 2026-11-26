// Round 3 accessibility screenshots (docs/redesign/ROUNDS.md): the states a plain screenshot does not show.
// - forced colours (Windows high contrast), dark and light, at 375 and 1440
// - keyboard focus: the first N tab stops on home and a treatment page, one shot per stop (cropped around the element)
// - 320 px wide (= 1280 px at 400 % zoom, WCAG 1.4.10)
// Serve out/ first. Usage: node scripts/a11y-shots.mjs <round> <tag> [port]
// Writes .orchestra/shots/<round>/<tag>/a11y/*.png (gitignored).
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const [, , round = "r3", tag = "a11y", port = "3000"] = process.argv;
const outDir = `.orchestra/shots/${round}/${tag}/a11y`;
mkdirSync(outDir, { recursive: true });
const base = `http://localhost:${port}`;
const pages = [
  ["home-region", "/#behandling=kunstig-hofte&region=nordjylland"],
  ["speciale", "/speciale/somatik"],
  ["region", "/speciale/somatik/nordjylland"],
  ["metode", "/metode"],
  ["404", "/findes-ikke"],
];
const browser = await chromium.launch();

for (const scheme of ["dark", "light"]) {
  for (const w of [375, 1440]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, forcedColors: "active", colorScheme: scheme });
    const page = await ctx.newPage();
    for (const [name, path] of pages) {
      await page.goto(base + path, { waitUntil: "networkidle" });
      await page.screenshot({ path: `${outDir}/forced-${scheme}-${name}-${w}.png`, fullPage: true });
    }
    await ctx.close();
  }
}

{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  for (const [name, path, stops] of [["home-region", pages[0][1], 12], ["speciale", pages[1][1], 10]]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    for (let i = 1; i <= stops; i++) {
      await page.keyboard.press("Tab");
      const box = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        el.scrollIntoView({ block: "center" });
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, w: r.width, h: r.height, label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40) };
      });
      if (!box) continue;
      const clip = { x: Math.max(0, box.x - 24), y: Math.max(0, box.y - 24), width: Math.min(1440, box.w + 48), height: box.h + 48 };
      await page.screenshot({ path: `${outDir}/focus-${name}-${String(i).padStart(2, "0")}.png`, clip });
      console.log(`focus ${name} #${i}: ${box.label}`);
    }
  }
  await ctx.close();
}

{
  const ctx = await browser.newContext({ viewport: { width: 320, height: 700 } });
  const page = await ctx.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${outDir}/w320-${name}.png`, fullPage: true });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`${name}@320: overflow=${over}`);
  }
  await ctx.close();
}
await browser.close();
