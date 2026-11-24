// Shapes of public/data/waits.json (built by scripts/build-client-data.mjs from the committed data/ JSON).

export type Quarter = { code: string; label: string; start: string; end: string };
export type Region = { slug: string; name: string };
export type Group = {
  slug: string;
  label: string;
  short: string;
  seoTerm: string;
  note: string;
  /** Show `note` under the pickers on the home tool (false where it only repeats the label). */
  showNote: boolean;
  official: { sheet: string; column: string | null; label: string | null; title: string };
};
export type Source = {
  id: string;
  sample: boolean;
  publisher: string;
  site: string;
  dataset: string;
  edition: string;
  pageUrl: string;
  fileUrl?: string;
  published: string;
  fetchedAt: string;
  period: { first: string; latest: string; latestLabel: string; latestEnd: string };
  /**
   * The next planned edition, read from Sundhedsdatabankens udgivelseskalender by the fetcher (funnel pass 24.11.2026 a);
   * null when the calendar listed none after this edition. `checkedAt` is when the calendar was read.
   */
  nextRelease: { date: string; period: string | null; checkedAt: string } | null;
  /**
   * The publisher's sentence for when the wait is measured from and to, from the Excel file's "Dokumentation" text box
   * (funnel pass 24.11.2026 b); null for sample data. `data:check` asserts its key words.
   */
  measure: string | null;
  /**
   * The publisher's notes that one region's figures for the named quarters (codes like "4K21") are "påvirket af fejl og
   * mangler i registrering og indberetning" after a new patient record system (EPJ), each with its sentence as written,
   * from the Excel file's "Dokumentation" text box (funnel pass 24.11.2026 c). Empty for sample data.
   */
  registrationNotes: { region: string; quarters: string[]; text: string }[];
  /**
   * The publisher's caveat, as written, that the wait "i flere af kvartalerne kan være påvirket af sygehusenes prioritering
   * af COVID-19", from the Excel file's "Dokumentation" text box (funnel pass 24.11.2026 d). It names no quarters. Null
   * when the file has no such sentence, and for sample data.
   */
  covidNote: string | null;
  rows: { total: number; withValue: number; missing: number; perSheet: Record<string, number> };
  licence: string;
  termsUrls: string[];
};
export type ClientData = {
  sample: boolean;
  source: Source;
  regions: Region[];
  groups: Group[];
  quarters: Quarter[];
  /**
   * values[group][region][quarterIndex] = [waitDays, courses, within30]; null = not published. `within30` is the
   * publisher's count of courses in the "0-30 dage" interval (absent in older test fixtures, read as null).
   */
  values: Record<string, Record<string, [number | null, number | null, (number | null)?][]>>;
};

/** One published figure: patients living in `region` who started treatment in `quarter`. */
export type WaitRecord = {
  id: string;
  group: string;
  region: string;
  regionName: string;
  placeName: string;
  placeType: "bopaelsregion" | "hele-landet";
  quarter: string;
  periodLabel: string;
  periodEnd: string;
  waitDays: number | null;
  courses: number | null;
  /** Courses with at most 30 days' wait ("0-30 dage" in the publisher's interval sheet); null = not published. */
  within30: number | null;
  unit: "dage";
  published: string;
  url: string;
};
