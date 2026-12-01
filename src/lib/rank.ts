import type { WaitRecord } from "./types";

export type Ranked = { record: WaitRecord; rank: number | null };

const byName = (a: WaitRecord, b: WaitRecord) => a.regionName.localeCompare(b.regionName, "da") || a.id.localeCompare(b.id);

/**
 * Shortest published wait first. Ties share a rank (1, 1, 3) and are ordered by region name, then id, so the order
 * is stable. Records without a published figure are never ranked: they come last with rank null.
 */
export function rankRecords(records: WaitRecord[]): Ranked[] {
  const present = records.filter((r) => r.waitDays !== null).sort((a, b) => a.waitDays! - b.waitDays! || byName(a, b));
  const missing = records.filter((r) => r.waitDays === null).sort(byName);
  const ranked: Ranked[] = [];
  present.forEach((record, i) => {
    const prev = ranked[i - 1];
    const rank = prev && prev.record.waitDays === record.waitDays ? prev.rank : i + 1;
    ranked.push({ record, rank });
  });
  return [...ranked, ...missing.map((record) => ({ record, rank: null }))];
}

/** Places for one group; "hele-landet" means all regions. The national row is never a place. */
export function filterRecords(records: WaitRecord[], { group, region }: { group: string; region: string }): WaitRecord[] {
  return records.filter((r) => r.group === group && r.placeType !== "hele-landet" && (region === "hele-landet" || r.region === region));
}

export type Spread = { n: number; shortest: WaitRecord | null; longest: WaitRecord | null; median: number | null };

/** Shortest, longest and median of the published regional figures. The median is our own calculation (labelled as such). */
export function spread(records: WaitRecord[]): Spread {
  const ranked = rankRecords(records).filter((r) => r.rank !== null).map((r) => r.record);
  const n = ranked.length;
  if (!n) return { n, shortest: null, longest: null, median: null };
  const vals = ranked.map((r) => r.waitDays!);
  const median = n % 2 ? vals[(n - 1) / 2] : (vals[n / 2 - 1] + vals[n / 2]) / 2;
  return { n, shortest: ranked[0], longest: ranked[n - 1], median };
}
