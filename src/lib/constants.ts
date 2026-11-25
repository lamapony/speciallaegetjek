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

// The next planned edition is no longer a constant here: the fetcher reads it from the release calendar with the data
// (data/manifest.json `nextRelease`, funnel pass 24.11.2026 a). /metode prints it in the source table.

/**
 * BEK nr 605 af 04/06/2024 § 7 (gældende on the verified date). Sygesikringsgruppe 1 only.
 * Stk. 1 is the rule (referral from the GP), "subject to stk. 2-4"; stk. 2 lists the exceptions shown here. Stk. 3-4 are
 * not paraphrased, so the remaining specialties are labelled "som udgangspunkt" and the order is linked.
 */
export const REFERRAL: Constant<{ withoutReferral: string[]; withReferral: string }> = {
  value: {
    withoutReferral: ["Øjenlæge", "Ørelæge", "Gynækolog ved svangerskabsafbrydelse inden udgangen af 12. uge"],
    withReferral: "Andre praktiserende speciallæger",
  },
  label: "Henvisning til praktiserende speciallæge (sygesikringsgruppe 1)",
  source: "Bekendtgørelse nr. 605 af 4. juni 2024, § 7",
  sourceUrl: sources.links.referralOrder,
  verifiedOn: "2026-11-18",
};

/**
 * Which region each municipality belongs to, so a reader who knows "Aalborg" but not "Region Nordjylland" can pick the
 * region on home (funnel pass 23.11.2026). From Danmarks Statistik's NUTS nomenclature (level 1 region, level 3
 * municipality; the CSV on the linked page). Christiansø is left out: DST lists it under Region Hovedstaden, but it is
 * not a municipality. 98 municipalities, in Danish alphabetical order (Æ, Ø, Å and "Aa" last). These are the five
 * regions of the publisher's figures, keyed by the region slugs in `data/`.
 */
export const MUNICIPALITIES: Constant<Record<"hovedstaden" | "midtjylland" | "nordjylland" | "sjaelland" | "syddanmark", string[]>> = {
  value: {
    hovedstaden: ["Albertslund", "Allerød", "Ballerup", "Bornholm", "Brøndby", "Dragør", "Egedal", "Fredensborg", "Frederiksberg", "Frederikssund", "Furesø", "Gentofte", "Gladsaxe", "Glostrup", "Gribskov", "Halsnæs", "Helsingør", "Herlev", "Hillerød", "Hvidovre", "Høje-Taastrup", "Hørsholm", "Ishøj", "København", "Lyngby-Taarbæk", "Rudersdal", "Rødovre", "Tårnby", "Vallensbæk"],
    midtjylland: ["Favrskov", "Hedensted", "Herning", "Holstebro", "Horsens", "Ikast-Brande", "Lemvig", "Norddjurs", "Odder", "Randers", "Ringkøbing-Skjern", "Samsø", "Silkeborg", "Skanderborg", "Skive", "Struer", "Syddjurs", "Viborg", "Aarhus"],
    nordjylland: ["Brønderslev", "Frederikshavn", "Hjørring", "Jammerbugt", "Læsø", "Mariagerfjord", "Morsø", "Rebild", "Thisted", "Vesthimmerlands", "Aalborg"],
    sjaelland: ["Faxe", "Greve", "Guldborgsund", "Holbæk", "Kalundborg", "Køge", "Lejre", "Lolland", "Næstved", "Odsherred", "Ringsted", "Roskilde", "Slagelse", "Solrød", "Sorø", "Stevns", "Vordingborg"],
    syddanmark: ["Assens", "Billund", "Esbjerg", "Fanø", "Fredericia", "Faaborg-Midtfyn", "Haderslev", "Kerteminde", "Kolding", "Langeland", "Middelfart", "Nordfyns", "Nyborg", "Odense", "Svendborg", "Sønderborg", "Tønder", "Varde", "Vejen", "Vejle", "Ærø", "Aabenraa"],
  },
  label: "Kommuner i hver region (hjælpen til at finde sin region, på forsiden og på hver behandlings sider)",
  source: "Danmarks Statistik, NUTS-nomenklaturen (regioner og kommuner)",
  sourceUrl: sources.links.dstNuts,
  verifiedOn: "2026-11-23",
};

/**
 * Udvidet frit sygehusvalg: the deadline after which a referred patient may choose a private hospital with a regional
 * agreement (aftalesygehus). The ministry's page (skim.dk, Sundheds- og Kirkeministeriet), verified 23.11.2026: "Skal
 * patienten vente mere end 30 dage på udredning eller behandling, kan patienten vælge et privat tilbud", and for somatic
 * treatment the deadline "igen er 30 dage" for patients referred and assessed from 1 January 2025 (it was 2 months from
 * 1 June 2023 to 31 December 2024). The borger.dk page still describes that ended 2-month period, so the ministry page is
 * the source. See docs/DATA.md "Udvidet frit sygehusvalg" (funnel pass 23.11.2026 c).
 */
