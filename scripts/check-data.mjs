#!/usr/bin/env node
// Sanity checks for the committed JSON in data/. Run with: npm run data:check
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { missingSlots } from "./coverage.mjs";

const read = async (f) => JSON.parse(await readFile(new URL(`../data/${f}`, import.meta.url), "utf8"));
const manifest = await read("manifest.json");
const { groups } = await read("specialties.json");
const config = JSON.parse(await readFile(new URL("../config/sources.json", import.meta.url), "utf8"));

assert.ok(Array.isArray(manifest.sources) && manifest.sources.length > 0, "manifest lists sources");
assert.equal(typeof manifest.sample, "boolean", "manifest.sample is a boolean");
assert.deepEqual(manifest.unmappedLabels, [], `unmapped official labels: ${JSON.stringify(manifest.unmappedLabels)}`);

const approvedPages = Object.values(config.fetch).map((s) => s.pageUrl);
const REGION_SLUGS = ["hele-landet", "hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];
const MAX_DAYS = 730; // two years: anything above is a parse error, not a wait

for (const src of manifest.sources) {
  for (const k of ["id", "publisher", "dataset", "pageUrl", "licence", "fetchedAt", "published", "period", "rows", "file"]) {
    assert.ok(src[k] !== undefined && src[k] !== "", `${src.id}: manifest field ${k}`);
  }
  assert.ok(approvedPages.includes(src.pageUrl) || src.sample, `${src.id}: page URL is an approved source in config/sources.json`);
  assert.ok(Date.parse(src.fetchedAt), `${src.id}: fetchedAt parses`);
  assert.match(src.published, /^\d{4}-\d{2}-\d{2}$/, `${src.id}: published date`);
  assert.ok(typeof src.edition === "string" && src.edition.trim() !== "", `${src.id}: edition label (shown as "Udgave" on /metode)`);
  assert.equal(typeof src.sample, "boolean", `${src.id}: sample flag`);
  // The next planned edition from the release calendar (funnel pass 24.11.2026 a): null, or a date after this edition.
  assert.ok("nextRelease" in src, `${src.id}: manifest field nextRelease (null when the calendar lists none)`);
  if (src.nextRelease !== null) {
    assert.match(src.nextRelease.date, /^\d{4}-\d{2}-\d{2}$/, `${src.id}: nextRelease.date`);
    assert.ok(src.nextRelease.date > src.published, `${src.id}: nextRelease ${src.nextRelease.date} is after the edition (${src.published})`);
    assert.ok(Date.parse(src.nextRelease.checkedAt), `${src.id}: nextRelease.checkedAt parses`);
  }
  // The publisher's definition that the pages paraphrase ("fra endt udredning til behandling", funnel pass 24.11.2026 b).
  // A reworded definition fails here, so the weekly refresh stops for a person to re-read it and the copy.
  if (!src.sample) {
    const def = src.definition ?? {};
    const words = {
      measure: ["endeligt udredt", "til behandling påbegyndes"],
      referral: ["henvisning til behandling er modtaget på sygehus"],
      paused: ["ikke-ventende", "eget ønske", "kliniske forhold"],
      scope: ["afsluttet i det pågældende kvartal", "730 kalenderdage"],
      planned: ["planlagt (ikke-akut)", "offentligt finansieret"],
    };
    for (const [key, list] of Object.entries(words)) {
      for (const w of list) assert.ok(def[key]?.includes(w), `${src.id}: definition.${key} no longer says "${w}" (Excel "Dokumentation"): re-read it and the copy in ResultNote, MeaningBox and /metode`);
    }
  }
  // The publisher's notes that one region's figures for named quarters are wrong after a new patient record system
  // (funnel pass 24.11.2026 c). Each must name one region and at least one quarter of the data, or a person re-reads it:
  // the history tables flag exactly those cells, so a note that cannot be read must not silently flag nothing.
  for (const n of src.registrationNotes ?? []) {
    const at = `${src.id}: registration note "${n.text}"`;
    assert.ok(n.region, `${at} names no single region (Excel "Dokumentation"): re-read it`);
    assert.ok(n.quarters?.length, `${at} names no quarter (Excel "Dokumentation"): re-read it`);
    for (const q of n.quarters) assert.ok(/^[1-4]K\d{2}$/.test(q), `${at}: bad quarter ${q}`);
    assert.ok(/fejl og mangler/.test(n.text), `${at} no longer says "fejl og mangler": re-read it and the copy in History and /metode`);
  }
  // The publisher's COVID-19 caveat (funnel pass 24.11.2026 d): quoted under "Ældre kvartaler" and on /metode. Absent is
  // allowed (the pages then say nothing); present, it must still be about the quarters and COVID-19, or a person re-reads it.
  if (src.covidNote != null) {
    const at = `${src.id}: covid note "${src.covidNote}"`;
    assert.ok(/COVID-19/i.test(src.covidNote) && /kvartal/.test(src.covidNote), `${at} no longer names COVID-19 and the quarters (Excel "Dokumentation"): re-read it and the copy in History and /metode`);
  }
  if (src.sample) assert.equal(manifest.sample, true, "a sample source sets manifest.sample");

  const data = await read(src.file);
  const recs = data.records;
  assert.equal(recs.length, src.rows.total, `${src.id}: row count matches manifest`);
  const ids = new Set();
  let missing = 0;
  for (const r of recs) {
    const at = `${src.id} ${r.id}`;
    assert.ok(!ids.has(r.id), `${at}: duplicate record`);
    ids.add(r.id);
    assert.ok(REGION_SLUGS.includes(r.region), `${at}: region`);
    assert.ok(r.regionName && r.placeName, `${at}: region and place names`);
    assert.ok(/^https:\/\//.test(r.url), `${at}: official URL`);
    assert.ok(groups.some((g) => g.slug === r.group), `${at}: group is in specialties.json`);
    assert.ok(Date.parse(r.periodStart) && Date.parse(r.periodEnd) && r.periodStart < r.periodEnd, `${at}: period dates`);
    assert.ok(Date.parse(r.published) && r.published > r.periodEnd, `${at}: published after the period`);
    assert.equal(r.unit, "dage", `${at}: unit`);
    if (r.waitDays === null) missing++;
    else assert.ok(Number.isInteger(r.waitDays) && r.waitDays >= 0 && r.waitDays <= MAX_DAYS, `${at}: waitDays ${r.waitDays} in 0-${MAX_DAYS}`);
    if (r.courses !== null) assert.ok(Number.isInteger(r.courses) && r.courses > 0, `${at}: courses`);
    if (r.waitDays !== null) assert.ok(r.courses !== null, `${at}: a mean without a course count`);
    // The "0-30 dage" count (funnel pass 23.11.2026 k): a published count within the row's courses, or null.
    assert.ok(r.within30 === null || (Number.isInteger(r.within30) && r.within30 >= 0 && r.courses !== null && r.within30 <= r.courses), `${at}: within30 ${r.within30}`);
  }
  assert.equal(missing, src.rows.missing, `${src.id}: missing count matches manifest`);
  assert.equal(recs.filter((r) => r.within30 !== null).length, src.rows.withWithin30, `${src.id}: 0-30 dage count matches manifest`);

  // Every group x region x quarter from the first to the latest quarter has a record. A blank cell is a record with
  // waitDays null; an absent record means a row was lost and must not turn into "Ikke offentliggjort".
  const absent = missingSlots({
    records: recs,
    groups: groups.map((g) => g.slug),
    regions: REGION_SLUGS,
    first: src.period.first,
    latest: src.period.latest,
  });
  assert.deepEqual(absent, [], `${src.id}: ${absent.length} records absent from the grid: ${absent.slice(0, 10).join(", ")}`);
  console.log(
    `ok ${src.id}: ${src.edition}, ${src.period.first}-${src.period.latest}, published ${src.published}, ` +
      `${recs.length} records, ${recs.length - missing} with a value, ${missing} ikke offentliggjort, sample=${src.sample}`,
  );
}
for (const g of groups) {
  assert.ok(g.official && g.official.sheet && g.official.title, `${g.slug}: official mapping`);
  assert.equal(typeof g.showNote, "boolean", `${g.slug}: showNote is a boolean`);
}
console.log(`ok specialties.json: ${groups.length} groups, each traceable to one official label; 0 unmapped labels.`);
