# Speciallægetjek: inventory

Every route, section, control, state and figure as built. A redesign round may move or restyle items but must not drop
any of them. Each round re-checks this list at the end (see "Round checks" at the bottom).

Read on 21.11.2026 from the code on `orch/sl-redesign-r1` (= `orch/sl-mvp-review-fixes` + `orch/sl-mvp-decide`) and
from the built pages in `out/` at 375, 768 and 1440 px.

## Global (every page)

| Item | Where | Notes |
|---|---|---|
| Skip link "Gå til indhold" | `layout.tsx` | Visible on focus, jumps to `#indhold` |
| Sample banner "Eksempeldata, ikke rigtige tal" | `SampleBanner.tsx` | Only when `manifest.sample` is true (false today) |
| Header: approved mark + "Speciallægetjek" home link | `Site.tsx`, `Mark.tsx` | 44 px target, mark 36 × 18 px |
| Header nav: "Metode og kilder" | `Site.tsx` | |
| Footer: independence + not-a-forecast disclaimer | `Site.tsx` | |
| Footer: privacy line + link to `/metode` | `Site.tsx` | "Valgene på forsiden bliver i din browser." |
| `lang="da"`, title template "%s \| Speciallægetjek" | `layout.tsx`, `seo.ts` (`withSiteName`) | Home with a choice in its address carries that result page's full title (funnel 24.11, i) |
| Meta description, canonical, OG + Twitter card, `og.png`, JSON-LD | `layout.tsx`, `seo.ts`, `page.tsx`, `speciale/[slug]/page.tsx`, `speciale/[slug]/[region]/page.tsx`, `metode/page.tsx`, `og.png/route.tsx`, `og/[slug]/route.tsx`, `og/[slug]/[region]/route.tsx`, `og-card.ts` | Generic OG image (no figures) on home, `/metode` and the 404; treatment and region descriptions carry the page's figure and quarter (funnel 22.11, d); treatment and region pages preview with their own card: figure, comparison, quarter, source (funnel 24.11, h); treatment and region pages and `/metode` carry their breadcrumb as JSON-LD `BreadcrumbList` (funnel 24.11, j); home carries `WebSite` JSON-LD and all 60 result pages carry `WebPage` JSON-LD linked via `isPartOf` (polish 01.12, a) |
| Favicons: `icon.svg`, 32, 64, apple-touch | `layout.tsx` | Approved files |
| `noindex` unless `NEXT_PUBLIC_SITE_URL` is a real domain | `constants.ts`, `robots.ts`, `_headers` | |
| CSP `'self'` only, no cookies, storage or third-party requests | `public/_headers` | Pinned by `privacy.spec.ts` |

## `/` (home tool)

| Item | Kind | Notes |
|---|---|---|
| H1 "Hvor længe venter man på behandling på sygehus?" | copy | |
| Lead "Vælg behandling og region. Tal fra Sundhedsdatastyrelsen, {kvartal}." | copy + period | |
| Select "Behandling" (10 groups) | control | Native select, 48 px; default `somatik` |
| Select "Din region" (Hele landet + 5 regions) | control | Default `hele-landet` |
| Disclosure "Hvilken region hører min kommune til?" under the region select | control + copy | Closed by default, 44 px summary; open: the 98 municipalities under their region (`MUNICIPALITIES` in `constants.ts`, Danmarks Statistik NUTS, Christiansø left out), source link; listed on `/metode` with the constants (funnel pass 23.11.2026). Closes when the region changes (a treatment change leaves it open), so the answer comes back under the select (funnel pass 23.11.2026 l) |
| Group note under the selects | copy | Only when `showNote` |
| URL hash `#behandling=..&region=..` | state | `replaceState`, read on load and `hashchange`; unknown values fall back to defaults |
| Answer panel H2 "{gruppe}, {kvt.}" | copy | |
| Big answer figure (`my-region`, `data-figure="wait"`) | figure | Chosen region, or national when "Hele landet"; "Ikke offentliggjort" when null; only `aria-live` node |
| One-line explanation under the figure | copy | "gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i ..." / national variant (funnel pass 24.11 b) |
| Stale flag on the big figure | state | Client-side, > 200 days after quarter end |
| H3 "Efter bopælsregion, kortest først" | copy | |
| National legend: tick + "Hele landet: N dage (N forløb)" | figure | `data-figure="wait"`, `"courses"` |
| Ranked list: 5 rows | figure | Region name, days or "Ikke offentliggjort", bar (one tint, chosen solid), national tick, "Oplyst {dato}" only when it differs from the source line's "Udgivet" date or the row is old (owner decision 21.11.2026), stale flag, "Se hos Sundhedsdatabanken" link |
| Chosen region marker | state | Spruce rule on the left + "din region" |
| Link "Alle regioner for {gruppe}" | nav | To `/speciale/{slug}`, no prefetch |
| Link "Udvikling over tid i {region}" | nav | With a region chosen, to the region page's history table (`#udvikling`, funnel pass 22.11 h); with "Hele landet": "Udvikling over tid i hele landet" to the treatment page history (funnel pass 22.11 f) |
| Source line | source | Publisher, dataset link, quarter, published date |
| "Hvad betyder tallet?" (3 paragraphs + link to publication) | copy | |
| "Hvis du selv vil vælge sygehus": borger.dk, Mit Sygehusvalg + patientvejledning line | links | |
| Link "Mangler din behandling?" on the treatment select's label line | nav | To `#ikke-paa-listen`; keeps the choices; 44 px target without moving the selects (funnel pass 22.11 g) |
| "Hvis din behandling ikke står på listen" block | copy + links | Ten groups only; closest group links (`/speciale/alle-operationer`, `/speciale/somatik`); a group mean is not one treatment's wait; Mit Sygehusvalg (funnel pass 22.11 g) |
| "Ventetid hos praktiserende speciallæger" block | copy + links | sundhed.dk, Min Læge; no figures |
| "Skal du have en henvisning?" referral list | constant | 3 exceptions + "som udgangspunkt"; source BEK 605 § 7 |

## `/speciale/[slug]` (10 pages)

| Item | Kind | Notes |
|---|---|---|
| Back link "Alle behandlinger" | nav | |
| H1 "Ventetid på {gruppe}" + lead with period | copy | |
| "Forskellen mellem regionerne": spread sentence | figure | Shortest, longest, median (own calculation); empty-state sentence when no region has figures |
| National legend | figure | |
| Ranked list (region names link to region pages) | figure | Same row content as home |
| Source line "Egne beregninger baseret på tal fra ..." | source | Derived because of the median |
| Note: official group name, bopælsregion, not a forecast, link to `/metode` | copy | |
| Disclosure "Hvilken region hører min kommune til?" in the answer panel, under "Efter hvor patienterne bor" and before the ranked rows (under the note until funnel pass 27.11 c) | control + copy | Funnel pass 24.11 g; home's list (`RegionHelp`), closed, 44 px; open: the 98 municipalities, each region name a link to this treatment's region page, source link |
| "Udvikling i hele landet, seneste 8 kvartaler" table | figure | Funnel pass 22.11 f; stale flag keyed on newest row; caution note; source line |
| "Ældre kvartaler: {first} til {last}" closed disclosure under the history table, older quarters as a second table | figure | Funnel pass 23.11 f; same columns; left out when the series has no older figure (børne- og ungdomspsykiatri); funnel pass 24.11 d: the publisher's COVID-19 sentence quoted inside, after the table |
| "Ingen ældre tal: Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før {kvartal}." under the history table | copy | Funnel pass 23.11 o; only where the oldest quarters have no figure in any column (børne- og ungdomspsykiatri, from 3. kvartal 2024); `seriesStart` in `History.tsx` |
| Rail: "{gruppe} pr. region" (5 links), "Andre behandlinger" (9 links) | nav | Sticky at desktop |

## `/speciale/[slug]/[region]` (50 pages)

