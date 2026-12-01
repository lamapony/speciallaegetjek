// Coverage of the record grid: every group x region x quarter between the first and the latest quarter must have a
// record. A record with waitDays null is a published blank cell ("Ikke offentliggjort"); an absent record is a parse or
// source problem and must stop the pipeline instead of silently becoming "Ikke offentliggjort".

/** Quarter codes ("1K20") from first to latest, inclusive. */
export function quarterRange(first, latest) {
  const parse = (code) => {
    const m = /^([1-4])K(\d{2})$/.exec(String(code));
    if (!m) throw new Error(`Unexpected quarter code "${code}"`);
    return (2000 + Number(m[2])) * 4 + Number(m[1]) - 1;
  };
  // An inverted range would yield no quarters and pass every check vacuously (review of #2).
  if (parse(first) > parse(latest)) throw new Error(`Quarter range is inverted: ${first} > ${latest}`);
  const out = [];
  for (let i = parse(first); i <= parse(latest); i++) out.push(`${(i % 4) + 1}K${String(Math.floor(i / 4) % 100).padStart(2, "0")}`);
  return out;
}

/** Ids `group|region|quarter` that have no record. Pure. */
export function missingSlots({ records, groups, regions, first, latest }) {
  const ids = new Set(records.map((r) => `${r.group}|${r.region}|${r.quarter}`));
  const missing = [];
  for (const q of quarterRange(first, latest))
    for (const g of groups) for (const reg of regions) if (!ids.has(`${g}|${reg}|${q}`)) missing.push(`${g}|${reg}|${q}`);
  return missing;
}

/** Throws when a slot is repeated or absent. Never choose between conflicting source rows. */
export function assertFullCoverage(args, where = "data") {
  const seen = new Set();
  for (const r of args.records) {
    const slot = `${r.group}|${r.region}|${r.quarter}`;
    if (seen.has(slot)) throw new Error(`${where}: duplicate record for grid slot ${slot}`);
    seen.add(slot);
  }
  const missing = missingSlots(args);
  if (missing.length)
    throw new Error(
      `${where}: ${missing.length} record(s) absent from the grid (not blank cells): ${missing.slice(0, 10).join(", ")}${missing.length > 10 ? ", ..." : ""}`,
    );
}
