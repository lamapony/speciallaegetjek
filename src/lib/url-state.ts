// Treatment and region live in the URL hash only (never sent to a server, never stored).
export type ToolState = { group: string; region: string };

/**
 * True when the hash carries tool state. In-page anchors (`#speciallaeger`, the skip link's `#indhold`) do not, and
 * must leave the reader's choices alone (v2 r2: they used to reset the tool to the defaults).
 */
export function isToolHash(hash: string): boolean {
  const p = params(hash);
  return p.has("behandling") || p.has("region");
}

/**
 * The hash's fields. An email or a web page's source can hand on a copied `&` as `&amp;`, which split
 * `&amp;region=nordjylland` into a field named "amp;region" and lost the region (funnel pass 24.11.2026 o).
 */
function params(hash: string): URLSearchParams {
  return new URLSearchParams(hash.replace(/^#/, "").replace(/&amp;/gi, "&"));
}

/**
 * Reads a value that is not a slug as the slug it most likely meant, or undefined. Home passes the 404's folding
 * (`looseSlugs` in `near-miss.ts`): a full stop or bracket a message added, "æ", "Region", a label, a municipality.
 */
export type LooseSlugs = { group: (value: string) => string | undefined; region: (value: string) => string | undefined };

export function parseHash(hash: string, groups: string[], regions: string[], fallback: ToolState, loose?: LooseSlugs): ToolState {
  const p = params(hash);
  // Slugs are lower case; a hand-typed or shouted link still finds its treatment.
  const g = p.get("behandling")?.toLowerCase();
  const r = p.get("region")?.toLowerCase();
  const pick = (v: string | undefined, known: string[], read: ((v: string) => string | undefined) | undefined, otherwise: string) => {
    if (!v) return otherwise;
    if (known.includes(v)) return v;
    const meant = read?.(v);
    return meant && known.includes(meant) ? meant : otherwise;
  };
  return {
    group: pick(g, groups, loose?.group, fallback.group),
    region: pick(r, regions, loose?.region, fallback.region),
  };
}

export function toHash({ group, region }: ToolState): string {
  return `#behandling=${encodeURIComponent(group)}&region=${encodeURIComponent(region)}`;
}

/**
 * The way back to home from a result page, carrying that page's choice in the hash: home opens on the same treatment
 * (and region), so the reader changes one picker instead of picking both again (funnel pass 23.11.2026 d). Without a
 * region, home keeps its own default region. Like every tool hash it never reaches the server and is never stored.
 */
export function homeHref({ group, region }: { group: string; region?: string }): string {
  const p = new URLSearchParams({ behandling: group });
  if (region) p.set("region", region);
  return `/#${p.toString()}`;
}
