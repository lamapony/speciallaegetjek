#!/usr/bin/env node
// Fetches the approved official source (see docs/DATA.md) and writes normalised JSON to data/.
// Run with: npm run data            (live: 3 requests: robots.txt, page, file; sequential, identifying user agent)
//           npm run data -- --offline (re-parse the last download in data/raw/, no network)
//
// Source: Sundhedsdatastyrelsen, Sundhedsdatabanken, "Ventetid til behandling på sygehus" (Excel).
// Values are stored exactly as published (mean waiting time in whole days, number of courses).
// Empty cells become null ("ikke offentliggjort"); nothing is computed, interpolated or estimated.

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertFullCoverage } from "./coverage.mjs";
import { readWorkbook } from "./xlsx.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const RAW = path.join(DATA, "raw");
const config = JSON.parse(await readFile(path.join(ROOT, "config", "sources.json"), "utf8"));
const SRC = config.fetch.realisedWaits;
const UA = config.userAgent;

// Region labels exactly as in the file -> URL slug. "Hele landet" is the national row, not a place.
export const REGIONS = [
  { label: "Region Hovedstaden", slug: "hovedstaden", name: "Region Hovedstaden" },
  { label: "Region Midtjylland", slug: "midtjylland", name: "Region Midtjylland" },
  { label: "Region Nordjylland", slug: "nordjylland", name: "Region Nordjylland" },
  { label: "Region Sjælland", slug: "sjaelland", name: "Region Sjælland" },
  { label: "Region Syddanmark", slug: "syddanmark", name: "Region Syddanmark" },
];
const NATIONAL = { label: "Hele landet", slug: "hele-landet", name: "Hele landet" };

// Sheet layouts as published on 18 Nov 2026. The fetcher fails loudly if a header changes.
const SHEETS = {
  "Data - somatik": { header: ["Aar", "Kvartal", "Region", "ANTAL", "Gns_ventetid"], dim: null },
  "Data - psykiatri": { header: ["Aar", "Kvartal", "Region", "Aldersgruppe", "antal_ny", "Gns_ventetid_ny"], dim: "Aldersgruppe" },
  "Data - kirurgi (kap)": { header: ["Aar", "Kvartal", "REGION", "Operationskapitel", "Antal", "Gns_ventetid"], dim: "Operationskapitel" },
  "Data - kirurgi (grp)": { header: ["Aar", "Kvartal", "REGION", "Operationsgruppe", "Antal", "Gns_ventetid"], dim: "Operationsgruppe" },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA, accept: "*/*" }, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res;
  } catch (err) {
    if (attempt >= 3) throw err;
    const wait = 2000 * 2 ** attempt;
    console.warn(`  retry ${attempt} in ${wait} ms (${err.message})`);
    await sleep(wait);
    return get(url, attempt + 1);
  }
}

/** "2K26" -> { year: 2026, quarter: 2, start: "2026-04-01", end: "2026-06-30", label: "2. kvartal 2026" } */
export function parseQuarter(code) {
  const m = /^([1-4])K(\d{2})$/.exec(String(code).trim());
  if (!m) throw new Error(`Unexpected quarter code "${code}"`);
  const quarter = Number(m[1]);
  const year = 2000 + Number(m[2]);
  const startMonth = (quarter - 1) * 3 + 1;
  const endMonth = startMonth + 2;
  const lastDay = new Date(Date.UTC(year, endMonth, 0)).getUTCDate();
  const pad = (n) => String(n).padStart(2, "0");
  return {
    code: `${quarter}K${m[2]}`,
    year,
    quarter,
    start: `${year}-${pad(startMonth)}-01`,
    end: `${year}-${pad(endMonth)}-${pad(lastDay)}`,
    label: `${quarter}. kvartal ${year}`,
  };
}

