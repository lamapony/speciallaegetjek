# Speciallægetjek: status

_Last updated: 2026-11-21_

## Done (PR #1, `orch/sl-mvp`)

- Data research and decision: `docs/DATA.md`. One source passes the rule: Sundhedsdatabanken "Ventetid til behandling
  på sygehus" (Excel). Mit Sygehusvalg and sundhed.dk Find behandler fail it and are not fetched.
- Scaffold mirroring the Lønspænd blueprint: Next.js 15 static export, React 19, TS strict, Tailwind 4, ESLint 9,
  Vitest, Playwright + axe, `public/_headers` (CSP `'self'` only), `scripts/serve-out.mjs`, CI and weekly data refresh.
- Pipeline: `npm run data` reads the publication page, follows its `.xlsx` link (host allow-listed), parses 4 data sheets,
  writes 1,560 records (10 groups × 6 rows × 26 quarters; 108 not published) and a manifest; `data:check`; `data:build`.
- Lib with unit tests (24 in the first commit): ranking with stable ties and missing-last, filter, spread, stale flag, Danish formatting,
  mapping completeness, fetcher helpers, manifest diff, banner and list rendering.
- Design loop: 2 critic rounds (home 6 → 8, specialty page 5 → 7, scored before the final small fixes); `impeccable detect`
  clean on `/`, a specialty page, a region page and `/metode`. Screenshots in `.orchestra/shots/` (not committed).
- Screens: `/`, `/speciale/[slug]` (10), `/speciale/[slug]/[region]` (50), `/metode`, 404. SEO: titles, descriptions,
  canonical from `SITE_URL`, sitemap (62 URLs), robots, OG image, `lang="da"`, `noindex` by default.
- E2E (23 in the first commit): main flow at 375 px, specialty and region pages, 30-record audit, axe on 6 pages, reflow 320/375,
  tap targets, privacy (no non-local request, no request carries the choice, no cookies/storage), static files,
  sample banner vs manifest, stale flag with a mocked clock.

## Review fixes, round 1 (PR #2, merged into `orch/sl-mvp`)

- Referral list renders every § 7, stk. 2 exception (incl. gynækolog ved svangerskabsafbrydelse) and says "som
  udgangspunkt" for the rest; no blanket "kræver henvisning".
- Privacy copy narrowed: choices stay in the browser on the home tool; opening a treatment or region page is an ordinary
  request for that public page. E2E follows the link and reloads.
- Freshness tests derive their clocks from `manifest.sources[0].period.latestEnd`; the Q2 spread test uses a pinned fixture.
- `scripts/coverage.mjs`: fetch, `data:check` and `data:build` fail when any group × region × quarter record is absent
  (a blank cell stays a record with `null`).
- `predev`/`pretypecheck` run `data:build`, so `npm ci && npm run dev` works on a clean checkout.
- A published 0 gets no bar; the method page no longer says the data requests were sent (they are drafted).
- Unit tests 31, E2E 25 at that point.

## Review fixes, round 2 (Opus review of 20.11.2026, PR on `orch/sl-mvp-review-fixes`)

- Copy says "behandling på sygehus" as the publisher does; "offentlige sygehuse" is gone from the specialty subtitle,
  the meta description, the "Hvad betyder tallet?" box and the somatik note.
- `scripts/serve-out.mjs`: a malformed `%` path gets 400 instead of crashing the server; the root check compares
  against `ROOT + path.sep`.
- Home tool: only the answer figure is `aria-live`; the group note is shown from `showNote` in `data/specialties.json`.
- Fetcher fails when the edition label is missing; `data:check` asserts it. Header comment says 3 requests.
- The "Ældre tal" flag also shows on the big answer figure and on the history table (by its newest quarter).
- Region pages no longer print a self-computed "Nummer X af Y" rank.
- Region links in lists use the normal underlined link style.
- Data refresh: the dry run pushes nothing and opens no PR; real runs dispatch CI on the new branch; the needed repo
  setting is documented in the README. Request drafts moved to `docs/DATA-REQUESTS.md` (not sent).
- Unit tests 55, E2E 30.

## Redesign round 1 (PR on `orch/sl-redesign-r1`, 21.11.2026)

- Includes #4 and #5. New: `docs/redesign/INVENTORY.md`, `REFERENCE.md` (NHS My Planned Care), `ROUNDS.md` (critic
  scores per page and iteration), `scripts/round-shots.mjs`.
- Fixes: national figure first on treatment pages, quieter answer context, tick visible on the own-region bar, one-line
  row meta, breadcrumbs, method section rail, 404 links, no-JS fallback, next-release cue, natural page titles, Dataset
  JSON-LD, layout-shift-free hints. Review notes on #2 closed: privacy test race, inverted coverage range.
- Lighthouse (`/`, a treatment page, a region page, `/metode`): performance 0.94-0.99, accessibility 1, best practices 1;
  SEO 1 with a real `NEXT_PUBLIC_SITE_URL`, 0.66 on the default build only because of the deliberate `noindex`.

## Redesign round 2 (PR #7 on `orch/sl-redesign-r2`, 21.11.2026)

- Core flow: critic scores home 8.1 → 8.6 (8.7 with a region), treatment page 8.0 → 8.5, region page 8.0 → 8.6;
  `/metode` 8.0 → 8.4, 404 7.8 → 8.1. Details in `docs/redesign/ROUNDS.md`.
- Fixes: muted row source links, national line next to the answer, one list name, spread after the list, "valgt
  region" on static pages, region page as one block with one source line, compact history table, one straight tick,
  tighter phone head, quarter printed once, tablet rail side by side, `/metode` phone contents, calmer 404.