export const EXTENDED_CHOICE_DAYS: Constant<number> = {
  value: 30,
  label: "Udvidet frit sygehusvalg: fristen for udredning og behandling er 30 dage",
  source: "Sundheds- og Kirkeministeriet, Ret til hurtig udredning, frit sygehusvalg og udvidet frit sygehusvalg",
  sourceUrl: sources.links.extendedHospitalChoice,
  verifiedOn: "2026-11-23",
};

/**
 * Børne- og ungdomspsykiatri has its own deadlines since 1 January 2026. Lov nr. 1762 af 29. december 2025 (Lovtidende A,
 * "Samlet patientrettighed for børn og unge, der er henvist til udredning i psykiatrien", read 24.11.2026) takes these
 * referrals out of the general udredningsret (§ 82 b, stk. 1) and adds § 82 b, stk. 3: the region "påbegynder ...
 * udredning inden for 1 måned efter henvisningen og yder endelig udredning og påbegynder behandling inden for 2 måneder
 * efter henvisningen", and § 87, stk. 6: the person may choose an aftalesygehus "hvis regionsrådet i bopælsregionen ikke
 * inden for 1 måned kan påbegynde udredning, eller hvis regionsrådet ikke inden for 2 måneder kan tilbyde personen
 * endelig udredning og påbegynde behandling". § 2: in force 1 January 2026, not for referrals received before. So the
 * 30-day sentence of `EXTENDED_CHOICE_DAYS` is wrong for this group (funnel pass 24.11.2026 e). See docs/DATA.md.
 */
export const CHILD_PSYCH_DEADLINES: Constant<{ group: string; startMonths: number; treatMonths: number; referredFrom: string }> = {
  value: { group: "boerne-og-ungdomspsykiatri", startMonths: 1, treatMonths: 2, referredFrom: "2026-01-01" },
  label: "Børne- og ungdomspsykiatri: udredningen begynder inden for 1 måned, endelig udredning og behandling inden for 2 måneder efter henvisningen",
  source: "Lov nr. 1762 af 29. december 2025 om ændring af sundhedsloven, § 82 b, stk. 3, og § 87, stk. 6",
  sourceUrl: sources.links.childPsychRight,
  verifiedOn: "2026-11-24",
};

/**
 * What to type in Mit Sygehusvalg's search for a treatment group, so the next step's link leads to the hospitals' waits
 * for the same treatment (funnel pass 23.11.2026 n). Mit Sygehusvalg has no address per treatment (a jQuery step guide
 * on one page), so the page can only name the entry. The names are its own, from the treatment list behind its search
 * (eSundhed, 332 entries) and checked in its search box on the verified date: "Kunstig hofte", "Kunstigt knæ" and
 * "Meniskoperation" find themselves; "Galdestensoperation" and "Brokoperation", as our list names them, find nothing;
 * "brok" suggests only "Brok - børn", "Brok i mellemgulvet" and three "Brok i skedevæg", never the types below. Groups
 * that are a mix of many treatments (somatik, psykiatri, alle operationer, knogler, muskler og led) have no entry.
 * Several names = Mit Sygehusvalg splits the group by type, and the page says "fx": brok has "Lyskebrok", "Navlebrok",
 * "Bugvægsbrok", "Lårbrok" and more there; two names keep the line to one line in the 20rem side column, where a second
 * line pushed T6's "Galdestensoperation" below the 900 px fold on the brok region pages.
 */
export const MSV_SEARCH_TERMS: Constant<Record<string, string[]>> = {
  value: {
    "kunstig-hofte": ["Kunstig hofte"],
    "kunstigt-knae": ["Kunstigt knæ"],
    brok: ["Lyskebrok", "Navlebrok"],
    galdesten: ["Galdesten"],
    menisk: ["Meniskoperation"],
  },
  label: "Søgeord i Mit Sygehusvalg for kunstig hofte, kunstigt knæ, brok, galdesten og menisk",
  source: "Sundhedsdatastyrelsen, Mit Sygehusvalg på eSundhed, listen over undersøgelser og behandlinger",
  sourceUrl: sources.links.mitSygehusvalg,
  verifiedOn: "2026-11-23",
};

