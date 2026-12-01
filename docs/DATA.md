# Data sources and decision

Research date: **18 November 2026**. Every fact below marked "live" was fetched by this track on that date with an
identifying user agent (`speciallaegetjek-research/0.1`), no login, no forms, no API keys, no disallowed paths.
The prep note `grok-prep/out/sl-data.md` was used as a lead list only; where this track checked a claim, the result
is recorded here and differences are listed in `docs/STATUS.md`.

All source URLs used by the code are in one file: [`config/sources.json`](../config/sources.json).

Each treatment group × home region × quarter must have exactly one record. The fetcher, committed-data check and
client-data build reject duplicate slots, even when both rows have identical values or one is blank. They report the
slot instead of letting the later row replace the earlier figure. Published blank cells remain `null`; missing rows
also stop the pipeline. This guard changes no published figures.

## Summary

| # | Candidate | What a row is | Machine-readable? | Terms allow reuse? | Decision |
|---|---|---|---|---|---|
| A | **Sundhedsdatabanken: Ventetid til behandling på sygehus** (Excel) | Bopælsregion × quarter × treatment group: number of courses and **mean realised wait in days** | Yes: official Excel file linked from the publication page | Yes (see quotes) | **Used** (the only fetched source) |
| B | Mit Sygehusvalg (eSundhed): expected waits per hospital/clinic | Hospital or clinic × examination/treatment: **expected weeks**, update date | No documented export or API; interactive Ajax tool only | Terms allow citing content, do not address automated collection | **Not used** (no documented export; internal endpoints are off limits) |
| C | sundhed.dk Find behandler: practising specialists' declared waits | Practice × first non-acute visit: weeks | No: Angular shell, data behind `/api/` | `robots.txt` disallows `/api/`; no terms page found that allows automated reuse | **Not used** |
| D | Min Læge app, Find speciallæge | Same data as C, in an app | No | No public terms for reuse | **Not used** |
| E | Danske Patienter, "Tal og data om ventetider 2026" (PDF) | Regional means of Find behandler, week 11 2026 | PDF only, one-off snapshot | Not an official publisher of waits; læger.dk/third-party | **Not used** |
| F | Sundhedsdatabanken: Praktiserende speciallæger (Excel) | Region/kommune × hovedspeciale: capacities and ydernumre | Yes | Yes | **Not used** in the MVP: no wait column (supply, not waits) |

The tool therefore shows **realised mean waits for hospital treatment, by the patient's home region**, for 10
treatment groups. It does **not** show waits for a specific hospital or practice, because no allowed source publishes
them. Practising specialists are an explained "kommer senere" block with links to the official lookups.

## A. Sundhedsdatabanken, "Ventetid til behandling på sygehus" (used)

- Publication page (live, HTTP 200): <https://sundhedsdatabank.dk/behandling-og-pleje/ventetid-menu/ventetid-til-behandling>.
  Page text: "Publikationen indeholder opgørelser for ventetid til behandling på sygehus fra 2020 og frem." Edition
  linked on 18 Nov 2026: "Ventetid til behandling 2 kvartal 2026".
- Excel file (live, HTTP 200, 377,693 bytes, `Last-Modified: Fri, 11 Sep 2026 07:57:18 GMT`):
  `https://cdn1.gopublic.dk/sundhedsdatastyrelsen/Media/639247081818151705/ventetid-til-behandling-paa-sygehus-udgivet-september-2026.xlsx`.
  The fetcher does **not** hard-code this URL: it reads the publication page and follows the `.xlsx` link it finds, so a
  new quarter is picked up automatically. The file host must start with `https://cdn1.gopublic.dk/sundhedsdatastyrelsen/`.