- E2E 43 (was 38), unit 61; Lighthouse 0.98-0.99 / 1 / 1; inventory unchanged (`INVENTORY.md`, "Round 2").

## Redesign round 3 (PR #8 on `orch/sl-redesign-r3`, 21.11.2026)

- Secondary pages, mobile and accessibility: critic scores home 8.5 → 8.7 (8.8 with a region), treatment 8.5 → 8.6,
  region 8.6 → 8.8, `/metode` 8.2 → 8.6, 404 8.1 → 8.4; accessibility 7.9 → 9.2. All rounds: mean 7.27 → 8.65
  (`docs/redesign/ROUNDS.md`).
- Fixes: forced colours, focus ring above the bars, same-tab links, 50ch measure, plain Danish on `/metode`, rail tab
  order, 320 px row meta on one line, header and footer links never split, quarter once on home, calmer 404.
- E2E 50 (was 43), unit 61; Lighthouse 1 / 1 / 1 (SEO 1 with a real site URL); inventory unchanged.

## Live verification log (18 Nov 2026)

| URL | Status | What was confirmed |
|---|---|---|
| https://sundhedsdatabank.dk/robots.txt | 200 | `User-agent: * / Allow: /` |
| https://sundhedsdatabank.dk/behandling-og-pleje/ventetid-menu/ventetid-til-behandling | 200 | Edition "Ventetid til behandling 2 kvartal 2026", one `.xlsx` and one `.pdf` link |
| https://cdn1.gopublic.dk/sundhedsdatastyrelsen/Media/639247081818151705/ventetid-til-behandling-paa-sygehus-udgivet-september-2026.xlsx | 200 | 377,693 bytes, Last-Modified 11 Sep 2026 07:57:18 GMT; sheet names and headers as in `scripts/fetch-waits.mjs` |
| https://cdn1.gopublic.dk/robots.txt | 404 | No robots file on the file host |
| https://cdn1.gopublic.dk/sundhedsdatastyrelsen/Media/639247102953716120/ventetid_beh_2k26.pdf | 200 | Dated 11 Sep 2026; "Region er patientens bopælsregion"; caution on regional comparison; Q2 figures equal the Excel |
| https://sundhedsdatabank.dk/om-databanken | 200 | "Excel – statistikker, som kan downloades og bearbejdes videre." |
| https://www.esundhed.dk/Anvendelsesvilkaar | 200 | Reuse and citation allowed with Sundhedsdatastyrelsen as source |
| https://sundhedsdatabank.dk/udgivelseskalender | 200 | Next edition (3. kvartal 2026): 11-12-2026 |
| https://www.esundhed.dk/robots.txt | 404 | No robots file |
| https://mitsygehusvalg.dk/ | 301 → 200 | Redirects to eSundhed Mit Sygehusvalg; Ajax step guide, no export link |
| https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalgProfessionel | 200 | Client-side DataTables, no documented export |
| https://www.esundhed.dk/Emner/Patienter-og-sygehuse/MitSygehusvalg/MSV4 | 200 | Definitions of expected waits (weeks), 3-month rule |
| https://www.esundhed.dk/Emner/Patienter-og-sygehuse/Forventede-ventetider | 200 | "rykket til Sundhedsdatabank.dk"; no such publication in the Sundhedsdatabanken sitemap |
| https://www.sundhed.dk/robots.txt | 200 | `Disallow: /api/` |
| https://www.sundhed.dk/findbehandler/ | 200 | 3,235-byte Angular shell, no data |
| https://www.retsinformation.dk/api/pdf/244040 | 200 | BEK 605 af 04/06/2024 "(Gældende)", § 7 stk. 1-2 |
| SKS "Bogudgave Klassifikation operation" PDF (cdn.sundhedsdatastyrelsen.dk) | 200 | Kapitel N = "Operationer på bevægeapparatet" (label "KN" in the Excel) |

## Differences from the prep note (`grok-prep/out/sl-data.md`)

- The prep note describes the regional figures without stating that **region = the patient's home region**. The PDF
  says so explicitly; this changes the product (no "go to region X" ranking). Recorded in `docs/DATA.md` and the UI.
- The prep note lists `Data - kirurgi (kap)` strings as `KN` and `Alle kapitler` only; live data agrees. The meaning of
  KN was confirmed in the SKS classification (not in the prep note).
- Release date for 3. kvartal 2026 (11-12-2026) was read live from the release calendar; not in the prep note.
- All other checked facts (file URL, size, sheet names, headers, Q2 2026 figures, robots files, terms quote) matched.

## Next

- Waits per hospital/clinic from Mit Sygehusvalg, if Sundhedsdatastyrelsen offers a documented export (request drafted in `docs/DATA-REQUESTS.md`, not sent).
- Practising specialists' waits from sundhed.dk, if a documented export or written permission exists (request drafted in `docs/DATA-REQUESTS.md`, not sent).
- "Praktiserende speciallæger" supply per region (Sundhedsdatabanken Excel, allowed) as context.
- Share of courses within 30 days: done in the funnel pass of 23.11.2026 (k), "Højst 30 dages ventetid" next to every
  answer. The 31-60, 61-90 and 90+ day counts of the same sheets are read but not stored or shown.
- English version, share-card image generator, LinkedIn/Reddit drafts (out of scope for this track).
- Dark mode. Lighthouse CI gate (the blueprint has one; not added here).
- After 1 Dec 2026: re-check every URL in `config/sources.json` against Digital Sundhed Danmark's new site. Automated from 23.11.2026: `npm run links` and the weekly `links.yml` (also on 2 December) fail on any broken, unreachable or moved link (`docs/DECISIONS.md` #10).
