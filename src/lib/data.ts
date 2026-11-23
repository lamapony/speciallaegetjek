import raw from "../../public/data/waits.json";
import type { ClientData, Group, WaitRecord } from "./types";

export const DATA = raw as unknown as ClientData;

export function makeRecord(data: ClientData, group: string, region: string, qi: number): WaitRecord {
  const q = data.quarters[qi];
  const reg = data.regions.find((r) => r.slug === region);
  if (!q || !reg) throw new Error(`Unknown quarter ${qi} or region ${region}`);
  const cell = data.values[group]?.[region]?.[qi] ?? [null, null];
  const national = region === "hele-landet";
  return {
    id: `${group}|${region}|${q.code}`,
    group,
    region,
    regionName: reg.name,
    placeName: national ? "Hele landet" : `Patienter bosat i ${reg.name}`,
    placeType: national ? "hele-landet" : "bopaelsregion",
    quarter: q.code,
    periodLabel: q.label,
    periodEnd: q.end,
    waitDays: cell[0],
    courses: cell[1],
    within30: cell[2] ?? null,
    unit: "dage",
    published: data.source.published,
    url: data.source.pageUrl,
  };
}

export const latestIndex = (data: ClientData = DATA) => data.quarters.length - 1;
export const placeRegions = (data: ClientData = DATA) => data.regions.filter((r) => r.slug !== "hele-landet");
export const findGroup = (slug: string, data: ClientData = DATA): Group | undefined => data.groups.find((g) => g.slug === slug);
export const findRegion = (slug: string, data: ClientData = DATA) => data.regions.find((r) => r.slug === slug);

/** Latest-quarter records for every place (the five regions) in one group. */
export function latestRecords(group: string, data: ClientData = DATA): WaitRecord[] {
  return placeRegions(data).map((r) => makeRecord(data, group, r.slug, latestIndex(data)));
}

export function nationalRecord(group: string, data: ClientData = DATA, qi = latestIndex(data)): WaitRecord {
  return makeRecord(data, group, "hele-landet", qi);
}

/** The last `n` quarters for one group and region, newest first. */
export function history(group: string, region: string, n = 8, data: ClientData = DATA): WaitRecord[] {
  const last = latestIndex(data);
  return Array.from({ length: Math.min(n, last + 1) }, (_, i) => makeRecord(data, group, region, last - i));
}

/**
 * The same quarter one year before the latest (2K26 -> 2K25) for one group and place, or null when the data does not
 * reach that far back. The same quarter, not the previous one, so a quarter with the summer or Christmas holidays is
 * compared with the same holidays, not with a quarter without them (funnel pass 23.11.2026 b).
 */
export function yearBefore(group: string, region: string, data: ClientData = DATA): WaitRecord | null {
  const latest = data.quarters[latestIndex(data)];
  const m = /^([1-4])K(\d{2})$/.exec(latest?.code ?? "");
  if (!m) return null;
  const code = `${m[1]}K${String(Number(m[2]) - 1).padStart(2, "0")}`;
  const qi = data.quarters.findIndex((q) => q.code === code);
  return qi < 0 ? null : makeRecord(data, group, region, qi);
}
