# Redesign rounds

Each round works like this:

1. Screenshots of every key page at 375, 768 and 1440 px (`node scripts/round-shots.mjs <round> <tag> <port>`, saved
   to `.orchestra/shots/<round>/<tag>/`, not committed).
2. A separate critic scores each page 1-10 on hierarchy, typography, spacing, colour, mobile and trust/clarity of
   numbers, plus an overall score (8.5+ means "ship unchanged"). The critic is a strict senior product designer
   subagent that did not write the code and is the same one through the whole round, so the scale stays consistent.
3. The top issues get fixed, then new screenshots and a new score. Up to 4 iterations per round.

Gates on every iteration:
- lint, typecheck, unit tests, `data:check`, build and e2e (axe on 6 pages, reflow at 320 and 375, 44 px targets,
  privacy, 30-record data audit)
- horizontal overflow at all three widths
- Lighthouse on `/`, a treatment page, a region page and `/metode`

The inventory check is at the bottom of `INVENTORY.md`.

## Round 1 (21.11.2026, base `orch/sl-mvp-review-fixes` + `orch/sl-mvp-decide`)

Reference: NHS My Planned Care (`REFERENCE.md`).

### Overall score per page

| Page | before | it. 1 | it. 2 | it. 3 | it. 4 (final) |
|---|---|---|---|---|---|
| Home (default and region chosen) | 7.4 | 7.8 | 7.9 | 8.0 | **8.1** |
| Treatment page (`/speciale/somatik`) | 7.2 | 7.5 | 7.8 | 8.0 | **8.0** |
| Region page (`/speciale/somatik/nordjylland`) | 7.3 | 7.3 | 7.8 | 7.9 | **8.0** |
| `/metode` | 7.5 | 7.8 | 7.8 | 7.9 | **8.0** |
| 404 | 6.8 | 7.8 | 7.8 | 7.8 | **7.8** |
| **Mean** | **7.24** | **7.64** | **7.82** | **7.92** | **7.98** |

Final sub-scores (hierarchy / type / spacing / colour / mobile / trust):

| Page | Hierarchy | Type | Spacing | Colour | Mobile | Trust |
|---|---|---|---|---|---|---|
| Home | 8 | 8 | 8 | 8 | 8 | 8.5 |
| Treatment | 8 | 7.5 | 8 | 8 | 8 | 8.5 |
| Region | 8 | 8 | 7.5 | 8 | 8 | 8.5 |
| Metode | 8 | 7.5 | 8 | 8 | 7.5 | 9 |
| 404 | 7.5 | 8 | 8 | 8 | 8 | 7.5 |

No page reached 8.5. The round stopped at the 4-iteration limit, and the score was still rising slowly.

### Top issues found and what happened

| # | Issue (critic) | Fix | Iteration |
|---|---|---|---|
| 1 | Treatment page had no big answer figure (only a range sentence and a small legend) | The national figure is the 2.25rem answer, with its course count and stale flag. The range sentence follows under an H3. The legend is short so the number is not printed twice | 1 |
| 2 | Home: a bold H2 repeating the select competed with the figure; the figure was the same size as the H1 | H2 became a muted 1rem context line (phones: only the quarter). H1 is 1.75rem on every page, so the answer figure is the largest text | 1, 4 |
| 3 | The national tick disappeared on the solid own-region bar | 2 px ink tick, 6 px past the bar. The white edge is only on the solid bar, because on light bars it split the bar (an it. 1 regression, fixed in it. 2) | 1, 2 |
| 4 | Row meta stacked on two lines on phones | One line: "Oplyst {dato}" and a "Sundhedsdatabanken" link (screen readers hear "Kilde: Sundhedsdatabanken") | 1 |
| 5 | `/metode` at 375: mid-word breaks, cramped table | Table stacks below 40rem. Sheet names stay whole. Pairs are 16 px apart. A "På denne side" section rail from 64rem | 1, 3, 4 |
| 6 | 1440: treatment select truncated; blocks with different right edges | Rail 22rem, container 72rem, every reading block 44rem | 1 |
| 7 | History table hard to scan | Numbers right-aligned beside their quarter, rows full width, "Bosat i {region}" head | 1, 2, 3 |
| 8 | 404 footer floated mid-screen; dead end | Footer at the bottom of short pages. Links to the front page, `/metode` and all 10 treatments | 1 |
| 9 | Region page: three cards with three identical source lines | Figure and history in one block with one source line. The ranked list keeps its own | 2 |
| 10 | Breadcrumb wrapped on phones into lines starting with "/" (an it. 1 regression) | Phones show only the parent link. On region pages it reads "Alle regioner for denne behandling" | 2, 4 |
| 11 | Instruction mixed into the answer sentence; the treatment hint sat under the region select | Label, select, hint for both selects. The treatment hint reserves two lines, so the region select never moves (e2e test over all 10 treatments). The selects sit side by side from 48rem | 2, 3, 4 |
| – | Region names bold on some pages, plain on others | Normal-weight spruce links everywhere. Home rows link to the region page, with no prefetch so the choice never reaches the server | 1 |
| – | Header link gave no sign of the current page | `aria-current` and bold on `/metode` | 2 |

