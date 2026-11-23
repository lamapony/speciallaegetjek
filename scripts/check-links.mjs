#!/usr/bin/env node
// Checks every external link a reader can click on the built site (out/**/*.html) plus every address in
// config/sources.json. One GET per address (redirects followed), at most 4 at a time, one retry after 5 s on no answer,
// 429 or 5xx. Exits 1 if any address is broken, unreachable or now lands somewhere else. Rules: scripts/links.mjs.
// Run with: npm run build && npm run links      (weekly in .github/workflows/links.yml; not part of PR CI, the
// network is not the code's fault). Reads nothing back from the sites beyond the status and the final address.

import { appendFile, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { configLinks, extractLinks, judge, retryable, summary } from "./links.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const config = JSON.parse(await readFile(path.join(ROOT, "config", "sources.json"), "utf8"));
const TIMEOUT_MS = 20_000;
const PARALLEL = 4;

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : e.name.endsWith(".html") ? [p] : [];
  }));
  return nested.flat();
}

async function request(url) {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "user-agent": config.userAgent, accept: "text/html,application/xhtml+xml,*/*" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    await res.body?.cancel();
    return { status: res.status, finalUrl: res.url };
  } catch (e) {
    return { error: e?.cause?.code ?? e?.name ?? String(e) };
  }
}

async function check(url) {
  let result = await request(url);
  if (retryable(result)) {
    await new Promise((r) => setTimeout(r, 5_000));
    result = await request(url);
  }
  return judge(url, result);
}

let files;
try {
  files = await htmlFiles(OUT);
} catch {
  console.error("No out/ folder. Run `npm run build` first.");
  process.exit(2);
}
if (files.length === 0) {
  console.error("out/ holds no HTML. Run `npm run build` first.");
  process.exit(2);
}

const pages = new Map();
for (const f of files) for (const url of extractLinks(await readFile(f, "utf8"))) pages.set(url, (pages.get(url) ?? 0) + 1);
for (const url of configLinks(config)) if (!pages.has(url)) pages.set(url, 0);

const queue = [...pages.keys()];
const rows = [];
await Promise.all(Array.from({ length: PARALLEL }, async () => {
  for (let url = queue.shift(); url; url = queue.shift()) rows.push({ url, pages: pages.get(url), ...(await check(url)) });
}));

const md = summary(rows, files.length);
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, md);
process.exit(rows.some((r) => r.verdict !== "ok") ? 1 : 0);
