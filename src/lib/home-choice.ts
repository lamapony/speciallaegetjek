/**
 * The treatment chosen on home, for blocks outside the home tool that follow it (funnel pass 24.11.2026 l: the name to
 * search for in Mit Sygehusvalg under the next step's link). The tool owns the state and publishes it here; readers
 * subscribe with `useSyncExternalStore`. Nothing is stored beyond the open page: no storage, no request.
 *
 * Before the tool has started (and in the static HTML) the value is `null`, which renders as the default choice, so
 * the server markup and the first client render agree.
 */
let group: string | null = null;
const listeners = new Set<() => void>();

export function publishHomeGroup(next: string): void {
  if (next === group) return;
  group = next;
  listeners.forEach((l) => l());
}

export function subscribeHomeGroup(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getHomeGroup(): string | null {
  return group;
}

export function getServerHomeGroup(): string | null {
  return null;
}

/**
 * The region chosen on home, for the next step's patient guidance line (funnel pass 24.11.2026 q), published the same way
 * as the treatment. `null` before the tool starts and in the static HTML, where the line links the overview of all five.
 */
let region: string | null = null;
const regionListeners = new Set<() => void>();

export function publishHomeRegion(next: string): void {
  if (next === region) return;
  region = next;
  regionListeners.forEach((l) => l());
}

export function subscribeHomeRegion(listener: () => void): () => void {
  regionListeners.add(listener);
  return () => {
    regionListeners.delete(listener);
  };
}

export function getHomeRegion(): string | null {
  return region;
}

export function getServerHomeRegion(): string | null {
  return null;
}