- PDF of the same edition (live, HTTP 200), dated "11. september 2026", read for definitions only (not fetched by the pipeline):
  - Title: "Ventetid til behandling (inkl. forløb med 0 dages ventetid), efter region og somatik/psykiatri (børn og unge hhv. voksne)".
  - "Kilde: Landspatientregisteret pr. 10. august 2026 og CPR, Sundhedsdatastyrelsen."
  - "**Region er patientens bopælsregion ved start af behandling.** Børne og unge er 0-18-årige, mens voksne er 19+ årige."
  - "Anm.: Opgørelsen er baseret på et indberetningsområde for regionerne, som fortsat er under validering og ensretning.
    [...] der er konstateret en varierende registreringspraksis på tværs af regioner, hvad angår forløb med 0 dages
    ventetid til behandling, dvs. typisk patienter som udredes og påbegynder behandling samme dag. Den varierende
    registreringspraksis påvirker de opgjorte ventetider, og sammenligning af ventetider over tid såvel som regionale
    sammenligninger skal derfor foretages med ekstra varsomhed." (full sentence re-read in the live PDF
    `ventetid_beh_2k26.pdf` on 22 Nov 2026; the result notes quote "typisk patienter som udredes ...")
  - The PDF has no definition of when the wait starts. The Excel file's "Dokumentation" sheet does, as a text box (not
    cells), re-read in the edition of 11.09.2026 on 24 Nov 2026 (funnel pass 24.11.2026 b):
    - "Ventetiden måles fra patienten er endeligt udredt på sygehus til behandling påbegyndes. NB: Dette kan potentielt
      omfatte patientens betænkningstid [...]"
    - "Såfremt patientens udredning ikke er foregået på sygehus, løber ventetiden fra, at patientens henvisning til
      behandling er modtaget på sygehus, til behandling påbegyndes."
    - "Der fratrækkes perioder, hvor patienten er ikke-ventende grundet patientens eget ønske (f.eks. pga. ferie) eller
      kliniske forhold."
    - "Indikatorerne omfatter antal venteforløb afsluttet i det pågældende kvartal, dog ekskl. forløb over 730
      kalenderdage (2 år)." and "Desuden skal der være tale om et planlagt (ikke-akut) og offentligt finansieret
      behandlingsforløb."
    The fetcher reads these five sentences from the drawings (`drawingText` in `scripts/xlsx.mjs`, `findDefinition` in
    `scripts/fetch-waits.mjs`) into `definition` in `data/manifest.json`; `data:check` asserts their key words
    ("endeligt udredt", "henvisning til behandling er modtaget på sygehus", "eget ønske", "730 kalenderdage", "planlagt
    (ikke-akut)"). The client data carries `measure`, quoted on `/metode`. The pages say it in plain Danish: "fra endt
    udredning til behandling" under the figure, "tiden fra henvisning til endt udredning er ikke med" in the result note.
    The same sheet notes registration errors after new EPJ systems: "Efter overgang til ny elektronisk patientjournal
    (EPJ) i Region Nordjylland (ultimo marts 2022), er tallene for Region Nordjylland for særligt 2.-4. kvartal 2022
    væsentligt påvirket af fejl og mangler i registrering og indberetning." and the same for Region Syddanmark (primo
    oktober 2021), "4. kvartal 2021 og hele 2022". The fetcher reads every sentence that starts "Efter overgang til ny
    elektronisk patientjournal" (`findRegistrationNotes`) into `registrationNotes` in `data/manifest.json`, with the
    one region it names and the quarters it names as codes; `data:check` stops the refresh when a note names no single
    region, no quarter, or no longer says "fejl og mangler". The region pages mark those cells "Påvirket af fejl" and
    quote the sentence under the table; `/metode` quotes both (funnel pass 24.11.2026 c). The national figures for
    those quarters are not marked: the publisher does not mark them. The note on Region Nordjylland's 3. kvartal 2023
    describes an error corrected on 22.03.2024 and is not read.
    Under "Forbehold ved fortolkning" the same sheet says: "Der gøres desuden opmærksom på, ventetiden i flere af
    kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19." It names no quarters. The fetcher reads the
    sentence that mentions COVID (`findCovidNote`) into `covidNote` in `data/manifest.json` (null when the file has
    none); `data:check` stops a note that no longer names COVID-19 and the quarters. Every history with "Ældre
    kvartaler" quotes it once inside that disclosure, and `/metode` quotes it; no cell is marked (funnel pass
    24.11.2026 d).
  - The PDF's Q2 2026 figures match the Excel rows the fetcher reads (e.g. somatik, Hele landet: 154.417 forløb, 29 dage;
    psykiatri børn og unge, Hele landet: 3.823 forløb, 42 dage).
