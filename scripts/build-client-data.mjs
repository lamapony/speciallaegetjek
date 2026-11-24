#!/usr/bin/env node
// Turns data/*.json into one compact file the site imports at build time: public/data/waits.json.
// Values are copied unchanged; nothing is computed or estimated. Run with: npm run data:build (also prebuild).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertFullCoverage } from "./coverage.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = path.join(ROOT, "public", "data", "waits.json");

/** Pure: committed data -> compact client JSON. values[group][region] = [[waitDays, courses, within30] per quarter]. */
export function buildClientData({ manifest, waits, specialties }) {
  const src = manifest.sources[0];
  // Before compaction pre-fills slots with nulls: an absent record must fail here, not render as "Ikke offentliggjort".
  assertFullCoverage(
    {
      records: waits.records,
      groups: specialties.groups.map((g) => g.slug),
      regions: waits.regions.map((r) => r.slug),
      first: src.period.first,
      latest: src.period.latest,
    },
    "build-client-data",
  );
  const quarters = [...new Map(waits.records.map((r) => [r.quarter, { code: r.quarter, label: r.periodLabel, start: r.periodStart, end: r.periodEnd }])).values()]
    .sort((a, b) => a.start.localeCompare(b.start));
  const qIndex = new Map(quarters.map((q, i) => [q.code, i]));
  const values = {};
  for (const g of specialties.groups) {
    values[g.slug] = {};
    for (const reg of waits.regions) values[g.slug][reg.slug] = quarters.map(() => [null, null, null]);
  }
  for (const r of waits.records) values[r.group][r.region][qIndex.get(r.quarter)] = [r.waitDays, r.courses, r.within30 ?? null];
  const published = [...new Set(waits.records.map((r) => r.published))];
  if (published.length !== 1) throw new Error(`Expected one publication date per edition, got ${published.join(", ")}`);
  return {
    sample: manifest.sample,
    source: {
      id: src.id,
      sample: src.sample,
      publisher: src.publisher,
      site: src.site,
      dataset: src.dataset,
      edition: src.edition,
      pageUrl: src.pageUrl,
      fileUrl: src.fileUrl,
      published: src.published,
      fetchedAt: src.fetchedAt,
      period: src.period,
      // The next planned edition as the publisher's calendar listed it at the last fetch, or null (funnel pass 24.11.2026 a).
      nextRelease: src.nextRelease ? { date: src.nextRelease.date, period: src.nextRelease.period ?? null, checkedAt: src.nextRelease.checkedAt } : null,
      // The publisher's sentence for when the wait starts and stops, quoted on /metode (funnel pass 24.11.2026 b).
      measure: src.definition?.measure ?? null,
      // The publisher's notes that a region's figures for named quarters are wrong after a new EPJ (funnel pass 24.11.2026 c).
      registrationNotes: (src.registrationNotes ?? []).map(({ region, quarters, text }) => ({ region, quarters, text })),
      // The publisher's caveat that several quarters may be affected by the hospitals' COVID-19 priorities, or null (funnel pass 24.11.2026 d).
      covidNote: src.covidNote ?? null,
      rows: src.rows,
      licence: src.licence,
      termsUrls: src.termsUrls,
    },
    regions: waits.regions,
    groups: specialties.groups.map(({ slug, label, short, seoTerm, note, showNote, official }) => ({ slug, label, short, seoTerm, note, showNote, official })),
    quarters,
    values,
  };
}

async function main() {
  const read = async (f) => JSON.parse(await readFile(path.join(ROOT, "data", f), "utf8"));
  const manifest = await read("manifest.json");
  const out = buildClientData({ manifest, waits: await read(manifest.sources[0].file), specialties: await read("specialties.json") });
  await mkdir(path.dirname(OUT), { recursive: true });
  const body = JSON.stringify(out);
  await writeFile(OUT, body);
  console.log(`public/data/waits.json ${(body.length / 1024).toFixed(1)} KB: ${out.groups.length} groups × ${out.regions.length} regions × ${out.quarters.length} quarters`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`FAILED: ${err.message}`);
    process.exit(1);
  });
}