/** Whole numbers only; empty or non-numeric cells are "not published" (null), never 0. */
export function cellNumber(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

/** Pure: workbook rows per sheet + mapping -> records. Exported for unit tests. */
export function normalise({ sheetRows, groups, published }) {
  const records = [];
  const seenLabels = new Set();
  const regionByLabel = new Map([...REGIONS, NATIONAL].map((r) => [r.label, r]));
  for (const [sheet, layout] of Object.entries(SHEETS)) {
    const [head, ...rows] = sheetRows[sheet];
    const header = layout.header.map((_, i) => head[String.fromCharCode(65 + i)]?.trim());
    if (header.join("|") !== layout.header.join("|")) {
      throw new Error(`${sheet}: header changed. Expected ${layout.header.join(", ")}, got ${header.join(", ")}`);
    }
    const col = (name) => String.fromCharCode(65 + layout.header.indexOf(name));
    const [cCount, cMean] = layout.dim
      ? [String.fromCharCode(65 + layout.header.length - 2), String.fromCharCode(65 + layout.header.length - 1)]
      : ["D", "E"];
    for (const row of rows) {
      if (!row[col("Aar")]) continue;
      const q = parseQuarter(row[col("Kvartal")]);
      const regionLabel = String(row["C"] ?? "").trim();
      const region = regionByLabel.get(regionLabel);
      if (!region) throw new Error(`${sheet}: unknown region "${regionLabel}"`);
      const label = layout.dim ? String(row[col(layout.dim)] ?? "").trim() : null;
      seenLabels.add(`${sheet}|${label ?? ""}`);
      const group = groups.find((g) => g.official.sheet.trim() === sheet && (g.official.label ?? null) === label);
      if (!group) continue; // listed as unmapped below
      const waitDays = cellNumber(row[cMean]);
      const courses = cellNumber(row[cCount]);
      records.push({
        id: `${group.slug}|${region.slug}|${q.code}`,
        group: group.slug,
        officialSheet: sheet,
        officialLabel: label,
        region: region.slug,
        regionName: region.name,
        placeName: region.slug === "hele-landet" ? "Hele landet" : `Patienter bosat i ${region.name}`,
        placeType: region.slug === "hele-landet" ? "hele-landet" : "bopaelsregion",
        quarter: q.code,
        periodStart: q.start,
        periodEnd: q.end,
        periodLabel: q.label,
        measure: "Gennemsnitlig ventetid til behandling",
        unit: "dage",
        waitDays,
        courses,
        published,
        url: SRC.pageUrl,
      });
    }
  }
  const mapped = new Set(groups.map((g) => `${g.official.sheet.trim()}|${g.official.label ?? ""}`));
  const unmappedLabels = [...seenLabels].filter((k) => !mapped.has(k)).map((k) => {
    const [sheet, label] = k.split("|");
    return { sheet, label };
  });
  const missingGroups = groups.filter((g) => !seenLabels.has(`${g.official.sheet.trim()}|${g.official.label ?? ""}`)).map((g) => g.slug);
  records.sort((a, b) => a.group.localeCompare(b.group) || a.region.localeCompare(b.region) || a.periodStart.localeCompare(b.periodStart));
  return { records, unmappedLabels, missingGroups };
}

function findXlsxLink(html, base) {
  const links = [...html.matchAll(/href="([^"]+\.xlsx)"/gi)].map((m) => new URL(m[1].replace(/&amp;/g, "&"), base).href);
  const allowed = links.filter((u) => u.startsWith(SRC.fileHostAllow));
  if (allowed.length !== 1) throw new Error(`Expected exactly one .xlsx link under ${SRC.fileHostAllow}, found ${allowed.length}: ${links.join(", ")}`);
  return allowed[0];
}

/** The edition label as the publication page prints it, e.g. "Ventetid til behandling 2 kvartal 2026". Throws if absent. */
export function findEdition(html) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const edition = /Ventetid til behandling \d\.? kvartal \d{4}/.exec(text)?.[0];
  // Fail loudly like a changed sheet header: /metode would otherwise show an empty "Udgave" cell.
  if (!edition) throw new Error("Edition label not found on the publication page: check the page layout.");
  return edition;
}

