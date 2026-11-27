import { MUNICIPALITIES } from "./constants";
import type { ClientData, Group, Region } from "./types";

/**
 * A result-page address that is almost right (funnel pass 23.11.2026 e). A link pasted into an SMS or a post can
 * pick up the full stop after it (`/speciale/kunstig-hofte/syddanmark.`), a hand-typed one carries "æ" or the word
 * "Region" (`/speciale/brok/Region-Sjælland`), and a reader who knows the town but not the region types the town
 * (`/speciale/kunstig-hofte/aalborg`). All of these used to land on the plain 404, with the treatment and the region
 * thrown away. The 404 now reads its own path and names the page the reader most likely meant.
 */
export type NearMiss = {
  group: Group;
  /** The region the path names, or undefined when it names none we know (then the treatment page is the answer). */
  region?: Region;
  /** The municipality the path named instead of a region, as written in the municipality list. */
  municipality?: string;
};

/** Lower case, æ/ø/å spelled as in the slugs, punctuation and spaces folded into single dashes. */
export function normalise(segment: string): string {
  let s = segment;
  try {
    s = decodeURIComponent(s);
  } catch {}
  return s
    .toLowerCase()
    .replace(/\.html?$/, "")
    .replace(/æ/g, "ae")
    .replace(/ø/g, "oe")
    .replace(/å/g, "aa")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function findGroupLoose(segment: string, data: ClientData): Group | undefined {
  const s = normalise(segment);
  if (!s) return undefined;
  return data.groups.find((g) => [g.slug, normalise(g.label), normalise(g.short)].includes(s));
}

function findRegionLoose(segment: string, data: ClientData): { region?: Region; municipality?: string } {
  const s = normalise(segment).replace(/^region-/, "");
  if (!s) return {};
  const region = data.regions.find((r) => r.slug === s);
  if (region) return { region };
  for (const [slug, names] of Object.entries(MUNICIPALITIES.value)) {
    const municipality = names.find((n) => normalise(n) === s);
    const found = municipality && data.regions.find((r) => r.slug === slug);
    if (found) return { region: found, municipality };
  }
  return {};
}

/**
 * The page a `/speciale/...` path that does not exist most likely meant, or null when the treatment cannot be read
 * from it. Only exact matches after normalising: no guessing between two treatments, so the suggestion is never wrong
 * about what the reader asked for. "Hele landet" in the region slot means the treatment page.
 */
export function nearMiss(pathname: string, data: ClientData): NearMiss | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length < 2 || normalise(parts[0]) !== "speciale") return null;
  const group = findGroupLoose(parts[1], data);
  if (!group) return null;
  const { region, municipality } = parts[2] ? findRegionLoose(parts[2], data) : {};
  if (!region || region.slug === "hele-landet") return { group };
  return { group, region, municipality };
}

/**
 * The same folding for home's address (funnel pass 24.11.2026 o): `/#behandling=kunstig-hofte&region=nordjylland.`, as a
 * message can hand it on, used to open home on "Hele landet" without a word. A value that names nothing stays
 * unread, so home falls back for that field only, as before.
 */
export function looseSlugs(data: ClientData) {
  return {
    group: (value: string) => findGroupLoose(value, data)?.slug,
    region: (value: string) => findRegionLoose(value, data).region?.slug,
  };
}
