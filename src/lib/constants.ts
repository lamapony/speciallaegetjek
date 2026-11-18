// Every constant that is not in the fetched data lives here, with its source and the date it was checked.
// The method page (/metode) lists them.
import sources from "../../config/sources.json";

/** Canonical origin. Set NEXT_PUBLIC_SITE_URL to a real domain to allow indexing; default stays noindex. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://speciallaegetjek.pages.dev").replace(/\/$/, "");
export const INDEXABLE = !/\.pages\.dev$/.test(new URL(SITE_URL).hostname);

export const LINKS = sources.links;

export type Constant<T> = { value: T; label: string; source: string; sourceUrl: string; verifiedOn: string; note?: string };

/** Own threshold, not a statutory value: see docs/DATA.md "Units, dates and stale flag". */
export const STALE_AFTER_DAYS: Constant<number> = {
  value: 200,
  label: "Tal markeres som ældre, når kvartalet sluttede for mere end 200 dage siden",
  source: "Egen tærskel ud fra udgivelsesrytmen i Sundhedsdatabankens udgivelseskalender (kvartalsvis, ca. 73 dage efter kvartalets slutning)",
  sourceUrl: sources.links.releaseCalendar,
  verifiedOn: "2026-11-18",
};

export const NEXT_RELEASE: Constant<string> = {
  value: "2026-12-11",
  label: "Næste planlagte udgivelse: Ventetid til behandling på sygehus, 3. kvartal 2026",
  source: "Sundhedsdatabanken, udgivelseskalender",
  sourceUrl: sources.links.releaseCalendar,
  verifiedOn: "2026-11-18",
};

/** BEK nr 605 af 04/06/2024 § 7, stk. 1-2 (gældende on the verified date). Sygesikringsgruppe 1 only. */
export const REFERRAL: Constant<{ withoutReferral: string[]; withReferral: string }> = {
  value: {
    withoutReferral: ["Øjenlæge", "Ørelæge"],
    withReferral: "Øvrige praktiserende speciallæger",
  },
  label: "Henvisning til praktiserende speciallæge (sygesikringsgruppe 1)",
  source: "Bekendtgørelse nr. 605 af 4. juni 2024, § 7, stk. 1-2",
  sourceUrl: sources.links.referralOrder,
  verifiedOn: "2026-11-18",
  note: "Undtagelsen gælder også gynækolog ved svangerskabsafbrydelse inden udgangen af 12. uge.",
};

export const CONSTANTS = [STALE_AFTER_DAYS, NEXT_RELEASE, REFERRAL] as const;