- Sheets read: `Data - somatik` (`Aar, Kvartal, Region, ANTAL, Gns_ventetid`), `Data - psykiatri`
  (`Aar, Kvartal, Region, Aldersgruppe, antal_ny, Gns_ventetid_ny`), `Data - kirurgi (kap) `
  (`Aar, Kvartal, REGION, Operationskapitel, Antal, Gns_ventetid`), `Data - kirurgi (grp)`
  (`Aar, Kvartal, REGION, Operationsgruppe, Antal, Gns_ventetid`). Quarters `1K20` to `2K26`. Regions: Hele landet and the
  five regions.
- Interval sheets, read since the funnel pass of 23.11.2026 (k): `Data - somatik, interval`
  (`Aar, Kvartal, Region, antal_dage_interval, Antal`), `Data - psykiatri, interval`
  (`Aar, Kvartal, Region, Aldersgruppe, antal_dage_interval, antal_ny`), `Data - kirurgi (kap), interal` (the publisher's
  spelling; `interval` is accepted too) and `Data - kirurgi (grp), interval` (`Aar, Kvartal, REGION, <dimension>,
  antal_dage_interval, Antal`). Intervals: `0-30 dage`, `31-60 dage`, `61-90 dage`, `90+ dage`. Only the `0-30 dage` count
  is stored, as `within30` on each record, and only when the row's published interval counts add up to its course count
  (the publisher leaves out an interval row with no courses: three `90+ dage` rows in the edition of 11.09.2026, e.g.
  Menisk, Region Nordjylland, 2K26: 75 + 16 + 2 = 93 forløb). Checked on that edition: every one of the 1,452 rows with
  a mean has interval counts that add up exactly to its »Antal«; 108 rows without a mean have none. A missing `0-30 dage`
  cell stays `null`, never 0.
- The pages print the share `within30 / courses` as a whole percent ("Højst 30 dages ventetid: 36 % af forløbene").
  It is a processed figure, so every block that prints it says "Kilde: Egne beregninger baseret på tal fra
  Sundhedsdatastyrelsen" (the terms: "viderebearbejdede tal skal markeres"), and `/metode` explains it. It is not the
  30-day right of udvidet frit sygehusvalg, which is about each patient's own course.
- Missing cells: in `Data - psykiatri`, 108 rows (mostly "Børn og unge" in 2020-2021) have no count and no mean. They are
  stored as `null` and shown as "Ikke offentliggjort". No zero is ever substituted.
- Update frequency: quarterly. Release calendar (live, <https://sundhedsdatabank.dk/udgivelseskalender>):
  "Ventetid til behandling på sygehus 3. kvartal 2026", 11-12-2026.
- Next planned edition (funnel pass 24.11.2026 a): the fetcher reads the same calendar (same host, robots.txt allows
  all) and stores the first row for this dataset dated after the fetched edition in `data/manifest.json` as
  `nextRelease` (`date`, `period` as "Opdateret til og med", `checkedAt`, `calendarUrl`), or `null` when none is listed.
  A row is ours when its link is the publication page or its "Opgørelse" is the dataset's name. The calendar lists about
  a month ahead (checked 24.11.2026: 38 rows, the last on 21-12-2026), so after an edition the date is often `null` for a
  while; the weekly refresh opens a PR when a date is announced, moved or dropped. If the calendar cannot be read, the
  committed date is kept while it is still after the edition and the fetch goes on. It used to be a hand-kept constant in
  `src/lib/constants.ts`, which stopped the "Næste udgivelse" cue on every page as soon as that edition was in.

### robots.txt and terms (quoted)

- <https://sundhedsdatabank.dk/robots.txt> (live, HTTP 200):
  ```
  User-agent: *
  Allow: /
  Sitemap: https://sundhedsdatabank.dk/sitemap.xml
  ```
- `https://cdn1.gopublic.dk/robots.txt` (file host): HTTP 404, no robots file, so no restriction.
- <https://sundhedsdatabank.dk/om-databanken> (live): "Opgørelser i Sundhedsdatabanken findes i forskellige formater. [...]
  **Excel – statistikker, som kan downloades og bearbejdes videre.**" and "Sundhedsdatabanken erstatter eSundhed som
  Sundhedsdatastyrelsens databank."
- <https://www.esundhed.dk/Anvendelsesvilkaar> (live), Sundhedsdatastyrelsen's terms for its databank sites and
  publications: "Du må gerne anvende og citere indhold fra hjemmesiden (esundhed.dk, mitsygehusvalg.dk, medstat.dk og
  ordiprax.dk) og publikationer m.m., hvis du udtrykkeligt angiver Sundhedsdatastyrelsen som kilde. Hvis du
  viderebearbejder vores tal, skal dette tydeligt fremgå. Det kan du fx gøre ved at skrive: "Kilde: Egne beregninger
  baseret på tal fra Sundhedsdatastyrelsen"." Also: no use of the eSundhed / Sundhedsdatastyrelsen logo in commercial
  contexts, and (re-read live on 24 Nov 2026) "Du må under ingen omstændigheder bruge vores logo på en sådan måde, at
  Sundhedsdatastyrelsen fremstår som forfatter eller afsender af beskeder, publikationer, hjemmesider e.l." The clause
  is about the logo; the site follows its intent in text and markup too.