### Improvements beyond the critic (audit of docs, reviews and pages)

- **Freshness:** every source line ends with "Næste udgivelse er planlagt til 11. december 2026." while that date is
  ahead (`NEXT_RELEASE` in `constants.ts`). The browser hides it once the date has passed, and it is never shown once
  the data is that new.
- **No JavaScript:** home showed the national default with inert selects. It now lists all treatment pages under the
  selects (`<noscript>`).
- **SEO:** titles read as Danish sentences ("Ventetid på brokoperation i Region Hovedstaden"). The `psykiatri-voksne`
  `seoTerm` is now "psykiatri for voksne". `/metode` has a schema.org `Dataset` (publisher, period, terms, no figures).
- **Open review notes on #2:** the privacy test now collects requests synchronously (no race). An inverted quarter range
  now fails the coverage check instead of passing with nothing checked.

### Checks at the end of the round

- Lint, typecheck, `data:check`: clean. Unit tests: 61 passed (was 55). E2E: 38 passed (was 30). Build: 63 static HTML pages (unchanged).
- Lighthouse (default build): performance 0.99, accessibility 1, best practices 1 on `/`, `/speciale/kunstig-hofte`,
  `/speciale/kunstig-hofte/syddanmark` and `/metode`. SEO is 0.66 only because of the deliberate `noindex` on preview
  hosts (`docs/DECISIONS.md` #7). With `NEXT_PUBLIC_SITE_URL=https://example.dk` all three measured pages score SEO 1.
- `npx impeccable detect` on `src` and the four built pages: one note, about 82 characters per line in some `/metode`
  paragraphs. This comes from the 58ch measure with Atkinson's wide zero. It was left alone as a recorded taste decision
  and carried to round 2.
- No horizontal overflow at 375, 768 or 1440 on any page.
- Inventory: nothing dropped (see `INVENTORY.md`, "Round checks").

### Carried to round 2 (critic's final top 5)

1. Treatment and region pages end in 15 stacked links. From 48rem to 64rem, show "Andre behandlinger" in two columns.
2. `/metode` has no section links below 64rem. Show the same list under the lead.
3. The practising-specialists block is a white card like the answer but holds no figures. Move it to the page background.
4. The national figure is explained in two wordings ("i hele landet" against "for alle patienter"). Use one.
5. "2. kvt. 2026" in the history table against "2. kvartal 2026" elsewhere. Write it out from 40rem up, and use `<abbr>` on phones.

Also: check the 58ch measure against the 80-character guideline, and decide on dark mode (still deferred).

## Round 2 (21.11.2026, base `orch/sl-redesign-r1`)

Focus: the core flow (home in both states, treatment page, region page). Same reference (NHS My Planned Care), one
critic subagent through the whole round. Screenshots: `.orchestra/shots/r2/{before,it1,it2,it3,after}/` (not committed).

### Overall score per page

| Page | before | it. 1 | it. 2 | it. 3 | it. 4 (final) |
|---|---|---|---|---|---|
| Home (default) | 8.1 | 8.4 | 8.4 | 8.6 | **8.6** |
| Home (region chosen) | 8.1 | 8.4 | 8.5 | 8.7 | **8.7** |
| Treatment page (`/speciale/somatik`) | 8.0 | 8.3 | 8.4 | 8.5 | **8.5** |
| Region page (`/speciale/somatik/nordjylland`) | 8.0 | 8.1 | 8.4 | 8.6 | **8.6** |
| `/metode` | 8.0 | 8.0 | 8.0 | 8.3 | **8.4** |
| 404 | 7.8 | 7.8 | 7.8 | 7.8 | **8.1** |
| **Mean** | **8.00** | **8.20** | **8.25** | **8.42** | **8.48** |

Core flow (first four rows): mean 8.05 before, **8.60** after. Every core-flow page is at or above 8.5.

Final sub-scores (hierarchy / type / spacing / colour / mobile / trust):

| Page | Hierarchy | Type | Spacing | Colour | Mobile | Trust |
|---|---|---|---|---|---|---|
| Home | 8.5 | 8.5 | 8.5 | 8.5 | 9 | 8.5 |
| Home (region) | 9 | 8.5 | 8.5 | 8.5 | 9 | 9 |
| Treatment | 8.5 | 8 | 8.5 | 8.5 | 8.5 | 8.5 |
| Region | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 | 9 |
| Metode | 8.5 | 8 | 8 | 8 | 8.5 | 9 |
| 404 | 8 | 8 | 8 | 8 | 8.5 | 8 |

### Top issues found and what happened

| # | Issue (critic) | Fix | Iteration |
|---|---|---|---|
| 1 | Each row repeated a spruce "Sundhedsdatabanken" link that looked like the region link: 10 identical links per list | Row link in muted ink, still underlined; spruce means "region link" only. Region links get a 44 px hit area | 1 |
| 2 | Home with a region: the national comparison was tucked into the list legend | "Hele landet: N dage (N forløb)" right under the answer sentence, as on the region page | 1 |
| 3 | Treatment page put the mean (figure) and the median (spread) side by side, both bold | Spread sentence after the list, plain weight, before its "Egne beregninger" source line | 1 |
| 4 | Region pages said "din region" on a static page | "valgt region" on static pages; home keeps "din region" | 1 |
| 5 | Same list and figure named three ways | "Alle regioner, kortest først" everywhere; one national sentence (carried item 4) | 1 |
| 6 | 15 stacked links at the bottom of inner pages (carried item 1) | From 48rem the rail's two lists sit side by side | 1, 2 |
| 7 | Practising-specialists block looked like a second result (carried item 3) | On the paper under a hairline | 1 |
| 8 | "kvt." against "kvartal" (carried item 5) | Written out from 40rem, `<abbr>` on phones | 1 |
| 9 | Region page: two panels, comparison behind an 8-row table, duplicate source line | One block: figure, national line, all regions, history, one source line | 2 |
| 10 | History table lines ran past its columns; gap between quarter and figures | Table fits its columns; quarter column content + 32 px; caution note wraps to the table width | 2, 3 |
| 11 | Solid bar looked notched by the tick (it. 2 regression: white tick lost its ink stubs) | One straight 2 px line through every row, white only where it crosses the solid fill | 2, 3 |
| 12 | Home at 375 × 812: only the figure above the fold | Tighter phone head, phone lead "Vælg behandling og region."; with a region the national line ends at 678 px | 3 |
| 13 | The quarter printed three times before the figure on inner pages | Leads say "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion." | 3 |
| 14 | `/metode` had no section links below 64rem (carried item 2) | "På denne side" under the lead, CSS columns from 48rem (top to bottom) | 2, 4 |
| 15 | 404: bold heading over 10 identical links | Plain sentence, two columns from 48rem | 4 |

### Checks at the end of the round

- Lint, typecheck: clean. Unit tests: 61 passed. E2E: 43 passed (was 38; new `round2.spec.ts` pins the region-page order,
  "valgt region", the home national line, muted 44 px row links, spread after the list, `/metode` phone contents).
  Build: 63 static HTML pages (unchanged).
- Lighthouse (default build, local `serve-out`): performance 0.98–0.99, accessibility 1, best practices 1 on `/`,
  `/speciale/kunstig-hofte`, `/speciale/kunstig-hofte/syddanmark` and `/metode`. SEO 0.66 only because of the
  deliberate preview `noindex` (`docs/DECISIONS.md` #7), as in round 1.
- `npx impeccable detect` against the served pages: `/`, the treatment and region pages are clean; `/metode` keeps the
  one round 1 note (about 86 characters on 2 lines, from the 58ch measure with Atkinson's wide zero).
- No horizontal overflow at 375, 768 or 1440 on any page.
- Inventory: nothing dropped, figure counts per page unchanged (see `INVENTORY.md`, "Round 2").

### Carried to round 3

1. Row date only when it differs from the source line date (old rows keep date and "Ældre tal"; link stays on every
   row). Changes an inventory item, so it needs Dima's decision first.
2. Long inner-page H1 on phones for the somatik group (four lines at 375). Find one shorter title pattern for all inner
   pages that keeps the full group label; keep the SEO wording in `<title>`.
3. A short think-aloud test with five readers aged 40+ on their own phones: is the tick understood, is "gennemsnitlig"
   read as "my expected wait", does anyone tap the row source links.
4. Still open from round 1: the 58ch measure on `/metode` against the 80-character guideline; dark mode (deferred).
