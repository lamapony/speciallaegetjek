#!/usr/bin/env node
// Compares a freshly fetched manifest with the committed one and prints a Markdown summary.
// Exit code 0 = something changed (summary on stdout), 3 = nothing changed. Used by .github/workflows/data-refresh.yml.
// Usage: node scripts/data-changes.mjs <old-manifest.json> [<new-manifest.json>]
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/**
 * Pure diff by source id: edition, latest period, publication date, file hash, and the next planned edition from the
 * release calendar (funnel pass 24.11.2026 a: a date that is announced, moved or dropped changes what every source line
 * says, so it opens a PR too). fetchedAt, generatedAt and the calendar's check time are ignored.
 */
export function diffManifests(oldM, newM) {
  const before = new Map(oldM.sources.map((s) => [s.id, s]));
  const changes = [];
  const pick = (s) => ({ edition: s.edition, latest: s.period?.latest, published: s.published, sha256: s.sha256, rows: s.rows?.total, next: s.nextRelease?.date ?? null });
  for (const s of newM.sources) {
    const o = before.get(s.id);
    if (!o) changes.push({ id: s.id, kind: "new", to: pick(s) });
    else if (o.sha256 !== s.sha256 || o.period?.latest !== s.period?.latest || o.published !== s.published || (o.nextRelease?.date ?? null) !== (s.nextRelease?.date ?? null))
      changes.push({ id: s.id, kind: "changed", from: pick(o), to: pick(s) });
  }
  for (const o of oldM.sources) if (!newM.sources.some((s) => s.id === o.id)) changes.push({ id: o.id, kind: "removed" });
  return changes;
}

export function summary(changes) {
  const fmt = (x) => `${x.edition ?? "?"} (seneste kvartal ${x.latest}, udgivet ${x.published}, ${x.rows} rækker, næste udgivelse ${x.next ?? "ikke annonceret"})`;
  const lines = ["| Source | Before | After |", "|---|---|---|"];
  for (const c of changes) {
    if (c.kind === "changed") lines.push(`| ${c.id} | ${fmt(c.from)} | ${fmt(c.to)} |`);
    else if (c.kind === "new") lines.push(`| ${c.id} | (not cached) | ${fmt(c.to)} |`);
    else lines.push(`| ${c.id} | cached | removed |`);
  }
  return lines.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [oldPath, newPath = "data/manifest.json"] = process.argv.slice(2);
  const oldM = JSON.parse(await readFile(oldPath, "utf8"));
  const newM = JSON.parse(await readFile(newPath, "utf8"));
  const changes = diffManifests(oldM, newM);
  if (!changes.length) {
    console.error("No source changed (same file hash, period, publication date and next planned edition).");
    process.exit(3);
  }
  console.log(summary(changes));
}
