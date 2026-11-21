// Redesign-round screenshots (docs/redesign/ROUNDS.md): every key page at 375, 768 and 1440 px, full page, plus a
// one-line check per shot (horizontal overflow, page height). Serve out/ first: `npm run build && npm start` or
// `node scripts/serve-out.mjs <port>`. Usage: node scripts/round-shots.mjs <round> <tag> [port]
// Writes .orchestra/shots/<round>/<tag>/<page>-<width>.png and <page>-<width>-fold.png (first viewport only; gitignored).
import { mkdirSync } from "node:fs";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const manifest = JSON.parse(readFileSync("data/manifest.json", "utf8"));
const STALE_AFTER_DAYS = { value: Number(/STALE_AFTER_DAYS[^]*?value:\s*(\d+)/.exec(readFileSync("src/lib/constants.ts", "utf8"))[1]) };

const [, , round = "r1", tag = "shots", port = "3000"] = process.argv;
const outDir = `.orchestra/shots/${round}/${tag}`;
mkdirSync(outDir, { recursive: true });
const base = `http://localhost:${port}`;
const pages = [
  ["home", "/"],
  ["home-region", "/#behandling=kunstig-hofte&region=nordjylland"],
  ["speciale", "/speciale/somatik"],
  ["region", "/speciale/somatik/nordjylland"],
  ["metode", "/metode"],
  ["404", "/findes-ikke"],
];
const browser = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 812 : 900 } });
  const page = await ctx.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${outDir}/${name}-${w}.png`, fullPage: true });
    // The first viewport alone: the task rubric asks what a reader decides from this screen (v2 protocol).
    await page.screenshot({ path: `${outDir}/${name}-${w}-fold.png` });
    const { over, h } = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, h: document.documentElement.scrollHeight }));
    console.log(`${name}@${w}: overflow=${over} height=${h}`);
  }
  // Old figures (T7 in docs/redesign/TASKS.md): the clock past the stale threshold, so every "Ældre tal" flag shows.
  const old = new Date(Date.parse(`${manifest.sources[0].period.latestEnd}T12:00:00Z`) + (STALE_AFTER_DAYS.value + 1) * 86_400_000);
  await page.clock.setFixedTime(old);
  for (const [name, path] of [["home-region-old", pages[1][1]], ["region-old", pages[3][1]]]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${outDir}/${name}-${w}.png`, fullPage: true });
  }
  await ctx.close();
}
await browser.close();