**Decision: allowed.** It is an official, documented download ("kan downloades og bearbejdes videre"), the host allows
all paths in robots.txt, and the publisher's terms allow reuse with attribution. Obligations we follow: every figure
block names Sundhedsdatastyrelsen as source; the one derived figure (the median of the five regional means on
specialty pages) is labelled "egen beregning"; no logos are used. Since funnel pass 24.11.2026 f the share within 30
days is listed as a derived figure too (it was already labelled "Egne beregninger" on the pages). Machine-readable
metadata follows the same rule: `/metode`'s schema.org `Dataset` (`datasetLd` in `src/lib/seo.ts`) names the site,
"Speciallægetjek", as creator and publisher of the page, credits Sundhedsdatastyrelsen as creator and publisher of the
dataset it `isBasedOn` (publication page, Excel file, published date, terms), and its description says which figures
are "egne beregninger baseret på tal fra Sundhedsdatastyrelsen". Before, the page's own markup named the agency as
creator and publisher, under the official dataset's name, and said only "Gengivet fra Sundhedsdatastyrelsen". The fetcher makes 4 requests per run (robots.txt, page, file,
release calendar), sequentially, with the identifying user agent in `config/sources.json`.

**What the data can and cannot say.** A row is "patients living in Region X who started hospital treatment in the
quarter waited N days on average". It is not the wait at a hospital in Region X, not an expected wait for a new patient,
and not a wait for a practising specialist. The UI says this in plain Danish next to every list, and quotes the
publisher's caution about regional comparisons.

## B. Mit Sygehusvalg (not used)

- `https://mitsygehusvalg.dk/` → HTTP 301 → <https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg> (live, 200).
- The page is a step guide (step 3: "Jeg vil se ventetid til undersøgelse (udredning)" / "... til behandling") whose
  results load through an Ajax form; the professional variant
  (<https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalgProfessionel>, live 200) renders a DataTables
  table client-side. No link to a CSV, Excel, JSON or documented API was found in either page.
- Method page <https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg/MSV4> (live) defines the figures:
  "Ventetid til undersøgelse (udredning) angiver, hvor mange uger det forventes at tage, fra sygehuset har modtaget din
  henvisning og indtil du ses første gang. Enhed: Antal uger [...] Opdateringsfrekvens: Flere gange dagligt [...] Det er
  kun ventetider, som er indberettet inden for de seneste tre måneder, der fremgår."
  Re-read live on 25.11.2026 (HTTP 200) for funnel pass 25.11.2026 e: "Ventetid til behandling angiver, hvor mange uger
  det forventes at tage, fra din(e) undersøgelse(r) (udredning) er afsluttet [...]", unit "Antal uger", "Flere gange
  dagligt", and "Tallene er baseret på sygehusenes/klinikkernes egne indberetninger af forventede ventetider." So its
  treatment wait starts where ours does, but it is the hospital's expectation in weeks, not a realised mean in days; the
  next step says so under the link.
- The older "Forventede ventetider" page (live) says "Forventede ventetider er blevet rykket til Sundhedsdatabank.dk", but
  the Sundhedsdatabanken sitemap (live, 18 Nov 2026) has no expected-wait publication.
- `https://www.esundhed.dk/robots.txt`: HTTP 404. The terms (quoted above) allow use and citation of content, but do not
  address automated collection, and the only way to the per-hospital data is an undocumented internal endpoint.

