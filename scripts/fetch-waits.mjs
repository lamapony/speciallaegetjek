#!/usr/bin/env node
// Fetches the approved official source (see docs/DATA.md) and writes normalised JSON to data/.
// Run with: npm run data            (live: 4 requests: robots.txt, page, file, release calendar; sequential,
//                                    identifying user agent)
//           npm run data -- --offline (re-parse the last download in data/raw/, no network)
//
// Source: Sundhedsdatastyrelsen, Sundhedsdatabanken, "Ventetid til behandling på sygehus" (Excel).
// Values are stored exactly as published (mean waiting time in whole days, number of courses, and the number of courses
// in the "0-30 dage" interval). Empty cells become null ("ikke offentliggjort"); nothing is computed, interpolated or
// estimated.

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

// Interval sheets of the same workbook (funnel pass 23.11.2026 k): the courses of each main row split into
// "0-30 dage", "31-60 dage", "61-90 dage" and "90+ dage". Only the "0-30 dage" count is stored (`within30`). The
// publisher's sheet name for kirurgi (kap) reads "interal"; the corrected spelling is accepted too.
export const INTERVAL_SHEETS = {
  "Data - somatik": { names: ["Data - somatik, interval"], header: ["Aar", "Kvartal", "Region", "antal_dage_interval", "Antal"] },
  "Data - psykiatri": { names: ["Data - psykiatri, interval"], header: ["Aar", "Kvartal", "Region", "Aldersgruppe", "antal_dage_interval", "antal_ny"] },
  "Data - kirurgi (kap)": { names: ["Data - kirurgi (kap), interal", "Data - kirurgi (kap), interval"], header: ["Aar", "Kvartal", "REGION", "Operationskapitel", "antal_dage_interval", "Antal"] },
  "Data - kirurgi (grp)": { names: ["Data - kirurgi (grp), interval"], header: ["Aar", "Kvartal", "REGION", "Operationsgruppe", "antal_dage_interval", "Antal"] },
};
export const INTERVALS = ["0-30 dage", "31-60 dage", "61-90 dage", "90+ dage"];

/** The interval sheet's name as the workbook spells it, or a loud failure (a renamed sheet must not drop the figure). */
export function intervalSheetName(main, sheetNames) {
  const found = INTERVAL_SHEETS[main].names.find((n) => sheetNames.some((s) => s.trim() === n));
  if (!found) throw new Error(`${main}: interval sheet not found (looked for ${INTERVAL_SHEETS[main].names.join(" / ")})`);
  return found;
}

/**
 * Pure: interval sheet rows -> Map("quarter|region label|dimension label" -> { "0-30 dage": n, ... }). Blank cells are
 * left out; an unknown interval label or a changed header fails loudly.
 */
export function readIntervals(main, rows) {
  const layout = INTERVAL_SHEETS[main];
  const [head, ...body] = rows;
  const header = layout.header.map((_, i) => head?.[String.fromCharCode(65 + i)]?.trim());
  if (header.join("|") !== layout.header.join("|")) {
    throw new Error(`${main} interval: header changed. Expected ${layout.header.join(", ")}, got ${header.join(", ")}`);
  }
  const col = (i) => String.fromCharCode(65 + i);
  const n = layout.header.length;
  const out = new Map();
  for (const row of body) {
    if (!row.A) continue;
    const label = String(row[col(n - 2)] ?? "").trim();
    if (!INTERVALS.includes(label)) throw new Error(`${main} interval: unknown interval "${label}"`);
    const dim = n === 6 ? String(row.D ?? "").trim() : "";
    const key = `${String(row.B).trim()}|${String(row.C ?? "").trim()}|${dim}`;
    const count = cellNumber(row[col(n - 1)]);
    const cell = out.get(key) ?? {};
    if (count !== null) cell[label] = count;
    out.set(key, cell);
  }
  return out;
}

/**
 * The published "0-30 dage" count for one main row, or null. Kept only when the published interval counts add up to the
 * row's course count (the publisher leaves out an interval row with no courses, e.g. "90+ dage"), so the share a page
 * prints is taken over the same courses as the mean next to it. A missing "0-30 dage" cell stays null, never 0.
 */
export function within30Of(cell, courses) {
  if (!cell || courses === null || courses <= 0) return null;
  const v = cell["0-30 dage"];
  if (v === undefined) return null;
  const sum = INTERVALS.reduce((t, k) => t + (cell[k] ?? 0), 0);
  return sum === courses && v <= courses ? v : null;
}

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
    // Unit fixtures may leave the interval sheet out (then within30 is null); main() always reads it or fails.
    const ivName = INTERVAL_SHEETS[sheet].names.find((n) => sheetRows[n]);
    const intervals = ivName ? readIntervals(sheet, sheetRows[ivName]) : new Map();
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
      const within30 = within30Of(intervals.get(`${q.code}|${regionLabel}|${label ?? ""}`), courses);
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
        within30,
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