| Item | Kind | Notes |
|---|---|---|
| Back link "{gruppe}: alle regioner" | nav | |
| H1 "Ventetid på {gruppe} i {region}" | copy | |
| Latest panel: quarter heading, big figure, "patienter bosat i ..., N forløb", stale flag | figure | |
| National legend + source line | figure + source | |
| "Udvikling, seneste 8 kvartaler" table: quarter, region, Hele landet | figure | Stale flag keyed on newest row; caution note; source line |
| "Ældre kvartaler: {first} til {last}" closed disclosure under the history table: quarter, region, Hele landet | figure | Funnel pass 23.11 f; every older quarter with a figure; one 44 px line closed |
| "Ingen ældre tal: ... før {kvartal}." under the history table | copy | Funnel pass 23.11 o; where neither column has a figure in the oldest quarters (børne- og ungdomspsykiatri's 5 region pages) |
| "Påvirket af fejl" under a region cell, and "Påvirket af fejl: Sundhedsdatastyrelsen skriver: »...«" under that table | copy | Funnel pass 24.11 c; the quarters the publisher names after a new EPJ (Syddanmark 4K21 and 2022, Nordjylland 2K22-4K22), today inside "Ældre kvartaler" on 9 Syddanmark and 9 Nordjylland pages; `registrationNote` in `data.ts`; national column never marked |
| "Covid-19: Sundhedsdatastyrelsen skriver: »...«" inside "Ældre kvartaler", after the older table | copy | Funnel pass 24.11 d; the publisher's COVID-19 caveat (`covidNote` in `data/`), on every page with "Ældre kvartaler" (54: 9 treatment pages and their 45 region pages; not børne- og ungdomspsykiatri); no cell marked |
| "Alle regioner, kortest først" ranked list, this region marked | figure | Source line |
| Note: bopælsregion, link to Mit Sygehusvalg | copy | |
| Disclosure "Hvilken region hører min kommune til?" under the note | control + copy | Funnel pass 24.11 g; home's list (`RegionHelp`), closed, 44 px; open: this region first in bold without a link, then the other four, each a link to the same treatment's page for that region; the 98 municipalities; source link |
| Rail with current region marked (`aria-current`) | nav | |

## `/metode`

| Item | Kind | Notes |
|---|---|---|
| H1 + lead (one source, nothing estimated, "Ikke offentliggjort") | copy | Funnel pass 24.11 m: the lead is scoped to the waits and course counts (reproduced as published, nothing estimated, rounded or filled in), names the 30-day share and the median as ours with their "Egne beregninger" source lines, and says rules and fixed values carry their own source (`metode-lead`) |
| "Kilde" table: publisher, dataset, edition, period, published, fetched, rows, file, terms, sample flag | manifest | Funnel pass 23.11 o: "Periode" adds a group whose figures start later ("Børne- og ungdomspsykiatri fra 3. kvartal 2024"); "Rækker" says where the "ikke offentliggjort" rows are ("alle for børne- og ungdomspsykiatri før 3. kvartal 2024"); `lateSeries` in `data.ts` |
| "Hvad tallet betyder" (4 paragraphs incl. median is own calculation) | copy | Funnel pass 24.11 c: one paragraph on the quarters marked "Påvirket af fejl" and why the national figures are not marked, then each EPJ note quoted from `data/` (`registration-notes`). Funnel pass 24.11 d: one paragraph on the COVID-19 caveat (no quarters named, so no figure marked; the sentence sits under "Ældre kvartaler"), then the sentence quoted from `data/` (`covid-note-metode`) |
| "Behandlinger og officielle betegnelser" (10 groups with sheet + title), unmapped labels, KN note | mapping | |
| "Hvad værktøjet ikke viser endnu" (hospitals, practising specialists) | copy | |
| "Faste værdier ..." (3 constants with source and verified date) | constants | |
| "Privatliv" | copy | Pinned by `privacy.spec.ts` |

## 404

H1 "Siden findes ikke", one line, link "Gå til forsiden". Returns HTTP 404 from `serve-out.mjs` and Cloudflare Pages.
On a `/speciale/...` path whose treatment can be read (funnel pass 23.11.2026 e): "Mente du:" block (`near-miss`)
between the line and "Gå til forsiden", one link to the region or treatment page it meant, plus "{kommune} hører til
{region}. Kilde: Danmarks Statistik." when the path named a municipality.

## Other outputs

`/sitemap.xml` (62 URLs, `lastmod` = published), `/robots.txt`, `/og.png`, 60 preview cards under `/og/` (one per
treatment and region page with a figure, funnel pass 24.11.2026 h), `/data/waits.json` (client data, also
read at build time).

## States

| State | Behaviour |
|---|---|
| Missing figure | "Ikke offentliggjort", no bar, sorted last, never 0 (rows, big figure, legend, history) |
| Published 0 | "0 dage", no bar |
| No region with figures (spread) | Sentence "Ingen regioner har offentliggjorte tal for {kvartal}." |
| Old figures | "Ældre tal: ..." flag on rows, big figures and history table, computed in the browser |
| Sample data | Black banner on every page + "Ja" on `/metode` |
| Unknown hash values | A full stop, bracket or comma at the end, `&amp;`, "æ", "Region", a label or a municipality is read as the slug it meant and the address is rewritten clean; a value that names nothing falls back to the default for that field only (funnel 24.11, o) |
| No JavaScript | Home renders the default (somatik, hele landet); the selects do nothing and the hash is ignored. Treatment and region pages are complete static HTML. (Round 1 adds a fallback, see below.) |
| Unknown path | 404 page |
| Printed (`@media print`) | Bars and the national tick print (`print-color-adjust: exact`); share, in-page jumps, header and breadcrumb navigation, home's links under the answer, "Mangler din behandling?", link-only rail lists and a closed municipality list are left out; rows never split across sheets (funnel 24.11, n) |

## Round checks

### Round 1 (21.11.2026)

Re-checked at the end of the round against the built pages: every route, control, figure, date, source line target and
state above is still present. What moved or changed shape (nothing was removed):

| Item | Round 1 |
|---|---|
| Home answer H2 | Same text, now one muted 1rem line ("{gruppe}, {kvartal}" with the full quarter) |
| Home national legend figure + courses | When the answer is the national figure, the courses move into the line under the big figure and the legend says "Stregen på hver linje er hele landet." (same figures, printed once) |
| Group note under the selects | Now the hint under "Behandling" (two lines reserved); groups with `showNote: false` show the publisher's group name |
| "Din region" | New hint under the select: "Den region, du bor i. Den bliver fremhævet i listen." |
| Home list rows | Region names now link to the treatment × region page (no prefetch) |
| Row link "Se hos Sundhedsdatabanken" | Same target, text "Sundhedsdatabanken" (screen readers: "Kilde: Sundhedsdatabanken"), on the date line |
| Back links on inner pages | Replaced by a breadcrumb with the same targets plus "Forside" (phones: parent link only) |
| Treatment page spread sentence | Kept, under an H3 after the new big national figure (figure + courses + stale flag) |
| Region page | Latest figure and history table are one block with one source line (was two blocks with two identical source lines); the ranked list keeps its own source line; national line next to the figure has no tick |
| History table column head | "Bosat i {region}" (phones: region name) |
| Rail headings | "Regioner" and "Andre behandlinger" |
| `/metode` | Section rail "På denne side" from 64rem; manifest table stacks below 40rem; JSON-LD `Dataset` (creator and publisher Speciallægetjek, `isBasedOn` Sundhedsdatastyrelsen's dataset with page, file, date and terms; funnel pass 24.11 f) |
| 404 | Left aligned; links to the front page, `/metode` and all 10 treatment pages |
| Header "Metode og kilder" | `aria-current` and bold on its own page |
| Source lines | Add "Næste udgivelse er planlagt til {dato}." while that date is ahead (constant in `constants.ts`; since funnel pass 24.11.2026 a read from the release calendar, `nextRelease` in `data/manifest.json`) |
| No JavaScript | Home shows a list of all treatment pages under the selects (`<noscript>`) |
| Titles | "Ventetid på {term} i {region}" / "... i alle regioner" |

### Round 2 (21.11.2026)

Re-checked at the end of the round against the built pages in `out/`. Every route, control, figure, date, source-line
target and state above is still present. Counted `data-figure` attributes per page are unchanged from round 1: home default 7,
`/speciale/kunstig-hofte` 10, `/speciale/kunstig-hofte/syddanmark` 25. There are still 5 list rows on every list page, each with
"Oplyst {dato}" and its Sundhedsdatabanken link, and still 8 history rows. What moved or changed shape (nothing was removed):

| Item | Round 2 |
|---|---|
| List heading | "Alle regioner, kortest først" on home (was "Efter bopælsregion, kortest først"), treatment page (new, above the bars) and region page (was an H2 at 1.375rem, now bold 1rem) |
| Home national figure + courses with a region chosen | Moved from the list legend to a line right under the answer sentence; the legend is always "Stregen på hver linje er hele landet." |
| National sentence | "gennemsnitlig ventetid for patienter i hele landet" on home and the treatment page (was "i hele landet" / "for alle patienter") |
| Row link "Sundhedsdatabanken" | Same target and text, muted ink instead of spruce |
| Region-name links in rows | Same targets, 44 px hit area |
| Marked row label | "din region" on home; "valgt region" on region pages |
| Treatment page spread sentence | Same text and figures (`data-figure` kept), now after the list in plain weight, right before its "Egne beregninger" source line; the "Forskellen mellem regionerne" subheading is gone (the list heading covers it) |
| Region page | One block: figure, national line, all regions, history, **one** source line. The list's own source line was a word-for-word duplicate of the block's, so it was merged. The `result` and `history` test ids are kept on the inner parts |
| History table | Quarter written out from 40rem ("kvt." on phones, aria-hidden; screen readers hear the quarter written out at every width, a11y pass 22.11.2026); the table fits its columns, and the caution note wraps to the table's width |
| Inner-page leads | "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion." The quarter is still in the context line above the figure and in the source line |
| Home lead | Phones: "Vælg behandling og region." (the quarter sentence is in the DOM and shows from 40rem; the quarter is also in the context line) |
| Home link to the treatment page | "Ventetid på {behandling}, alle regioner" (was "Alle regioner for {behandling}"), same target |
| Practising-specialists block | Same content, on the paper under a hairline instead of a white card |
| Rail | Headings muted; from 48rem to 64rem the two lists sit side by side |
| `/metode` | "På denne side" section links also under the lead below 64rem |
| 404 | Treatment list introduced by a plain sentence, two columns from 48rem; same links |

### Round 3 (21.11.2026)

Re-checked at the end of the round against the built pages in `out/`. Every route, control, figure, date, source-line
target and state above is still present. Counted per page, unchanged from round 2: `data-figure` home default 7,
`/speciale/kunstig-hofte` 10, `/speciale/kunstig-hofte/syddanmark` 25; one source line per figure block; 5 list rows on
every list page, each with "Oplyst {dato}" and its Sundhedsdatabanken link; 8 history rows; 63 HTML pages; 62 sitemap
URLs; 404 links to all 10 treatment pages. What moved or changed shape (nothing was removed):

| Item | Round 3 |
|---|---|
| External links (row source links, source lines, `/metode`, info blocks) | Same targets, now open in the same tab (no `target="_blank"`) |
| Home lead | From 40rem: "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion." on its own line (was "…, {kvartal}."); the quarter is still in the context line and the source line |
| `/metode` "Periode" | "1. kvartal 2020 til 2. kvartal 2026" (was "1K20 til 2K26 (seneste: 2. kvartal 2026)"); same facts |
| `/metode` "Hentet" | Danish time, "18. november 2026 kl. 15.03" (was "kl. 14.03 UTC"); same instant |
| `/metode` unmapped labels | Same check, plain wording: "Alle behandlingsgrupper i Excel-filen er med på listen ovenfor." (or the list of groups that are not) |
| `/metode` desktop rail | Same links, now first in the DOM (keyboard order matches the screen) |
| 404 | "Gå til forsiden" and the 10 treatment links; the body "Metode og kilder" link is gone because the header and the footer already carry it |
| Quotes | Danish »…« on `/metode` and the treatment page note |
| Forced colours | Bars as outlines, chosen region solid, tick in Highlight (was: bars and tick vanished) |
| Gutters below 22.5rem | 12 px (was 16) so row meta stays on one line at 320 |

### Owner decision: row dates (21.11.2026, branch `orch/sl-oplyst-date`)

Approved inventory change, decided by Dima on 21.11.2026 (Copenhagen). It was carried open from round 2 and round 3.

| Item | Before | Now |
|---|---|---|
| "Oplyst {dato}" in list rows | On every row, always the same date as the block's source line "Udgivet {dato}" | Only when the row's date differs from the source line's date. Today every row comes from the one edition (`build-client-data.mjs` refuses more than one publication date), so fresh rows print no date and the source line says it once |
| Old rows ("Ældre tal") | Date, flag and link on one line where they fit | Keep their date; the flag sits on its own line under the date and the link, so date and link still share one line at 320 |
| "Sundhedsdatabanken" row link | Every row | Every row, unchanged target and text, at the row's right edge under the figure whether or not a date is shown |
| Source line "Udgivet {dato}" | Every figure block | Unchanged; it now is the one place the edition date is printed for fresh rows |

Re-checked against the built pages in `out/` at 320, 375, 768 and 1440. Nothing else changed: `data-figure` counts per
page as in round 3 (home default 7, `/speciale/kunstig-hofte` 10, `/speciale/kunstig-hofte/syddanmark` 25), one source
line per figure block, 5 list rows on every list page each with its Sundhedsdatabanken link, 8 history rows, the stale
flag on rows, big figures and the history table, 63 HTML pages. Pinned by `tests/unit/components.test.tsx`,
`tests/unit/stale.test.ts` (`showRowDate`) and the "row dates" tests in `tests/e2e/main.spec.ts`.

### Redesign v2 round 1 (21.11.2026, branch `orch/sl-v2-r1`)

Re-checked against the built pages in `out/` at 375, 768 and 1440. Every route, control, figure, date, source-line
target and state above is still present. Counted per page: `data-figure` home default 7, `/speciale/kunstig-hofte` 10,
`/speciale/kunstig-hofte/syddanmark` 25 (unchanged); source lines 1 / 1 / **2** (the region page's history block got
its own); 5 list rows on every list page, each with its Sundhedsdatabanken link; 8 history rows; 63 HTML pages. The
hospital-choice block is in the HTML once on home and twice on inner pages (main column below 64rem, side column from
64rem; the other copy is `display: none`, so a reader meets it once). What moved, changed shape or was added (nothing
was removed):

| Item | v2 round 1 |
|---|---|
| Scope line (new) | Under the H1 on home, treatment and region pages: "Gælder behandling på sygehus, ikke hos praktiserende speciallæger", the last words linking to `#speciallaeger` on the front page (TASKS.md T4) |
| Home lead | From 40rem "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion." as before; the phone-only instruction "Vælg behandling og region." gave its line to the scope line (the select labels say the same) |
| "Hvis du selv vil vælge sygehus" (borger.dk, Mit Sygehusvalg, patient guidance) | Same links and text. On home it now follows the result directly instead of coming after "Hvad betyder tallet?"; it is **new** on treatment and region pages, right after the result and its note (T2) |
| Region page note | Same qualifier ("Regionen er patientens bopælsregion, ikke sygehusets."); its Mit Sygehusvalg link moved into the hospital-choice block right below it |
| "Din region" hint | "Hvor du bor. Den bliver fremhævet i listen." (one line at 375; was "Den region, du bor i. ...", two lines) |
| Region page blocks | Two figure blocks instead of one: (1) figure, national line, all regions, source line; (2) history table, caution note, source line. Same figures; one more source line (round 2 merged them, which put the only source line after the history). The history heading is now that block's H2 |
| Home side column | From 64rem the hospital-choice block sits right of the reading column, sticky down the whole column; below 64rem it follows the result |
| Treatment / region side column | From 64rem: the hospital-choice block first, then the lists (region pages: "Andre behandlinger i {region}" before "Regioner"); no longer sticky (it is taller than a laptop screen). Below 64rem the hospital-choice block sits in the main column after the result, the lists at the end as before |
| Home selects | Side by side above the result from 48rem at every wider width (the sticky control rail at 64rem is gone; the selects sit right above the answer they change) |
| Rail "Andre behandlinger" on region pages | Heading "Andre behandlinger i {region}"; the 9 links go to the same region on the other treatment (`/speciale/{x}/{region}`) instead of the treatment page (T6). The treatment page stays one tap away in the breadcrumb and the list. Treatment pages unchanged |

### Redesign v2 round 2 (21.11.2026, branch `orch/sl-v2-r2`)

Re-checked against the built pages in `out/` at 320, 375, 768 and 1440, and with 200 % browser text at 320 and 375.
Every route, control, figure, date, source-line target and state above is still present. Counted per page:
`data-figure` home default 7, `/speciale/kunstig-hofte` 10, `/speciale/kunstig-hofte/syddanmark` 25 (unchanged);
source lines 1 / 1 / 2 (unchanged); 5 list rows on every list page, each with its Sundhedsdatabanken link; 8 history
rows; 63 HTML pages. What moved, changed shape or was added (nothing was removed):

| Item | v2 round 2 |
|---|---|
| "Din region" hint | Same meaning, now on the label's line: "hvor du bor, fremhæves i listen" (still `aria-describedby`); saves a line of the first phone screen |
| Home selects | `disabled` in the static HTML until the script has started, so a choice can never disagree with the figure below it; the no-JS note now follows the answer and says the figure shown is the default, also for a shared link |
| Shared link to a choice | The answer panel stays hidden until the tool has read the link (inline head script, gives up after 3 s), so the default figure never flashes first |
| In-page anchors on home | `#speciallaeger` and the skip link's `#indhold` keep the reader's choices (they reset the tool before) |
| Bad or upper-case hash | Falls back field by field as before; slugs are matched in lower case and the address bar is rewritten to what the page shows |
| Live region | Only the figure and its sentence; the "Ældre tal" flag moved just outside it (still in the same block, same place on screen) |
| "Ældre tal" flag | Same text and places; plain text with "Ældre tal:" in bold, no box. Static HTML judges it against the fetch date, the browser against today |
| Next release line | Same "Næste udgivelse er planlagt til {dato}"; stays through the planned day in Danish time; **new** overdue state: "En nyere udgivelse var planlagt til {dato}. Se udgivelseskalenderen." |
| "Ikke offentliggjort" in the answer slot | Same words, muted 1.375rem in the 2.25rem slot (no layout change), and a sentence that says no mean was published |
| Region page: "Andre behandlinger i {region}" (new link) | Below 64rem, under the result panel: jumps to the side column's region-keeping treatment list (T6) |
| Region page: own row in the list | Plain text with `aria-current="page"` instead of a link to the same page |
| Region and treatment page note | Group gloss added when `showNote` (e.g. "Alle somatiske behandlingsforløb på sygehus, ikke psykiatri."); region note now body size like the treatment note |
| History table | Spans its panel at every width; caution note keeps the 50ch measure |
| Row source links | Same text and target; accessible name "Kilde: Sundhedsdatabanken, tal for {region}"; focus ring on the words |
| Header "Metode og kilder" | Below 22.5rem the visible label is "Metode"; the accessible name stays "Metode og kilder" |
| Footer | Paper background (was white); the `/metode` link is a 44 px target with `aria-current` on `/metode` |
| `/metode` | Breadcrumb added; contents list moved to a 20rem side column on the right (was 22rem on the left), still first in the DOM; contents label "Faste værdier, der ikke kommer fra datasættet" matches its heading; edition name in »…«; "robots.txt" and "API" said in plain Danish |
| 404 | Own title "Siden findes ikke", no canonical, `noindex, follow` |
| Metadata | `og:site_name`, `og:locale`, `og:type` on every page; `/metode` has its own share card; no canonical inherited from the layout; region descriptions about 150 characters |
| Bar transition | Removed (it animated `width`); bars change with the figure, instantly |

### Funnel pass (21.11.2026, branch `orch/sl-funnel-20261121`)

Nothing dropped or moved. Counted per page: `data-figure` and source lines unchanged; 63 HTML pages.

| Item | Funnel pass |
|---|---|
| Region page note | Was only "Regionen er patientens bopælsregion, ikke sygehusets." Now also: the figure is completed waiting, not an expectation of how long the reader will wait; the publisher's caution on comparing regions; a "Sådan er tallene opgjort" link to `/metode`. Group gloss still first when `showNote` |
| Treatment page note | Same sentences as the region page (one `ResultNote` component); keeps "Tallene gælder Sundhedsdatastyrelsens gruppe »…«" first; "ikke en forventning" now says "til, hvor længe du skal vente" as on home; adds the caution on comparing regions |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122n`)

Nothing dropped or moved. Counted per page: `data-figure` and source lines unchanged; 63 HTML pages.

| Item | Funnel pass 22.11 |
|---|---|
| Treatment and region page note (`ResultNote`) | The caution on comparing regions now says what varies: "Gennemsnittet omfatter også forløb med 0 dages ventetid, typisk patienter, der udredes og begynder behandling samme dag. Regionerne registrerer de forløb forskelligt, så ..." (was "Registreringspraksis varierer mellem regionerne, så ..."). Other sentences and the `/metode` link unchanged |
| Home "Hvad betyder tallet?" | Third paragraph opens with the same 0-day sentence; same caution and publication link |
| `/metode` "Hvad tallet betyder" | Same facts; adds the publisher's gloss "typisk patienter, der udredes og begynder behandling samme dag" |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122m`)

Nothing dropped or moved. The same `data-figure="courses"` spans, now inside a `keep` span; source lines unchanged.

| Item | Funnel pass 22.11 (m) |
|---|---|
| Answer sentence (home, treatment, region) | "..., N forløb." is now "..., beregnet ud fra N forløb." ("N forløb" kept together) |
| National line (home with a region, region page, list legend) | "Hele landet: N dage (N forløb)" is now "(ud fra N forløb)" |
| `/metode` "Hvad tallet betyder" | New paragraph: the count is the publisher's »Antal forløb i alt«, the courses the mean is taken over, not the number of patients on a waiting list |

| Item | Funnel pass 22.11 (d) |
|---|---|
| Region page description (meta, OG, Twitter) | "...: udvikling og hele landet." is now "...: N dage i gennemsnit, hele landet N dage." (quarter kept in the same sentence; missing figure: old wording) |
| Treatment page description (meta, OG, Twitter) | "..., for hver region og hele landet. Officielle tal ... med dato og kilde." is now "...: hele landet N dage, regionerne fra N til N dage. Kilde: Sundhedsdatastyrelsen." (none published: old wording) |
| Home and `/metode` descriptions | Unchanged (home has no single answer; `/metode` has no figure) |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122f`)

Nothing dropped or moved. One block added on treatment pages (8 national figures from `data/`, its own source line, so
treatment pages now carry 2 source lines); home's link list always has two links; region pages render the same HTML
through the shared `HistoryBlock`.

| Item | Funnel pass 22.11 (f) |
|---|---|
| Treatment page: "Udvikling i hele landet, seneste 8 kvartaler" table (`national-history`) | New: quarter, Hele landet, newest first; stale flag keyed on the newest row; the caution on comparing over time; source line. Below 64rem after the next step, from 64rem after the note |
| Home link under the list, "Hele landet" chosen | New: "Udvikling over tid i hele landet" to `/speciale/{slug}#udvikling` (with a region chosen: "Udvikling over tid i {region}", unchanged) |
| Region page history table | Unchanged; now the shared `HistoryBlock` component |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122g`)

Nothing dropped or moved. Home only: one link on the treatment select's label line and one block before the practising
specialists. No new figure.

| Item | Funnel pass 22.11 (g) |
|---|---|
| Home: "Mangler din behandling?" (`not-listed-link`) | New: on the "Behandling" label line, outside the `<label>` and its description; in-page link to `#ikke-paa-listen` that keeps the reader's choices; the 44 px target is an absolute `::after`, so the label line and both selects stay where they were |
| Home: "Hvis din behandling ikke står på listen" (`not-listed`) | New, after "Hvad betyder tallet?", before "Ventetid hos praktiserende speciallæger": the publisher has waits by region for the ten groups only; "Alle operationer" or "Alle behandlinger på sygehus (somatik)" comes closest, as means over many kinds of courses; Mit Sygehusvalg for the one treatment (the hospitals' own expected waits in weeks) |
| Treatment, region, `/metode`, 404 | Unchanged |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122h`)

Nothing dropped or moved out of its block. One link under the answer on treatment and region pages; home's region link
gets an anchor. No new figure.

| Item | Funnel pass 22.11 (h) |
|---|---|
| Region page: "Udvikling over tid i {region}" (`history-jump`) | New, in the answer panel under the national line, all widths: in-page link to the history table (`#udvikling`); 44 px target. The list below moves 48 px down |
| Treatment page: "Udvikling over tid i hele landet" (`history-jump`) | New, in the answer panel under the national figure, all widths: in-page link to the national history table; 44 px target. The list below moves 48 px down |
| Home link "Udvikling over tid i {region}" | Now `/speciale/{slug}/{region}#udvikling` (was the page top, 2.2 screens above the table at 375); same words, same destination as the new page links |
| Region page "Andre behandlinger i {region}", note, next step, history, side column | Unchanged |

### Funnel pass (22.11.2026, branch `orch/sl-funnel-20261122k`)

Nothing dropped or moved. Region pages only: the side column's treatment list gains figures. Treatment pages, home,
`/metode` and the 404 unchanged.

| Item | Funnel pass 22.11 (k) |
|---|---|
| Region page: "Andre behandlinger i {region}" (`other-treatments`) | Now a figure block (`section`): heading unchanged; new muted line "Gennemsnitlig ventetid for patienter bosat i regionen, {kvartal}"; one "Ældre tal" flag when the quarter is old; each of the 9 links keeps its target (`/speciale/{x}/{region}`) and has the figure for that region and quarter on its right (`other-treatment-figure`, `data-figure="wait"`), or "Ikke offentliggjort" in muted text; a source line closes the list |
| Region page jump "Andre behandlinger i {region}" (`other-treatments-jump`) | Unchanged, still lands on the heading |
| Treatment page "Andre behandlinger" | Unchanged: plain links to the treatment pages (figures added in funnel pass 25.11.2026 j) |


### Funnel pass (23.11.2026, branch `orch/sl-funnel-20261123b`)

Nothing dropped or moved out of its block. One line in the answer panel on treatment and region pages; home, `/metode`
and the 404 unchanged.

| Item | Funnel pass 23.11 (b) |
|---|---|
| Region page: "Et år før i regionen: N dage ({kvartal})" (`year-ago`) | New, in the answer panel between the national line and "Udvikling over tid i {region}", all widths: the region's figure for the same quarter one year before the latest (`data-figure="wait"`, `data-record-id`), muted line with the figure bold like the national line; "Ikke offentliggjort" when that figure was not published; left out when the data does not reach a year back. The record is the history table's fifth row |
| Treatment page: "Et år før i hele landet: N dage ({kvartal})" (`year-ago`) | New, in the answer panel between the figure's sentence and "Udvikling over tid i hele landet", same rules |
| "Udvikling over tid" links, history tables, caution note, source lines | Unchanged (the links move 28 to 52 px down; still on the first screen at 375, 768 and 1440) |


### Funnel pass (23.11.2026, branch `orch/sl-funnel-20261123c`)

Nothing dropped or moved out of its block. One sentence in the next step, one constant on `/metode`.

| Item | Funnel pass 23.11 (c) |
|---|---|
| "Hvis du selv vil vælge sygehus": the 30-day rule (`extended-choice`) | New, under the heading before the links, on home (side column at 1440, in the flow below 64rem) and inside the next-step block on treatment and region pages below 64rem: udvidet frit sygehusvalg after 30 days, about the reader's own course, not the mean, with "Kilde: Sundheds- og Kirkeministeriet" (inline link, skim.dk) |
| Treatment and region pages from 64rem: the same sentence | In the reading column under the result note (`hidden lg:block`); the side column's next step leaves it out (`RightsBox rule={false}`), so it is printed once per width |
| borger.dk link, Mit Sygehusvalg link, patient-guidance line | Unchanged |
| `/metode` "Faste værdier, der ikke kommer fra datasættet": "Udvidet frit sygehusvalg: fristen for udredning og behandling er 30 dage" | New constant `EXTENDED_CHOICE_DAYS` with source and "Kontrolleret 23. november 2026" (5 items, was 4) |


| Item | Funnel pass 23.11 (d) |
|---|---|
| Breadcrumb "Forside" / phone "Til forsiden" on treatment pages | Same text and place; target `/#behandling={gruppe}` instead of `/`, so home opens on that treatment |
| Breadcrumb "Forside" on region pages (768 and up) | Same text and place; target `/#behandling={gruppe}&region={region}` instead of `/` |
| Header logo, 404 "Gå til forsiden", `/metode` breadcrumb | Unchanged: `/`, a fresh start |


### Funnel pass (23.11.2026, branch `orch/sl-funnel-20261123e`)

Nothing dropped or moved out of its block. One block on the 404, only for `/speciale/...` paths it can read.

| Item | Funnel pass 23.11 (e) |
|---|---|
| 404 "Mente du:" (`near-miss`) | New, between "Adressen er forkert, eller siden er flyttet." and "Gå til forsiden": one bold link named by the target page's title ("Ventetid på kunstig hofte i Region Nordjylland" or "... i alle regioner"), left spruce rule like the marked region row |
| 404 "{kommune} hører til {region}. Kilde: Danmarks Statistik." | New, under that link, only when the region slot held one of the 98 municipalities (`MUNICIPALITIES`, home's list) |
| 404 "Gå til forsiden", treatment list, title, `noindex`, HTTP 404 | Unchanged; on `/speciale/...` paths hidden until the path is read (at most 3 s, never without JavaScript) |


### Funnel pass (23.11.2026, branch `orch/sl-funnel-20261123g`)

Nothing dropped or moved. One control added to each answer block, hidden without JavaScript.

| Item | Funnel pass 23.11 (g) |
|---|---|
| "Send tallene til en anden" (`share`), home | New, third line under "Ventetid på ..., alle regioner" and "Udvikling over tid i ...", before the source line; sends the result page for the current choice (`/speciale/{gruppe}/{region}`, or `/speciale/{gruppe}` with "Hele landet"), never home's hash |
| "Send tallene til en anden", treatment page | New, under the spread sentence, before the block's source line |
| "Send tallene til en anden", region page | New, under "Alle regioner, kortest først", before the first block's source line |
| Share states | Share sheet where the browser has one (closing it does nothing more); else the address is copied and the label reads "Linket er kopieret" for 4 s, announced once by a `role="status"` line; a browser that refuses both shows the address in a prompt. Hidden without JavaScript (`data-js-only`, `data-js` set before paint) |
| Page meta descriptions, titles, canonicals | Unchanged text; now built by `pageMeta` (`src/lib/share.ts`), the same function the share text uses |

### Funnel pass (23.11.2026 h, branch `orch/sl-funnel-20261123h`)

Nothing dropped or moved. One link added to home's answer block, only with a region chosen.

| Item | Funnel pass 23.11 (h) |
|---|---|
| "Andre behandlinger i {region}" (`home-other-treatments`), home | New, only with a region: third line under "Ventetid på ..., alle regioner" and "Udvikling over tid i {region}", before "Send tallene til en anden"; links `/speciale/{gruppe}/{region}#andre-behandlinger`, the region page's side list with every other treatment's figure for the region and quarter. With "Hele landet": no link (unchanged home) |
| Region page side list and phone jump | Unchanged; the anchor id is now the shared `OTHER_TREATMENTS_ID` (`src/components/Rail.tsx`) |

### Funnel pass (23.11.2026 i, branch `orch/sl-funnel-20261123i`)

Nothing dropped or moved out of its block. One sentence in the next step, before the 30-day rule.

| Item | Funnel pass 23.11 (i) |
|---|---|
| "Hvis du selv vil vælge sygehus": frit sygehusvalg (`free-choice`) | New, under the heading, before the 30-day rule, wherever that rule is printed: home (side column at 1440, in the flow below 64rem), inside the next-step block on treatment and region pages below 64rem, and in the reading column under the result note from 64rem. "Når du er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region. Det hedder frit sygehusvalg. Bed din læge om at henvise dig til det sygehus, du vælger. Transporten betaler du som hovedregel selv." Muted inline "Kilde: Sundheds- og Kirkeministeriet og borger.dk" |
| The 30-day rule, borger.dk link, Mit Sygehusvalg link, patient-guidance line | Unchanged text; they move down by the sentence's height (180 px at 375, 132 at 768, 180 on home at 1440) |
| Result pages' side column at 1440 (Mit Sygehusvalg link, other treatments) | Unchanged, still on the first screen |

### Funnel pass (23.11.2026 k, branch `orch/sl-funnel-20261123k`)

Nothing dropped or moved out of its block. One line in each answer panel; one paragraph on `/metode`.

| Item | Funnel pass 23.11 (k) |
|---|---|
| "Højst 30 dages ventetid: N % af forløbene (hele landet N %)" (`within30`), region page | New, in the answer panel between the national line and "Et år før i regionen", all widths; `data-figure="share"`, `data-record-id`; muted line, own share bold like the national line, the country's share in brackets. Left out when the publisher's "0-30 dage" count is not published (never "0 %") |
| Same line, treatment page | New, between the figure's sentence and "Et år før i hele landet": "Højst 30 dages ventetid: N % af forløbene", no brackets |
| Same line, home | New, after the answer (and after the national line when a region is chosen), changes with both pickers; not in the live region (only the figure is read on a change) |
| Source line of those three blocks | "Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen, ..." (region page and home were "Kilde: Sundhedsdatastyrelsen, ..."; the treatment page already said so for the median). Link, quarter, "Udgivet", next release unchanged |
| `/metode` "Hvad tallet betyder" | New paragraph on the share (the publisher's »0-30 dage« count over the mean's courses, whole percent, not the 30-day right); the median paragraph now says the source line begins »Egne beregninger« for figures we calculated |
| "Et år før", "Udvikling over tid", lists, next step | Unchanged; move down by the line's height (28 px, 52 px where it wraps at 375) |

### Funnel pass (23.11.2026 m, branch `orch/sl-funnel-20261123m`)

Nothing dropped or moved out of its block. One line in home's answer panel.

| Item | Funnel pass 23.11 (m) |
|---|---|
| Home: "Et år før i regionen: N dage ({kvartal})" / "Et år før i hele landet: ..." (`year-ago`) | New, in the answer panel under "Højst 30 dages ventetid", above "Alle regioner, kortest først", all widths; the same component and words as on result pages (`YearAgoLine` in `History.tsx`), `data-figure="wait"`, `data-record-id`; changes with both pickers; not in the live region. "Ikke offentliggjort" when not published; left out when the data does not reach a year back |
| Home ranked list, links, source line, next step | Unchanged; move down by the line's height (28 px; 52 px at 375 with a region, where the line wraps) |

### Funnel pass (23.11.2026 n, branch `orch/sl-funnel-20261123n`)

Nothing dropped or moved out of its block. One muted line under one link on 30 of 60 result pages; one constant on `/metode`.

| Item | Funnel pass 23.11 (n) |
|---|---|
| "Hvis du selv vil vælge sygehus": Mit Sygehusvalg search name (`msv-term`) | New on the treatment and region pages of kunstig hofte, kunstigt knæ, brok, galdesten and menisk, in both copies of the block (in the flow below 64rem, side column from 64rem): directly under the Mit Sygehusvalg link, same list item, muted text-sm, one line. "Søg der på »Kunstig hofte«." / »Kunstigt knæ« / »Galdesten« / »Meniskoperation«; brok: "Søg der på fx »Lyskebrok« eller »Navlebrok«." Not on the other five groups' pages, not on home |
| `/metode` "Faste værdier, der ikke kommer fra datasættet" | One more item: "Søgeord i Mit Sygehusvalg for kunstig hofte, kunstigt knæ, brok, galdesten og menisk", source Mit Sygehusvalg on eSundhed, checked 23 November 2026 (6 items, was 5) |
| Result pages' side column from 64rem | Nav follows the next step 24 px below (was 32 px), the nav's own section spacing; T6's other-treatment links stay on the 1440 × 900 first screen |
| borger.dk link, Mit Sygehusvalg link and its words, patient-guidance line, the rules | Unchanged |

### Funnel pass (24.11.2026 a, branch `orch/sl-funnel-20261124a`)

Nothing dropped. The next-release date moves from a constant to the data; one row in `/metode`'s source table.

| Item | Funnel pass 24.11 (a) |
|---|---|
| Source lines: "Næste udgivelse er planlagt til {dato}." / overdue "En nyere udgivelse var planlagt til {dato}. Se udgivelseskalenderen." | Same words, same states and place; the date is the release calendar's (`nextRelease.date`, read by `npm run data`), not `NEXT_RELEASE` in `constants.ts`. No date in the calendar: no cue (as when the data is newer than the planned edition) |
| `/metode` source table "Næste udgivelse" (`next-release-row`) | New row after "Udgivet": "11. december 2026, tal til og med 3. kvartal 2026. Efter Sundhedsdatabankens udgivelseskalender, kontrolleret {tidspunkt}." (calendar linked); with no date "Ingen planlagt dato fundet. Se Sundhedsdatabankens udgivelseskalender." |
| `/metode` "Faste værdier, der ikke kommer fra datasættet" | "Næste planlagte udgivelse" leaves the list (5 items, was 6): it is no longer a hand-kept value |
| Weekly data refresh PR | Also opens when only the calendar's date for the next edition is announced, moved or dropped; its table gains "næste udgivelse {dato}" |

### Funnel pass (24.11.2026 b, branch `orch/sl-funnel-20261124b`)

Nothing dropped or moved out of its block. Four words in the figure sentence, one sentence in the result note, one
paragraph on home, two paragraphs and a quote on `/metode`.

| Item | Funnel pass 24.11 (b) |
|---|---|
| One-line explanation under the figure (`AnswerFigure`, home, treatment and region pages) | "gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i ... / i hele landet, beregnet ud fra N forløb." (adds "fra endt udredning til behandling"). The missing-figure sentence is unchanged |
| Treatment and region page note (`ResultNote`) | New second sentence: "Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så tiden fra henvisning til endt udredning er ikke med." Other sentences and the `/metode` link unchanged |
| Home "Hvad betyder tallet?" (`measure`) | New second paragraph: the start after udredning, "Tiden fra henvisning til endt udredning er altså ikke med", and the start at the referral for a patient assessed elsewhere (4 paragraphs, was 3) |
| `/metode` "Hvad tallet betyder" (`measure-definition`) | New after the first paragraph: the start and its exception, periods taken out (ferie, clinical), consideration time may count; planned, non-acute, publicly paid courses whose wait ended in the quarter, none over 730 days; then the publisher's sentence quoted from the data with "Kilde: fanen »Dokumentation« i Excel-filen" (linked) |
| `data/manifest.json` | New `definition` (five sentences from the Excel "Dokumentation" text box); `data:check` asserts their key words |

### Funnel pass (24.11.2026 e, branch `orch/sl-funnel-20261124e`)

Nothing dropped or moved out of its block. On børne- og ungdomspsykiatri's six pages the deadline sentence is replaced
by that group's own; one line on home; one constant on `/metode`.

| Item | Funnel pass 24.11 (e) |
|---|---|
| Next step's rule (`extended-choice`) on børne- og ungdomspsykiatri's treatment page and five region pages, both copies (in the block below 64rem, under the result note from 64rem) | "Er dit barn henvist til børne- og ungdomspsykiatrien, gælder andre frister. Kan regionen ikke begynde udredningen inden for 1 måned, eller ikke udrede færdigt og begynde behandlingen inden for 2 måneder efter henvisningen, kan I vælge et privathospital, som regionerne har aftale med. Det hedder udvidet frit sygehusvalg. Fristerne regnes fra henvisningen og gælder dit barns eget forløb, ikke regionens gennemsnit. De gælder for henvisninger fra 1. januar 2026." with "Kilde: lov nr. 1762 af 29. december 2025" (retsinformation). `data-rule="child-psych"`; was the 30-day sentence |
| Next step's rule on every other treatment's pages | Unchanged 30-day sentence (`data-rule="general"`) |
| Home "Hvis du selv vil vælge sygehus" | New line under the 30-day sentence (`child-psych-rule`): "I børne- og ungdomspsykiatrien er fristerne andre: udredningen skal begynde inden for 1 måned og behandlingen inden for 2 måneder efter henvisningen (henvisninger fra 1. januar 2026)." with the same source. Side column at 1440 is 692 px high, still under a 768 px screen |
| `/metode` "Faste værdier, der ikke kommer fra datasættet" | New constant `CHILD_PSYCH_DEADLINES` ("Børne- og ungdomspsykiatri: udredningen begynder inden for 1 måned, endelig udredning og behandling inden for 2 måneder efter henvisningen", "Kontrolleret 24. november 2026"); 6 items, was 5 |
| `config/sources.json` | New link `childPsychRight`, checked by `npm run links` |

### Funnel pass (24.11.2026 g, branch `orch/sl-funnel-20261124g`)

| Item | Change |
|---|---|
| Treatment pages (10): "Hvilken region hører min kommune til?" (`region-help`) | New, right under the result note: home's closed disclosure, same summary, same 98 names, same source line; each region name links to `/speciale/{gruppe}/{region}` |
| Region pages (50): the same disclosure | New, right under the result note: the page's own region first, bold, `data-current`, no link; the other four link to the same treatment's page for their region |
| Home's disclosure | Unchanged (same markup, now `src/components/RegionHelp.tsx`, still closed when a region is chosen) |
| `/metode` constant `MUNICIPALITIES` | Label now "Kommuner i hver region (hjælpen til at finde sin region, på forsiden og på hver behandlings sider)"; value, source and date unchanged |
| Figures, list, note, next step, history, side column | Unchanged; the figure's position does not move (it sits above the new line) |


### Funnel pass (24.11.2026 i, branch `orch/sl-funnel-20261124i`)

Nothing dropped, moved or reworded on any page. Only home's document title changes, and only when the address carries
a choice.

| Item | Change |
|---|---|
| Home `<title>` with a choice in the hash (`/#behandling=...&region=...`, the breadcrumb's way home, a picker changed) | The result page's own full title for that choice: "Ventetid på {term} i {region} \| Speciallægetjek", or "... i alle regioner \| Speciallægetjek" for "Hele landet" (`choiceTitle`, `share.ts`); was always "Speciallægetjek: ventetid til behandling i din region" |
| Home `<title>` at a bare `/`, before any choice | Unchanged: "Speciallægetjek: ventetid til behandling i din region" (served, and after the script starts) |
| Title template | Unchanged text, now one constant (`withSiteName` in `seo.ts`) shared by `layout.tsx` and home |
| Every other page's title, description, canonical, OG | Unchanged |

### Funnel pass (24.11.2026 j, branch `orch/sl-funnel-20261124j`)

Nothing dropped, moved or reworded on any page. Only the HTML gains one invisible script per page with a breadcrumb.

| Item | Change |
|---|---|
| Breadcrumb on the 10 treatment pages, 50 region pages and `/metode` | Same text, targets and place; now also emits a JSON-LD `BreadcrumbList` (`breadcrumbLd` in `seo.ts`): the crumbs' labels, positions from 1, canonical addresses (`/`, `/speciale/{gruppe}`, `/speciale/{gruppe}/{region}`, `/metode`), never the way home's hash |
| `/metode` JSON-LD `Dataset` | Unchanged content; now serialised by the shared `ldJson` (same `<` escape) |
| Home, the 404 | No trail, no new markup |
| Titles, descriptions, canonicals, OG, page heights | Unchanged |

### Funnel pass (24.11.2026 k, branch `orch/sl-funnel-20261124k`)

Nothing dropped, moved or reworded on any page. At default text size every page looks as before.

| Item | Change |
|---|---|
| Region page "Andre behandlinger i {region}" (`other-treatments`), 50 pages | Same heading, 9 links, targets, figures, flag and source line. With enlarged browser text on a phone (screen under `20em`) each row stacks: name, its figure under it, a 12 px gap; before, the row could not wrap and pushed the page up to 147 px sideways. From `20em` the row is as before |
| Every other page and block | Unchanged; no page scrolls sideways at 150 % or 200 % text at 320 to 414 px, or at 200 % at 768 and 1440 |
| Overflow guards in five e2e specs | Now compare with `clientWidth`, not `window.innerWidth`, which grows with the overflow on a phone |

### Funnel pass (24.11.2026 l, branch `orch/sl-funnel-20261124l`)

Nothing dropped, moved or reworded on any page.

| Item | Change |
|---|---|
| Home "Hvis du selv vil vælge sygehus": Mit Sygehusvalg search name (`msv-term`) | New on home, in the same place and words as on the result pages (under the Mit Sygehusvalg link, same list item, muted text-sm, one line) for the treatment chosen in the picker: kunstig hofte, kunstigt knæ, brok, galdesten, menisk. Follows every picker change, a sent link and the breadcrumb's way home; none for the five mixed groups, so the default (somatik) and the static HTML print nothing. Not in the live region |
| Home's pickers, answer, list, rules and links | Unchanged; the pickers do not move when the line appears, and home's sticky side column is 712 px with the longest name (692 before), under 768 at 1440 × 768 |
| Treatment and region pages, `/metode`, the 404 | Unchanged |

### Funnel pass (24.11.2026 m, branch `orch/sl-funnel-20261124m`)

Nothing dropped or moved. One block reworded.

| Item | Change |
|---|---|
| `/metode` lead (`metode-lead`) | Was "Alle tal på siden kommer fra én officiel kilde. Intet er skønnet, afrundet eller udfyldt. Mangler et tal, står der »Ikke offentliggjort«." Now: "Ventetiderne og antallet af forløb er gengivet, som Sundhedsdatastyrelsen har offentliggjort dem: intet er skønnet, afrundet eller udfyldt. Mangler et tal, står der »Ikke offentliggjort«. Andelen med højst 30 dages ventetid og medianen regner vi selv ud fra dem; deres kildelinje begynder med »Egne beregninger«. Frister og andre faste værdier står med deres egen kilde." Every fact of the old lead is kept; no links, so the contents list is still the first stop after the breadcrumb |
| `/metode` contents, sections, tables, constants | Unchanged; at 375 × 812 the whole contents list is still on the first screen (last link ends at 759 px) |
| Home, treatment and region pages, the 404 | Unchanged |

### Funnel pass (24.11.2026 n, branch `orch/sl-funnel-20261124n`)

Nothing dropped, moved or reworded on screen. Print only.

| Item | Change |
|---|---|
| Ranked list bars, the solid own-region bar, the national tick (list and legend) | Print with their colours (`print-color-adjust: exact`); before, a default print showed none of them under "Stregen på hver linje er hele landet." |
| Share button, "Udvikling over tid i ...", "Andre behandlinger i ..." jump, header nav, breadcrumb, home's links under the answer, "Mangler din behandling?", closed "Hvilken region hører min kommune til?", "Regioner" list, a treatment page's plain "Andre behandlinger" list (prints with its figures since funnel pass 25.11.2026 j) | Left out on paper (`print:hidden`, or the closed-disclosure rule in `globals.css`); all unchanged on screen |
| Region page's "Andre behandlinger i {region}" with figures and source line, an opened municipality list, every figure, note, next step and history | Print as before |


### Funnel pass (24.11.2026 o, branch `orch/sl-funnel-20261124o`)

Nothing dropped, moved or reworded on screen. Home's reading of its own address only.

| Item | Change |
|---|---|
| Home's hash (`#behandling=...&region=...`) | A damaged value (trailing `.` `)` `,`, `&amp;`, "æ", "Region", a label, a municipality) opens the choice it meant and the address bar shows the clean slugs; before, the field fell back to its default without a word |
| Home, treatment and region pages, `/metode`, the 404 | Unchanged |

### Funnel pass (24.11.2026 p, branch `orch/sl-funnel-20261124p`)

Nothing dropped: the child rule moves from a line under the 30 days on every home choice to the full rule in place of
the 30 days when børne- og ungdomspsykiatri is chosen, as on that group's six pages.

| Item | Change |
|---|---|
| Home "Hvis du selv vil vælge sygehus", deadline rule (`extended-choice`) | Follows the treatment picker (`HomeExtendedChoiceRule`): the 30-day sentence (`data-rule="general"`) for nine groups and the static HTML; the full child rule (`data-rule="child-psych"`, "Er dit barn henvist til børne- og ungdomspsykiatrien, gælder andre frister. ...", source lov nr. 1762) for børne- og ungdomspsykiatri |
| Home line "I børne- og ungdomspsykiatrien er fristerne andre: ..." (`child-psych-rule`) | Removed; its content is the child rule above, shown when that group is chosen |
| Home side column at 1440 × 900 | Mit Sygehusvalg link ends at 747 px (was 899) for the default and the nine general groups; 891 for child psychiatry. Block 540 px high (was 692) |
| Treatment and region pages, `/metode` | Unchanged |

### Funnel pass (24.11.2026 q, branch `orch/sl-funnel-20261124q`)

Nothing dropped: the patient-guidance sentence keeps its words and place in the next step; it gains the region's office.

| Item | Change |
|---|---|
| "Hvis du selv vil vælge sygehus", patient-guidance line (`patient-guidance`) | Region pages: "Spørg din læge eller patientkontoret i Region Syddanmark, telefon 76 63 14 90, hvis du er i tvivl om dine muligheder." (office linked to the region's page, phone a `tel:` link); Sjælland and Nordjylland the same shape; Midtjylland adds "Du kontakter det via en formular på regionens side. Er du fritaget for digital post eller har du ikke MitID, kan du ringe på 78 41 04 44."; Hovedstaden "Spørg din læge eller patientvejlederen på dit hospital, ... Region Hovedstaden har en på hvert hospital: oversigt hos Styrelsen for Patientsikkerhed." Treatment pages and home with "Hele landet": the old sentence with "regionens patientvejledning" linking Styrelsen for Patientsikkerhed's overview |
| Home, same line | Follows the region picker (`HomePatientGuidance`, `publishHomeRegion` in `home-choice.ts`); the static HTML links the overview |
| Treatment and region pages from 64rem | The line moves from the side column to the reading column, under the 30-day rule (as the rules did in 23.11.2026 c); T6's "Galdestensoperation" on `/speciale/brok/sjaelland` at 846 px (was 895) |
| `/metode` "Faste værdier" | New entry: "Regionernes patientvejledning: telefon og side for hver region", source Styrelsen for Patientsikkerhed, checked 24. november 2026 (7 entries, was 6) |
| `config/sources.json` | Five new links (overview plus four region pages), so the weekly link check reads them |

### Funnel pass (24.11.2026 r, branch `orch/sl-funnel-20261124r`)

Nothing dropped or moved. Two sentences added in two places.

| Item | Change |
|---|---|
| Treatment and region page note (`ResultNote`, `result-note`) | New after "ikke en forventning til, hvor længe du skal vente.": "Tallet gælder planlagte, ikke akutte forløb, som det offentlige betaler. Forløb med mere end 2 års ventetid er ikke med." (`CountedCourses`). Other sentences and the `/metode` link unchanged |
| Home "Hvad betyder tallet?" (`counted`) | The same two sentences as a new second paragraph (5 paragraphs, was 4) |
| `/metode` "Hvad tallet betyder" | Unchanged: it already said it, with "730 dages" |

### Funnel pass (24.11.2026 s, branch `orch/sl-funnel-20261124s`)

Nothing dropped or moved. One group link added to a sentence, one constant listed.

| Item | Change |
|---|---|
| Home "Hvis din behandling ikke står på listen" (`not-listed`), closest-group paragraph (`not-listed-closest`) | Was "Skal du opereres, kommer Alle operationer nærmest. Ellers er det Alle behandlinger på sygehus (somatik). Begge er ...". Now names "Operationer på knogler, muskler og led" (`/speciale/knogler-muskler-led`) first for operations on bones, muscles or joints, with six body-part examples, then "Alle operationer", then somatik, "Alle tre er ..."; ends with "Kilde: Sundhedsdatastyrelsens klassifikation af operationer" (muted, the PDF `/metode` already links). Block 555 px high at 375 (was 459), 356 at 1440 (was 308) |
| `/metode` "Faste værdier" | New entry: "Operationer på knogler, muskler og led (operationskapitel KN): operationer på ryg og hals, ... samt ankel og fod", source the classification, checked 24. november 2026 (8 entries, was 7) |
| Treatment and region pages | Unchanged |

### Funnel pass (24.11.2026 t, branch `orch/sl-funnel-20261124t`)

Nothing dropped or moved. Two sentences (one on psychiatry) added at the start of one note on 30 pages.

| Item | Change |
|---|---|
| Result note (`result-note`) on the 30 treatment and region pages of somatik, psykiatri voksne, børne- og ungdomspsykiatri, alle operationer, knogler-muskler-led | New span `group-mix` after the group gloss: "Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling." The 18 somatic-mix pages add "Disse behandlinger har deres egne tal: Kunstig hofte, Kunstigt knæ, Brokoperation, Galdestensoperation og Meniskoperation." (5 links, the region page's region kept). Note at 375: 528 px on alle operationer, Region Syddanmark (was 408), 456 on psykiatri voksne (was 408); at 1440: 336 (was 264) |
| The other 30 result pages, home, `/metode`, the 404 | Unchanged |

### Funnel pass (25.11.2026 a, branch `orch/sl-funnel-20261125a`)

| Item | Change |
|---|---|
| Result note (`result-note`) on all 60 treatment and region pages | One `<p>` became a `<div>` of short `<p>`s with the same words in the same order: the group gloss and, on treatment pages, "Tallene gælder Sundhedsdatastyrelsens gruppe »…«" (`result-note-lead`, only when there is text); a mixed group's "Tallet er et gennemsnit ..." with its links (`result-note-mix`, the 30 mixed pages only); "Regionen er patientens bopælsregion ..."; "Tallet gælder planlagte ..." plus "Ventetiden regnes fra ..."; "Gennemsnittet omfatter også ..." plus the comparison caution and "Sådan er tallene opgjort". Longest paragraph at 375: 7 lines (was 15 to 24); at 320: 8 (was 18 to 27). Note height at 375: 400 to 632 px (was 360 to 576) |
| Everything else | Unchanged; no word, link or figure added or dropped |

## Funnel pass 25.11.2026 b: the country's figure in "Andre behandlinger i {region}"

| Element | Change |
|---|---|
| Region page "Andre behandlinger i {region}" (`other-treatments`), 50 pages | Each of the 9 rows prints, under the region's figure (`other-treatment-figure`, unchanged), "hele landet N dage" (`other-treatment-national`) for the same treatment and the latest quarter, muted `text-sm`, right-aligned; under `20em` stacked under the figure at the name's left edge. Left out if the national figure is not published (none in 2. kvartal 2026). Heading, quarter line, flag, links, targets and source line unchanged. Prints |
| Treatment pages' "Andre behandlinger" | Unchanged: plain links |
| Home's "Andre behandlinger i {region}" link | Unchanged; lands on the list above |

## Funnel pass 25.11.2026 c: what a row in the ranked list is

| Element | Change |
|---|---|
| "Alle regioner, kortest først" on home and all 60 treatment and region pages | New muted line under the heading, before the tick legend: "Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på." (`list-basis`, `ListBasis` in `WaitList.tsx`, rendered by `TickLegend short`). The legend's top margin is 12 px (was 16) |
| List heading, legend, rows, aria-label ("efter bopælsregion") | Unchanged |
| Result note's "Regionen er patientens bopælsregion, ikke sygehusets" | Unchanged |


## Funnel pass 25.11.2026 d: the reading column's rules get their heading

| Item | Change |
|---|---|
| Treatment (10) and region (50) pages from 64rem: frit sygehusvalg, the deadline rule and the patient guidance sentence in the reading column | Same three blocks, same words, same order, same place (after "Hvilken region hører min kommune til?", before the history), now one `section` (`ChoiceRulesSection`, `data-testid="choice-rules"`) under a new section heading "Frit og udvidet frit sygehusvalg" (`h2#frit-sygehusvalg`, 1.375rem bold), 48 px above it (was 16 px to the first paragraph). Hidden below 64rem, as the three blocks were |
| Side column's next step "Hvis du selv vil vælge sygehus" (`#rettigheder-rail`) | Unchanged: heading, the borger.dk and Mit Sygehusvalg links, the search term line |
| Next step below 64rem (`#rettigheder`) | Unchanged |

## Funnel pass 25.11.2026 e: what Mit Sygehusvalg's figures are

| Item | Change |
|---|---|
| Mit Sygehusvalg link in "Hvis du selv vil vælge sygehus" (home, `#rettigheder`, `#rettigheder-rail`) | Same address. Words: "Forventet ventetid i uger på det enkelte sygehus: Mit Sygehusvalg" (was "Forventet ventetid på det enkelte sygehus: Mit Sygehusvalg"). Two lines in the 320 px side column, as before |
| Mit Sygehusvalg's figures (`msv-units`) | New below 64rem on home and all 60 result pages, under the link and the search name, same list item, muted text-sm: "Tallene på Mit Sygehusvalg er sygehusenes egne forventninger, ikke afsluttet ventetid som her. Ventetid til behandling regnes også der fra endt udredning.", linked to MSV4. Hidden from 64rem; not in the side column's copy |
| Search name line, rules, patient guidance, side column at 1440 (T6 links), home's sticky column at 1440 × 768 | Unchanged |


## Funnel pass 25.11.2026 f: the answer names the next step on phones

| Item | Change |
|---|---|
| Treatment (10) and region (50) pages below 64rem: "Hvis du selv vil vælge sygehus" (`rights-jump`) | New, in the answer panel straight under "Udvikling over tid i {region}" / "... i hele landet": in-page link to the next step (`#rettigheder`), 44 px target. Hidden from 64rem and on paper. The list below moves 48 px down |
| Next step below 64rem (`#rettigheder`), side column's next step (`#rettigheder-rail`) | Unchanged: heading, rules, links, search term, units line, patient guidance |
| "Udvikling over tid", "Et år før", share, list, note, municipality list, history, side column | Unchanged |
| Home | Unchanged |

## Funnel pass 25.11.2026 g: closest groups keep the chosen region

Home's three closest-group links in "Hvis din behandling ikke står på listen" now follow the region picker through
`HomeNotListedBox` and the existing home-region store: `/speciale/{group}/{region}` for a region, `/speciale/{group}`
for "Hele landet" and static HTML. Same labels, order, sources, classes and content; nothing dropped.

## Funnel pass 25.11.2026 j: the country's figures in a treatment page's "Andre behandlinger"

| Item | Change |
|---|---|
| Treatment pages' "Andre behandlinger" (`other-treatments`), 10 pages | Now a figure block (`section`), as on region pages: heading "Andre behandlinger" unchanged; new muted line "Gennemsnitlig ventetid i hele landet, {kvartal}" (`other-treatments-basis`); one "Ældre tal" flag when the quarter is old; each of the 9 links keeps its target (`/speciale/{x}`) and has the country's figure for that treatment and quarter on its right (`other-treatment-figure`, `data-figure="wait"`), or "Ikke offentliggjort" in muted text; no "hele landet" line under it; a source line closes the list. Prints (was `print:hidden`) |
| Region pages' "Andre behandlinger i {region}" | Unchanged (same component, same output; the basis line gains only `data-testid="other-treatments-basis"`) |
| "Regioner" list, next step, answer, list, note, history | Unchanged; the list's heading starts where it did (3,804 / 2,998 / 730 px at 375 / 768 / 1440) |

## Funnel pass 25.11.2026 k: home's answer says a mixed group's figure is a mix

Nothing dropped or moved out of order. One paragraph added inside home's answer card for 30 of 60 choices.

| Item | Change |
|---|---|
| Home answer card (`result`), groups somatik, psykiatri voksne, børne- og ungdomspsykiatri, alle operationer, knogler-muskler-led, all 6 region choices | New muted paragraph `home-group-mix` after "Et år før" and before "Alle regioner, kortest først": "Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling."; the three somatic mixes add "Disse behandlinger har deres egne tal:" with Kunstig hofte to Meniskoperation linked to their result pages (region page for a chosen region, treatment page for "Hele landet"), `prefetch={false}`. 144 px at 375 (72 on psychiatry), 96 at 768 and 1440 (48); the list heading moves down by that plus 12 px |
| Home with one of the five single operation groups | Unchanged |
| Selects, hints, the figure, national, 30-day and year-ago lines | Unchanged; the region select stays at the same y when the treatment changes |
| Result pages, `/metode`, the 404 | Unchanged (`GroupMix` gains an optional `noPrefetch`, off there) |

## Funnel pass 25.11.2026 l: a way in to the country's other-treatment figures

Nothing dropped or moved out of order. One link added on home with "Hele landet" and one jump on treatment pages below 64rem.

| Item | Change |
|---|---|
| "Andre behandlinger i hele landet" (`home-other-treatments`), home with "Hele landet" | New, all 10 treatments: third line under "Ventetid på ..., alle regioner" and "Udvikling over tid i hele landet", before "Send tallene til en anden"; links `/speciale/{gruppe}#andre-behandlinger`, `prefetch={false}`, 44 px, `print:hidden` (the list's existing class). Everything under it on home moves down 44 px |
| "Andre behandlinger i {region}" (`home-other-treatments`), home with a region | Unchanged |
| Treatment page jump "Andre behandlinger i hele landet" (`other-treatments-jump`), 10 pages | New below 64rem, under the note and the municipality list, before the next step: jumps to the side column's "Andre behandlinger" heading. Hidden from 64rem (the list is beside the result) and on paper. 52 px (44 + 8); the next step, history and lists below move down 52 px at 375 and 768 |
| Region page jump, treatment page heading "Andre behandlinger", its rows, figures, source line | Unchanged |

## Funnel pass 25.11.2026 m: /metode's way home gives the choice back

Nothing dropped, moved or reworded. Only link targets change; no text, figure, control or position.

| Item | Change |
|---|---|
| Header "Metode og kilder" and footer "Metode og kilder", every page | Same text and place. On home with a choice in the address: `/metode#behandling={gruppe}&region={region}` (follows the pickers); on a treatment page `/metode#behandling={gruppe}`; on a region page `/metode#behandling={gruppe}&region={region}`, already in the static HTML. Elsewhere, and on home without a choice, a bare `/metode`. `aria-current` on `/metode` unchanged. With a hash the link does not let Next.js scroll (it hid the header by 44 px); `/metode` starts at its top before paint |
| Result note "Sådan er tallene opgjort", 60 result pages | Same text and place; target carries the page's choice as above |
| `/metode` breadcrumb "Forside" / phone "Til forsiden" | Same text and place. Target: the choice its address arrived with (`/#behandling=...&region=...`), kept when an in-page anchor replaces the hash; a bare `/` without one, for a damaged hash, and in the static HTML and the JSON-LD trail. Supersedes "`/metode` breadcrumb: `/`, a fresh start" (funnel pass 23.11.2026 d) |
| Header logo, the 404's "Gå til forsiden" | Unchanged: `/`, a fresh start |

## Funnel pass 25.11.2026 n: home's municipality list picks the region directly

Nothing dropped, moved or reworded. Only the region names inside home's open municipality disclosure become interactive controls once JavaScript starts.

| Item | Change |
|---|---|
| Home "Hvilken region hører min kommune til?" (`region-help`) | Same summary, 98 municipalities and Danmarks Statistik source line. Once hydrated, each non-selected region name is an inline spruce underlined button (`aria-label="Vælg {region}"`) that picks that region in the tool, closes the disclosure and moves focus to "Din region" (bringing the select and new answer back into view if the reader scrolled down). With a region chosen, that region sits first in bold with `data-current` and no button, matching region pages. In static HTML and without JavaScript all five stay plain bold text (0 buttons). Zero requests, cookies or storage |
| Treatment and region pages' `region-help` (60 pages), `/metode`, the 404 | Unchanged |

## Funnel pass 25.11.2026 o: treatment pages' "Andre behandlinger" sits before "Regioner"

Nothing dropped, added or reworded. Only the order of the two side-column lists on the 10 treatment pages changes to match all 50 region pages.

| Item | Change |
|---|---|
| Treatment pages' side nav (`Rail`), 10 pages | "Andre behandlinger" (with the country's figure per row since 25.11 j) now precedes "Regioner", matching region pages. At 1440 × 900 it lifts by 276 px (709-743 → 433-467 px), putting 8 of 9 rows on the first screen on all 10 pages (was 1 to 2 of 9; 80 of 90 rows vs 18 of 90). At 375 px it lifts by 276 px (3,856 → 3,580 px on kunstig hofte) straight after the history table; at 768 px it sits in the left column beside "Regioner" (both at 3,050 px). All 5 "Regioner" links remain right below it |
| Region pages (50), home, `/metode`, the 404, print output | Unchanged |

## Funnel pass 25.11.2026 p: /metode's treatment list links each group (keeping the carried region)

Nothing dropped, reworded or shifted in height. All 10 treatment names in `/metode`'s "Behandlinger og officielle betegnelser" become links.

| Item | Change |
|---|---|
| `/metode` "Behandlinger og officielle betegnelser" (`mapping`), 10 items | Each group label (`MethodGroupList`, `src/components/MethodLink.tsx`) now links to `/speciale/{slug}` in static HTML, without JavaScript and without a carried region (was plain unlinked `<span>`, 0 of 10). When `/metode` arrived with a carried place region in its hash (`carriedRegion` in `url-state.ts`, e.g. `#behandling=brok&region=sjaelland`), all 10 link to `/speciale/{slug}/{region}`, kept after in-page jumps such as `#behandlinger`; `prefetch={false}` prevents leaking the region in background requests. Padded 44 px tap target (`-my-2.5 py-2.5 min-h-11`, focus ring on the words); list height and total page height unchanged (789 / 647 / 647 px; 7,090 / 5,207 / 5,015 px at 375 / 768 / 1440) |
| Official titles, sheet names, unmapped-labels note, KN classification link, breadcrumb, contents nav, other pages | Unchanged |

## Funnel pass 26.11.2026 b: the other-treatments jump moves into the answer panel

| Item | Change |
|---|---|
| Region page jump "Andre behandlinger i {region}" (`other-treatments-jump`), 50 pages | Moved below 64rem from after the note and the municipality list into the answer panel (`region-latest`), under "Hvis du selv vil vælge sygehus" (`rights-jump`), before "Alle regioner, kortest først". Same words, same target (`#andre-behandlinger`), 44 px, hidden from 64rem and on paper. One copy per page |
| Treatment page jump "Andre behandlinger i hele landet" (`other-treatments-jump`), 10 pages | Same move, into the `result` panel under `rights-jump` |
| Component | New `OtherTreatmentsJump` in `src/components/Rail.tsx` (both page kinds), replacing the two inline copies |
| Note, municipality list, next step, history, side column, home | Unchanged; below 64rem everything after the panel sits 8 px higher (the jump's old `mt-2` gap is gone) |


## Funnel pass 27.11.2026 a: home's answer names the next step on phones

| Item | Change |
|---|---|
| Home's answer (`result`), all 60 choices below 64rem: "Hvis du selv vil vælge sygehus" (`rights-jump`) | New, the result pages' `RightsJump` (`InfoBlocks.tsx`), under the answer's lines (after the year-ago line and, on mixed groups, the mixed-group sentence), before "Alle regioner, kortest først". In-page link to home's next step (`#rettigheder`), 44 px target, hidden from 64rem and on paper. The tap keeps the choice in the address (home's in-page anchor handling, v2 r2) |
| Home's links under the list (alle regioner, history, other treatments, share), next step, note, desktop | Unchanged; below 64rem everything after the answer's lines sits 44 px lower |

## Funnel pass 27.11.2026 b: home's answer holds its links

| Item | Change |
|---|---|
| Home's "Udvikling over tid i {region}" / "... i hele landet" (now in `home-history`) | Moved from the list under "Alle regioner, kortest først" into the answer, under "Hvis du selv vil vælge sygehus" (phones) and before the list. Same words, target (`#udvikling` on the region or treatment page), 44 px, not on paper |
| Home's "Andre behandlinger i {region}" / "... i hele landet" (`home-other-treatments`) | Moved the same way, right after the history link. Same words, target, test id, 44 px, not on paper |
| "Ventetid på ..., alle regioner", "Send tallene til en anden" | Unchanged, still under the list |
| Everything else on home, result pages, `/metode` | Unchanged. The answer grows 88 px and the list under it shrinks 88 px, so the next step and all below keep their place |

## Funnel pass 27.11.2026 c: a treatment page's municipality list sits with the region names

| Item | Change |
|---|---|
| Treatment pages (10): "Hvilken region hører min kommune til?" (`region-help`) | Moved from under the result note into the answer panel (`result`), after "Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på." (`list-basis`) and before "Stregen på hver linje er hele landet." and the rows. Same component, summary, 98 names, region links to `/speciale/{gruppe}/{region}`, source line, closed, 44 px, left out on paper. One copy per page. `TickLegend` gets an optional `help` slot (short form only) |
| Region pages (50), home, `/metode`, the 404 | Unchanged |
| Treatment pages' note, rules section, next step, history, side column | Same order; below the panel everything sits about 4 px higher (the disclosure and its gap left, the panel grew 48 px) |

## Funnel pass 28.11.2026 a: "Mangler din behandling?" under "Andre behandlinger" on all 60 result pages

Nothing dropped, moved or reworded. One closed native disclosure added under "Andre behandlinger" on every treatment and region page.

| Item | Change |
|---|---|
| Treatment (10) and region (50) pages: "Mangler din behandling?" (`not-listed-help`) | New closed `<details>` (`NotListedHelp` in `InfoBlocks.tsx`), rendered in `Rail.tsx` directly after "Andre behandlinger" (`other-treatments`, inside the same wrapper column so the 768 px two-column grid stays balanced and 0 rows move off the 1440 × 900 first screen) and before "Regioner". Summary 44 px, link style matching `RegionHelp` and "Ældre kvartaler". Shares `NotListedBody` with home's `NotListedBox`: explains that Sundhedsdatastyrelsen publishes ten groups only, names the narrowest closest group (`Operationer på knogler, muskler og led` with KN source, `Alle operationer`, `Alle behandlinger på sygehus (somatik)`), keeps the page's region on all 50 region pages, renders the current page's group as bold text with `aria-current="page"` instead of a self-link, and links Mit Sygehusvalg (44 px target). Works without JavaScript; hidden on paper when closed, prints when opened |
| Home `NotListedBox` (`not-listed`), `other-treatments` 9 rows and source line, "Regioner", `/metode`, the 404 | Unchanged (home shares `NotListedBody`, identical rendered HTML; "Regioner" sits 52 px lower at 375 and 1440, unchanged at 768) |

## Polish pass 30.11.2026 c: answer pages explain "Egne beregninger" and the 30-day share on the page

Nothing dropped or moved out of order. One short paragraph (`derived-note`) added to `MeaningBox` on `/` and `ResultNote` on all 60 result pages, plus a `<MethodLink>Sådan er tallene opgjort</MethodLink>` link in `MeaningBox`.

| Item | Change |
|---|---|
| Home `MeaningBox` (`#betydning`) | New paragraph `derived-note` (`DerivedFiguresNote kind="share"`) after the clock-definition paragraph when the edition carries 0-30 dage counts: explains that the 30-day share is our own calculation from Sundhedsdatastyrelsen's »0-30 dage« count, that waits are reproduced as published, and that the share does not show whether udvidet frit sygehusvalg was met. Last paragraph adds `<MethodLink>Sådan er tallene opgjort</MethodLink>` (carries the reader's choice in `/metode`'s hash without prefetching it) |
| Treatment pages' `ResultNote` (10 pages) | New paragraph `derived-note` (`DerivedFiguresNote kind="share-and-median"`) between the clock-definition paragraph and the 0-day caution: names both the 30-day share and the median as our own calculations, waits as published, and separates the share from udvidet frit sygehusvalg. `SourceLine` now derives `derived` dynamically from `hasWithin30(national) || s.median !== null` |
| Region pages' `ResultNote` (50 pages) | Same slot, `DerivedFiguresNote kind="share"` when `hasWithin30(mine.record)` is true (50 of 50 pages): names the 30-day share from »0-30 dage« as our calculation, waits as published, and separates the share from udvidet frit sygehusvalg |
| First screen (375 / 768 / 1440), `/metode`, 404, figures, First Load JS | Unchanged (+0 kB JS, 0 px shift on first screen) |

## Polish pass 01.12.2026 a: site `WebSite` JSON-LD on `/` and `WebPage` JSON-LD on all 60 result pages

Nothing dropped, moved, or visually changed (0 px layout change, 0 kB client JS change).

| Item | Change |
|---|---|
| `/` (`src/app/page.tsx`, `website-ld`) | New schema.org `WebSite` JSON-LD (`websiteLd` in `src/lib/seo.ts`): `@id` `/#website`, Danish name/description/language, `publisher` Speciallægetjek, `publishingPrinciples` `/metode`, `dateModified` from fetch date, and `isBasedOn` crediting Sundhedsdatastyrelsen on its official dataset. No `SearchAction` (choices stay in URL hash) |
| Treatment (10) and region (50) pages (`webpage-ld`) | New schema.org `WebPage` JSON-LD (`resultPageLd` in `src/lib/seo.ts`) alongside `BreadcrumbList`: `@id`, canonical `url` (no hash), `name` and dated `description` from `pageMeta`, `isPartOf` pointing to `/#website`, `publisher` Speciallægetjek, `primaryImageOfPage` matching the page's OG card, `about` (group label + official title), `spatialCoverage` (`Country` Danmark or `AdministrativeArea` region inside Danmark), `temporalCoverage` from `publishedPeriod` in `src/lib/data.ts` (`2024-07-01/...` for børne- og ungdomspsykiatri, `2020-01-01/...` for the other 9 groups), and `isBasedOn` crediting Sundhedsdatastyrelsen |
| `/metode` (`BreadcrumbList` + `Dataset`), 404 (0 JSON-LD scripts), visible UI | Unchanged |