**Decision: not used.** Under the rule "undocumented internal JSON endpoints behind a web app are not used", this is the
case exactly. It is the dataset that would make the tool what the memo describes (expected weeks per hospital/clinic,
incl. some specialists such as øjenlæger). A request for a documented export is drafted (not sent) in [`docs/DATA-REQUESTS.md`](DATA-REQUESTS.md).
The UI links to Mit Sygehusvalg as the official place to compare hospitals.

**Search names (funnel pass 23.11.2026 n).** Mit Sygehusvalg has no address per treatment: its step guide is one page
(`#alfabetisk` is the only hash), so the link cannot open on a treatment. Its search box ("Søg fx grå stær") suggests up
to five entries from its own list of 332 undersøgelser og behandlinger. Checked live in that box on 23.11.2026: "Kunstig
hofte", "Kunstigt knæ" and "Meniskoperation" find themselves; "Galdestensoperation" and "Brokoperation", as this tool
names the groups, find nothing; "galde" finds "Galdesten"; "brok" suggests "Brok - børn", "Brok i mellemgulvet" and three
"Brok i skedevæg" entries, never "Lyskebrok", "Navlebrok", "Bugvægsbrok" or "Lårbrok", which each find themselves. So the
treatment's own pages print the entry to search for under the link (`MSV_SEARCH_TERMS` in `constants.ts`, listed on
`/metode`): one name where Mit Sygehusvalg has the treatment, "fx »Lyskebrok« eller »Navlebrok«" for brok, which it splits
by type, and nothing for the groups that mix many treatments. The names were read in the browser like any reader would;
no Mit Sygehusvalg data is fetched or stored, and the rule above stands.

## C. sundhed.dk Find behandler (not used)

- <https://www.sundhed.dk/robots.txt> (live, HTTP 200, 87 bytes):
  ```
  User-agent: *
  Allow: /
  Disallow: /api/
  Sitemap: https://www.sundhed.dk/sitemap.xml
  ```
- <https://www.sundhed.dk/findbehandler/> (live, HTTP 200, 3,235 bytes): an Angular shell (`ng-app="sdk.portal"`) with no
  practice names and no waits. The data the app shows comes from `/api/`, which robots.txt disallows. A terms URL guessed
  from the site structure returned 404; no page was found that allows automated reuse of Find behandler data.
- Context (FAPS on læger.dk, via the prep note, not re-verified live): practices must update "Ventetid til en ikke-akut
  første konsultation" every 2 months; since 9 March 2026 psychiatry shows a computed "gennemsnitlig, erfaret ventetid".
  læger.dk reserves text and data mining rights, so it is a source for the rule, not data.

**Decision: not used, not fetched.** Practising specialists appear as a "kommer senere" block with a link to Find
behandler and the Min Læge app. A request for a documented export or permission is drafted (not sent) in [`docs/DATA-REQUESTS.md`](DATA-REQUESTS.md).

## D-F (not used)

- Min Læge app: no public data interface or reuse terms. Link only.
- Danske Patienter PDF: one-off regional means compiled from Find behandler; not an official open dataset. Not used.
- Sundhedsdatabanken "Praktiserende speciallæger" (Excel, live 200 per prep note): capacities and ydernumre for 15
  hovedspecialer, no wait column. Could later show supply per region; out of scope for this MVP.

## Udvidet frit sygehusvalg (next step, funnel pass 23.11.2026 c)