/**
 * Pure: Sundhedsdatabankens udgivelseskalender (HTML) -> the next planned edition of this dataset, or null when the
 * calendar does not list one after `after` (the edition just fetched). A row is this dataset's when its link is the
 * publication page or its "Opgørelse" is the dataset's name; cells are read by their `data-header`, not by position.
 * Throws when the calendar table itself is not found, so a changed layout is not read as "nothing planned".
 * Before (funnel pass 24.11.2026 a) the date was a hand-kept constant that went stale with the next edition: the source
 * line's "Næste udgivelse" cue then fell silent on every page until someone looked the date up again.
 */
export function findNextRelease(html, { pageUrl, dataset, after }) {
  if (!/data-header=['"]Udgivelsesdato['"]/.test(html)) throw new Error("Release calendar: no 'Udgivelsesdato' column: check the page layout.");
  const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  const norm = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "").toLowerCase();
  const found = [];
  for (const [, row] of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cell = (name) => {
      const m = new RegExp(`<td\\b[^>]*data-header=['"]${name}['"][^>]*>([\\s\\S]*?)<\\/td>`, "i").exec(row);
      return m ? text(m[1]) : "";
    };
    const hrefs = [...row.matchAll(/href=["']([^"']+)["']/gi)].map((m) => norm(m[1].replace(/&amp;/g, "&")));
    if (!hrefs.includes(norm(pageUrl)) && cell("Opgørelse") !== dataset) continue;
    const d = /^(\d{2})-(\d{2})-(\d{4})$/.exec(cell("Udgivelsesdato"));
    if (!d) continue;
    const date = `${d[3]}-${d[2]}-${d[1]}`;
    if (Number.isNaN(Date.parse(date)) || date <= after) continue;
    found.push({ date, period: cell("Opdateret til og med") || null });
  }
  found.sort((a, b) => a.date.localeCompare(b.date));
  return found[0] ?? null;
}

/**
 * The calendar is a nice-to-have next to the data: when it cannot be read, the committed date is kept (with its old
 * check time) as long as it is still after the fetched edition, and the fetch goes on. Never invents a date.
 */
export function keepNextRelease(previous, after) {
  return previous && previous.date > after ? previous : null;
}

/**
 * The sentences of the publisher's definition that the pages paraphrase (funnel pass 24.11.2026 b), read from the
 * "Dokumentation" text box of the same Excel file: when the clock starts and stops, the start when the patient was not
 * assessed at a hospital, the periods taken out, and which courses are counted (closed in the quarter, up to 730 days,
 * planned and publicly paid). Each is the whole sentence as written,
 * or null when no sentence starts that way. The pages say "fra endt udredning til behandling"; `data:check` asserts the
 * key words are still there, so a reworded definition stops the refresh instead of leaving the pages describing an old one.
 */
export const DEFINITION_STARTS = {
  measure: "Ventetiden måles fra",
  referral: "Såfremt patientens udredning ikke er foregået på sygehus",
  paused: "Der fratrækkes perioder",
  scope: "Indikatorerne omfatter",
  planned: "Desuden skal der være tale om",
};

export function findDefinition(text) {
  const flat = text.replace(/\s+/g, " ");
  return Object.fromEntries(
    Object.entries(DEFINITION_STARTS).map(([key, start]) => {
      const i = flat.indexOf(start);
      if (i < 0) return [key, null];
      // A sentence ends at a full stop before a capital letter: "ekskl. forløb" and "f.eks. pga. ferie" do not end one.
      const end = /\.(?=\s+[A-ZÆØÅ]|\s*$)/.exec(flat.slice(i));
      return [key, (end ? flat.slice(i, i + end.index + 1) : flat.slice(i)).trim()];
    }),
  );
}

/**
 * The publisher's warnings that one region's figures for named quarters are wrong (funnel pass 24.11.2026 c), read from
 * the same "Dokumentation" text box: after a move to a new patient record system (EPJ), "Region Nordjyllands tal for
 * særligt 2.-4. kvartal 2022" and "Region Syddanmarks tal for 4. kvartal 2021 og hele 2022" are "påvirket af fejl og
 * mangler i registrering og indberetning". The history tables showed those figures with no word. Each note is the whole
 * sentence as written, the one region it names and the quarters it names ("N. kvartal YYYY", "N.-M. kvartal YYYY",
 * "hele YYYY"), as quarter codes. A sentence whose region or quarters cannot be read keeps `region: null` or
 * `quarters: []`, and `data:check` stops the refresh, so a reworded note is re-read by a person, never dropped.
 */
export const REGISTRATION_NOTE_START = "Efter overgang til ny elektronisk patientjournal";

export function noteQuarters(sentence) {
  const out = [];
  const add = (q, year) => out.push(`${q}K${String(year).slice(2)}`);
  for (const m of sentence.matchAll(/(?:([1-4])\.(?:\s*-\s*([1-4])\.)?\s*kvartal\s+(\d{4}))|(?:hele\s+(\d{4}))/g)) {
    if (m[4]) for (let q = 1; q <= 4; q++) add(q, m[4]);
    else for (let q = Number(m[1]); q <= Number(m[2] ?? m[1]); q++) add(q, m[3]);
  }
  return [...new Set(out)];
}

export function findRegistrationNotes(text) {
  const flat = text.replace(/\s+/g, " ");
  const notes = [];
  for (let i = flat.indexOf(REGISTRATION_NOTE_START); i >= 0; i = flat.indexOf(REGISTRATION_NOTE_START, i + 1)) {
    const end = /\.(?=\s+[A-ZÆØÅ]|\s*$)/.exec(flat.slice(i));
    const sentence = (end ? flat.slice(i, i + end.index + 1) : flat.slice(i)).trim();
    const regions = REGIONS.filter((r) => sentence.includes(r.name)).map((r) => r.slug);
    notes.push({ region: regions.length === 1 ? regions[0] : null, quarters: noteQuarters(sentence), text: sentence });
  }
  return notes;
}

/**
 * The publisher's caveat that the wait "i flere af kvartalerne kan være påvirket af sygehusenes prioritering af
 * COVID-19" (funnel pass 24.11.2026 d), read from the same "Dokumentation" text box, section "Forbehold ved fortolkning":
 * the history reaches back to 1. kvartal 2020 behind "Ældre kvartaler", and no page or `/metode` said it. The publisher
 * names no quarters, so the site names none either. The whole sentence as written (its paragraph's sentence that
 * mentions COVID), or null when the file no longer has one: the pages then say nothing, as the file says nothing.
 */
export function findCovidNote(text) {
  for (const paragraph of text.split("\n")) {
    const flat = paragraph.replace(/\s+/g, " ").trim();
    if (!/covid/i.test(flat)) continue;
    // A sentence ends at a full stop before a capital letter, as in findDefinition.
    const sentence = flat.split(/(?<=\.)\s+(?=[A-ZÆØÅ])/).find((x) => /covid/i.test(x));
    if (sentence) return sentence.trim();
  }
  return null;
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

  // The next planned edition, from the publisher's calendar (same host, allowed by robots.txt above). Offline, or when
  // the calendar cannot be read, the committed value is kept while it is still ahead of this edition.
  const previous = await readFile(path.join(DATA, "manifest.json"), "utf8").then((t) => JSON.parse(t).sources?.[0]?.nextRelease ?? null, () => null);
  let nextRelease = keepNextRelease(previous, published);
  if (!offline) {
    try {
      await sleep(1000);
      console.log(`GET ${SRC.calendarUrl}`);
      const cal = await (await get(SRC.calendarUrl)).text();
      const next = findNextRelease(cal, { pageUrl: SRC.pageUrl, dataset: SRC.dataset, after: published });
      nextRelease = next && { ...next, checkedAt: new Date().toISOString(), calendarUrl: SRC.calendarUrl };
    } catch (err) {
      console.warn(`  WARNING: release calendar not read (${err.message}); keeping ${nextRelease ? nextRelease.date : "no date"}.`);
    }
  }

  const { groups } = JSON.parse(await readFile(path.join(DATA, "specialties.json"), "utf8"));
  const wb = readWorkbook(buffer);
  const definition = findDefinition(wb.drawingText());
  const registrationNotes = findRegistrationNotes(wb.drawingText());
  const covidNote = findCovidNote(wb.drawingText());
  const sheetRows = Object.fromEntries(Object.keys(SHEETS).map((s) => [s, wb.rows(s)]));
  for (const main of Object.keys(SHEETS)) {
    const name = intervalSheetName(main, wb.sheetNames);
    sheetRows[name] = wb.rows(name);
  }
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
  const withWithin30 = records.filter((r) => r.within30 !== null).length;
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
        nextRelease,
        definition,
        registrationNotes,
        covidNote,
        unit: "dage (gennemsnit, hele dage som offentliggjort)",
        rows: { total: records.length, withValue, missing: records.length - withValue, withWithin30, perSheet },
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
      `${withWithin30} with a 0-30 dage count, ${unmappedLabels.length} unmapped labels, ` +
      `next release ${nextRelease ? `${nextRelease.date} (${nextRelease.period})` : "not in the calendar"}, ` +
      `definition sentences found: ${Object.values(definition).filter(Boolean).length} of ${Object.keys(definition).length}, ` +
      `registration notes: ${registrationNotes.map((n) => `${n.region} ${n.quarters.join("/")}`).join("; ") || "none"}, ` +
      `covid note: ${covidNote ? "found" : "none"}.`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`FAILED: ${err.message}`);
    process.exit(1);
  });
}
