// Redesign-round screenshots (docs/redesign/ROUNDS.md): every key page at 375, 768 and 1440 px, full page, plus a
// one-line check per shot (horizontal overflow, page height). Serve out/ first: `npm run build && npm start` or
// `node scripts/serve-out.mjs <port>`. Usage: node scripts/round-shots.mjs <round> <tag> [port]
// Writes .orchestra/shots/<round>/<tag>/<page>-<width>.png (gitignored).
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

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
    const { over, h } = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - window.innerWidth, h: document.documentElement.scrollHeight }));
    console.log(`${name}@${w}: overflow=${over} height=${h}`);
  }
  await ctx.close();
}
await browser.close();