Source: [Sundheds- og Kirkeministeriet, "Ret til hurtig udredning, frit sygehusvalg og udvidet frit
sygehusvalg"](https://www.skim.dk/sundhed/patientrettigheder/ret-til-hurtig-udredning-frit-sygehusvalg-og-udvidet-frit-sygehusvalg-),
read live on 23 Nov 2026 (200). Quoted: "Skal patienten vente mere end 30 dage på udredning eller behandling, kan
patienten vælge et privat tilbud." "En patient, som er henvist til sygehusbehandling og udredt, kan vælge at blive
behandlet på et aftalesygehus, hvis bopælsregionen ikke inden for 30 dage kan tilbyde behandling ved et offentligt
sygehus eller et samarbejdssygehus." "Det betyder, at fristen for retten til udvidet frit sygehusvalg for somatisk
behandling igen er 30 dage, for patienter, der er henvist til sygehusbehandling og udredt fra og med 1. januar 2025."
The borger.dk page linked in the next step still mentions the 2-month deadline of 1 June 2023 to 31 December 2024, so
it is not the source for the number. A link and a constant (`EXTENDED_CHOICE_DAYS`), nothing fetched.

Use in the UI: one sentence in the next step, "Er du henvist, og kan din region ikke udrede eller behandle dig inden
for 30 dage, ...", ending "Fristen gælder dit eget forløb, ikke regionens gennemsnit.", with the ministry as source.
Recheck the page when the constant's date is more than a quarter old.

## Børne- og ungdomspsykiatri: its own deadlines (next step, funnel pass 24.11.2026 e)

Source: [Lov nr. 1762 af 29. december 2025 om ændring af sundhedsloven (Samlet patientrettighed for børn og unge, der
er henvist til udredning i psykiatrien, og forøgelse af statslige færdigbehandlingstakster for psykiatriske
patienter)](https://www.retsinformation.dk/eli/lta/2025/1762), Lovtidende A, udgivet 30. december 2025, PDF read on
24 Nov 2026 (200). Quoted:

- § 1, nr. 1: in § 82 b, stk. 1 (the general udredningsret) is inserted "dog ikke til personer, der er henvist til
  udredning på børne- og ungdomspsykiatrisk sygehusafdeling, jf. stk. 3".
- § 1, nr. 2, new § 82 b, stk. 3: "Hvad angår personer, der er henvist til udredning på en børne- og
  ungdomspsykiatrisk sygehusafdeling, jf. § 79, påbegynder regionsrådet i bopælsregionen udredning inden for 1 måned
  efter henvisningen og yder endelig udredning og påbegynder behandling inden for 2 måneder efter henvisningen ved sit
  sygehusvæsen, andre regioners sygehuse eller private sygehuse og klinikker, som regionen har indgået aftale med, jf.
  § 75, stk. 2, hvis det er fagligt muligt."
- § 1, nr. 5, new § 87, stk. 6: "En person, som er omfattet af § 82 b, stk. 3, kan vælge at blive udredt og behandlet
  på et af de sygehuse eller en af de klinikker m.v., som regionsrådene har indgået aftale med efter stk. 4
  (aftalesygehus), hvis regionsrådet i bopælsregionen ikke inden for 1 måned kan påbegynde udredning, eller hvis
  regionsrådet ikke inden for 2 måneder kan tilbyde personen endelig udredning og påbegynde behandling ved egne sygehuse
  eller et af de i § 79 nævnte sygehuse, som regionsrådet samarbejder med eller sædvanligvis benytter."
- § 2, stk. 1: "Loven træder i kraft den 1. januar 2026." Stk. 2: § 1, nr. 1-6, "finder ikke anvendelse for personer,
  der har modtaget en henvisning til en børne- og ungdomspsykiatrisk sygehusafdeling inden lovens ikrafttræden."

The law gives no age limit beyond the department. In plain words the ministry's release of 21 Nov 2025 (skim.dk,
"Børn og unge får ret til et sammenhængende udrednings- og behandlingsforløb i psykiatrien") says "30 dage" and "60
dage" from the referral, and Region Sjælland (8 Apr 2026) writes "Fra 1. januar 2026 har børn og unge i psykiatrien
fået én samlet patientrettighed til et sammenhængende forløb på i alt 60 dage". The page uses the law's months.

Why it matters here: the next step said "inden for 30 dage" on every page, børne- og ungdomspsykiatri's six pages
included, so a parent read a 30-day right that this group no longer has, counted from the end of the examinations
like the figure. The skim.dk page behind `EXTENDED_CHOICE_DAYS` frames its 30 days for "somatisk behandling" and
says nothing about psychiatry; no source read on 24 Nov 2026 gives adult psychiatry another deadline, so
psykiatri, voksne keeps the general sentence.

Use in the UI: on børne- og ungdomspsykiatri's treatment and region pages the next step's rule is "Er dit barn
henvist til børne- og ungdomspsykiatrien, gælder andre frister. Kan regionen ikke begynde udredningen inden for 1
måned, eller ikke udrede færdigt og begynde behandlingen inden for 2 måneder efter henvisningen, kan I vælge et
privathospital, som regionerne har aftale med. Det hedder udvidet frit sygehusvalg. Fristerne regnes fra henvisningen
og gælder dit barns eget forløb, ikke regionens gennemsnit. De gælder for henvisninger fra 1. januar 2026.", with
"Kilde: lov nr. 1762 af 29. december 2025". Home, where any treatment may be chosen, prints the 30-day sentence and
then one line: "I børne- og ungdomspsykiatrien er fristerne andre: udredningen skal begynde inden for 1 måned og
behandlingen inden for 2 måneder efter henvisningen (henvisninger fra 1. januar 2026)." A constant
(`CHILD_PSYCH_DEADLINES`, listed on `/metode`), nothing fetched; `npm run links` checks the address weekly.

## Frit sygehusvalg (next step, funnel pass 23.11.2026 i)

Sources, read live on 23 Nov 2026 (both 200, neither shows a page date):
[Sundheds- og Kirkeministeriet](https://www.skim.dk/sundhed/patientrettigheder/ret-til-hurtig-udredning-frit-sygehusvalg-og-udvidet-frit-sygehusvalg-):
"Patienter i Danmark har ret til frit sygehusvalg, som betyder, at patienter frit kan vælge, hvilket offentligt
sygehus patienten vil udredes eller behandles på, når de er henvist til udredning, diagnostisk undersøgelse eller
behandling." [borger.dk](https://www.borger.dk/sundhed-og-sygdom/dine-rettigheder-som-patient/Frit-og-udvidet-frit-valg-af-sygehus):
"du frit kan vælge mellem offentlige sygehuse og afdelinger i landet", "Det er din egen læge, der skal sende en
henvisning til det offentlige sygehus, som du gerne vil henvises til.", "Du skal som hovedregel selv betale
transporten, hvis du vælger et andet sygehus." borger.dk lists the exceptions (acute admission by ambulance, a
diagnosis that needs a specialised place, a hospital with much longer waits than similar departments, and limits in
psychiatric treatment "af hensyn til dig selv"); the UI covers them with "som udgangspunkt" and links the page.

Use in the UI: one sentence before the 30-day rule, "Når du er henvist, kan du som udgangspunkt vælge mellem
regionernes sygehuse i hele landet, også i en anden region. ...", with both sources. No number, so no constant.
"Regionernes sygehuse" stands for the sources' "offentlige sygehuse", which the copy guard keeps out of rendered text.

## Regionernes patientvejledning (next step, funnel pass 24.11.2026 q)

Source, read live on 24 Nov 2026 (200):
[Styrelsen for Patientsikkerhed, Oversigt over patientvejledere](https://stps.dk/borger-og-patient/rettigheder-som-patient/oversigt-over-patientvejledere),
"Kontakt din regions patientvejleder": Region Nordjylland "Tlf. 97 64 80 10"; Region Syddanmark "Tlf. 76 63 14 90";
Region Midtjylland "For at kontakte patientkontoret skal du udfylde en kontaktformular på regionens hjemmeside. Hvis du
er fritaget for digital post eller ikke har MitID kan du ringe på telefon 78 41 04 44."; Region Sjælland "Tlf. 70 15 50
01"; Region Hovedstaden "Patientvejledere er placeret lokalt på hvert hospital." Each region links "Se mere på regionens
hjemmeside". The four numbers were also found, the same day, on the region pages that overview links (rn.dk, the
regionsyddanmark.dk page its short link `wm406195` redirects to, sundhed.rm.dk, regionsjaelland.dk), all 200.
Region Hovedstaden's linked page (regionh.dk) answers automated requests with a robot check, so its content could not
be read: the UI links the overview for that region, not regionh.dk.

Use in the UI: the next step's last sentence, "Spørg din læge eller regionens patientvejledning, hvis du er i tvivl om
dine muligheder.", names the office where the page or the picker has a region: "Spørg din læge eller patientkontoret i
Region Syddanmark, telefon 76 63 14 90, hvis ...", the office linked to the region's page and the phone a `tel:` link.
Region Midtjylland: the contact form first, the phone only with the source's condition. Region Hovedstaden: "en på
hvert hospital" and the overview. Without a region the words "regionens patientvejledning" link the overview. Values in
`PATIENT_GUIDANCE` (`constants.ts`, listed on `/metode`), URLs in `config/sources.json`, so the weekly link check reads
them. No email addresses: a phone and a page are enough to reach the office, and the overview has the rest.

## Referral labels (question 3)

Source: [BEK nr 605 af 04/06/2024](https://www.retsinformation.dk/eli/lta/2024/605), marked "(Gældende)" on the print
fetched live on 18 Nov 2026 (`https://www.retsinformation.dk/api/pdf/244040`). § 7, stk. 1: free treatment by a
practising specialist "når behandlingen sker efter henvisning fra en alment praktiserende læge", subject to stk. 2-4.
§ 7, stk. 2: "uden henvisning fra alment praktiserende læge, ret til vederlagsfri behandling hos praktiserende
speciallæge vedrørende øjenlægehjælp (oftalmologi), ørelægehjælp (otologi) samt hos speciallæge i gynækologi og
obstetrik vedrørende svangerskabsafbrydelse inden udløbet af svangerskabets 12. uge."

Use in the UI: only in the practising-specialist block, for people in sygesikringsgruppe 1, linked to the order. Each
stk. 2 exception gets its own line (øjenlæge, ørelæge, gynækolog ved svangerskabsafbrydelse inden udgangen af 12. uge:
"kræver ikke henvisning fra egen læge"). Because stk. 1 is "subject to stk. 2-4" and stk. 3-4 are not paraphrased, the
rest reads "Andre praktiserende speciallæger: kræver som udgangspunkt henvisning fra egen læge. Bekendtgørelsen har flere
undtagelser, så spørg din læge, hvis du er i tvivl." Never a blanket "kræver henvisning". The
hospital treatment groups get **no** referral label, because no source checked in this pass states the rule in a form
that can be shown per treatment group without paraphrasing.

## Taxonomy: patient-facing treatment groups

The source has 10 treatment groups. Each maps 1:1 to a patient-facing entry in [`data/specialties.json`](../data/specialties.json),
which keeps the official sheet and label next to the patient label. No two official labels are merged, so nothing is
re-weighted or averaged. Unmapped official labels are written to `data/manifest.json` (`unmappedLabels`) and fail
`npm run data:check`.

| Patient label | Official sheet | Official label |
|---|---|---|
| Alle behandlinger (somatik) | Data - somatik | (whole sheet) "Ventetid til behandling, somatik" |
| Psykiatri, voksne | Data - psykiatri | Aldersgruppe "Voksne" (19+ år) |
| Børne- og ungdomspsykiatri | Data - psykiatri | Aldersgruppe "Børn og unge" (0-18 år) |
| Alle operationer | Data - kirurgi (kap) | Operationskapitel "Alle kapitler" |
| Operationer på knogler, muskler og led | Data - kirurgi (kap) | Operationskapitel "KN" (SKS kapitel N "Operationer på bevægeapparatet", [Klassifikation af operationer](https://cdn.sundhedsdatastyrelsen.dk/sundhedsdatastyrelsen/media/15851/Bogudgave%20Klassifikaiton%20operation.pdf), verified live) |
| Kunstig hofte | Data - kirurgi (grp) | Operationsgruppe "Kunstig hofte" |
| Kunstigt knæ | Data - kirurgi (grp) | Operationsgruppe "Kunstig knæ" |
| Brokoperation | Data - kirurgi (grp) | Operationsgruppe "Brok" |
| Galdestensoperation | Data - kirurgi (grp) | Operationsgruppe "Galdesten" |
| Meniskoperation | Data - kirurgi (grp) | Operationsgruppe "Menisk" |

Why treatment groups and not "speciallæger": the only allowed source is organised by treatment group. Naming them after
specialist types (e.g. "ortopædkirurg") would claim a mapping the publisher does not make. The route stays
`/speciale/[slug]` as the brief asks; the UI says "behandling".

## Units, dates and stale flag

- Waits are shown **in days, exactly as published** (`Gns_ventetid`, whole days). They are not converted to weeks.
- "Oplyst" date = the publication date of the edition, taken from the Excel file's HTTP `Last-Modified` header
  (11 Sep 2026 for 2. kvartal 2026; the PDF carries the same date). Every source line prints it as "Udgivet {dato}".
  A list row prints its own "Oplyst {dato}" only when that date differs from the source line's, or when the row is
  flagged "Ældre tal" (owner decision 21.11.2026; `showRowDate` in `src/lib/stale.ts`).
- Stale flag: a figure is flagged "Ældre tal" when its quarter ended more than 200 days before today. Normal lag is about
  73 days to publication plus 91 days until the next edition (≈ 165 days); 200 days adds a month's grace. The constant
  lives in `src/lib/constants.ts` with this reasoning.
