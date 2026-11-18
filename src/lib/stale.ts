import { STALE_AFTER_DAYS } from "./constants";

const DAY_MS = 86_400_000;

/** True when the figure's period ended more than `thresholdDays` before `now`. */
export function isStale(periodEnd: string, now: Date, thresholdDays: number = STALE_AFTER_DAYS.value): boolean {
  const end = Date.parse(`${periodEnd}T23:59:59Z`);
  if (Number.isNaN(end)) throw new Error(`Bad period end: ${periodEnd}`);
  return now.getTime() - end > thresholdDays * DAY_MS;
}