async function main() {
  const offline = process.argv.includes("--offline");
  await mkdir(RAW, { recursive: true });
  let meta;
  let buffer;
  if (offline) {
    meta = JSON.parse(await readFile(path.join(RAW, "download.json"), "utf8"));
    buffer = await readFile(path.join(RAW, "source.xlsx"));
    console.log(`offline: re-parsing ${meta.fileUrl}`);
  } else {
    console.log(`GET ${SRC.robotsUrl}`);
    const robots = await (await get(SRC.robotsUrl)).text();
    if (/^\s*Disallow:\s*\/\s*$/im.test(robots)) throw new Error("robots.txt disallows everything; stop.");
    await sleep(1000);
    console.log(`GET ${SRC.pageUrl}`);
    const html = await (await get(SRC.pageUrl)).text();
    const fileUrl = findXlsxLink(html, SRC.pageUrl);
    const edition = findEdition(html);
    await sleep(1000);
    console.log(`GET ${fileUrl}`);
    const res = await get(fileUrl);
    buffer = Buffer.from(await res.arrayBuffer());
    const lastModified = res.headers.get("last-modified");
    meta = {
      fileUrl,
      edition,
      lastModified,
      fetchedAt: new Date().toISOString(),
      bytes: buffer.length,
      sha256: createHash("sha256").update(buffer).digest("hex"),
      robots: robots.trim(),
    };
    await writeFile(path.join(RAW, "source.xlsx"), buffer);
    await writeFile(path.join(RAW, "download.json"), JSON.stringify(meta, null, 2) + "\n");
  }
  if (!meta.lastModified) throw new Error("No Last-Modified header: cannot date the edition.");
  if (!meta.edition) throw new Error("No edition label in the download metadata: run npm run data online again.");
  const published = new Date(meta.lastModified).toISOString().slice(0, 10);

  const { groups } = JSON.parse(await readFile(path.join(DATA, "specialties.json"), "utf8"));
  const wb = readWorkbook(buffer);
  const sheetRows = Object.fromEntries(Object.keys(SHEETS).map((s) => [s, wb.rows(s)]));
  const { records, unmappedLabels, missingGroups } = normalise({ sheetRows, groups, published });
  if (missingGroups.length) throw new Error(`Mapped groups not found in the source: ${missingGroups.join(", ")}`);

  const quarters = [...new Set(records.map((r) => r.quarter))].map(parseQuarter).sort((a, b) => a.start.localeCompare(b.start));
  const latest = quarters.at(-1);
  // Refuse to write a snapshot in which a row disappeared (a blank cell is kept as a record with null).
  assertFullCoverage(
    {
      records,
      groups: groups.map((g) => g.slug),
      regions: [NATIONAL, ...REGIONS].map((r) => r.slug),
      first: quarters[0].code,
      latest: latest.code,
    },
    "fetch-waits",
  );
  const withValue = records.filter((r) => r.waitDays !== null).length;
  const perSheet = Object.fromEntries(Object.keys(SHEETS).map((s) => [s, records.filter((r) => r.officialSheet === s).length]));

  const waits = {
    source: SRC.id,
    latestQuarter: latest.code,
    regions: [NATIONAL, ...REGIONS].map(({ slug, name }) => ({ slug, name })),
    records,
  };
  const manifest = {
    generatedAt: new Date().toISOString(),
    sample: false,
    sources: [
      {
        id: SRC.id,
        sample: false,
        publisher: SRC.publisher,
        site: SRC.site,
        dataset: SRC.dataset,
        edition: meta.edition,
        pageUrl: SRC.pageUrl,
        fileUrl: meta.fileUrl,
        licence:
          "Sundhedsdatastyrelsens anvendelsesvilkår: indhold og publikationer må anvendes og citeres med Sundhedsdatastyrelsen som kilde; viderebearbejdede tal skal markeres. Sundhedsdatabanken: Excel-statistikker kan downloades og bearbejdes videre.",
        termsUrls: [config.terms.esundhedTerms, config.terms.sundhedsdatabankAbout],
        robots: meta.robots,
        fetchedAt: meta.fetchedAt,
        published,
        lastModified: meta.lastModified,
        bytes: meta.bytes,
        sha256: meta.sha256,
        period: { first: quarters[0].code, latest: latest.code, latestLabel: latest.label, latestEnd: latest.end },
        unit: "dage (gennemsnit, hele dage som offentliggjort)",
        rows: { total: records.length, withValue, missing: records.length - withValue, perSheet },
        file: "waits.json",
      },
    ],
    unmappedLabels,
  };
  // One record per line: small diffs in data-refresh PRs, still valid JSON.
  const { records: recs, ...head } = waits;
  const body = JSON.stringify(head).slice(0, -1) + ',"records":[\n' + recs.map((r) => JSON.stringify(r)).join(",\n") + "\n]}\n";
  await writeFile(path.join(DATA, "waits.json"), body);
  await writeFile(path.join(DATA, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(
    `ok ${SRC.id}: ${meta.edition}, published ${published}, ${quarters[0].code}-${latest.code}, ` +
      `${records.length} records (${withValue} with a value, ${records.length - withValue} ikke offentliggjort), ` +
      `${unmappedLabels.length} unmapped labels.`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`FAILED: ${err.message}`);
    process.exit(1);
  });
}