/**
 * What "Operationer på knogler, muskler og led" (operationskapitel KN, "Operationer på bevægeapparatet") covers: its
 * eight subchapters, in the classification's words (Klassifikation af operationer, kapitel N, KNA-KNH, read 24.11.2026).
 * Home's "Hvis din behandling ikke står på listen" names this group first for an operation on bones, muscles or joints:
 * it said "Alle operationer" was closest for every operation, so a reader with a shoulder or back operation was sent to
 * the mean of all surgery while a narrower group on the list held hers (funnel pass 24.11.2026 s).
 */
const KN_SUBCHAPTERS = [
  "ryg og hals",
  "skulder og overarm",
  "albue og underarm",
  "håndled og hånd",
  "bækken",
  "hofte og lår",
  "knæ og underben",
  "ankel og fod",
];
export const MUSCULOSKELETAL_REGIONS: Constant<string[]> = {
  value: KN_SUBCHAPTERS,
  label: `Operationer på knogler, muskler og led (operationskapitel KN): operationer på ${KN_SUBCHAPTERS.slice(0, -1).join(", ")} samt ${KN_SUBCHAPTERS[KN_SUBCHAPTERS.length - 1]}`,
  source: "Sundhedsdatastyrelsen, Klassifikation af operationer, kapitel N »Operationer på bevægeapparatet«",
  sourceUrl: sources.links.sksOperationClassification,
  verifiedOn: "2026-11-24",
};

/** One region's patient guidance office, as Styrelsen for Patientsikkerhed lists it. */
export type PatientGuidance = {
  /** The office's own name, as the region's page calls it. */
  office: string;
  /** Phone as printed by the source (groups of two digits); absent where the source gives none for everyone. */
  phone?: string;
  /** A phone that only some readers may use, with the condition in the source's words. */
  phoneOnly?: { phone: string; when: string };
  /** The region's own page for the office, or the overview where the region has one office per hospital. */
  url: string;
  /** The link's words where they are not the office's name (the overview link for Region Hovedstaden). */
  linkText?: string;
  /** Region Hovedstaden: no central office, a guide at each hospital. */
  perHospital?: true;
};

/**
 * The patient guidance office of each region (funnel pass 24.11.2026 q). The next step ended "Spørg din læge eller
 * regionens patientvejledning, hvis du er i tvivl om dine muligheder" with no name, number or link, so the reader in
 * doubt about the 30-day right had to search for whom to call. Styrelsen for Patientsikkerhed's "Oversigt over
 * patientvejledere" (read 24.11.2026) lists each region's office with phone and page: Region Nordjylland 97 64 80 10,
 * Region Syddanmark 76 63 14 90, Region Sjælland 70 15 50 01; Region Midtjylland asks for its contact form, and 78 41 04
 * 44 "hvis du er fritaget for digital post eller ikke har MitID"; Region Hovedstaden "Patientvejledere er placeret
 * lokalt på hvert hospital". Each number was also found on the region's own page on the same day. Hovedstaden's page
 * (regionh.dk) answers automated requests with a robot check, so its content could not be read; it links the overview,
 * which names it. Keyed by the region slugs in `data/`.
 */
export const PATIENT_GUIDANCE: Constant<Record<"hovedstaden" | "midtjylland" | "nordjylland" | "sjaelland" | "syddanmark", PatientGuidance>> = {
  value: {
    hovedstaden: {
      office: "Patientvejledningen",
      url: sources.links.patientGuidanceOverview,
      linkText: "oversigt hos Styrelsen for Patientsikkerhed",
      perHospital: true,
    },
    midtjylland: {
      office: "Patientkontoret",
      phoneOnly: { phone: "78 41 04 44", when: "Er du fritaget for digital post eller har du ikke MitID" },
      url: sources.links.patientGuidanceMidtjylland,
    },
    nordjylland: {
      office: "Patientkontoret",
      phone: "97 64 80 10",
      url: sources.links.patientGuidanceNordjylland,
    },
    sjaelland: {
      office: "Patientvejledningen",
      phone: "70 15 50 01",
      url: sources.links.patientGuidanceSjaelland,
    },
    syddanmark: {
      office: "Patientkontoret",
      phone: "76 63 14 90",
      url: sources.links.patientGuidanceSyddanmark,
    },
  },
  label: "Regionernes patientvejledning: telefon og side for hver region",
  source: "Styrelsen for Patientsikkerhed, Oversigt over patientvejledere",
  sourceUrl: sources.links.patientGuidanceOverview,
  verifiedOn: "2026-11-24",
};

export const CONSTANTS = [STALE_AFTER_DAYS, REFERRAL, MUNICIPALITIES, EXTENDED_CHOICE_DAYS, CHILD_PSYCH_DEADLINES, MSV_SEARCH_TERMS, PATIENT_GUIDANCE, MUSCULOSKELETAL_REGIONS] as const;
