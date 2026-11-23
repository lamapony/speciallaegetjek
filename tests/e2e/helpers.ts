import { readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../..");
export const readJson = (f: string) => JSON.parse(readFileSync(path.join(root, f), "utf8"));

export type Rec = {
  id: string; group: string; region: string; regionName: string; quarter: string; periodLabel: string;
  waitDays: number | null; courses: number | null; within30?: number | null; published: string; url: string; placeType: string;
};
export const waits: { latestQuarter: string; records: Rec[] } = readJson("data/waits.json");
export const manifest = readJson("data/manifest.json");
export const groups: { slug: string; label: string }[] = readJson("data/specialties.json").groups;
export const REGIONS = ["hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"];
export const byId = new Map(waits.records.map((r) => [r.id, r]));

const MONTHS = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];
/** Independent re-implementation, so the test does not trust the app's formatter. */
export const daDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${MONTHS[m - 1]} ${y}`;
};
const SHORT = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];
export const daDateShort = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${SHORT[m - 1]} ${y}`;
};
export const daDays = (n: number) => `${n} ${n === 1 ? "dag" : "dage"}`;

/** The edition date printed in every source line ("Udgivet {dato}"). */
export const sourcePublished: string = manifest.sources[0].published;
