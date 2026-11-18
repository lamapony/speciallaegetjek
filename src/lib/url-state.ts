// Treatment and region live in the URL hash only (never sent to a server, never stored).
export type ToolState = { group: string; region: string };

export function parseHash(hash: string, groups: string[], regions: string[], fallback: ToolState): ToolState {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const g = p.get("behandling");
  const r = p.get("region");
  return {
    group: g && groups.includes(g) ? g : fallback.group,
    region: r && regions.includes(r) ? r : fallback.region,
  };
}

export function toHash({ group, region }: ToolState): string {
  return `#behandling=${encodeURIComponent(group)}&region=${encodeURIComponent(region)}`;
}
