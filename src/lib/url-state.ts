// Treatment and region live in the URL hash only (never sent to a server, never stored).
export type ToolState = { group: string; region: string };

/**
 * True when the hash carries tool state. In-page anchors (`#speciallaeger`, the skip link's `#indhold`) do not, and
 * must leave the reader's choices alone (v2 r2: they used to reset the tool to the defaults).
 */
export function isToolHash(hash: string): boolean {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  return p.has("behandling") || p.has("region");
}

export function parseHash(hash: string, groups: string[], regions: string[], fallback: ToolState): ToolState {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  // Slugs are lower case; a hand-typed or shouted link still finds its treatment.
  const g = p.get("behandling")?.toLowerCase();
  const r = p.get("region")?.toLowerCase();
  return {
    group: g && groups.includes(g) ? g : fallback.group,
    region: r && regions.includes(r) ? r : fallback.region,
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
