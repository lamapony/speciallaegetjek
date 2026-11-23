// Danish formatting. Missing values are always words, never 0.

export const NOT_PUBLISHED = "Ikke offentliggjort";

const MONTHS = ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"];

/** 1234 -> "1.234" (Danish thousands separator, no locale data needed). */
export function formatNumber(n: number): string {
  const [int, dec] = String(n).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return dec ? `${grouped},${dec}` : grouped;
}

/** Waiting time in days exactly as published: 1 -> "1 dag", 29 -> "29 dage", null -> "Ikke offentliggjort". */
export function formatDays(days: number | null): string {
  if (days === null || !Number.isFinite(days)) return NOT_PUBLISHED;
  return `${formatNumber(days)} ${days === 1 ? "dag" : "dage"}`;
}

/** Weeks as published by sources that use weeks (e.g. Mit Sygehusvalg): 1 -> "1 uge", 7 -> "7 uger". */
export function formatWeeks(weeks: number | null): string {
  if (weeks === null || !Number.isFinite(weeks)) return NOT_PUBLISHED;
  return `${formatNumber(weeks)} ${weeks === 1 ? "uge" : "uger"}`;
}

/** "2026-09-11" -> "11. september 2026". Throws on anything that is not an ISO date. */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) throw new Error(`Not an ISO date: ${iso}`);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) throw new Error(`Not an ISO date: ${iso}`);
  return `${day}. ${MONTHS[month - 1]} ${m[1]}`;
}

const SHORT = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "aug.", "sep.", "okt.", "nov.", "dec."];

/** "2026-09-11" -> "11. sep. 2026" (for dense rows). */
export function formatDateShort(iso: string): string {
  const [day, month, year] = formatDate(iso).split(" ");
  return `${day} ${SHORT[MONTHS.indexOf(month)]} ${year}`;
}

/**
 * "2026-11-18T14:03:33.931Z" -> "18. november 2026 kl. 15.03", in Danish time (summer time included), because the
 * reader is Danish and "UTC" is not plain Danish (round 3). Runs at build time, so the build's ICU does the zone maths.
 */
export function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) throw new Error(`Not a timestamp: ${iso}`);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Copenhagen", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  return `${formatDate(`${parts.year}-${parts.month}-${parts.day}`)} kl. ${parts.hour}.${parts.minute}`;
}

/**
 * Share of courses as a whole percent with a no-break space: 274 of 761 -> "36 %". Null when either count is missing
 * or there are no courses (never "0 %" for a missing count). A share that is not 0 never rounds to "0 %" ("under 1 %"),
 * and one that is not all never rounds to "100 %" ("over 99 %"), so the words never overstate the published counts.
 */
export function formatShare(part: number | null, whole: number | null): string | null {
  if (part === null || whole === null || !Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0 || part < 0 || part > whole) return null;
  const pct = Math.round((part / whole) * 100);
  if (part > 0 && pct === 0) return "under 1 %";
  if (part < whole && pct === 100) return "over 99 %";
  return `${pct} %`;
}
