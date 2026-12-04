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

## Round 3 (21.11.2026, base `orch/sl-redesign-r2`)

Focus: secondary pages (`/metode`, 404), mobile polish at 320 and 375, accessibility (contrast, focus, forced colours,
reduced motion, reflow), a performance re-check and a final consistency pass. Same reference (NHS My Planned Care), one
critic subagent through the whole round. Screenshots: `.orchestra/shots/r3/{before,it1,it2,it3,after}/`, plus
`a11y/` in each: focus stops, 320 px, forced colours (`node scripts/a11y-shots.mjs <round> <tag> <port>`; real
forced-colours renders need full Chromium, `channel: "chromium"`, because the headless shell does not repaint them).

### Overall score per page

| Page | before | it. 1 | it. 2 | it. 3 (final) |
|---|---|---|---|---|
| Home (default) | 8.5 | 8.6 | 8.6 | **8.7** |
| Home (region chosen) | 8.6 | 8.7 | 8.8 | **8.8** |
| Treatment page (`/speciale/somatik`) | 8.5 | 8.6 | 8.6 | **8.6** |
| Region page (`/speciale/somatik/nordjylland`) | 8.6 | 8.7 | 8.8 | **8.8** |
| `/metode` | 8.2 | 8.4 | 8.6 | **8.6** |
| 404 | 8.1 | 8.4 | 8.4 | **8.4** |
| **Mean** | **8.42** | **8.57** | **8.63** | **8.65** |
| Accessibility (site) | 7.9 | 8.8 | 9.0 | **9.2** |

The "before" column is the critic's fresh baseline at the start of round 3 (it re-read the round 2 build at 320 px and
with the a11y crops, which round 2 did not look at; that is why home and `/metode` start 0.1 to 0.2 below round 2's
final). The round stopped after three iterations: the critic called the remaining issues nitpicking and the 404 "a
correct, quiet page; 8.4 is its honest ceiling, ship it" (no figures, so trust and colour have little to show).

Final sub-scores (hierarchy / type / spacing / colour / mobile / trust):

| Page | Hierarchy | Type | Spacing | Colour | Mobile | Trust |
|---|---|---|---|---|---|---|
| Home | 9 | 8.5 | 8.5 | 8.5 | 9 | 8.5 |
| Home (region) | 9 | 8.5 | 8.5 | 8.5 | 9 | 9 |
| Treatment | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 |
| Region | 9 | 8.5 | 8.5 | 8.5 | 9 | 9 |
| Metode | 8.5 | 8.5 | 8.5 | 8.5 | 8.5 | 9 |
| 404 | 8.5 | 8 | 8.5 | 8 | 8.5 | 8.5 |

### Top issues found and what happened

| # | Issue | Fix | Iteration |
|---|---|---|---|
| 1 | Forced colours (Windows contrast themes): every background becomes Canvas, so the bars and the national tick vanished and "Stregen på hver linje" pointed at nothing (own audit) | Bars become outlines in CanvasText, the chosen region's bar is solid CanvasText, the tick is Highlight; across the solid bar it is Canvas between Highlight stubs, as in the normal design. Checked in a real render (dark and light) and pinned by e2e | 1, 3 |
| 2 | The bar painted over the bottom of the region link's focus ring; the source link's ring touched the next row | Both links `relative z-10` | 1 |
| 3 | Header wrapped inside "Metode og kilder" at 320 | Wordmark and link never break; the header wraps the whole link under the wordmark, flush left | 1, 3 |
| 4 | `/metode` spoke in source codes: "1K20 til 2K26", "kl. 14.03 UTC", "Ikke-tilknyttede betegnelser", straight quotes | "1. kvartal 2020 til 2. kvartal 2026", Danish time (summer time handled), "Alle behandlingsgrupper i Excel-filen er med på listen ovenfor.", Danish »…« quotes (also on the treatment page note) | 1 |
| 5 | `/metode` at desktop: the contents rail came last in the DOM, so keyboard users tabbed through the whole article first (WCAG 2.4.3) | Rail first in the DOM, same place on screen | 1 |
| 6 | About 20 external links opened a new tab silently, which breaks Back for older readers | Same tab everywhere (GOV.UK and NHS practice); no icon, no arrow | 1 |
| 7 | Running text at 58ch ran to about 86 characters (impeccable note carried since round 1) | 50ch measure for running text (about 74 characters); heads keep 58ch; footer small print keeps 58ch (it widowed at 50ch, an it. 1 regression) | 1, 2 |
| 8 | It. 1 regression: the 50ch measure narrowed the whole `/metode` column, so the source card ended 170 px short of the panels on other pages | Column is the 44rem track again; only `p` and `li` take the measure | 2 |
| 9 | Dates and quoted terms split across lines ("11. / december 2026", "»Ikke / offentliggjort«") | Kept whole in source lines, the next-release cue and the `/metode` lead | 2 |
| 10 | At 320 every row's date and source link wrapped to two lines (four-line rows) | Below 22.5rem gutters and panel padding are 12 px; the marked row's rule still reaches the panel edge; e2e checks one line at 320 | 2 |
| 11 | Home printed the quarter in the lead and again in the context line (from 40rem) | Lead says "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion." as on inner pages, on its own line from 40rem | 1, 3 |
| 12 | Home panel links at 320 touched once they wrapped | 8 px gap | 1 |
| 13 | 404 had "Metode og kilder" three times (header, body, footer) | Body keeps one way out, "Gå til forsiden", then the treatment list | 1 |
| 14 | Region H1 left "i" alone at a line end on phones (carried item 2) | "i {region}" never splits. The long somatik title stays: a shorter pattern for all inner pages would drop words from the publisher's group name | 2 |

### Checks at the end of the round

- Lint, typecheck, `data:check`: clean. Unit tests: 61 passed (2 new Danish-time cases in an existing test). E2E: 50
  passed (was 43; new `round3.spec.ts`: forced colours, reduced motion, focus ring above the bar, no new tabs, header
  at 320, `/metode` tab order and Danish time, row meta on one line at 320). Build: 63 static HTML pages (unchanged).
- Lighthouse (default build, local `serve-out`): performance 1, accessibility 1, best practices 1 on `/`,
  `/speciale/kunstig-hofte`, `/speciale/kunstig-hofte/syddanmark` and `/metode`; SEO 0.66 only because of the deliberate
  preview `noindex`. With `NEXT_PUBLIC_SITE_URL=https://example.dk` all four score 1 in every category.
- `npx impeccable detect` against `/`, the treatment page, the region page and `/metode`: no findings (the line-length
  note from rounds 1 and 2 is gone).
- No horizontal overflow at 320, 375, 768 or 1440 on any page. Reduced motion: the only transition (bar width) is off.
- Inventory: nothing dropped, figure counts unchanged (see `INVENTORY.md`, "Round 3").

### Still open after round 3

1. Row date only when it differs from the source line date (carried from round 2). Decided by Dima on 21.11.2026 and
   done, see "After round 3: row dates" below.
2. A short think-aloud test with five readers aged 40+ on their own phones (tick, "gennemsnitlig", row source links).
   Only people can do this.
3. A check on a real Windows contrast theme and with NVDA or VoiceOver on a phone. The forced-colours renders here are
   Chromium's emulation.
4. Dark mode: still deferred (one light palette keeps the spruce/paper contrast decisions simple; no reader asked).

## After round 3: row dates (21.11.2026, branch `orch/sl-oplyst-date`, base `orch/sl-redesign-r3`)

**Decision.** Dima decided on 21.11.2026 (Copenhagen): a list row shows "Oplyst {dato}" only when that date differs
from the source line's date. Old rows keep their date and "Ældre tal". The Sundhedsdatabanken source link stays in
every row. This is an approved inventory change (`INVENTORY.md`, "Owner decision: row dates").

**What changed.**
- `showRowDate(published, sourcePublished, stale)` in `src/lib/stale.ts` holds the rule; `RowDate` and `RowFlag` in
  `src/components/StaleFlag.tsx` renders it in the browser, because "old" is computed against today's date there.
- `WaitList` takes the block's `sourcePublished` (home, treatment page, region page all pass `DATA.source.published`).
- Today every row comes from the one edition, so fresh rows print no date; the source line under the list says
  "Udgivet 11. september 2026" once. Each row is one line shorter on phones.
- Old rows: "Oplyst {dato}" on the left, the source link on the right, the "Ældre tal" flag on its own line below, so
  date and link still share one line at 320 (before, the long flag pushed the link to a second line). The flag follows
  the link in the DOM too, starts below the link's 44 px tap area, and an old row gets 12 px more space below it.
- The source link sits at the row's right edge under the figure whether or not a date is shown.
- Tests: unit (same date: no date; different date: shown on that row only; link on every row; the rule with and
  without the stale flag) and e2e (fresh rows on home, treatment and region pages print no date and keep 5 links; with
  the clock past the threshold every row shows its date, the flag and its link; 320 px date and link on one line for
  old rows; the 30-record audit checks the source line date where the row has none).
- Docs: `INVENTORY.md`, `docs/DATA.md` ("Units, dates and stale flag") and the taste list in `CLAUDE.md`.

**Checks.** Lint, typecheck, `data:check`: clean. Unit tests: 66 passed (was 61). E2E: 52 passed (was 50). Build: 63
static HTML pages (unchanged). No horizontal overflow and no row link under 44 px at 320, 375, 768 or 1440, fresh and
old. Screenshots: `.orchestra/shots/sl-oplyst-date/{fresh,old}-{home,home-default,treatment,region}-{320,375,768,1440}`
(320 only for the old state), not committed. Critic (strict senior product designer subagent, list only, fresh and
old): 6/10 at first (reading order differed from the screen, the flag touched the link's tap area, and the old state repeats the date, which is the owner's rule and stays). 8/10 after the fixes (flag after the link in the DOM, clear of the 44 px tap area), judged within the owner's rule. After that the second and last round's one cheap fix went in, not re-scored: 12 px more space below an old row, so rows stay apart. Kept deliberately: one row layout at every width, so reading order matches the screen, and the full flag sentence with its border, which is a round 3 inventory item.

### Human TODOs (open, not blocking)

1. Think-aloud with five readers aged 40+ on their own phones (the tick, "gennemsnitlig", whether anyone taps the row
   source links, and now: whether anyone misses the row date). Only people can do this.
2. Check on a real Windows contrast theme and with NVDA / VoiceOver on a phone. The forced-colours renders here are
   Chromium's emulation.

## All rounds: summary

One critic per round, the same within a round. Each round's "before" is that round's critic scoring the previous
round's final build, so the scale is consistent within a round and close between rounds.

| Page | Round 1 before | Round 1 after | Round 2 after | Round 3 after | Change |
|---|---|---|---|---|---|
| Home (default) | 7.4 | 8.1 | 8.6 | **8.7** | +1.3 |
| Home (region chosen) | 7.4 | 8.1 | 8.7 | **8.8** | +1.4 |
| Treatment page | 7.2 | 8.0 | 8.5 | **8.6** | +1.4 |
| Region page | 7.3 | 8.0 | 8.6 | **8.8** | +1.5 |
| `/metode` | 7.5 | 8.0 | 8.4 | **8.6** | +1.1 |
| 404 | 6.8 | 7.8 | 8.1 | **8.4** | +1.6 |
| **Mean** | **7.27** | **8.00** | **8.48** | **8.65** | **+1.38** |

(Round 1 scored home once for both states; the same score is shown in both rows.)

What the three rounds did, in one line each:
- **Round 1, answer first:** every page leads with one big figure and one sentence; breadcrumbs, a freshness cue
  (next release), a no-JavaScript fallback, the inventory and the reference (NHS My Planned Care).
- **Round 2, one way to read the answer:** one list name, one national sentence, spruce means "region link" only, the
  spread after the list, the region page as one block with one source line, the quarter printed once.
- **Round 3, for every reader:** forced colours, focus, same-tab links, a 74-character measure, plain Danish on
  `/metode`, 320 px without four-line rows, and the last consistency fixes.

Kept through all rounds: every route, control, figure, date and source line (`INVENTORY.md`), the approved logo, the
one spruce tint for all bars, Lighthouse at 0.94 or higher in performance and 1 in accessibility and best practices.

## Redesign v2, round 1: task-first structure (21.11.2026, base `orch/sl-oplyst-date`)

Protocol: `~/code/orchestra-1117/design/REDESIGN_ROUND_TEMPLATE.md` (Dima approved v2 on 21.11.2026 after the
visual-polish rounds stalled). The gate is no longer a 1-10 score: a separate critic subagent walks the seven reader
tasks in `TASKS.md` on Playwright shots (full page and first viewport only) and on a live build, and scores each key
page on the template's seven questions, 0-2 each (max 14). Shots: `.orchestra/shots/v2-r1/{before,variant-a,variant-b,after}/`
(not committed). New files this round: `TASKS.md`, `DESIGN.md` (this folder), five references in `REFERENCE.md`.

### Baseline (critic 1, on the `orch/sl-oplyst-date` tip)

Task walks (375 × 812 unless stated):

| Task | Page / width | Verdict | Blocker |
|---|---|---|---|
| T1 my region vs the country | home-region 375, 1440 | pass | Figure at y=542, national line at y=654 (375) |
| T2 another region, where next | home-region 375 | slow | List ends at y=1194; borger.dk at y=1945 and Mit Sygehusvalg at y=1993, after "Hvad betyder tallet?" |
| T2 | home-region 1440 | slow | Mit Sygehusvalg at y=1604, 670 px below the last row |
| T2 | treatment page 375, 1440 | **fail** | No Mit Sygehusvalg or borger.dk link on the page |
| T2 | region page 375 | slow | Only a muted footnote link to Mit Sygehusvalg (y=1784); no borger.dk |
| T3 history from a search | region page 375, 1440 | pass | Figure y=333, history y=1034 (375); history y=1008 (1440) |
| T4 eye specialist | home 375 | **fail** | No scope sentence in the first viewport; the practising-specialists heading at y=2170, sundhed.dk at y=2393 |
| T4 | home 1440 | slow | Heading at y=1777 |
| T4 | treatment / region pages | **fail** | No pointer to practising specialists at all |
| T5 source and date | all | pass | Source line under every block, `/metode` in the header |
| T6 two treatments, same region | region page 1440, 375 | slow | "Andre behandlinger" links dropped the region (`/speciale/brok`) |
| T7 old figure | old state 375 | pass | Flag at each figure (repeated 6-7 times, owner rule) |

Seven questions (0-2 each):

| Question | Home default | Home region | Treatment | Region |
|---|---|---|---|---|
| First viewport | 1 | 2 | 2 | 2 |
| Time to answer | 2 | 2 | 2 | 2 |
| Audit path | 2 | 2 | 2 | 2 |
| Language | 2 | 2 | 1 | 1 |
| Composition | 1 | 1 | 1 | 1 |
| Evidence and restraint | 1 | 1 | 1 | 1 |
| Mobile and trust | 1 | 1 | 1 | 1 |
| **Total (of 14)** | **10** | **11** | **10** | **10** |

Top structural problems: (1) the next step is buried on home and missing on the inner pages; (2) the scope (hospital
treatment, not practising specialists) is invisible from the top, although the product name invites the question;
(3) treatment links on region pages drop the region; (4) setup fills 62 % of the first phone screen on the default
home; (5) repeated chrome in the old state and row meta (owner rules, placement only).

### Two composition variants (critic 2)

Both variants carry the shared fixes from the baseline: the scope line under the H1, the hospital-choice block right
after every result, region-keeping treatment links on region pages, a one-line region hint, and the selects side by
side above the answer from 48rem (the sticky left control rail is gone; it was empty below the selects). Phones are
the same in both (same y positions to the pixel); the variants differ from 48rem.

- **A, reading column plus side column:** one 44rem column (selects, result panel with the figure above the list),
  a 20rem side column on the right: on home the hospital-choice block (sticky), on inner pages the navigation.
- **B, answer and list side by side:** no side column; the result panel spans the 72rem container as one band,
  answer on the left (5fr), ranked list on the right (7fr); navigation and next step below the band.

| Task | A (375 / 768 / 1440) | B (375 / 768 / 1440) | Decisive evidence |
|---|---|---|---|
| T1 | pass / pass / pass | pass / pass / pass | Figure at y=552, national at 664 (375) |
| T2 | pass / pass / pass | pass / pass / pass | Home 1440: Mit Sygehusvalg at y=371 in A, 1168 in B; region pages slow in both (A 1819, B 1650) |
| T3 | pass | pass | History at 1034 (A) and 865 (B) at 1440 |
| T4 | pass | pass | Scope link at y=198-354 on every first screen |
| T5 | region page slow at 375 in both | same | Only source line after the history, about 1,190 px below the figure |
| T6 | slow / slow / **pass** | slow / slow / **slow** | "Andre behandlinger" at y=583 (A, first screen) against 1823 (B) |
| T7 | pass | pass | Flags at each figure |

| Page (of 14) | A | B |
|---|---|---|
| Home default | 13 | 13 |
| Home region | 13 | 13 |
| Treatment | 13 | 12 |
| Region | 12 | 10 |

**Chosen: A.** It passes T6 at 1440 and keeps the T2 next step on the first desktop screen. B's one gain (all five
rows on the first desktop screen; A shows three and needs one short scroll) did not outweigh an empty half beside the
list on inner pages, a 290 px answer column at 768, and the treatment links two screens down.

Fixes applied to A from the critic's list: (1) on inner pages the side column opens with the hospital-choice block
and drops its stickiness (it is taller than a laptop screen), region pages list the other treatments before the
regions; (2) the region page became two figure blocks, each with its own source line; (3) below 64rem the
hospital-choice block follows the list, before the history; (4) on home the side column stays sticky down the whole
reading column. The critic suggested dropping the side column's "Regioner" list because it repeats the list's region
links; it stays, because the inventory may not lose a control.

Encoded into `DESIGN.md`: the composition section, the scope line and next-step components, and three new named
anti-patterns ("Dead end", "Hidden scope", "Region dropped"), plus reflexes 11-13 (empty column, setup filling the
first phone screen, next step buried).

### After (critic 3, a fresh session, on the final build)

| Task | 375 | 768 | 1440 | Decisive position |
|---|---|---|---|---|
| T1 | pass | pass | pass | Figure bottom y=596, national y=688 (375) |
| T2 | pass | pass | pass | Home with a region: borger.dk y=1555, Mit Sygehusvalg y=1603 (baseline 1945 / 1993); treatment page borger.dk y=1531 (baseline: none); 1440: side column y=323-395 |
| T3 | pass | pass | pass | History heading y=1519 (375), 1210 (1440) |
| T4 | pass | pass | pass | Scope line at y=193 on home (375) (baseline: fail, heading at 2170) |
| T5 | pass | pass | pass | Source line under each block (y=1336 at 375 on the region page) |
| T6 | slow | slow | pass | 1440: region-keeping links at y=827; 375: y=2481, after the history |
| T7 | pass | pass | pass | "Ældre tal" at each figure, row and table; "Ikke offentliggjort" covered by unit and e2e tests (no null cell in the current data) |

| Question | Home default | Home region | Treatment | Region |
|---|---|---|---|---|
| First viewport | 1 | 2 | 2 | 2 |
| Time to answer | 2 | 2 | 2 | 2 |
| Audit path | 2 | 2 | 2 | 2 |
| Language | 2 | 2 | 1 | 2 |
| Composition | 2 | 2 | 2 | 1 |
| Evidence and restraint | 1 | 1 | 1 | 1 |
| Mobile and trust | 2 | 2 | 2 | 2 |
| **Total (of 14)** | **12** (was 10) | **13** (was 11) | **12** (was 10) | **12** (was 10) |

Baseline fails cleared: T2 on the treatment page, T4 on home, treatment and region pages. No task fails; T6 is slow
below 64rem only.

### Checks

- Lint, typecheck, `data:check`: clean. Unit tests: 66 passed. E2E: 56 passed (was 52; new `tests/e2e/v2r1.spec.ts`,
  the round 2 region-page pin updated for the two blocks). Build: 63 static HTML pages.
- No horizontal overflow at 375, 768 or 1440 on any page (`round-shots.mjs` reports overflow=0 for all 18 shots).
  Choosing a treatment never moves the region select (`round1.spec.ts`, every treatment at 375).
- Lighthouse (default build): performance 0.99, accessibility 1, best practices 1 on `/`, `/speciale/kunstig-hofte`
  and `/speciale/kunstig-hofte/syddanmark`; SEO 0.66 only because of the deliberate preview `noindex`. With
  `NEXT_PUBLIC_SITE_URL=https://example.dk`: SEO 1 on `/` and the region page.
- Inventory: nothing dropped (`INVENTORY.md`, "Redesign v2 round 1").

### Carried to v2 round 2 (review / fix round)

1. T6 below 64rem: the region-keeping treatment links come after the history (y=2481 at 375). Find a way to switch
   treatment near the result without pushing the history past two scrolls.
2. Region page at 1440: the history table (368 px) floats in a 704 px panel, and the side column ends about 575 px
   before the main column (reflex 11).
3. Home default at 375: setup still fills about 63 % of the first screen; only the figure and the first row show.
4. Old state: the boxed "Ældre tal" flag on every row reads like a badge (repeating it is the owner's rule, the box
   is not).
5. "(somatik)" in the treatment H1 and breadcrumb has no plain gloss.
6. Then the polish pipeline: `baseline-ui`, `fixing-accessibility`, `fixing-motion-performance`, and the five
   read-only checkers.

### Round summary

The visual-polish rounds had made the answer itself fast (T1, T3, T5 already passed). What failed were the parts of
the reader's job around it: where to go next, what the tool does not cover, and switching treatment without losing
the region. This round fixed those by structure, not polish: a scope line under every H1, the hospital-choice block
right after every result, region-keeping links, a side column that is never empty on the first screen, and two
region-page blocks with their own source lines. Task-rubric totals went from 10 / 11 / 10 / 10 to 12 / 13 / 12 / 12.

## Redesign v2 round 2: review and one fix pass (21.11.2026, branch `orch/sl-v2-r2`)

Builds on v2 round 1 (`orch/sl-v2-r1`, which carries the approved `orch/sl-oplyst-date` rule: "Oplyst {dato}" only
when the row date differs from the source line's date; kept unchanged). No new visual identity: same tokens, type and
composition. Shots: `.orchestra/shots/v2-r2/before/` and `.orchestra/shots/v2-r2/after/` (375, 768, 1440, full page and
`-fold`, plus the old-figure state).

### Five read-only checkers (parallel, no edits)

Run on the r1 tip served from `out/`. Each walked every page type, including `/metode`, the 404 and all 60 treatment
and region pages. Combined list, duplicates merged, most severe first:

| # | Finding | Checkers | Fixed |
|---|---|---|---|
| 1 | In-page anchors on home (`#speciallaeger`, skip link `#indhold`) reset the tool to the defaults | states, live | yes |
| 2 | At 200 % text the region H1 (`nowrap` region name) and the list rows (name over figure) broke the layout | mobile | yes |
| 3 | "Ældre tal" was a bordered box with an off-scale radius, 6-7 times per page | consistency, states | yes |
| 4 | T6 below 64rem: region-keeping treatment links only after the history (y about 2,200-2,560 at 375) | consistency, mobile, live | yes |
| 5 | Home default at 375: setup filled 63 % of the first screen | consistency, mobile | partly (59 %) |
| 6 | Region page at 1440: history table 372 px in a 704 px panel | consistency | yes (table spans the panel) |
| 7 | Before hydration (or if JS fails) a select could disagree with the figure; no-JS note pushed the answer below the fold | states | yes |
| 8 | A shared link flashed the default figure first | states | yes |
| 9 | Old-figure flags appeared only after hydration (layout shift, none without JS); next-release line silent once overdue | states | yes |
| 10 | Focus ring drawn on the 44 px hit box, cutting through the bar and "din region" | states | yes |
| 11 | 404 had the home title and canonical; `/metode` inherited the home share card; inner pages lost `og:site_name`, locale, type | launch, states, live | yes |
| 12 | `/metode`: side column on the left at 22rem, no breadcrumb, 40 px section gaps, contents label differed from its heading | consistency | yes |
| 13 | Region note 14 px against 16 px on the treatment page; footer on white `surface`; `border-line/60` off-token | consistency | yes |
| 14 | "(somatik)" without a plain gloss on inner pages | consistency | yes (note under the panel) |
| 15 | Header wrapped to two lines at 320 px | mobile | yes |
| 16 | Dates, quarters, quoted terms and "N dage" split across lines on `/metode` and in the spread sentence | mobile | yes |
| 17 | Own region linked to its own page; five identical "Kilde: Sundhedsdatabanken" names | live | yes |
| 18 | Region meta descriptions 195-211 characters | launch | yes (about 150) |
| 19 | Bad or upper-case hash stayed in the address bar | states | yes |
| 20 | No owner or contact; privacy text names no host or controller | launch | **no: needs Dima** (`ORCHESTRA_BLOCKED.md`) |
| 21 | No HSTS; trailing-slash URLs 404 locally | launch, states | no: only matters on a real domain (blocked note) |

Not changed, by decision: the "Sundhedsdatabanken" link on every row and the source line (owner rules); choices use
`replaceState`, so Back leaves the page rather than undoing a choice (recorded since round 1); the side column's
"Regioner" list (inventory).

### Fix pass (main session only), then the polish pipeline

One pass over the list above, then a critic pass (see below) that caught one regression of my own (the header read
"Metodeog kilder" above 360 px, because a leading space collapses inside the flex link) and four smaller items, all fixed:

- Home: only a hash with `behandling` or `region` changes the tool; an anchor puts the choice back in the address.
  Selects are disabled until the script runs; a head script hides the panel of a shared link until it shows the
  linked choice. Region hint moved to the label's line.
- `AnswerFigure` component for the big figure on all three page types, with a quiet "Ikke offentliggjort" state.
- "Ældre tal": plain bold-led text; the full reason at the big figure and the history, short "Ældre tal" on rows (the
  reason stays for screen readers). Static HTML judges against the fetch date. Next release gets an overdue state.
- Region page: "Andre behandlinger i {region}" jump link after the qualifier (below 64rem), full-width history table,
  own row as `aria-current` text, group gloss in the note.
- `keep` class: keep-together text is `nowrap` only from `20em`, so the reader's own text size can wrap it.
- `/metode`: breadcrumb, contents as the 20rem side column on the right (still first in the DOM, sticky), 48 px gaps.
- Metadata: `OG_BASE` on every page, `/metode` share card, 404 title, no inherited canonical.
- `baseline-ui`: one violation, the bars' `width` transition (layout property). `fixing-motion-performance`: the
  compositor version (`scaleX`) distorts the 2 px radius and the forced-colours outline, and FLIP would add JS
  measurement for a 180 ms effect, so the transition was removed; nothing else animates. `fixing-accessibility`: axe
  extended to the old-figure state and the desktop layout, tap targets checked on `/metode` and the 404; focus ring
  moved onto the words of padded links. All clean.

Encoded into `DESIGN.md`: heading roles (four), motion (none), the `/metode` grid, the flag and own-row components,
the select inline hint, the `keep` rule, per-page metadata, anchors never change state, and six named anti-patterns
("Anchor reset", "Boxed flag", "Nowrap overflow", "Inherited canonical", "Self link", "Ring on the hit box").

### Task scores, before and after (critic: a fresh read-only session)

Before = the v2 r1 tip, from shots. After = the fix-pass build, live, at 375 × 812, 768 × 1024 and 1440 × 900.

| Task | Before 375 / 768 / 1440 | After 375 / 768 / 1440 | Decisive position (after) |
|---|---|---|---|
| T1 | pass / pass / pass | pass / pass / pass | Home with a region at 375: figure y=523, national line y=636 |
| T2 | pass / pass / pass | pass / pass / pass | Home with a region at 375: borger.dk y=1515, Mit Sygehusvalg y=1563; 1440: side column y=327 |
| T3 | pass / pass / pass | pass / pass / pass | Region page at 375: figure y=386, history y=1615 (two screens); 1440: history y=1230 |
| T4 | pass / pass / pass | pass / pass / pass | Scope link y=218 (375); after a choice the tap no longer resets it |
| T5 | pass / pass / pass | pass / pass / pass | Region page source lines at y=1062 and 2101 (375) |
| T6 | **slow** / **slow** / pass | pass / pass / pass | 375: jump link y≈1250, lands on the region-keeping list (was y≈2264, after the history); 1440: links y=571 |
| T7 | pass / pass / pass | pass / pass / pass | Old state at 375: flag y=629 under the figure, on every row and in the history; overdue-release line shown |

| Page (of 14) | Before | After |
|---|---|---|
| Home default | 12 | 12 |
| Home region | 13 | 13 |
| Treatment | 12 | 13 |
| Region | 11 | 12 |
| Metode | 13 | 13 |
| 404 | 14 | 14 |

The critic scored the after build at 11 / 12 / 12 / 11 / 12 / 13 because of the "Metodeog kilder" regression, which
cost one Language point on every page, and wrote that without it the totals are 12 / 13 / 13 / 12 / 13 / 14. The
regression is fixed and pinned (`tests/e2e/v2r2.spec.ts`, "the header label keeps its space"); the table shows those
totals. Gains: Treatment (the "(somatik)" gloss), Region (T6 on phones, mobile and trust 1 → 2). What still holds
points down: Evidence and restraint 1 on result pages (row source links plus the source line, an owner rule) and
Composition 1 on the region page and `/metode`.

### Checks

- Lint, typecheck, `data:check`: clean. Unit tests: 67 passed. E2E: 69 passed (was 56; new `tests/e2e/v2r2.spec.ts`
  with 11 pins, axe on the old state and desktop, tap targets on secondary pages). Build: 63 static HTML pages.
- No horizontal overflow at 375, 768 or 1440 on any shot (18 shots, overflow=0), nor at 320 and 375 with 125 %, 150 %
  and 200 % browser text (real text size over CDP, all 7 page types). Header one line at 320.
- Lighthouse on `/`, `/speciale/kunstig-hofte/syddanmark` and `/metode`: performance, accessibility, best practices 1,
  CLS 0; SEO 0.66 on the default build (deliberate preview `noindex`), 1 with `NEXT_PUBLIC_SITE_URL` set.
- Choosing a treatment never moves the region select (`round1.spec.ts`). Inventory: nothing dropped (`INVENTORY.md`,
  "Redesign v2 round 2").

### Still open after v2 round 2

1. Owner and contact line, privacy controller and host: needs Dima (`ORCHESTRA_BLOCKED.md`).
2. Home default at 375: setup still fills about 59 % of the first screen; the figure shows, the first row only just.
   Further cuts would drop the hint or shorten the H1 question; left for a content decision.
3. Region page at 1440: the side column ends about 590 px before the main column, and the full-width history table
   puts about 380 px between the quarter and its figure (hairlines carry the eye).
4. The "(somatik)" gloss sits under the result panel, not near the H1.
5. Human tests (from round 3): think-aloud with five readers over 40 on a phone; Windows contrast themes plus NVDA or
   VoiceOver.

### v2 summary (rounds 1 and 2)

The visual-polish rounds had made the answer fast. v2 changed what was around it. Round 1 restructured by task: a scope
line under every H1, the hospital-choice step right after every result, region-keeping treatment links, a side column
that is never empty on the first screen, two region-page blocks with their own source lines. Round 2 was a review by
five independent checkers and one fix pass. It found real faults the polish rounds had missed: in-page links that wiped
the reader's choices, enlarged text that broke the region pages, a boxed flag, a select that could disagree with its
figure, and metadata that called the 404 the front page. It also put `/metode` and the 404 on the same system as the
rest. Task totals across v2: Home default 10 → 12, Home region 11 → 13, Treatment 10 → 13, Region 10 → 12; `/metode` 13
and 404 14 after round 2. No task fails, and none is slow at any width. Every figure is still traceable to `data/`,
its publisher and date. Nothing in the inventory was dropped.

## Funnel pass: the region page says what its figure is not (21.11.2026, base `orch/sl-v2-r2`)

One small change after v2, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-v2-r2`, 375 and 1440):** home choices, treatment page, region page (also
`/speciale/boerne-og-ungdomspsykiatri/nordjylland`), `/metode`, all outside links (8 of 8 answer HTTP 200 on
21.11.2026). Empty and old states only through the existing e2e pins: no record of the latest quarter is missing,
and the old state needs a mocked clock. Weakest point found: the region page, which is where a search lands (T3, 50 of the 63 pages), was the
only result page without the two qualifiers that stop the most likely misreading:

- "afsluttet ventetid, ikke en forventning": on home ("Hvad betyder tallet?") and in the treatment page note, missing
  on region pages. Lise reads "53 dage" for her father's hip and nothing on the page says it is not his expected wait.
- The publisher's caution on comparing regions (varying registration practice): on home and `/metode` only, although
  treatment and region pages rank all five regions. The region page carried only the caution on comparing over time.
- No link to `/metode` in the region page body (header only).

**Change:** one `ResultNote` component under the result panel on treatment and region pages, same sentences on both.
No new figure, no new block, no layout change beyond the longer note.

| Position (y, px) | Before | After |
|---|---|---|
| Region page 375: note / hospital-choice block / history | 1218 / 1366 / 1615 | 1218 / 1486 / 1735 |
| Treatment page 375: note / hospital-choice block | 1256 / 1424 | 1256 / 1520 |
| Region page 1440: history (side column unchanged) | 1230 | 1326 |

Task check: T3 qualifier now on the page that T3 lands on; T2 hospital-choice block 120 px later at 375, still the
first block after the result; T3 history within two phone screens and one desktop scroll; T6 desktop first-screen pin
(`v2r1.spec.ts`) still green. Shots: `.orchestra/shots/funnel/{before,after}/{treatment,region}-{375,768,1440}.png`
(not committed). Pins: `tests/e2e/funnel.spec.ts` (all 50 region pages carry the note).

## Funnel pass: the caution says what varies between regions (22.11.2026, base `orch/sl-funnel-20261121`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261121`, 375 and 1440):** home with a region chosen
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page, region page, `/metode`, 404. Data: no record of the
latest quarter or the last eight quarters is missing, so "Ikke offentliggjort" is reachable only through the existing
pins; the old state and the overdue release line need a mocked clock (pinned in `v2r2.spec.ts` and unit tests).
Weakest point found: every result page warned that "registreringspraksis varierer mellem regionerne" but never said
what varies. The publisher says it in its own table title, "Ventetid til behandling (inkl. forløb med 0 dages
ventetid)", and in its note: the differing registration is "forløb med 0 dages ventetid til behandling, dvs. typisk
patienter som udredes og påbegynder behandling samme dag. Den varierende registreringspraksis påvirker de opgjorte
ventetider" (live PDF `ventetid_beh_2k26.pdf`, re-read 22.11.2026). Only `/metode` said the mean includes 0-day courses.
A reader who sees 20 dage in Region Nordjylland against 53 in Region Syddanmark for a hip could not tell that part of
that gap may be how each region records same-day courses, and that a mean including same-day courses can sit below the
wait of someone who is not treated the same day. Not covered by #1-#12.

**Change:** one sentence in `ResultNote` (treatment and region pages) and in home's "Hvad betyder tallet?", in the
publisher's words; the "comparing regions" caution now names the 0-day courses as what differs. `/metode` adds the same
gloss. "0 dages" never splits across lines (`keep`). No new figure, block or layout change beyond a longer note.

| Position (y, px) | Before | After |
|---|---|---|
| Region page 375: note height / hospital-choice block / history | 168 / 1486 / 1718 | 240 / 1558 / 1790 |
| Treatment page 375: note height / hospital-choice block | 216 / 1520 | 264 / 1568 |
| Region page 1440: history (side column unchanged) | 1301 | 1349 |
| Home: hospital-choice block / "Hvad betyder tallet?" | unchanged (1375 / 1607 at 375) | unchanged |

Task check: T2 hospital-choice block 72 px later at 375, still the first block after the result note; T3 history
within two phone scrolls and one desktop scroll; T6 desktop first-screen pin (`v2r1.spec.ts`) still green. No sideways
scroll at 375, 768 or 1440. Shots: `.orchestra/shots/funnel22/{before,after}/` (not committed). Pins:
`tests/e2e/funnel.spec.ts` (all 10 treatment and 50 region pages name the 0-day courses before the caution; home
meaning block), `tests/unit/review-fixes.test.tsx`.

## Funnel pass: the count next to a figure says what it is (22.11.2026, base `orch/sl-funnel-20261122n`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122n`, 375 and 1440):** home with a region
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page, region page (also
`/speciale/boerne-og-ungdomspsykiatri/nordjylland`), `/metode`, page titles and share descriptions. Data: no record of
the latest quarter is missing, so "Ikke offentliggjort" stays reachable only through the existing pins; the old state
and the overdue release line need a mocked clock (pinned). Weakest point found: every answer figure carried its count
bare, "53 dage / gennemsnitlig ventetid for patienter bosat i regionen, 761 forløb", and the national line
"Hele landet: 41 dage (2.804 forløb)". Nothing on the page said what the count is. Next to a waiting time, "761 forløb"
reads easily as 761 people in the queue. It is the publisher's "Antal forløb i alt" (live PDF `ventetid_beh_2k26.pdf`,
re-read 22.11.2026), the courses the mean is taken over; it also tells the reader how many courses a region's mean
rests on (93 for a meniscus in Region Nordjylland, 154.417 for all somatic treatment in the country). `/metode` did not
name the count either. Not covered by #1-#13.

**Change:** "beregnet ud fra N forløb" in the answer sentence (home, treatment and region pages), "(ud fra N forløb)" in
the national line, "N forløb" kept together (`keep`), and one paragraph on `/metode`: the count is the publisher's
»Antal forløb i alt«, not the number of patients on a waiting list. No new figure, block or layout change.

| Position (y, px) | Before | After |
|---|---|---|
| Home with a region, 375: national line / hospital-choice block | 636 / 1475 | 660 / 1499 |
| Region and treatment page, 375: national line / hospital-choice block | 498 / 1558, 512 / 1568 | unchanged |
| Region page, 320: national line / hospital-choice block | 528 / 1631 | 552 / 1679 |
| 1440, all three pages | unchanged | unchanged |

Task check: T1 national figure still in the first phone screen (660 of 812); T2 hospital-choice block at most 48 px
later (320 only); T3 figure and national line in the first viewport; T6 desktop first-screen pin (`v2r1.spec.ts`) green.
No sideways scroll at 320, 375 or 1440, also at 200 % text. Shots: `.orchestra/shots/funnel22m/{before,after}/` (not
committed). Pins: `tests/e2e/funnel.spec.ts`, `tests/unit/courses-label.test.tsx`.

## Funnel pass: search results and shared links carry the answer (22.11.2026, base `orch/sl-funnel-20261122m`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122m`, 375 and 1440):** home with a region
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page, region page, `/metode`, all ten outside links (10 of
10 answer HTTP 200 on 22.11.2026), titles and meta, OG and Twitter descriptions of every route. On the page itself the
qualifiers from #12-#14 hold: figure, what it is, course count, national line, note, next step, source line. No record
of the latest quarter is missing; the old and overdue states need a mocked clock (pinned).

Weakest point found: the step before the page. A search lands on the region page (TASKS.md T3) and a relative sends
the link (T1), and both show the description first. Every region description read "Ventetid på kunstig hofte for
patienter bosat i Region Syddanmark, 2. kvartal 2026: udvikling og hele landet. Kilde: Sundhedsdatastyrelsen.", and every
treatment description "..., for hver region og hele landet. Officielle tal fra Sundhedsdatastyrelsen med dato og
kilde.": a promise of a number without the number. Hanne's daughter's link preview did not say whether it is 20 or 80
days, and a searcher had to open the page to learn it. Not covered by #1-#14 (v2 r2 only shortened the region
descriptions to about 150 characters).

**Change:** `regionMeta` and `groupMeta` take the page's records. Region pages: "..., 2. kvartal 2026: 53 dage i
gennemsnit, hele landet 41 dage. Kilde: Sundhedsdatastyrelsen." Treatment pages: "Gennemsnitlig ventetid til kunstig
hofte på sygehus i 2. kvartal 2026: hele landet 41 dage, regionerne fra 20 til 53 dage. Kilde: Sundhedsdatastyrelsen."
The quarter stays in the same sentence, so a cached preview is a dated, true statement after the next release (the OG
image keeps no figures for exactly that reason). "(ældre tal)" follows the quarter when the static page already
carries the flag (quarter old at fetch time). A missing figure is left out, never 0; with no figure the old wording
stays. Lengths 148-170 characters; the figure comes before the source, so a trimmed result keeps the number. No change
on the page itself, so no layout shift and positions are unchanged at 375, 768 and 1440.

Pins: `tests/unit/meta-figures.test.ts` (every group and region, figures from the data, missing and old states),
`tests/e2e/funnel.spec.ts` (each built page's description matches its own big figure and quarter; OG equals meta).


## Funnel pass: the country's history has a page (22.11.2026, base `orch/sl-funnel-20261122d`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122d`, 375 and 1440):** home default and with a region
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page, region pages (`kunstig-hofte/syddanmark`,
`psykiatri-voksne/nordjylland`), `/metode`, titles and descriptions. The qualifiers from #12-#15 hold. Data: in the
last eight quarters no figure is missing (child and youth psychiatry starts in 3. kvartal 2024, exactly the window), so
"Ikke offentliggjort" stays reachable only through the existing pins; the old and overdue states need a mocked clock
(pinned).

Weakest point found: "is the wait getting longer?" for the country. Home opens on "Hele landet" (the default), and with
that choice its links stopped at "Ventetid på {gruppe}, alle regioner"; "Udvikling over tid" appeared only once a
region was chosen. The treatment page, where that link goes, had no history at all. The national series was in
`data/` and printed only as the second column of a region page's table, so a reader without a region in mind (a
journalist checking a figure, T5; a relative before a region is known) had to pick some region to see the country's
trend. Not covered by #1-#16 (#16's patient-adviser link is on another branch and untouched here).

**Change:** the region page's history table becomes one `HistoryBlock` component (same HTML on region pages). The
treatment page adds it with the national column only: "Udvikling i hele landet, seneste 8 kvartaler", stale flag keyed
on the newest row, the publisher's caution on comparing over time, its own source line. Below 64rem it follows the next
step, as on the region page; from 64rem it follows the note. Home with "Hele landet" shows "Udvikling over tid i hele
landet" (to `/speciale/{slug}#udvikling`) where a chosen region shows "Udvikling over tid i {region}", so the link list
is two links in both states. No new number: every cell is a national record already in `data/`.

| Position (y, px) | Before | After |
|---|---|---|
| Home default 375: hospital-choice block / "Hvad betyder tallet?" | 1375 / 1607 | 1419 / 1651 |
| Home with a region, 375 and 1440 | unchanged | unchanged |
| Treatment 375: hospital-choice block / national history / side lists | 1568 / none / 1800 | 1568 / 1800 / 2507 |
| Treatment 1440: national history (side column unchanged at 490) | none | 1363 |
| Region page, 375, 768, 1440 | unchanged (history 1807 / 1638 / 1374) | unchanged |

Task check: T1 unchanged (home with a region does not move); T2 hospital-choice block unchanged on result pages, 44 px
later on home default (the second link); switching from "Hele landet" to a region now moves the blocks below the list
by 80 px instead of 124. T3 unchanged. T5 national trend now one tap from home default and on the treatment page with
its own source line. T6 desktop first-screen pin (`v2r1.spec.ts`) green; on treatment pages at 375 the side lists move
707 px down, after the history, as on region pages. No sideways scroll at 375, 768 or 1440. Shots:
`.orchestra/shots/funnel22f/{before,after}/` (not committed). Pins: `tests/e2e/funnel.spec.ts` (all 10 treatment pages:
8 national rows matching `data/waits.json`, newest first, caution, source line; phone order; home link in both states,
landing on the heading).

## Funnel pass: a treatment that is not on the list (22.11.2026, base `orch/sl-funnel-20261122f`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122f`, 375 and 1440):** home default and with a region
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page (`kunstig-hofte`), region pages
(`kunstig-hofte/syddanmark`, `boerne-og-ungdomspsykiatri/nordjylland`), `/metode`, links and descriptions. The
qualifiers from #12-#15 and #17 hold. Data: no record of the latest quarter or the last eight is missing, so "Ikke
offentliggjort" stays reachable only through the existing pins; the old and overdue states need a mocked clock
(pinned). #16 (patient adviser link) is on another branch and untouched here.

Weakest point found: the reader whose treatment is not one of the ten groups. The picker lists ten groups, five of them
single operations; a reader referred for a cataract, a back or a shoulder operation found nothing for them and nothing
said what to pick or where their treatment's wait is. The home page explained only the practising specialists' case
(T4). The groups are every group the publisher's file has (`unmappedLabels` is empty in `data/manifest.json`; `/metode`
says so), so the tool cannot add more; it can only send the reader on. Not covered by #1-#17.

**Change:** "Mangler din behandling?" on the treatment select's label line (outside the `<label>` and its description,
so the control's name stays "Behandling"), an in-page link to a new home block "Hvis din behandling ikke står på
listen", placed after "Hvad betyder tallet?" and before the practising specialists: the publisher has waits by region
for the ten groups only; "Alle operationer" comes closest for an operation, otherwise "Alle behandlinger på sygehus
(somatik)", both linked to their treatment pages, and both are means over many kinds of courses, not the wait for one
treatment; Mit Sygehusvalg shows the hospitals' own expected waits in weeks for the single examination or treatment,
"for eksempel grå stær" (the publisher's own example, MSV4, `links.mitSygehusvalgMethod`). The link's 44 px target is an
absolute `::after` (20 px up, 4 px down, ending 1.7 px above the select), so the label line keeps its height. No new
number.

| Position (y, px) | Before | After |
|---|---|---|
| Home first viewport, 375 / 768 / 1440 (selects, answer) | unchanged | unchanged; pixel diff only in the link's own box |
| Home: "Hvis din behandling ikke står på listen" 375 / 768 / 1440 | none | 2123 / 1865 / 1637 |
| Home: practising specialists 375 / 768 / 1440 | 2123 / 1864 / 1637 | 2630 / 2220 / 1992 |
| Treatment, region, `/metode` pages | unchanged | unchanged (pixel-identical full-page shots at 375) |

Task check: T1, T2, T3, T5, T6, T7 unchanged (nothing above the explanations moves; the next step on home stays at
1419 at 375). T4 one block lower on home (507 px at 375, 355 at 1440); the scope line's link still lands on its heading.
T8 (new): the link is in the first viewport next to the picker; one tap lands on the heading with the reader's choices
kept; the closest group and Mit Sygehusvalg are in that block. No sideways scroll at 320, 375, 768 or 1440. Shots:
`.orchestra/shots/funnel22g/{before,after}/` (not committed). Pins: `tests/e2e/funnel.spec.ts` (label line, target size
and gap, select alignment at 768, choices kept, landing, links, order); `tests/e2e/a11y.spec.ts` counts an absolute
`::after` target at its size.

## Funnel pass: the answer names the history (22.11.2026, base `orch/sl-funnel-20261122g`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122g`, 375, 768 and 1440):** home default and with a region
(`#behandling=kunstig-hofte&region=nordjylland`), treatment page (`kunstig-hofte`), region pages
(`kunstig-hofte/syddanmark`, `boerne-og-ungdomspsykiatri/midtjylland`), `/metode`, links. Data: the latest quarter and
the last eight are complete for every group and region (only "Børn og unge" 2020-2021 is missing, outside the
8-quarter table), so "Ikke offentliggjort" and "Ældre tal" stay reachable only through the existing pins with a mocked
clock. The qualifiers from #12-#15, #17 and #18 hold. #16 (patient adviser link) is on another branch and untouched.

Weakest point found: T3, the search lander's second question, "is it getting longer here?". The history table sat
1,807 px down at 375 (2.2 screens), 1,638 at 768 and 1,374 at 1440 (1.5 screens), behind the note and, below 64rem, the
next step; nothing on the first screen said a history existed. Home's "Udvikling over tid i {region}" promised the
history but opened the region page top, while the same link with "Hele landet" already landed on the table
(`#udvikling`, pass f). Not covered by #1-#18.

**Change:** one link in the answer panel of treatment and region pages, under the national figure or line, "Udvikling over tid i
{region}" / "Udvikling over tid i hele landet", the words home already uses, an in-page jump to the history table at
every width (44 px target). Home's region link now lands on the table too. No new number, no new comparison: the
caution on comparing over time stays with the table, where the link lands.

| Position (y, px) | Before | After |
|---|---|---|
| Region page: history link 375 / 768 / 1440 | none | 526 / 458 / 474 (first screen at every width) |
| Treatment page: history link 375 / 768 / 1440 | none | 452 / 384 / 400 |
| "Alle regioner, kortest først" and everything below | | 48 px lower |
| Home: region link target | page top, 2.2 screens above the table at 375 | the table's heading |

Task check: T3 history one tap from the first screen at every width (was two-plus scrolls at 375: slow, now pass).
T1, T2, T6, T7 unchanged apart from the list starting 48 px lower; the first-screen pins (`v2r1.spec.ts`) stay green.
T5 unchanged (the source lines did not move relative to their blocks). No sideways scroll at 375, 768 or 1440.
Lighthouse: `/` and `/speciale/kunstig-hofte/syddanmark` 0.99 / 1 / 1, SEO 0.66 only because of the deliberate
noindex. Shots: `.orchestra/shots/h-{before,after}/` (not committed). Pins: `tests/e2e/funnel.spec.ts` (link inside the
answer block, in the first screen at 375 and 1440, 44 px, lands on the heading; home's region link has the anchor);
`tests/e2e/privacy.spec.ts` follows the anchored link (the fragment is never sent to the server).

## A11y pass, 22.11.2026 (sl-a11y-20261122j)

Scan: axe (WCAG 2.0/2.1/2.2 A and AA plus best practice) on all 63 built pages at 375 and 1440, heading order, a
Tab walk checking every focus ring, WCAG 1.4.12 text spacing at 320 and 375, duplicate titles, same-name links to
different targets, skip link on every page, and every outbound link (11 URLs, all 200). All clean.

**Finding (accessibility tree, not axe):** on phones the history table's row headers were `<abbr title="2. kvartal
2026">2. kvt. 2026</abbr>`. The code comment said "expanded for screen readers", but VoiceOver and NVDA do not read an
`abbr` title by default, and the computed name of each row header was "2. kvt. 2026". A row header is announced with
every cell in its row, so a phone screen-reader user heard the abbreviation eight to sixteen times per table.

**Change:** the short form stays on screen (aria-hidden); the written-out quarter is in the same cell as screen-reader
text below 40rem and the visible text from 40rem. Screenshots of the history block at 375, 768 and 1440 are
pixel-identical before and after. Pin: `tests/e2e/a11y.spec.ts` (every row header on a region and a treatment page is
named with the full quarter, none contains "kvt.", at 375 and 1440); it fails on the old markup.

## Funnel pass: the treatment list carries its figures (22.11.2026, base `orch/sl-a11y-20261122j`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-a11y-20261122j`, 375, 768 and 1440):** home with a region, treatment page
(`kunstig-hofte`), region pages (`kunstig-hofte/syddanmark`, `galdesten/sjaelland`). The qualifiers and links from
#12-#21 hold. Every group shares one quarter axis in `public/data/waits.json`, so one quarter line covers the list.

Weakest point found: T6, "compare treatments in my region". Mette on `/speciale/galdesten/sjaelland` saw the
region-keeping links "Andre behandlinger i Region Sjælland" on the first screen at 1440, but they were names only:
each other figure cost a page load. The task's own words are "both figures for her region side by side in her head". Not covered by #1-#21.

**Change:** on region pages each of the nine links has the figure for the same region and quarter on its right (body
size, tabular; "Ikke offentliggjort" in muted text when the publisher printed none). The heading stays; a muted line
under it says what the figures are, "Gennemsnitlig ventetid for patienter bosat i regionen, {kvartal}"; one "Ældre tal"
flag when the quarter is old; the list closes with its own source line, since every figure sits in a block with one.
Link names and targets are unchanged. No new number: each figure is the one the linked page shows as its answer.
Treatment pages keep plain links (their list is navigation; the national figures are one tap away and are not what the
reader came to compare).

| Measure, `/speciale/galdesten/sjaelland` | Before | After |
|---|---|---|
| Taps to read a second treatment's figure in the region, any width | 1 page load per treatment | 0 |
| Other treatments' figures on the first 1440 × 900 screen | 0 | 6 of 9 |
| "Andre behandlinger" heading y, 375 / 768 / 1440 | 2554 / 2299 / 523 | unchanged |
| Page height, 375 / 768 / 1440 | 3541 / 2969 / 2229 | 3704 / 3132 / 2229 (quarter line and source line at the end) |

Task check: T6 pass without a tap at 1440 (was one page load per figure); at 375 and 768 the jump link under the result
still lands on the list, now with the figures. T1, T2, T3, T5, T7, T8 unchanged (nothing above the side list moves at any
width; first-screen pins in `v2r1.spec.ts` stay green). T5: the list has its own source line. T7: missing figures read
"Ikke offentliggjort", old ones get the flag once. No sideways scroll at 375, 768 or 1440. Shots:
`.orchestra/shots/k-{before,after}/` (not committed). Pins: `tests/e2e/funnel.spec.ts` (all 50 region pages: 9 rows,
each figure equals `data/waits.json` for that treatment, region and latest quarter, quarter line and source line in the
block; 1440: figure right of its link on the same line; old quarter: one flag in the block).


## Funnel pass: which region is my municipality in? (23.11.2026, base `orch/sl-funnel-20261122k`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261122k`, 375, 768 and 1440):** home, treatment and region pages. The last
three passes worked on region pages (#22), the history table (#21) and print (#20); this one looks at the first
decision on home. Lint, typecheck, 76 unit and 86 e2e tests green before the change.

Weakest point found: T1's second choice. The home tool asks "Din region" and offers five region names, but a reader
knows her town: Hanne in Aalborg may not know it is "Region Nordjylland", and border municipalities (Odsherred is
Sjælland, Hedensted is Midtjylland, Mariagerfjord is Nordjylland, Bornholm is Hovedstaden) are a guess for anyone.
Nothing on the site said which municipality belongs to which region, so a wrong or abandoned choice was possible
right at the step that decides which figure she reads. Not covered by #1-#22.

**Change:** under the region select, a closed native `<details>`, "Hvilken region hører min kommune til?" (text-sm,
44 px). Open, it lists the 98 municipalities under their region, in Danish alphabetical order, each name kept whole,
with a source line ("Kommunerne efter Danmarks Statistik", plus the reminder that the figures follow where the patient
lives). The list is a constant (`MUNICIPALITIES` in `src/lib/constants.ts`) from Danmarks Statistik's NUTS
nomenclature (region level 1, municipality level 3, CSV on
https://www.dst.dk/da/Statistik/dokumentation/nomenklaturer/nuts, fetched 23.11.2026); Christiansø is left out (DST
lists it under Region Hovedstaden; it is not a municipality). `/metode` lists it with the other constants. No new
figure, no input, no request: the list is static HTML.

| Measure, `/#behandling=kunstig-hofte&region=nordjylland` | Before | After |
|---|---|---|
| Municipality-to-region lookup on the site | none | one tap, at the picker |
| Answer figure top y, 375 / 768 / 1440 | 526 / 453 / 453 | 574 / 456 / 456 |
| Figure and national line on the first 375 × 740 screen | yes | yes (national line bottom about 718) |
| Selects move when the disclosure opens | - | no |
| Page height with the disclosure closed, 375 / 768 / 1440 | 3690 / 3052 / 2824 | 3738 / 3055 / 2827 |

Task check: T1 pass, and now also for a reader who knows only her town (was: no help on the site). T2, T3, T5, T6, T7,
T8 unchanged (the disclosure is on home only; nothing else moves at 768 and 1440 beyond 3 px). axe (WCAG 2.0-2.2 A/AA
and best practice) clean with the disclosure open at 375 and 1440; no sideways scroll at 375, 768 or 1440. Lighthouse
`/` 0.99 / 1 / 1, SEO 0.66 only because of the deliberate noindex. Shots: `.orchestra/shots/r-{before,after}/` (not
committed). Pins: `tests/unit/municipalities.test.ts` (five data regions, 98 names once, DST counts per region, border
municipalities, Danish order, source and date) and `tests/e2e/region-help.spec.ts` (closed, 44 px, between the select
and the answer; opening moves no select; every name under its region; choosing still works; figure and national line
on the first phone screen).


## Funnel pass: a year before, next to the answer (23.11.2026 b, base `orch/sl-funnel-20261123a`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261123a`, 375, 768 and 1440):** home, treatment and region pages, plus every
external link in `out/` (all 200 except the `speciallaegetjek.pages.dev` canonicals, which wait for a deploy). The last
three passes worked on home's region picker (#23), the region page side list (#22) and the history table for screen
readers (#21); this one looks at the answer block's second question.

Weakest point found: T3's "has it gone up or down?". A reader from a search lands on the region page, reads 53 days
against 41 for the country, and then has nothing next to the figure that says whether 53 is new. The answer took a tap
(the table starts about 2.3 screens down at 375) to the history table and then reading eight rows and picking the comparable one.
The previous quarter is the row right below, but it is a different season; the like-for-like row is the fifth.

**Change:** on treatment and region pages, between the national comparison and "Udvikling over tid", one muted line:
"Et år før i regionen: 44 dage (2. kvartal 2025)" ("Et år før i hele landet: 38 dage (2. kvartal 2025)" on treatment
pages), figure in bold as on the national line. It is the same place's figure for the same quarter one year before
the latest (`yearBefore` in `src/lib/data.ts`, the history table's fifth row). No verb, arrow, colour or percentage: the
publisher's caution on comparing over time stays with the table the link opens. Not published reads "Ikke
offentliggjort"; data shorter than a year leaves the line out. Every one of the 60 group and place pairs has a
published year-before figure in the current data. No new source, no new number: the figure was already in the table.

| Measure, `/speciale/kunstig-hofte/syddanmark` | Before | After |
|---|---|---|
| Steps from the figure to the like-for-like year-before figure | 1 tap or scroll to the table, then find row 5 of 8 | 0, on the first screen |
| Year-before line bottom y, 375 / 768 / 1440 | none | 574 / 482 / 498 |
| "Udvikling over tid" link bottom y, 375 / 768 / 1440 | 570 / 502 / 518 | 622 / 530 / 546 |
| Treatment page `/speciale/kunstig-hofte` link bottom y, 375 / 768 / 1440 | 496 / 428 / 444 | 560 / 468 / 484 |
| Page height region page, 375 / 768 / 1440 | 3670 / 3132 / 2229 | 3722 / 3160 / 2257 |

Task check: T3 pass, the direction now readable next to the figure (was: one tap plus reading the table). T1, T2, T5,
T6, T7, T8 unchanged (home untouched; on inner pages everything below the answer moves 28 to 64 px; the first-screen
pins in `v2r1.spec.ts` and `funnel.spec.ts` stay green). T5: the line's record is a row in the history block, which
has its source line. T7: a missing year-old figure reads "Ikke offentliggjort". axe clean on both page types (existing
`a11y.spec.ts`); no sideways scroll at 375, 768 or 1440. Shots: `.orchestra/shots/y-{before,after}/` (not committed).
Pins: `tests/unit/year-before.test.ts` (same quarter not previous, decade step, short data null, missing stays null,
real data complete) and `tests/e2e/year-ago.spec.ts` (all 60 pages print the committed figure and quarter from
`data/waits.json`, the same record is a history row, one line per page; between the national line and the link, on the
first screen at 375, 768 and 1440).


## Funnel pass: the next step states the 30-day rule (23.11.2026 c, base `orch/sl-funnel-20261123b`)

One small change, not a redesign round. Analytics: no data (the product has none by decision, PR #5).

**Audit (local build of `orch/sl-funnel-20261123b`, 375, 768 and 1440):** home, treatment and region pages, plus every
external link in `out/` (all 200 on 23.11.2026, except the `speciallaegetjek.pages.dev` canonicals, which wait for a
deploy). The last three passes worked on the answer panel (#24), home's region picker (#23) and the region page side
list (#22); this one looks at the next step.

Weakest point found: T2's decision. Peter reads 65 days for a knee in Syddanmark against 52 for the country. The
question that follows is "do I have to wait that long?", and the page answered it with a link, "Frit og udvidet frit
sygehusvalg på borger.dk". Nothing on the page said there is a 30-day deadline. The borger.dk page it opens still
reads "I perioden 1. juni til og med 31. december 2024 er fristen for behandling dog 2 måneder", so a reader who
opens it meets an ended rule next to the current one. The ministry page (skim.dk, Sundheds- og Kirkeministeriet,
read 23.11.2026) says: "Skal patienten vente mere end 30 dage på udredning eller behandling, kan patienten vælge et
privat tilbud", and the somatic deadline "igen er 30 dage" for patients referred and assessed from 1 January 2025.

**Change:** under "Hvis du selv vil vælge sygehus", before the links: "Er du henvist, og kan din region ikke udrede
eller behandle dig inden for 30 dage, kan du vælge et privathospital, som regionerne har aftale med. Det hedder
udvidet frit sygehusvalg. Fristen gælder dit eget forløb, ikke regionens gennemsnit." plus a muted inline "Kilde:
Sundheds- og Kirkeministeriet". The 30 is a constant (`EXTENDED_CHOICE_DAYS`) with source and date, listed on
`/metode`. The last clause keeps the mean from reading as an entitlement. On treatment and region pages from 64rem the
side column's copy leaves the sentence out and the reading column prints it under the result note: in the side
column it pushed the region page's other-treatment links about 170 px down, below the first screen at 1440 × 900 (the
T6 pin in `v2r1.spec.ts` failed, so the placement changed, not the pin). No figure from the data changes.

| Measure | Before | After |
|---|---|---|
| Steps from the figure to the 30-day rule | leave the site for borger.dk, then read past an ended 2-month rule | 0, on the page next to the links |
| Rule bottom y, region page `/speciale/kunstigt-knae/syddanmark`, 375 / 768 / 1440 | none | 1841 / 1596 / 1489 |
| Rule bottom y, treatment page `/speciale/kunstigt-knae`, 375 / 768 / 1440 | none | 1864 / 1571 / 1515 |
| Rule bottom y, home, 375 / 768 / 1440 | none | 1651 / 1424 / 463 (side column, first screen) |
| Region page side column at 1440 (other-treatment links) | first screen | unchanged |

Task check: T2 pass, the rule and its source now on the page (was: slow, one outside page and a stale rule to read
past). T1, T3, T5, T6, T7, T8 unchanged; the first-screen pins in `v2r1.spec.ts`, `funnel.spec.ts` and
`year-ago.spec.ts` stay green. T5: the rule carries its own source and the constant is on `/metode`. axe clean
(existing `a11y.spec.ts`); the source link is inline in running text (WCAG 2.5.8 exception, as elsewhere); no sideways
scroll at 375 or 1440. Shots: `.orchestra/shots/funnel-20261123c/{before,after}/` (not committed). Pins:
`tests/unit/extended-choice.test.tsx` (sentence from the constant, own-course clause, ministry link, both old links
kept, constant listed) and `tests/e2e/funnel.spec.ts` (printed once per page at 375 and 1440 on home, treatment and
region pages, in the next-step block or under the result note, with the skim.dk source).

## Funnel pass: the way home keeps the reader's choice (23.11.2026 d, base `orch/sl-funnel-20261123c`)

**Finding (no analytics, by decision):** a local audit of the stack tip at 375, 768 and 1440 walked T1 and T3 back
the other way. A reader who lands from a search on `/speciale/kunstig-hofte` (phone) and taps the breadcrumb's "Til
forsiden" got home at its defaults, "Alle behandlinger på sygehus (somatik)" and "Hele landet": the hip she was
reading about was gone, and she had to pick the treatment again before picking her region. From a region page at
desktop ("Forside" in the full trail) both choices were lost. The header logo, the 404 and `/metode` are a fresh start
and stay that way.

**Change:** the breadcrumb's home link on treatment and region pages carries the page's choice in the hash, the same
hash home itself writes (`homeHref` in `src/lib/url-state.ts`): `/#behandling=kunstig-hofte` from a treatment page
(home fills in its default region), `/#behandling=brok&region=sjaelland` from a region page. The hash never reaches
the server and nothing is stored (the privacy text on `/metode` already describes the hash). The breadcrumb link is a
client-side navigation, where `layout.tsx`'s pending guard does not run, so home now reads the hash in a layout effect
(before paint): with a plain effect the default figure painted for one frame first in 8 of 10 runs, 0 of 10 after.
No figure, text or link target other than the hash changes.

| Measure | Before | After |
|---|---|---|
| Picks on home to see one's own region for the treatment page one came from ("Til forsiden") | 2 (treatment, then region) | 1 (region) |
| Picks on home to get back the region page's choice ("Forside", 768 and up) | 2 | 0 |
| Frames showing the default figure after the breadcrumb navigation (10 runs, 1440) | 1 frame in 8 of 10 | 0 in 10 |
| Requests carrying `behandling=` or `region=` | 0 | 0 |
| Page heights, first-screen positions | unchanged | unchanged |

Task check: T1 and T3 pass as before; the way back no longer throws the treatment away. T2, T4 to T8 unchanged. Pins:
`tests/e2e/back-home.spec.ts` (phone "Til forsiden" lands on the treatment with home's default region, one pick to
her region; desktop "Forside" lands on treatment and region with "din region" marked, reload keeps it, no console
errors; every treatment page and all five region pages of one treatment link home with their own choice; the header
logo still links `/`; no request carries the choice), `tests/unit/home-href.test.ts`, and the updated breadcrumb
test in `round1.spec.ts`. Shots: `.orchestra/shots/d/` (not committed).

## Funnel pass: the 404 reads an almost-right address (23.11.2026 e, base `orch/sl-funnel-20261123d`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440):** the last three passes
worked on the answer panel (#24), the next step (#25) and the breadcrumb (#26); this one walks the way in. T1 and T3
readers arrive by a link (a relative's SMS or post) or a search. A link to a region page that is almost right landed on
the generic 404, which threw away both the treatment and the region the address named:

- `/speciale/kunstig-hofte/syddanmark.`: the full stop after a link in a sentence, which some message and post apps
  keep in the link;
- `/speciale/brok/Region-Sjælland`, `/speciale/Kunstig-Hofte/Syddanmark`: hand-typed, with "æ", capitals or "Region";
- `/speciale/kunstig-hofte/aalborg`: the town instead of the region (the gap #23 closed on home's picker).

To reach the page the address meant, the reader had to recognise the treatment in a list of ten, open it, and pick
the region on the treatment page (2 taps), and for a town first learn its region somewhere else.

**Change:** on the 404 only, for a `/speciale/...` path, `nearMiss` (`src/lib/near-miss.ts`) folds case, æ/ø/å, URL
escapes, punctuation and spaces, drops a leading "region-", and matches the treatment by slug, label or short name and
the region by slug or by one of the 98 municipalities (the `MUNICIPALITIES` constant home already uses). Exact matches
only after folding: `/speciale/hofte/...` gets no suggestion, because "hofte" is not a treatment name. When it matches,
a "Mente du:" block between the 404 line and "Gå til forsiden" links the page it meant, named by that page's title
(`groupTitle` / `regionTitle`, now shared with the metadata), plus "Aalborg hører til Region Nordjylland. Kilde:
Danmarks Statistik." for a town. No automatic redirect: the reader sees what the address was read as. The 404 is one
static file, so the path is read in the browser; nothing is sent or stored. Inserting the block shifted the links
below by a layout-shift score of 0.12 at 375 (0.05 at 768); an inline guard in the 404 (the same `data-pending` flag
and CSS rule as home's shared-link guard) hides them until the path is read, at most 3 s and never without
JavaScript, and the score is 0.000 at all three widths. Unknown paths outside `/speciale` are unchanged.

| Measure | Before | After |
|---|---|---|
| Taps from an almost-right region link to the page it meant | 2 (treatment in the list, then region), after recognising both | 1 |
| Same, with a town in the region slot (`/speciale/kunstig-hofte/aalborg`) | 2, plus finding the town's region elsewhere | 1, the region named with its source |
| "Mente du" block bottom y, 375 / 768 / 1440 (town case) | none | 314 / 282 / 282 (first screen) |
| Layout shift on the 404, 375 / 768 / 1440 | 0 | 0.000 / 0.000 / 0.000 (0.123 / 0.054 / 0.018 without the guard) |
| Requests carrying the path beyond the page itself | 0 | 0 |
| Plain 404 (`/findes-ikke`), result pages, home | unchanged | unchanged |

Task check: T1 and T3 pass as before on a correct link; with an almost-right link they now pass in one tap (was:
slow, two taps after recognising both choices in lists, or fail for a reader who knows only her town). T2, T4 to T8
unchanged. axe clean on the 404 with the block; the source link is inline in running text (WCAG 2.5.8 exception); no
sideways scroll at 375. Pins: `tests/unit/near-miss.test.ts` (folding, every municipality under its own region, label
and short names, no guess, every real page reads back as itself) and `tests/e2e/near-miss.spec.ts` (HTTP 404 still,
"Mente du" above "Gå til forsiden", the link opens the page with that title, the town case on the first screen at 375,
no block for unreadable paths, nothing sent, no layout shift, links shown without JavaScript, axe). Shots:
`.orchestra/shots/e/{before,after}/` (not committed).

## Funnel pass: the history reaches as far back as the data (23.11.2026 f, base `orch/sl-funnel-20261123e`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440):** the last three passes
worked on the next step (#25), the breadcrumb (#26) and the 404 (#27); this one walks T3 and T5 down to the history
table. `/metode`'s source table names the period as "1. kvartal 2020 til 2. kvartal 2026", and the Dataset JSON-LD
says `2020-01-01/2026-06-30`. The committed data holds all 26 quarters (`data/waits.json`), but every history table
stopped at eight: 18 of 26 quarters were on no page. A reader who asks "was it like this before?" (T3: 53 days for a
hip in Syddanmark, 81 two years ago) or a journalist checking a figure against the source period (T5) had to leave the
site for the publisher's Excel file. Also checked and fine: all 1,677 internal links and anchors in `out/` resolve;
Lighthouse on `/` and a region page is 99 / 100 / 100 for performance, accessibility, best practices (SEO 66 is the
intended `noindex` until a real domain is set, a Dima decision).

**Change:** the history table keeps the last eight quarters; every older quarter with a figure follows under it in a
closed native disclosure, "Ældre kvartaler: 1. kvartal 2020 til 2. kvartal 2024", a second table with the same
columns (region and Hele landet on region pages, Hele landet on treatment pages), the same "Ikke offentliggjort" for
a gap. The oldest quarters are cut while no column has a figure, so børne- og ungdomspsykiatri (published from
3. kvartal 2024, eight quarters) gets no disclosure instead of 18 empty rows. Same summary style as home's "Hvilken
region hører min kommune til?". No JavaScript; opening it is the reader's own act, so nothing above moves. No figure
is computed: each row is a committed record.

| Measure | Before | After |
|---|---|---|
| Quarters on the page, of the 26 the source period names (all groups except børne- og ungdomspsykiatri) | 8 | 26 |
| Børne- og ungdomspsykiatri (8 published quarters) | 8 | 8, no disclosure |
| Taps from the table to 1. kvartal 2020 | none: leave for the publisher's Excel file | 1 |
| Page height closed, region page `/speciale/kunstig-hofte/syddanmark`, 375 / 768 / 1440 | 3874 / 3264 / 2369 | 3922 / 3312 / 2417 (+48, one line) |
| Summary bottom y on that page, 375 / 768 / 1440 | none | 2504 / 2263 / 2007 |
| Page height open, same page, 375 / 768 / 1440 | none | 4702 / 4091 / 3196 |
| First screens, answer and side column | unchanged | unchanged |

Task check: T3 pass as before, and the long view is one tap under the table (was: not on the site). T5 pass: the
period `/metode` names is on the result pages. T1, T2, T4, T6, T7, T8 unchanged; the first-screen pins in
`v2r1.spec.ts`, `funnel.spec.ts` and `year-ago.spec.ts` stay green. Two existing tests now pick the first table in the
history block (`v2r2.spec.ts` table width, `funnel.spec.ts` column heads); their intent is unchanged. Pins:
`tests/unit/history-older.test.tsx` (cut rule, gap kept, region-only figure kept, eight rows plus 18 older on the
committed data, closed, summary names first and last quarter, no disclosure for børne- og ungdomspsykiatri) and
`tests/e2e/history-older.spec.ts` (every treatment and region page holds every committed older quarter with its
committed figure per column; closed by default, 44 px summary, opening moves nothing above, no sideways scroll at
375; axe clean open). Shots: `.orchestra/shots/f/{before,after}/` (not committed).

## Funnel pass: the answer can be sent on (23.11.2026 g, base `orch/sl-funnel-20261123f`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440):** the last three passes
worked on the breadcrumb (#26), the 404 (#27) and the history (#28); this one walks the step T1 starts from, "her
daughter sent her the link". The site had no way to send an answer on. A reader who had picked a treatment and region
on home could only use the browser's own share or copy, which sends `/#behandling=...&region=...`: link previews and
search engines drop the hash, so the message previewed as the generic front page ("Hvor længe venter man på
behandling?", no figure, for all 60 choices), and a recipient without JavaScript saw the default figure. The result
pages already carry the answer in their description (#15), but nothing on the page offered their address.

**Change:** one quiet text button, "Send tallene til en anden", at the end of each answer block (home, treatment and
region pages), after the list and before the block's source line. It hands the browser the result page's own address
(from home: the region page for the current choice, or the treatment page with "Hele landet"), the page title, and
the page's meta description as text, so the SMS or mail reads "Ventetid på kunstig hofte for patienter bosat i
Region Syddanmark, 2. kvartal 2026: 53 dage i gennemsnit, hele landet 41 dage. Kilde: Sundhedsdatastyrelsen." plus
the link. The description now comes from `pageMeta` (`src/lib/share.ts`), which the pages' metadata also uses, so the
text and the preview cannot drift apart. Phones and browsers with a share sheet open it (the reader picks SMS, mail
or Messenger); others copy the address and the label reads "Linket er kopieret" for 4 s, in place, announced once to
screen readers. Hidden without JavaScript, from the first paint (`data-js` in the existing inline head script), so it
never appears late. The site sends, counts and stores nothing; no request leaves the page.

| Measure | Before | After |
|---|---|---|
| Ways to send an answer from the page | 0 (browser menu only) | 1 tap in the answer block |
| Link sent from home carries the figure in its preview (60 treatment × region choices) | 0 of 60 (hash link, front-page preview) | 60 of 60 (result page, its own description) |
| Message text carries the figure and the quarter | no | yes, the page's description |
| Button top y, home / treatment / region page, 375 | none | 1272 / 1192 / 1162 |
| Same at 768 / 1440 | none | 1126 / 1052 / 1070 and 1126 / 1068 / 1086 |
| Page height at 375, home / treatment / region page (full-page shot) | 3809 / 3806 / 3922 | 3853 / 3866 / 3982 |
| Layout shift on tapping (copy fallback), 375 and 1440 | none | 0 |
| First screens | unchanged | unchanged (the button sits below the list) |
| Lighthouse, `/` and `/speciale/kunstig-hofte/syddanmark` | 99 / 100 / 100 / 66 (#28) | 99 / 100 / 100 / 66 (SEO 66 is the intended `noindex`) |

Task check: T1 pass as before, and the daughter's step that starts it now takes one tap and sends a link whose preview
names the figure. T2 to T8 unchanged; all first-screen pins stay green. Pins: `tests/unit/share.test.ts` (`pageMeta`
equals each page's own metadata for every treatment and region, null for unknown slugs) and `tests/e2e/share.spec.ts`
(result pages share their own path with their meta description; home shares the result page for its choice and
follows both pickers, never a hash; the copy fallback changes the label in place with zero layout shift; the button
sits between the list and the source line, 44 px, axe clean, no outside request; hidden without JavaScript). Shots:
`.orchestra/shots/g/{before,after}/` (not committed).


## Funnel pass: home reaches the other treatments in the reader's region (23.11.2026 h, base `orch/sl-funnel-20261123g`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440):** the last three passes
worked on the 404 (#27), the history (#28) and sharing (#29); this one walks T6 from the other door. The region page's
side list carries every other treatment's figure for the region and quarter (#22), but home, where most readers pick
a region, showed one treatment at a time. A reader on home with Region Syddanmark chosen who wanted to compare a
hip with a knee (T6, Mette helping both parents) had to change the treatment select once per figure and hold the
earlier figure in her head: nine changes (18 taps: open, pick) to see all ten. Nothing on home said the region page
had them side by side. Also checked and fine: every external link on the site answers 200 (sundhedsdatabank.dk,
esundhed.dk, skim.dk, borger.dk, sundhed.dk, retsinformation.dk, dst.dk); the next release date, 11. december 2026,
matches the publisher's calendar (sundhedsdatabank.dk/udgivelseskalender); no non-inline tap target under 24 px; lint,
typecheck, 108 unit and 113 e2e tests green on the tip. A per-treatment deep link into Mit Sygehusvalg was looked at
and dropped: its pages are a multi-step form with no stable address per treatment.

**Change:** with a region chosen, home's link list under "Alle regioner, kortest først" gets a third line,
"Andre behandlinger i {region}", between "Udvikling over tid i {region}" and "Send tallene til en anden". It opens the
region page for the current treatment at `#andre-behandlinger` (the side list, `OTHER_TREATMENTS_ID` in `Rail.tsx`,
now shared by the region page's own phone jump). Same words as that jump. With "Hele landet" there is no link and home
is unchanged: the treatment page's list has no figures. No figure is added to home and none is computed; the list it
lands on keeps its own quarter line, "Ældre tal" flag and source line.

| Measure | Before | After |
|---|---|---|
| Taps from home (region chosen) to all ten treatment figures for that region | 18 (nine select changes, one figure at a time) | 1, the nine others side by side |
| Link top y on home with a region, 375 / 768 / 1440 | none | 1352 / 1186 / 1186 |
| List heading y after the tap, 375 / 768 / 1440 | none | 48 / 191 / 48 (in view) |
| Home height with a region, 375 / 768 / 1440 (full-page shot) | 3934 / 3203 / 2871 | 3978 / 3247 / 2915 (+44, one line) |
| Home with "Hele landet" (default), 375 / 1440 | 3853 / 2811 | 3853 / 2811 (unchanged) |
| First screens | unchanged | unchanged (the link sits below the list) |
| Lighthouse, `/` and `/speciale/kunstig-hofte/syddanmark` | 99 / 100 / 100 / 66 (#29) | 99 / 100 / 100 / 66 (SEO 66 is the intended `noindex`) |

Task check: T6 pass as before from the region page, and from home it now takes one tap (was: slow, one select change
per figure). T1 to T5, T7, T8 unchanged; all first-screen pins stay green. Pins: `tests/e2e/home-other-treatments.spec.ts`
(no link with "Hele landet"; with each region the link names it and points at `/speciale/{gruppe}/{region}#andre-behandlinger`,
following both pickers for every treatment; it sits after the history link and before the share button with a 44 px
target; one tap lands on the list in view at 375 and 1440, and the list holds every other treatment's committed figure
for the region). Shots: `.orchestra/shots/h/{before,after}/` (not committed).


## Funnel pass: the next step says you may go to another region's hospital (23.11.2026 i, base `orch/sl-funnel-20261123h`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440):** the last three passes
worked on the history (#28), sharing (#29) and home's link to the region's other treatments (#30); this one walks T2
from the answer to the decision. Every result page ranks five regions on one scale, and T2's reader (Peter, Næstved,
knee) asks the question that list invites: would another region be shorter, and may I go there? The next step answered
only half. It stated the private-hospital right after 30 days (#25) and linked borger.dk, but nothing on any page said
that a referred patient may already choose the regions' hospitals anywhere in the country, another region's too, with
no deadline, by asking his doctor to refer him there. Pages saying so: 0 of 61 (home, 10 treatment pages, 50 region
pages). The rule is in the ministry's and borger.dk's words (`docs/DATA.md` "Frit sygehusvalg", both read live
23.11.2026, both 200). Also checked and fine: every internal link and anchor in `out/` resolves (63 pages, 0 bad), all
13 external links answer 200.

**Change:** one sentence under "Hvis du selv vil vælge sygehus", directly above the 30-day rule and wherever that rule
is printed: "Når du er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden
region. Det hedder frit sygehusvalg. Bed din læge om at henvise dig til det sygehus, du vælger. Transporten betaler du
som hovedregel selv.", with a muted "Kilde: Sundheds- og Kirkeministeriet og borger.dk" (`FreeChoiceRule` in
`InfoBlocks.tsx`). No number, and no nudge toward the shortest region: the figures are by home region, not hospital,
and the Mit Sygehusvalg link right below has the hospitals' own waits. From 64rem on result pages it follows the
result note in the reading column with the 30-day rule, so the side column (T2's Mit Sygehusvalg link, T6's figures)
does not move.

| Measure | Before | After |
|---|---|---|
| Pages that say a referred patient may choose another region's hospital | 0 of 61 | 61 of 61 |
| Rule top y, home / treatment / region page (`kunstigt-knae`, `sjaelland`), 375 | none | 1551 / 1780 / 1757 |
| Same at 768 / 1440 | none | 1372 / 1535 / 1527 and 295 / 1479 / 1419 |
| Mit Sygehusvalg link y, home / treatment / region page, 375 | 1751 / 1980 / 1957 | 1931 / 2160 / 2137 (+180) |
| Same at 768 | 1524 / 1687 / 1679 | 1656 / 1819 / 1811 (+132) |
| Same at 1440 (home side column; result pages' side column) | 519; 361 / 361 | 699; 361 / 361 (first screen) |
| Region page other treatments y, 1440 | 490 | 490 (first screen) |
| Page height at 375, home / treatment / region page (900 px viewport) | 3853 / 3866 / 3982 | 4033 / 4046 / 4162 |
| First screens at 375, 768, 1440 | unchanged | unchanged |
| Lighthouse, `/` and `/speciale/kunstigt-knae/sjaelland` | 99 / 100 / 100 / 66 (#30) | 99 / 100 / 100 / 66 (SEO 66 is the intended `noindex`) |

Task check: T2 pass, now with the answer to "may I go to another region" printed where the list ends and the next step
starts (was: slow, the reader had to open borger.dk to learn that the ordinary choice needs no deadline). T1, T3 to T8
unchanged; all first-screen pins stay green. Pins: `tests/unit/free-choice.test.tsx` (the four sentences, both source
links, no digit, before the 30-day rule, absent from the side-column variant) and `tests/e2e/free-choice.spec.ts`
(printed once at 375, 768 and 1440 on home, a treatment page and two region pages including psychiatry, directly above
the 30-day rule, both source links, no sideways scroll; at 1440 the result page's side column keeps Mit Sygehusvalg on
the first screen). `tests/e2e/v2r1.spec.ts` now names the borger.dk next-step link in full, since "borger.dk" is also
the new source link. Shots: `.orchestra/shots/i/{before,after}/` (not committed).


## Funnel pass: the source links survive the publisher's move (23.11.2026 j, base `orch/sl-funnel-20261123i`)

**Finding (no analytics, by decision; local build of the stack tip):** the last three passes worked on sharing (#29),
home's link to the region's other treatments (#30) and the next step's rights (#31). This one looks at the exits every
task ends on. T5's audit path is the source line, and T2's next step is Mit Sygehusvalg: the dataset link sits on 62 of
63 built pages and Mit Sygehusvalg on 62, both Sundhedsdatastyrelsen addresses. Sundhedsdatastyrelsen moves into Digital
Sundhed Danmark on 1 December 2026 with a new website (`config/sources.json`, `docs/DECISIONS.md` #9), eight days from
this pass. The only guard was "re-check every URL after 1 Dec" by hand; the data fetcher notices a moved source page,
not a moved link a reader clicks. Today all 14 addresses answer 200 in place (13 in the built pages, 1 more in
`config/sources.json`). Also checked and fine: axe (WCAG 2.2 AA plus best practice) on all 63 pages at 375 and 1440,
0 violations; lint, typecheck, 112 unit and 121 e2e tests green.

**Change:** `npm run links` (`scripts/check-links.mjs`, rules in `scripts/links.mjs`) reads every external `<a href>` in
`out/` plus `config/sources.json`, sends one GET per address (redirects followed, four at a time, one retry on no
answer, 429 or 5xx) and fails on 4xx/5xx, no answer, or a redirect that lands on another address, since a moved site
often sends old addresses to its new front page. GET, not HEAD: www.dst.dk answers HEAD with a 302 and GET with 200.
`.github/workflows/links.yml` runs it on Mondays, on 2 December and by hand; read-only, it opens and comments nothing.
No page changes.

| Measure | Before | After |
|---|---|---|
| External addresses checked automatically | 0 of 14 | 14 of 14, weekly and on 2.12 |
| Days from a broken source link to a red run | until someone re-checks by hand | at most 7 (1 on 2.12) |
| Addresses that answer in place today | 14 of 14 | 14 of 14 |
| Negative run: `mitsygehusvalg.dk/` (301), a 404 path, an `.invalid` host | not checked | moved, broken, unreachable; exit 1 |
| Pages, first screens, Lighthouse | unchanged | unchanged (no UI change) |

Task check: T1 to T8 unchanged on the page. T2 and T5 keep working exits after 1 December, or the run says which
address moved and how many pages carry it. Pins: `tests/unit/links.test.ts` (only external `<a href>`, config
addresses, same-address rule, verdicts, retry rule, summary order).


## Funnel pass: the answer says how many waited a month or less (23.11.2026 k, base `orch/sl-funnel-20261123j`)

**Finding (no analytics, by decision; local build of the stack tip at 375, 768 and 1440, plus the source file):** the
last three passes worked on home's link to the region's other treatments (#30), the next step's rights (#31) and the
link check (#32). This one looks at the answer itself. Every page answers with one mean, and the next step (#25) puts a
30-day right right under it, so T1's and T2's reader asks the question the mean cannot answer: will it likely be more
than a month? A mean of 53 days fits most patients treated within a month and a few waiting a year, or nearly everyone
waiting about two months. The publisher answers that in the same Excel the site already reads: four interval sheets
split each row's courses into 0-30, 31-60, 61-90 and 90+ days (`docs/DATA.md` had them as "not used in the MVP").
Pages showing anything about the spread inside a place: 0 of 61. Checked in the file of 11.09.2026 (sha256 as in the
manifest): all 1,452 rows with a mean have interval counts that add up exactly to their »Antal«; the publisher leaves
out three empty "90+ dage" rows. The spread is real and does not follow the mean: kunstig hofte, 2. kvartal 2026,
Region Nordjylland 82 % (266 of 324 forløb), Region Syddanmark 36 % (274 of 761), hele landet 52 %; kunstigt knæ,
Region Syddanmark 29 %, hele landet 42 %.

**Change:** the fetcher reads the interval sheets and stores the "0-30 dage" count per record (`within30`, 1,452 of
1,560 records; the other fields unchanged, re-parsed offline from the same file). Every answer prints one muted line
under the national comparison, above "Et år før": "Højst 30 dages ventetid: 36 % af forløbene (hele landet 52 %)" on
region answers, "Højst 30 dages ventetid: 52 % af forløbene" on national ones (`Within30Line`). The block's source line
says "Kilde: Egne beregninger baseret på tal fra Sundhedsdatastyrelsen", as the terms ask for processed figures;
`/metode` "Hvad tallet betyder" says what the share is and that it is not the 30-day right. No colour, no verdict, not
in the ranked list, not read by the live region.

| Measure | Before | After |
|---|---|---|
| Pages that say how many of the courses waited at most 30 days | 0 of 61 | 61 of 61 (home, 10 treatment, 50 region pages) |
| Line top y, home with a region / treatment / region page (`kunstig-hofte`, `syddanmark`), 375 | none | 736 / 464 / 526 |
| Same at 768 / 1440 | none | 570 / 396 / 458 and 570 / 412 / 474 (first screen everywhere) |
| "Udvikling over tid" link y, treatment / region page, 375 | 516 / 578 | 544 / 630 (+28 / +52, the line wraps once on region pages) |
| First list row y, home default / home with a region, 375 | 768 / 832 | 796 / 884 |
| Page height at 375, home with a region / treatment / region page | 4158 / 4046 / 4162 | 4230 / 4074 / 4235 |
| Lighthouse, `/` and `/speciale/kunstig-hofte/syddanmark` | 99 / 100 / 100 / 66 (#30) | 99 / 100 / 100 / 66 (SEO 66 is the intended `noindex`) |

Task check: T1 and T2 now read, next to the mean, how many in the region waited a month or less and how that compares
with the country (was: the mean alone, so "more than a month?" was a guess). T3 to T8 unchanged; all first-screen pins
stay green. Cost: home's first list row moves 28 px (default) and 52 px (with a region) down at 375; the answer, the
national line and the new line stay on the first screen. Pins: `tests/unit/within30.test.tsx` (fetcher rule incl. the
omitted "90+ dage" row, a sum that does not match, a blank 0-30 cell, the "interal" sheet name, loud failures; committed
data; rounding never to 0 % or 100 %; the line's words) and `tests/e2e/within30.spec.ts` (every treatment and region page
prints the committed share and its block's source line says "Egne beregninger"; home follows both pickers; the line
sits between the national line and "Et år før", on the first screen at 375, 768 and 1440, no sideways scroll).
`tests/e2e/main.spec.ts` now expects the "Egne beregninger" source line on home. Shots: `.orchestra/shots/k/{before,after}/`
(not committed).

## Funnel pass: choosing a region closes the municipality list (23.11.2026 l, base `orch/sl-funnel-20261123k`)

**Finding:** T1 on a phone. Hanne opens "Hvilken region hører min kommune til?", finds Aalborg under Region
Nordjylland, goes back up to the select and picks the region. The list stayed open, so its 98 names sat between the
select and the answer: the figure she had just changed was 1,331 px down at 375 (1,213 px at 768 and 1440), off the
first screen, and the aria-live figure was the only sign that anything happened. T1's time box allows one short scroll
after the second choice.

**Change:** `HomeTool` closes the disclosure when the region changes (a ref on the `<details>`). A treatment change
leaves it open: it does not answer the list's question. The select, above the list, does not move; the answer moves up
into view. Opening it again is one tap. No new copy, no new control.

| Measure (home, `kunstig-hofte`, list opened, then `Region Nordjylland` chosen) | Before | After |
|---|---|---|
| Answer figure top y, 375 × 812 | 1331 | 574 |
| Same at 768 / 1440 | 1213 / 1213 | 456 / 456 |
| Region select y after the choice | unchanged | unchanged |

Task check: T1 passes again with the help used (was slow: the answer one and a half screens down). T2 to T8 unchanged.
Pins: `tests/e2e/region-help.spec.ts` (open list pushes the answer below the screen; a treatment change keeps it open; the
region choice closes it; the select does not move; figure and national line on the first screen; it reopens). Shots:
`.orchestra/shots/l-{before,after}/home-after-choice-{375,768,1440}.png` (not committed).

## Funnel pass: home's answer prints the year-before figure (23.11.2026 m, base `orch/sl-funnel-20261123l`)

**Finding:** T1 and T3 on home. Treatment and region pages print "Et år før i regionen: 44 dage (2. kvartal 2025)" next
to the figure (funnel pass b), but that pass left home untouched. Home is the page a reader is sent (T1: the daughter's
link) and the page the breadcrumb leads back to (funnel pass d). There, with Region Syddanmark and kunstig hofte chosen,
the answer said 53 days, 41 for the country and 36 % within 30 days, and "is it getting longer here?" took the link
"Udvikling over tid i Region Syddanmark" to another page and reading the table there. Home answers printing the
year-before figure: 0 of 60 treatment and place pairs (result pages: 60 of 60). Analytics: no data (none by decision).

**Change:** the year-before line is now one component, `YearAgoLine` (`History.tsx`), used by `HistoryJump` on result
pages and by `HomeTool` under `Within30Line`: same words, same record (`yearBefore`), "i regionen" with a region and "i
hele landet" without. It follows both pickers and sits outside the live region, like the share. No new figure: every
value is the history table's fifth row on the matching result page.

| Measure (home, `kunstig-hofte`) | Before | After |
|---|---|---|
| Home answers that print the year-before figure | 0 of 60 | 60 of 60 |
| Year-before line, with `syddanmark`, top / bottom y at 375 × 812 | none | 788 / 836 (the figure on the first screen; "(2. kvartal 2025)" wraps just below) |
| Same at 768 / 1440 | none | 598 / 622 and 598 / 622 |
| Same with "Hele landet", 375 / 768 / 1440 | none | 700 / 748, 558 / 582, 558 / 582 |
| "Alle regioner, kortest først" top y, with a region, 375 / 768 / 1440 | 808 / 618 / 618 | 860 / 646 / 646 |
| Page height at 375, with a region / "Hele landet" | 4230 / 4078 | 4282 / 4130 |
| Lighthouse `/` | 99 / 100 / 100 / 66 (#33) | 98 / 100 / 100 / 66 (SEO 66 is the intended `noindex`) |

Task check: T3 for a reader who goes home (or starts there) now reads the year-before figure next to the answer, as on
the region page (was: a link to another page and a table). T1's executive path is unchanged and stays on the first
screen; the ranked list moves 28 to 52 px down. T2, T4 to T8 unchanged. Pins: `tests/e2e/year-ago.spec.ts` (home prints
the committed figure, quarter and record for all 60 pairs, and follows both pickers; the line sits under the share and
above the ranked list, outside the live region, its figure on the first screen at 375, 768 and 1440, no sideways
scroll). Both new tests fail on the old build. Shots: `.orchestra/shots/m-{before,after}/home-{region,land}-{375,768,1440}-fold.png`
(not committed).

## Funnel pass: the next step names what to search for in Mit Sygehusvalg (23.11.2026 n, base `orch/sl-funnel-20261123m`)

**Finding:** T2's last step. The reader leaves for "Forventet ventetid på det enkelte sygehus: Mit Sygehusvalg" to find
the hospitals' own waits for his treatment. Mit Sygehusvalg has no address per treatment (one jQuery step guide, no
query or hash for a treatment), so he lands on its intro, taps "Start søgning" and types. Checked live in its search box
on 23.11.2026, our group names as printed: "Kunstig hofte", "Kunstigt knæ" and "Meniskoperation" find their entry;
"Galdestensoperation" and "Brokoperation" find nothing. "brok" suggests "Brok - børn", "Brok i mellemgulvet" and three
"Brok i skedevæg", never "Lyskebrok" or "Navlebrok"; "galde" does find "Galdesten". The tool's own words led two of its
five single-treatment groups to an empty search. Analytics: no data (none by decision).

**Change:** `MSV_SEARCH_TERMS` (`constants.ts`, source and date, listed on `/metode`) holds Mit Sygehusvalg's own entry
for kunstig hofte, kunstigt knæ, brok (fx »Lyskebrok« eller »Navlebrok«), galdesten and menisk. `RightsBox` takes the
page's group, and `MsvSearchTerm` prints one muted line under the Mit Sygehusvalg link, in the same list item: "Søg der
på »Galdesten«." Both copies of the block (flow below 64rem, side column from 64rem). Nothing for the five groups that
mix many treatments, nothing on home (its treatment changes with the picker). From 64rem the side column's nav now
follows the next step at 24 px, its own section spacing (was 32 px), to pay for the line.

| Measure | Before | After |
|---|---|---|
| Result pages whose next step names the Mit Sygehusvalg entry | 0 of 60 | 30 of 60 (5 treatment pages, 25 region pages) |
| Single-treatment groups whose printed name finds its entry in Mit Sygehusvalg | 3 of 5 | 5 of 5 (the name to type is printed) |
| Mit Sygehusvalg link top y, `/speciale/brok/sjaelland`, 375 / 768 / 1440 | 2209 / 1859 / 361 | unchanged |
| Page height, same page, 375 / 768 / 1440 | 4235 / 3519 / 2624 | 4255 / 3539 / 2624 |
| T6 "Galdestensoperation" link top y on that page at 1440 × 900 | 882 | 895 (pin: under 900; the line was cut by the fold before too) |
| Lighthouse `/` and `/speciale/brok/sjaelland` | - | 100 / 100 / 100 / 66 both (SEO 66 is the intended `noindex`) |

Task check: T2's outside step goes from "type and guess" (fail for brok and galdesten: no result) to the entry in one
read. T1, T3 to T8 unchanged; T6's desktop pin stays green. Pins: `tests/unit/msv-term.test.tsx` (the constant's keys
are real slugs, holds Mit Sygehusvalg's names and not "Galdestensoperation"/"Brokoperation", is listed with source and
date; the line's words for one and several names; nothing for mixed groups, an unknown slug or home) and
`tests/e2e/msv-term.spec.ts` (all 60 result pages at 375 and 1440: the line under the visible Mit Sygehusvalg link where
expected, none elsewhere; one line in the side column; T6's link on the first screen; none on home). The two page tests
fail on the old build. Shots: `.orchestra/shots/n-{before,after}/` (not committed).

## Funnel pass: a history that starts later says so (23.11.2026 o, base `orch/sl-funnel-20261123n`)

**Finding:** T3, T5 and T7. Every group's history reaches 1. kvartal 2020 behind "Ældre kvartaler", and `/metode` names
"1. kvartal 2020 til 2. kvartal 2026" as the source period, except børne- og ungdomspsykiatri: its table ends at
3. kvartal 2024 with no disclosure and no word why (`olderRows` cuts the empty quarters, funnel pass f). The publisher's
September 2026 file has a row for every place and quarter from 1K20 for "Børn og unge", with empty count and mean before
3K24; its Dokumentation sheet gives no reason. Those 18 quarters × 6 places are exactly the 108 rows `/metode` counted
as "ikke offentliggjort" without saying where they are. A journalist (T5) or a parent asking "is it getting longer?"
(T3) could not tell an empty source from years the site left out. Analytics: no data (none by decision).

**Change:** `seriesStart` (`History.tsx`) finds the oldest quarter with a figure in either column; when the rows passed
in run further back, the history block prints one muted line where the disclosure would be: "Ingen ældre tal:
Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før 3. kvartal 2024." `lateSeries` (`data.ts`)
finds groups whose figures start after the first quarter; `/metode`'s "Periode" adds "Børne- og ungdomspsykiatri fra
3. kvartal 2024" and "Rækker" reads "108 ikke offentliggjort, alle for børne- og ungdomspsykiatri før 3. kvartal 2024"
("heraf N for ..." if other figures go missing in a later edition). Both come from the data, so a refresh that adds or
removes such a series updates the words. No reason is given, because the file gives none.

| Measure | Before | After |
|---|---|---|
| Pages whose history stops early with no word why | 6 of 60 (børne- og ungdomspsykiatri) | 0 |
| `/metode` "ikke offentliggjort" rows placed by group and quarter | 0 of 108 | 108 of 108 |
| Page height, `/speciale/boerne-og-ungdomspsykiatri/hovedstaden`, 375 | 4244 | 4317 (the line sits after the table, below the first screen) |
| Page height, `/metode`, 375 | 5238 | 5286 |
| Horizontal overflow at 375 / 768 / 1440 | 0 | 0 |
| Lighthouse `/` and `/speciale/boerne-og-ungdomspsykiatri/hovedstaden` | - | 100 / 100 / 100 / 66 both (SEO 66 is the intended `noindex`) |

Task check: T3 and T5 on børne- og ungdomspsykiatri go from "table stops, period on `/metode` disagrees" (slow, wrong
reading likely) to the start quarter read under the table; T7's "no figure, not a guess" now covers a whole early
period. T1, T2, T4, T6, T8 unchanged; nothing moves above the history table. Pins: `tests/unit/series-start.test.tsx`
(`seriesStart` and `lateSeries` on made-up and committed data; the block prints the line for the group's treatment and
region page, none for kunstig hofte) and `tests/e2e/series-start.spec.ts` (all 60 result pages print the line exactly
where the committed data starts late, with the quarter; `/metode` names the group in both rows). Both e2e tests fail on
the old build. Shots: `.orchestra/shots/o-{before,after}/speciale_boerne-og-ungdomspsykiatri*-block-{375,768,1440}.png`
and `metode-block-*.png` (not committed).

## Funnel pass: the next edition's date comes from the publisher's calendar (24.11.2026 a, base `orch/sl-funnel-20261123o`)

**Finding:** T5 and T7, 17 days before the first data refresh. Every source line (home, 10 treatment pages, 50 region
pages, `/metode`) ends with "Næste udgivelse er planlagt til 11. december 2026." The date was `NEXT_RELEASE`, a
hand-kept constant. When the weekly refresh brings in the December edition (published 2026-12-11), `releaseState`
returns "none" because the planned date is not after the edition: the cue disappears from all 63 pages, and `/metode`
keeps listing "Næste planlagte udgivelse: ... 3. kvartal 2026" as a checked fixed value. The refresh PR says nothing
about it, so it stays that way until someone remembers to look the date up. The publisher's calendar
(sundhedsdatabank.dk/udgivelseskalender, read live 24.11.2026) is one HTML table, 38 rows, `data-header` cells; this
dataset's row is "11-12-2026 | Ventetid til behandling på sygehus | 3. kvartal 2026 | {publication page link}".
Analytics: no data (none by decision).

**Change:** `npm run data` makes a fourth request, to the calendar (same host, robots.txt allows all), and stores
`nextRelease` (`date`, `period`, `checkedAt`, `calendarUrl`) in `data/manifest.json`: the first row for this dataset,
by link or by name, dated after the fetched edition; `null` when none is listed. If the calendar cannot be read, the
committed date is kept while it is still ahead, and the fetch goes on; a calendar without its table fails the read
loudly instead of passing as "nothing planned". `data:check` asserts the field; `data-changes.mjs` treats a date that
is announced, moved or dropped as a change, so the weekly refresh opens a PR for it. `NextRelease` and `/metode` read
the date from the data; `/metode`'s source table gets a "Næste udgivelse" row with the calendar link and the check
time, and the constant leaves the list of fixed values. Same words and states in the source lines.

| Measure | Before | After |
|---|---|---|
| Pages whose source line keeps a next-edition cue after the December edition is merged | 0 of 63 until a person edits `constants.ts` | 63 of 63 as soon as the calendar lists the next date (the weekly refresh opens a PR for it) |
| A moved release date reaches the pages | never by itself | next Monday's refresh PR |
| Live fetch, 24.11.2026 | 3 requests | 4 requests; "next release 2026-12-11 (3. kvartal 2026)", `waits.json` unchanged, `data-changes` exit 3 (no change) |
| Live calendar read as if the December edition were in (`after: 2026-12-11`) | - | `null` (no March date listed yet): `/metode` says "Ingen planlagt dato fundet", no cue, PR when announced |
| `/metode` height at 375 / 768 / 1440 | 5286 / 3959 / 3767 | 5317 / 3942 / 3750 (one table row, one fewer list item) |
| Horizontal overflow at 375 / 768 / 1440 | 0 | 0 |
| Lighthouse `/` and `/metode` | - | 99 / 100 / 100 / 66 both (SEO 66 is the intended `noindex`) |

Task check: T5's reader finds the next edition's date and where it comes from in `/metode`'s source table, with the
check time; T7's "the figure is old" cue no longer depends on a person after each edition. T1 to T4, T6, T8 unchanged;
nothing moves on any result page. Pins: `tests/unit/next-release.test.tsx` (the calendar parser on rows in the
calendar's own markup: link or name, another dataset on the same day, earlier rows, none, a changed layout; carry-over;
the refresh diff; the committed manifest and client data agree; the constant is gone) and `tests/e2e/next-release.spec.ts`
(`/metode`'s row names the date, quarter and calendar; three result pages print the calendar's date a week before it).
The `/metode` test fails on the old build. Shots: `.orchestra/shots/p-{before,after}/metode-{source,constants}-{375,768,1440}.png`
(not committed).

## Funnel pass: the answer says when the clock runs (24.11.2026 b, base `orch/sl-funnel-20261124a`)

**Finding:** T1 and T3, the meaning of the one figure every page leads with. Sundhedsdatastyrelsen measures the wait
"fra patienten er endeligt udredt på sygehus til behandling påbegyndes" (Excel file of 11.09.2026, sheet
"Dokumentation", a text box, read 24.11.2026); for a patient assessed outside a hospital, from when the hospital
received the referral. No page said so: 0 of 61 answer figures (home, 10 treatment pages, 50 region pages), 0 notes,
and neither home's "Hvad betyder tallet?" nor `/metode` named a start or an end. Hanne, just referred for a hip, read
"53 dage" as the way from her GP to the operation; the examinations before it are not in the figure. The same sheet
says periods the patient chose not to wait (ferie) are taken out, consideration time may count, courses over 730 days
and acute or privately paid courses are not in it; none of that was on the site either. Analytics: no data (none by
decision).

**Change:** the figure's sentence on every answer reads "gennemsnitlig ventetid fra endt udredning til behandling for
...". The shared result note adds "Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så
tiden fra henvisning til endt udredning er ikke med." Home's "Hvad betyder tallet?" gets a paragraph with the start and
its exception; `/metode`'s "Hvad tallet betyder" gets the whole definition in plain Danish and the publisher's sentence,
quoted from the data with the Excel file linked. `npm run data` reads the five definition sentences from the workbook's
drawings into `definition` in `data/manifest.json` (no extra request: same file), and `data:check` asserts their key
words, so a reworded definition stops the weekly refresh for a person instead of leaving the copy describing an old one.
Live fetch 24.11.2026: "definition sentences found: 5 of 5", `waits.json` unchanged, `data-changes` exit 3.

| Measure | Before | After |
|---|---|---|
| Answer figures that say when the wait starts and stops | 0 of 61 | 61 of 61 |
| Result notes that say the time to the end of udredning is not in the figure | 0 of 60 | 60 of 60 |
| `/metode` names the start, the exception, the paused periods, the 730-day cut | no | yes, with the publisher's sentence quoted from `data/` |
| A reworded definition in a new edition | passes unnoticed | `data:check` fails in the refresh run |
| Figure sentence bottom, `/speciale/kunstig-hofte/syddanmark`, 375 / 768 / 1440 | 482 / 414 / 430 px | 506 / 438 / 454 px (one more line); the 30-day share ends at 598 px, inside the 812 px first screen |
| Figure sentence bottom, home with Region Syddanmark, 375 | 692 px | 692 px (the longer sentence wraps into the same three lines) |
| Page height at 375, home with a region / region page / `/metode` | 4282 / 4255 / 5317 | 4438 / 4351 / 5794 |
| Horizontal overflow at 375 / 768 / 1440 | 0 | 0 |
| Lighthouse `/`, `/speciale/kunstig-hofte/syddanmark`, `/metode` | - | 99 / 100 / 100 / 66 each (SEO 66 is the intended `noindex`) |

Task check: T1 and T3 go from "figure read as the whole wait from referral" (wrong reading likely) to the span named in
the figure's own sentence, on the first screen; T5 finds the publisher's definition and where it is written on
`/metode`. T2, T4, T6 to T8 unchanged; the next step, list and history do not move within their blocks. Pins:
`tests/unit/measure.test.tsx` (`findDefinition` on the edition's paragraphs, past "ekskl." and "f.eks. pga.", null for
a sentence that is gone; `drawingText` on a built workbook; the committed manifest and client data; the figure, note
and home paragraph) and `tests/e2e/measure.spec.ts` (all 60 result pages, home for the country and a region, `/metode`
with the quote from the manifest). Four older tests that pinned the old sentence now pin the new one. Shots:
`.orchestra/shots/q-{before,after}/{home-region,speciale,region,metode}-{375,768,1440}-fold.png`, `*-note-*.png`,
`metode-definition-*.png` (not committed).

## Funnel pass: a figure the publisher names as wrong says so (24.11.2026 c, base `orch/sl-funnel-20261124b`)

**Finding:** T3, T5 and T7, the history behind "Ældre kvartaler". The Excel file of 11.09.2026, sheet "Dokumentation"
(a text box, read 24.11.2026), says Region Nordjylland's figures for "særligt 2.-4. kvartal 2022" are "væsentligt
påvirket af fejl og mangler i registrering og indberetning" after its new elektronisk patientjournal (ultimo marts
2022), and Region Syddanmark's for "4. kvartal 2021 og hele 2022" (new EPJ primo oktober 2021). The site printed those
72 cells (45 on 9 Syddanmark pages, 27 on 9 Nordjylland pages; børne- og ungdomspsykiatri has no rows that far back)
like any other year, and no page or `/metode` named the errors. Region Syddanmark's new hip reads 84, 87, 100 and 79
days in 2022 against 74 in 3. kvartal 2021 and 81 in 1. kvartal 2023; 100 days in 3. kvartal 2022 is the highest figure
in its whole series, in a quarter the publisher says is wrong. The previous pass listed it as left. Analytics: no data (none by decision).

**Change:** `npm run data` reads every sentence that starts "Efter overgang til ny elektronisk patientjournal" from the
same text box (`findRegistrationNotes`, no extra request) into `registrationNotes` in `data/manifest.json`: the
sentence, its one region and its quarters as codes ("N. kvartal YYYY", "N.-M. kvartal YYYY", "hele YYYY").
`data:check` stops a refresh whose note names no single region, no quarter, or no longer says "fejl og mangler". In
the region pages' history tables those cells keep their figure and add "Påvirket af fejl" on a muted line under it; the
table is followed by "Påvirket af fejl: Sundhedsdatastyrelsen skriver: »...«" once. The national column is not marked
(the publisher does not mark it). `/metode`'s "Hvad tallet betyder" says it once and quotes both sentences from
`data/`. Live fetch 24.11.2026: "registration notes: nordjylland 2K22/3K22/4K22; syddanmark 4K21/1K22/2K22/3K22/4K22",
`waits.json` unchanged.

| Measure | Before | After |
|---|---|---|
| History cells the publisher names as wrong that say so | 0 of 72 | 72 of 72 |
| Pages that quote the publisher's EPJ note | 0 | 18 region pages (inside "Ældre kvartaler") and `/metode` |
| Cells marked that the publisher does not name (national, other regions, other quarters) | - | 0 |
| A reworded or unreadable note in a new edition | - | `data:check` fails in the refresh run |
| First screen, closed history, page height when closed | - | unchanged (everything new is inside the closed disclosure) |
| Horizontal overflow at 375 / 768 / 1440 with the disclosure open | 0 | 0 |
| axe on the open disclosure, 375 / 768 / 1440 | - | 0 violations |

Task check: T3 and T5 go from "2022 read as the region's worst year" to the publisher's warning at the cell and its
sentence under the table; T7 finds a figure that is published but wrong said at the figure, not only on `/metode`.
T1, T2, T4, T6 and T8 unchanged: the latest quarter and the year-ago quarter are not named by any note. Pins:
`tests/unit/registration-notes.test.tsx` (`noteQuarters` and `findRegistrationNotes` on the edition's paragraphs, not
the corrected 3. kvartal 2023 note, region null for an unplaceable note; `registrationNote` on the committed data; the
block's cells and quote) and `tests/e2e/registration-notes.spec.ts` (every region and treatment page, the open
disclosure at 375, `/metode`). `history-older.spec.ts` now expects the flag in those cells. Shots:
`.orchestra/shots/epj-syddanmark-{375,768,1440}.png`, `epj-metode-{375,1440}.png` (not committed).

## Funnel pass: the older quarters carry the publisher's COVID-19 caveat (24.11.2026 d, base `orch/sl-funnel-20261124c`)

**Finding:** T3, T5 and T7, the history behind "Ældre kvartaler". The Excel file of 11.09.2026, sheet "Dokumentation",
section "4. Forbehold ved fortolkning" (a text box, read 24.11.2026), says: "Der gøres desuden opmærksom på, ventetiden i
flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19." Since funnel pass 23.11.2026 f every
history reaches back to 1. kvartal 2020, but no page and not `/metode` said it (`grep -ri covid src` found nothing). A
reader or journalist comparing 2020 to 2022 with today read those years as ordinary ones. The other caveats in that
section were already on the site (0-day registration, comparison over time, the EPJ errors of pass c). Analytics: no
data (none by decision).

**Change:** `npm run data` reads the sentence that mentions COVID from the same text box (`findCovidNote`, no extra
request) into `covidNote` in `data/manifest.json`, null when the file has none. `data:check` stops a note that no
longer names COVID-19 and the quarters. Inside "Ældre kvartaler", after the older table and any "Påvirket af fejl"
note, the history prints "Covid-19: Sundhedsdatastyrelsen skriver: »...«" once. The publisher names no quarters, so no
cell is marked and no figure is called high or low. `/metode`'s "Hvad tallet betyder" says it in plain Danish, says
that no figure is marked and why, and quotes the sentence from `data/`. Live fetch 24.11.2026: "covid note: found",
`waits.json` unchanged.

| Measure | Before | After |
|---|---|---|
| Pages with 2020 quarters that carry the publisher's COVID-19 caveat | 0 of 54 | 54 of 54 (9 treatment pages, 45 region pages) |
| `/metode` names the caveat | no | yes, quoted from `data/` |
| Cells marked for a quarter the publisher does not name | - | 0 |
| Pages without older quarters (børne- og ungdomspsykiatri, 6) that print it | - | 0 |
| Page height with "Ældre kvartaler" closed, kunstig hofte, Syddanmark, 375 / 768 / 1440 | 4351 / 3645 / 2729 | 4351 / 3645 / 2729 |
| Horizontal overflow at 375 / 768 / 1440 with the disclosure open | 0 | 0 |
| axe on the open disclosure at 375 | - | 0 violations |

Task check: T3 and T5 go from 2020 to 2022 read as ordinary years to the publisher's caveat under those quarters and on
`/metode`; T7's audit path names it. T1, T2, T4, T6 and T8 unchanged: the first screen, the eight newest quarters and
the closed page are untouched. Pins: `tests/unit/covid-note.test.tsx` (`findCovidNote` on the edition's paragraphs, one
sentence out of a longer paragraph, null without one; the committed sentence; quoted once inside the disclosure after
the older table on region and treatment pages, not on børne- og ungdomspsykiatri, no cell marked) and
`tests/e2e/covid-note.spec.ts` (all 60 treatment and region pages, 54 with the note; hidden until the disclosure opens
at 375, no sideways scroll, axe clean; `/metode`). Shots: `.orchestra/shots/24d/` (before) and
`.orchestra/shots/24d-after/{region,group}-{375,768,1440}-covid.png`, `metode-{375,768,1440}-covid.png` (not committed).

## Funnel pass: børne- og ungdomspsykiatri's next step states that group's deadlines (24.11.2026 e, base `orch/sl-funnel-20261124d`)

**Finding:** T2, on børne- og ungdomspsykiatri's six pages and on home with that group. The next step said "Er du
henvist, og kan din region ikke udrede eller behandle dig inden for 30 dage, kan du vælge et privathospital" for every
treatment. Since 1 January 2026 that is not the rule for a child referred to børne- og ungdomspsykiatri: lov nr. 1762
af 29. december 2025 (Lovtidende A, read 24.11.2026) takes these referrals out of the general udredningsret and gives
them § 82 b, stk. 3 (udredning begun "inden for 1 måned efter henvisningen", endelig udredning and treatment begun
"inden for 2 måneder efter henvisningen") and § 87, stk. 6 (aftalesygehus when the region cannot meet either), for
referrals from 1 January 2026. The skim.dk page behind the 30 days frames them for "somatisk behandling" and says
nothing about psychiatry. A parent who read 52 days for Syddanmark next to "inden for 30 dage" took a right the child
does not have, and missed that the clock runs from the referral. Analytics: no data (none by decision).

**Change:** new constant `CHILD_PSYCH_DEADLINES` (1 and 2 months, referrals from 1 January 2026, source the law on
retsinformation, listed on `/metode`). `ExtendedChoiceRule` takes the page's treatment: on børne- og
ungdomspsykiatri's pages it prints "Er dit barn henvist til børne- og ungdomspsykiatrien, gælder andre frister. Kan
regionen ikke begynde udredningen inden for 1 måned, eller ikke udrede færdigt og begynde behandlingen inden for 2
måneder efter henvisningen, kan I vælge et privathospital, som regionerne har aftale med. Det hedder udvidet frit
sygehusvalg. Fristerne regnes fra henvisningen og gælder dit barns eget forløb, ikke regionens gennemsnit. De gælder
for henvisninger fra 1. januar 2026." with "Kilde: lov nr. 1762 af 29. december 2025". Home, whose treatment is the
reader's choice, keeps the 30 days and adds one line under it for the child rule. Every other treatment, adult
psychiatry included, is unchanged: no source read gives adults another deadline.

| Measure | Before | After |
|---|---|---|
| Pages that state børne- og ungdomspsykiatri's deadline (6 pages, and home) | 0 of 7 (all said 30 days) | 7 of 7 |
| Child pages that still print "inden for 30 dage" in the rule | 6 of 6 | 0 of 6 |
| Other treatments' pages whose rule changed | - | 0 of 54 (heights at 375 / 768 / 1440 for kunstigt knæ, Syddanmark: 4351 / 3645 / 2729, unchanged) |
| Page height, børne- og ungdomspsykiatri, Sjælland, 375 / 768 / 1440 | 4413 / 3629 / 2734 | 4557 / 3725 / 2830 |
| Page height, home with børne- og ungdomspsykiatri, 375 / 768 / 1440 | 4442 / 3587 / 3123 | 4594 / 3691 / 3123 |
| Home's sticky side column at 1440 | fits | 692 px, fits a 768 px screen |
| Horizontal overflow at 375 / 768 / 1440 | 0 | 0 |
| axe on a child region page at 375; Lighthouse on that page and `/` | - | 0 violations; 0.99 / 1 / 1 / 0.66 (SEO is the deliberate noindex on pages.dev) |

Task check: T2 on the child pages goes from a wrong 30-day right to the law's two deadlines from the referral; T5's
audit path lists the constant on `/metode` with the law. T1, T3, T4, T6, T7 and T8 unchanged: the first screen,
figures, history and other treatments' pages are untouched. Pins: `tests/unit/child-psych-rule.test.tsx` (the
constant, the child rule and no 30 days, every other group's 30 days, home's line under the 30 days, `RightsBox`
passing the group) and `tests/e2e/child-psych-rule.spec.ts` (all six child pages at 375 and 1440, other groups, home
at 375 and 1440, home's sticky column at 1440 × 768, `/metode`, axe). `pages.spec.ts` now counts 6 constants. Shots:
`.orchestra/shots/24e/before-{child,childgroup,home}-{375,768,1440}.png` and `after-*` (not committed).

## Funnel pass: `/metode`'s Dataset markup credits the publisher on the source, not on our page (24.11.2026 f, base `orch/sl-funnel-20261124e`)

**Finding:** T5 and launch readiness, in the markup a search engine reads, not on the screen. `/metode` carried a
schema.org `Dataset` whose `url` is our page, whose `name` was the official dataset's own ("Ventetid til behandling på
sygehus (Ventetid til behandling 2 kvartal 2026)"), and whose `creator` and `publisher` were both Sundhedsdatastyrelsen.
Its description said "Gengivet fra Sundhedsdatastyrelsen", while the pages it describes carry two figures of our own
(the share with at most 30 days' wait and the median of the regions' means). Sundhedsdatastyrelsen's terms (read live
24.11.2026): "Hvis du viderebearbejder vores tal, skal dette tydeligt fremgå", and the logo must never be used so that
"Sundhedsdatastyrelsen fremstår som forfatter eller afsender af beskeder, publikationer, hjemmesider e.l." Once
`NEXT_PUBLIC_SITE_URL` allows indexing, a dataset search result built from that markup would have shown the agency as
the source of an independent site's page, a second copy under its own dataset's name, with no word about our
calculations. Analytics: no data (none by decision). The visible page was already right; the markup was not.

**Change:** `datasetLd` moves to `src/lib/seo.ts`. Creator and publisher of the page: Organization "Speciallægetjek"
(the site URL). `isBasedOn` is now a `Dataset` with the official name, edition, publication page, Sundhedsdatastyrelsen
as creator and publisher, published date, the terms as `license`, and the Excel file as `DataDownload`. The name says
"gengivet af Speciallægetjek"; the description names the two own calculations with the terms' wording and says the
site is independent; `variableMeasured` lists the share as "(egen beregning)". Still no figures in the markup, so it
does not go stale between editions. No visible change.

| Measure | Before | After |
|---|---|---|
| Who the markup names as creator and publisher of `/metode` | Sundhedsdatastyrelsen | Speciallægetjek |
| Sundhedsdatastyrelsen credited on the source dataset (page, file, date, terms) | page URL only, as a bare string | all four, on `isBasedOn` |
| Own calculations marked in the markup | 0 of 2 ("Gengivet") | 2 of 2 ("egne beregninger baseret på tal fra Sundhedsdatastyrelsen") |
| Markup name identical to the official dataset's | yes | no |
| Figures in the markup | 0 | 0 |
| Visible pages changed | - | 0 of 63 |

Task check: T5's audit path gains a machine-readable trail to the publisher's file. T1 to T4 and T6 to T8 unchanged:
nothing on screen moved. Pins: `tests/unit/dataset-ld.test.ts` (site as creator and publisher and never the agency;
the agency, page, edition, date, terms and file on `isBasedOn`; the terms' wording, the share and the median named;
no figures; period, place, fetch date) and `tests/e2e/round1.spec.ts` (one `Dataset` script on the built page, with
the site as publisher and the committed page and file on `isBasedOn`).

## Funnel pass: treatment and region pages say which towns a region is (24.11.2026 g, base `orch/sl-funnel-20261124f`)

**Finding:** T1 and T3, on the pages a reader is sent or lands on. Home lists the 98 municipalities under the region
select (funnel pass 23.11.2026), but a search or a shared link opens a treatment or region page, and those named only
regions. Hanne opening the Region Nordjylland page her daughter sent could not check that Aalborg is in it; a reader in
Hedensted (Region Midtjylland) sent Region Syddanmark's page had no way to see it was not hers short of going home. And
none of the 60 result pages held a single municipality's name, so a search with a town ("ventetid kunstig hofte
Odense") had no page text to match; the near-miss 404 (23.11.2026 e) already shows readers type towns where a region
belongs. Analytics: no data (none by decision).

**Change:** home's disclosure moves to `src/components/RegionHelp.tsx` (home's markup unchanged) and is printed on
every treatment and region page right under the result note, closed. There each region name links to the same
treatment's page for that region (`regionLinks` in `seo.ts`); a region page lists its own region first, bold and
without a link. Same summary, names and Danmarks Statistik source line as home; `/metode`'s constant label names the
new places. No figures added or changed.

| Measure | Before | After |
|---|---|---|
| Result pages (of 60) whose HTML names the reader's municipality | 0 | 60 |
| Taps from a region page to check "is my town in this region?" | 2 ("Forside", open the list on home) | 1 (open the list) |
| Taps from the wrong region page to the same treatment in your own region | 3 ("Forside", open the list, change the region) | 2 (open the list, tap the region) |
| Figure top on the region page (375 / 768 / 1440) | 389 / 344 / 360 px | 389 / 344 / 360 px |
| Region page height, list closed (375) | 4,351 px | 4,403 px |
| Sideways scroll with the list open (375 / 768 / 1440) | - | none |

Task check: T1 and T3 gain the check on the page they land on; T2, T4 to T8 unchanged; nothing above the note moved.
Pins: `tests/unit/region-help-pages.test.tsx` (home's markup and order unchanged, treatment links, the own region
first and unlinked, all 98 names, `regionLinks`) and `tests/e2e/region-help-pages.spec.ts` (all 60 pages carry the
98 names after the note, closed 44 px line at 375 and 1440, the figure does not move, own region first, link to the
same treatment, no sideways scroll, axe on the open list, treatment page links). `covid-note.spec.ts` and
`history-older.spec.ts` now look for the `</details>` and `<summary>` after the history's disclosure, not the first
on the page. Shots: `.orchestra/shots/24g/before-*` and `after-*`, `after-region-help-open-{375,768,1440}.png` (not
committed).

## Funnel pass: a shared result page previews with its own figure (24.11.2026 h, base `orch/sl-funnel-20261124g`)

**Finding:** T1, the daughter's side. "Send tallene til en anden" (23.11.2026 g) sends the region page, and its meta
description carries the figure (22.11.2026 d). But iMessage shows a shared link as its image and title only, and
WhatsApp shows the image large with the description cut or left out, so what Hanne saw in the message was "Ventetid på
kunstig hofte i Region Syddanmark" over the generic card's question, "Hvor længe venter man på behandling?". All 60
result pages used that one `/og.png`; none put a number where the person receiving the link looks first. Analytics: no
data (none by decision). Area chosen because the last three passes were the municipality list, `/metode`'s markup and
psychiatry deadlines, and a full audit found no quality gap: axe (WCAG 2.2 AA and best practice) clean on all 62
built pages at 375 and 1440 with every disclosure open, Lighthouse on `/` and a region page 0.99 / 1 / 1 / 0.66 (the
SEO score is the deliberate `noindex`), all 15 external links 200, no-JS home falls back to links.

**Change:** `src/lib/og-card.ts` builds each page's card text from the committed data (treatment, place and quarter;
the figure; the answer block's sentence; "Hele landet: N dage" or "Regionerne: fra N til N dage"; "Ældre tal: ..."
when the static page has the flag), and two static route handlers render it at export as `/og/{behandling}.png` and
`/og/{behandling}/{region}.png` (`src/components/OgCardImage.tsx`, the generic card's frame, colours and default
font). Treatment and region pages point `og:image` at their card with the card as alt text (`resultOgImages` in
`share.ts`); a page without a figure, home, `/metode` and the 404 keep `/og.png`. DESIGN.md's "The OG image keeps no
figures" (22.11 d) is superseded for result pages only: like the description, the card dates its figure by quarter,
so a cached preview stays a true statement. Nothing on any page moved.

| Measure | Before | After |
|---|---|---|
| Result pages (of 60) whose preview image carries their figure and quarter | 0 | 60 |
| What the receiver of a shared region page sees in an image-and-title preview | title + "Hvor længe venter man på behandling?" | title + "53 dage", "Hele landet: 41 dage", quarter, source |
| Added to `out/` | - | 60 PNG, 1200 × 630, 51.6 to 57.9 KB each, 3.3 MB |
| Longest card (knogler, muskler og led, Region Syddanmark, with "Ældre tal") | - | fits inside the 56 px margin, nothing cut |
| Figure top, page height, first screen on any page | unchanged | unchanged |

Task check: T1 gains the figure in the receiver's preview; T2 to T8 unchanged. Pins: `tests/unit/og-card.test.ts`
(every card's figure, comparison, context and alt from the data, nbsp quarter, null and generic fallback) and
`tests/e2e/og-card.spec.ts` (all 60 pages point at their own 1200 × 630 PNG whose alt names the figure; home,
`/metode` and the 404 keep `/og.png`; served as `image/png`); `pages.spec.ts`'s region page check now expects its card.
Shots: `.orchestra/shots/before/og-generic.png`, `.orchestra/shots/after/og-{hofte-syd,somatik,knogler-syd}.png`
and the forced-stale `og-{somatik,knogler-syd}-stale.png` (not committed).

## Funnel pass: home names the tab after the reader's choice (24.11.2026 i, base `orch/sl-funnel-20261124h`)

**Finding:** T1 and T6, after the answer. Home keeps the choice in its address (`/#behandling=kunstig-hofte&region=nordjylland`),
so a bookmark, "Føj til hjemmeskærm", a reload or the breadcrumb's way home (23.11.2026 d) all reopen the right figure. But
the document title never followed: every one of home's 60 choices was named "Speciallægetjek: ventetid til behandling
i din region" in the tab, the bookmark, the home-screen icon and the browser history. Mette with gallstones and hernia
open in two tabs, or Hanne's daughter saving Region Nordjylland's hip figure for later, saw two identical names. The
result pages already had the right words ("Ventetid på kunstig hofte i Region Nordjylland"). Analytics: no data (none
by decision). Area chosen because the last three passes were the OG card, the municipality list on result pages and
`/metode`'s markup, and the audit found no other gap: lint, typecheck, 200 unit and 158 e2e tests green on the base
(two axe tests failed once in a run that took 1.4 min under machine load, then passed in four full runs and a 6 × stress
run), all 15 external links 200, Lighthouse on `/` 0.94 / 1 / 1 / 0.66 and on a region page 0.99 / 1 / 1 / 0.66 (the
SEO score is the deliberate `noindex`).

**Change:** `choiceTitle` (`src/lib/share.ts`) gives the result page's own title plus the site name (`withSiteName`,
`seo.ts`, now also the layout's template). `HomeTool` applies it once the address carries a choice. Setting
`document.title` once was undone by head hydration on a full load, so a layout effect re-applies it while `<head>`
changes and the path is `/`, and disconnects synchronously when home unmounts. A bare `/` keeps the home title, the
one a search engine reads. Nothing on any page moved or changed wording.

| Measure | Before | After |
|---|---|---|
| Distinct tab titles across home's 60 choices (10 treatments × hele landet + 5 regions) | 1 | 60, each equal to its result page's served `<title>` |
| Title at a bare `/` (served and after the script starts) | home title | home title (unchanged) |
| Title after the breadcrumb's way home from `/speciale/brok/sjaelland` | home title | "Ventetid på brokoperation i Region Sjælland \| Speciallægetjek" |
| Title after leaving home with a choice (`/metode`, a treatment page, Back) | own | own (unchanged) |
| Figure top, page height, first screen on any page | unchanged | unchanged |

Task check: T1 and T6 gain named tabs and bookmarks; T2 to T5, T7 and T8 unchanged. Pins: `tests/unit/choice-title.test.ts`
(every treatment and place, unknown slugs give null, template suffix) and `tests/e2e/tab-title.spec.ts` (bare `/`, a sent
link, the pickers, all 60 choices against the served result-page titles, the breadcrumb's way home with a wait, an in-page
anchor, `/metode` and Back, a client link to a treatment page). Shots: `.orchestra/shots/before/*` and
`.orchestra/shots/after/*` (375, 768, 1440; not committed).

## Funnel pass: result pages carry their breadcrumb as search markup (24.11.2026 j, base `orch/sl-funnel-20261124i`)

**Finding:** T3's first step happens before the page: Lise searches "ventetid kunstig hofte Region Syddanmark" and picks
a result. The 60 treatment and region pages are the site's search landings, and each already shows the right trail on
screen ("Forside / Kunstig hofte / Region Syddanmark"), but none carried it as markup, so where a search engine shows a
trail under the title it builds one from the address: "speciale › kunstig-hofte › syddanmark", where "speciale" reads
as a medical specialty and the slugs are not the page's words. Only `/metode` had JSON-LD (the Dataset, 24.11.2026 f).
Analytics: no data (none by decision). Area chosen because the last three passes were the tab title, the OG card and
the municipality list, and the audit found no reader-facing gap left on the base: lint, typecheck, 204 unit and 165 e2e
tests green; axe (WCAG 2.2 AA plus best practice) with every disclosure open on all 63 pages at 375 and 1440: 0
violations; no control under 24 px outside running text (skip link and an `after:` hit area excepted); no-JS home, the
overdue-release cue, the link check and Back on home already covered; Lighthouse on a region page 0.99 / 1 / 1 / 0.66
(the SEO score is the deliberate `noindex`; this pass matters once indexing is switched on, which needs Dima).

**Change:** `breadcrumbLd` (`seo.ts`) builds a schema.org `BreadcrumbList`; `Breadcrumb` emits it inside its `<nav>`
when the page passes its canonical `path`. Names are the visible crumbs' labels, addresses are canonical: a linked
crumb drops its hash, so the way home's `/#behandling=...&region=...` becomes `/` in markup and stays as it is on screen.
Treatment pages, region pages and `/metode` pass `path`; home and the 404 have no breadcrumb and get nothing. `ldJson`
is the shared serialiser with the `<` escape, now also used for `/metode`'s Dataset. Nothing visible changed.

| Measure | Before | After |
|---|---|---|
| Pages with a `BreadcrumbList` (60 result pages + `/metode`) | 0 of 61 | 61 of 61, names equal to the visible trail, last step equal to the canonical |
| Markup steps carrying a `#` hash | - | 0 |
| Home, 404 with a trail | 0 | 0 |
| Page height `/speciale/brok/syddanmark` 375 / 768 / 1440 | 4403 / 3697 / 2781 | unchanged |
| H1 top, horizontal overflow, console errors on client navigation | 128 px, none, none | unchanged |

Task check: T3 gains a readable trail in search results that show one; T1, T2, T4 to T8 unchanged. Pins:
`tests/unit/breadcrumb-ld.test.ts` (type, positions, names and absolute addresses; `ldJson` cannot close the script) and
`tests/e2e/breadcrumb-ld.spec.ts` (all 61 pages: one trail, canonical addresses, no hash, depth; the region page's markup
equals the trail on screen at 1440 while the visible way home keeps its hash; none on home or the 404; the script takes
no space). `round1.spec.ts`'s Dataset test now picks the Dataset among the two scripts. The 61-page test fails on the
old build (no `BreadcrumbList` anywhere). Shots: `.orchestra/shots/j-{before,after}/` (375, 768, 1440; not committed).

## Funnel pass: region pages read at the reader's own text size (24.11.2026 k, base `orch/sl-funnel-20261124j`)

**Finding:** T3's Lise sends the region page to her father, 70, who reads with his phone browser's text set large
(Firefox and Samsung Internet on Android scale the default font size; Chrome on desktop has the same setting). At 200 %
every one of the 50 region pages scrolled sideways on a phone: 147 px at 320, 92 px at 375 and 53 px at 414; at 150 %, 45
of them at 320. The cause is one list, "Andre behandlinger i {region}" in the side column: each row was a flex line
that could not wrap, with a `shrink-0` figure, so a one-word name ("Galdestensoperation", "Meniskoperation",
"ungdomspsykiatri") plus "25 dage" set a minimum width wider than the screen. A page that pans sideways makes a reader
with large text scroll left and right on every line, or the phone zooms out and undoes the larger text (WCAG 1.4.4).
The guard in `v2r2.spec.ts` covered `/speciale/somatik/hovedstaden` at 200 % and 320 px and passed: it compared
`scrollWidth` with `window.innerWidth`, and in the mobile project (as on a phone) innerWidth grows with the overflow,
467 - 467 = 0. Four more specs had the same blind check. Analytics: no data (none by decision). Area chosen because the
last three passes were search markup, the tab title and the share card; the audit before it found no broken in-page
link or page across all 63 pages, and Lighthouse on `/` 0.99 / 1 / 1 / 0.66 (the SEO score is the deliberate
`noindex`).

**Change:** in `Rail.tsx` each row of the region page's treatment list stacks under `20em` of screen (only a phone with
text at 150 % or more; 320 px at default size is exactly 20em): name, its figure under it, a 12 px gap before the next
name, and the name's tap target 44 CSS px instead of `2.75rem` (which grows with the text and left one-line names in an
88 px box). From `20em` the row is as before and wraps only when the longest word and the figure cannot share a line
(`flex-basis: min-content` on the name). Every overflow guard now measures `scrollWidth - clientWidth`.

| Measure | Before | After |
|---|---|---|
| Pages that scroll sideways, 200 % text at 320 / 360 / 375 / 414 px (of 63) | 50 / 50 / 50 / 50 (147 / 107 / 92 / 53 px) | 0 / 0 / 0 / 0 |
| Pages that scroll sideways, 150 % text at 320 / 375 px | 45 / 0 | 0 / 0 |
| Pages that scroll sideways, default text at 320 / 375; 200 % at 768 / 1440 | 0 / 0; 0 / 0 | 0 / 0; 0 / 0 |
| "Andre behandlinger" at default text, 375 / 768 / 1440 | name left, figure right on the name's line | unchanged |
| Overflow checks against `window.innerWidth` (blind in the mobile project) | 6, in 5 specs | 0 |

Task check: T3 (and T1 for a reader who opens the region page she was sent) gains a page that reads without sideways
scrolling at large text; at default size no task changes. Pins: `tests/e2e/large-text.spec.ts` (all 63 pages with every
disclosure open at 200 % on 320, 375 and 414 px and at 150 % on 320 px; at 150 % and 200 % every figure in the list sits
under its own name, nearer it than the next name; at default size at 375 and 1440 every figure is on its name's line,
right aligned). The 200 % tests and the `v2r2` guard fail on the old build. Shots: `.orchestra/shots/k-before/` and
`.orchestra/shots/k-after/` (375, 768, 1440 at default text; 320 and 375 at 200 %; not committed).

## Funnel pass: home's next step names what to search for in Mit Sygehusvalg (24.11.2026 l, base `orch/sl-funnel-20261124k`)

**Finding:** T2's last step, on home. Funnel pass 23.11.2026 n printed the entry to type in Mit Sygehusvalg's search
("Søg der på »Galdesten«.", "Søg der på fx »Lyskebrok« eller »Navlebrok«.") under the Mit Sygehusvalg link on the 30
result pages of the five single-treatment groups, and left home out "because its treatment changes with the picker".
Home is where T1 and T2 start and where a sent link opens, and its answer already follows the picker in every other
line (figure, share, year before, tab title). A reader who chose "Galdestensoperation" or "Brokoperation" on home and
took the next step's link still typed our name and found nothing there (checked in that pass, 23.11.2026). Analytics:
no data (none by decision).

**Change:** `lib/home-choice.ts`, a tiny in-page store (no storage, no request): `HomeTool` publishes its treatment
before paint on every change; `HomeMsvSearchTerm` (client) reads it with `useSyncExternalStore` and renders the same
`MsvSearchTerm` line. `RightsBox` takes an optional `searchTerm` that replaces its group line; home passes
`<HomeMsvSearchTerm />`. The server snapshot is `null`, the default treatment (somatik) mixes many, so the static HTML
and the first render agree and print nothing. Not live (read where it sits, like the share and year-before lines).

| Measure | Before | After |
|---|---|---|
| Home choices whose next step names the Mit Sygehusvalg entry (5 single-treatment groups × 6 places) | 0 of 30 | 30 of 30 |
| Home choices for mixed groups with a line | 0 of 30 | 0 of 30 |
| Result pages with the line | 30 of 60 | 30 of 60 (unchanged) |
| Home's next-step box with a named treatment, 375 / 768 / 1440 | 668 / 520 / 692 px | 688 / 540 / 712 px (one 20 px line) |
| Home's sticky side column at 1440 × 768, longest name (brok) | - | 24 + 712 = 736 px, fits |
| Pickers' position when the line appears, 375 and 1440 | - | unchanged (pinned) |
| Horizontal overflow at 375 / 768 / 1440 | 0 | 0 |
| Lighthouse `/` | - | 0.99 / 1 / 1 / 0.66 (SEO is the deliberate `noindex`) |

Task check: T2 on home goes from "type our name and guess" (no result for brok and galdesten) to Mit Sygehusvalg's own
entry under the link, as on the result pages. T1, T3 to T8 unchanged: nothing above the next step moves, no figure or
link changes. Pins: `tests/unit/msv-term.test.tsx` (the `searchTerm` slot replaces the group line in the same list
item; home's static HTML names nothing; the store notifies once per change) and `tests/e2e/msv-term.spec.ts` (every
treatment through the picker at 375 and 1440, the line directly under the visible link or none; a region change keeps
it; a sent link, and the breadcrumb's way home from a mixed and from a named treatment's region page; the pickers do
not move; the sticky column fits 1440 × 768). The four new home tests fail on the old build. Shots:
`.orchestra/shots/l-before/` and `.orchestra/shots/l-after/` (not committed).

## Funnel pass: /metode's lead says which figures are ours (24.11.2026 m, base `orch/sl-funnel-20261124l`)

**Finding:** T5's first sentence. A journalist or volunteer checking a figure opens `/metode`, and its lead said "Alle
tal på siden kommer fra én officiel kilde. Intet er skønnet, afrundet eller udfyldt." Further down the same page says
the share with at most 30 days' wait is "vores egen beregning ... afrundet til hele procent" (since funnel pass
23.11.2026 k), that the median on treatment pages is "også vores egen beregning", and lists fixed values that do not
come from the dataset (30 dage, 1 and 2 months, 200 dage). Two of the lead's three sentences were contradicted by the
page they introduce, while every answer block's source line already said "Egne beregninger" next to the share. The
waits and course counts themselves are integers in `data/` and the pipeline does not round them (`cellNumber`), so the
claim is true for them. Analytics: no data (none by decision).

**Change:** the lead (`metode-lead`) is scoped to what it is true for and names the exceptions in the source lines'
own words: "Ventetiderne og antallet af forløb er gengivet, som Sundhedsdatastyrelsen har offentliggjort dem: intet er
skønnet, afrundet eller udfyldt. Mangler et tal, står der »Ikke offentliggjort«. Andelen med højst 30 dages ventetid og
medianen regner vi selv ud fra dem; deres kildelinje begynder med »Egne beregninger«. Frister og andre faste værdier
står med deres egen kilde." No links: a first try linked the two sections and broke round 3's rule that the contents
list is the first stop after the breadcrumb (`round3.spec.ts`), and the contents list right under the lead names both.

| Measure | Before | After |
|---|---|---|
| Sentences in `/metode`'s lead that the same page contradicts | 2 of 3 | 0 of 4 |
| Own calculations named in the lead | 0 of 2 | 2 of 2 (share, median) |
| Lead length, 375 / 768 / 1440 | 4 / no data / 2 lines (shots) | 10 / 5 / 5 lines |
| Whole contents list on the first screen at 375 × 812 | yes | yes (last link ends at 759 px) |
| First stop after the breadcrumb at 1440 | contents list | contents list |
| Horizontal overflow at 320 / 375 / 768 / 1440 | 0 | 0 |
| Lighthouse `/metode` and `/` | - | 1 / 1 / 1 / 0.66 both (SEO is the deliberate `noindex`) |

Task check: T5 goes from a lead that a careful reader finds false two sections later to one that says which figures
are ours before the source table. T1 to T4 and T6 to T8 unchanged: no other page changes. Pins:
`tests/e2e/metode-lead.spec.ts` (the exact lead and no "Alle tal på siden"; the page below still calls the share our
calculation "afrundet til hele procent" and the median ours, and lists 30 dage under the constants; no link in the
lead; a treatment page's source line uses the same "Egne beregninger" words; no sideways scroll at 320 and 375 with
the contents list visible). The lead test fails on the old build. Shots: `.orchestra/shots/m-audit/_metode-*`
(before) and `.orchestra/shots/m-after/metode-{375,768,1440}-fold.png` (not committed).

## Funnel pass: a printed result page keeps its bars and drops the screen controls (24.11.2026 n, base `orch/sl-funnel-20261124m`)

**Finding:** T1 ends with Hanne talking to her GP or the hospital, and a reader of 67 with a referral prints the page
to take along. The site had no print rules. Printed from Chromium at A4 with the browser's default (backgrounds off),
the region page `/speciale/kunstig-hofte/syddanmark` lost every bar, the solid bar of the chosen region and the
national tick, because all of them are CSS backgrounds; the legend "Stregen på hver linje er hele landet." stayed
above five rows with no line to refer to, so the list's one picture was gone on paper. The same sheets printed
controls that do nothing there: "Send tallene til en anden", "Udvikling over tid i Region Syddanmark", "Andre
behandlinger i Region Syddanmark" (a jump), the closed "Hvilken region hører min kommune til?" as a lone question, the
header menu, the breadcrumb and the "Regioner" link list. A list row could split across two sheets. Shots:
`.orchestra/print/region-{1..4}.png` (before) and `.orchestra/print-after/region-{1..4}.png` (not committed).
Analytics: no data (none by decision).

**Change:** one `@media print` block in `globals.css` and `print:hidden` on the screen-only controls. The bars and
ticks carry `print-color-adjust: exact` (only those marks: panels and the page tint stay off, so ink is small). Left
out on paper: the share button, the history jump, the region page's "Andre behandlinger i ..." jump, the header nav,
the breadcrumb, home's links under the answer, "Mangler din behandling?", a closed municipality list, the "Regioner"
list and a treatment page's plain "Andre behandlinger" list. An opened municipality list prints. The region page's
"Andre behandlinger i {region}" with figures prints with its source line. List rows, table rows and other-treatment
rows never split across sheets; headings stay with what follows. Nothing on screen changes.

| Measure (Chromium, A4, 15 mm margins, backgrounds off) | Before | After |
|---|---|---|
| Result pages whose printed list shows its bars and national tick | 0 of 60 | 60 of 60 |
| Printed legend "Stregen på hver linje er hele landet." with a line to refer to | 0 of 60 | 60 of 60 |
| Screen-only controls printed, home with kunstig hofte and Syddanmark (share, history jump, other-treatments link, "Mangler din behandling?", municipality question) | all printed | none |
| Labels "Send tallene", "Mangler din", "Udvikling over tid", "Hvilken region hører" in the printed home | 4 | 0 |
| Sheets: region page / treatment page (brok) / home / `/metode` | 4 / 4 / 4 / 6 | 4 / 3 / 4 / 6 |
| Region page list rows split across two sheets | 1 (Hovedstaden's row: name and figure on sheet 1, its source link on sheet 2) | 0 |
| Screen at 375 / 768 / 1440 | - | unchanged (no screen rule touched; full e2e suite green) |

Task check: T1's paper now carries the figure, the national comparison, the share within 30 days, the year before,
the ranked list with its bars and the national line, the source line, the note, the next step and the history, and
nothing that asks to be tapped. T2 to T8 unchanged on screen. Pins: `tests/e2e/print.spec.ts` (all 60 result pages
in print media: every bar and tick computes `print-color-adjust: exact`, share, history jump, breadcrumb, header nav
and the closed municipality list are hidden, the legend and rows visible; the region page keeps the other-treatment
figures and their source line and drops the jump and "Regioner"; a treatment page drops both link lists; an opened
municipality list prints; home prints its answer and five rows and drops its links, share and "Mangler din
behandling?"; on screen every one of those controls is still visible).

## Funnel pass: home opens a damaged link on its choice (24.11.2026 o, base `orch/sl-funnel-20261124n`)

**Finding:** home keeps the reader's choice in its address, `/#behandling=kunstig-hofte&region=nordjylland`, the
address in her bar after two picks and the one a result page's "Forside" opens. That is the link a daughter copies and
pastes into an SMS, a Messenger post or an email. A link at the end of a sentence can pick up its full stop or
bracket, and an email or a web page's source can hand on `&` as `&amp;`. The 404 already reads such damage in a path
(funnel pass 23.11.2026 e); home did not. `parseHash` compared each value with the slugs as they stand and fell back
to the default for any other value, without a word: `region=nordjylland.` opened home on "Hele landet", so the
daughter saw 20 days for a new hip in Region Nordjylland and her mother read 41 days, the country's figure, in the
same big type. `&amp;region=` lost the region the same way, and `region=sjælland` or `behandling=Kunstig hofte` (a
hand-typed link) lost the field. Local build, Chromium, 375 × 740. Analytics: no data (none by decision).

**Change:** `parseHash` takes an optional loose reader and reads `&amp;` as `&`; home passes `looseSlugs(DATA)` from
`near-miss.ts`, the 404's own folding (case, æ/ø/å, punctuation at the ends, "Region", label or short name, a
municipality from home's list). Exact matches after folding only, so nothing is guessed between two treatments; a
value that names nothing still falls back for that field only. Home already rewrote the address to what it shows, so
the bar then holds the clean link. Nothing on screen changes.

| Measure (local build, Chromium, 375 × 740) | Before | After |
|---|---|---|
| Damaged home links that open their own treatment and region (9 cases: `.` `)` `,` at the end, `&amp;`, `sj%C3%A6lland`, `Region-Sj%C3%A6lland`, `Kunstig%20hofte` with `Region%20Syddanmark`, `region=aalborg`, `behandling=menisk.`) | 0 of 9 | 9 of 9 |
| Of those, the address bar afterwards holds the clean `#behandling=...&region=...` | 0 of 9 | 9 of 9 |
| A value that names nothing (`behandling=hofte`, `region=jylland`) | falls back for that field | falls back for that field (unchanged) |
| Home page script (`app/page-*.js`) | 22,434 B | 23,673 B (the municipality list was already in it) |

Task check: T1's mother, opening the home link her daughter pasted with the message's full stop, reads Region
Nordjylland's figure, the one her daughter saw. T2 to T8 unchanged. Pins: `tests/e2e/home-hash-near-miss.spec.ts`
(the nine links open their choice and leave the clean address; a value that names nothing falls back field by field;
fails on the base build, 10 of 10) and the folding cases in `tests/unit/near-miss.test.ts`.

## Funnel pass: home's deadline rule follows the picker (24.11.2026 p, base `orch/sl-funnel-20261124o`)

**Finding:** home's next step ("Hvis du selv vil vælge sygehus") printed the 30-day rule and then, for every choice,
the line "I børne- og ungdomspsykiatrien er fristerne andre: ...". The result pages print one rule, the treatment's own
(funnel pass 24.11.2026 e), but home did not know its treatment outside the tool until funnel pass 24.11.2026 l added
the choice store. So a reader who chose "Brokoperation" read a deadline for a group that is not hers, and a parent who
chose børne- og ungdomspsykiatri read "inden for 30 dage", which is not her child's right, before the short correction.
At 1440 × 900 the extra line pushed the Mit Sygehusvalg link (T2's way out) to end at 899 px of 900. Local build,
Chromium. Analytics: no data (none by decision).

**Change:** `RightsBox` takes an `extendedRule` slot, as it takes `searchTerm`; home passes `HomeExtendedChoiceRule`,
which reads the picker's treatment from `home-choice.ts` and renders `ExtendedChoiceRule` for it. `ExtendedChoiceRule`
without a group (home's static HTML, default somatik) now prints the 30 days only; the separate child line is gone,
its content is the full child rule when that group is chosen. Not a live region, like the search term.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Home choices (10 treatments × 6 places) whose next step prints the child line though another treatment is chosen | 54 of 54 | 0 of 54 |
| Home choices with børne- og ungdomspsykiatri that print the child rule in place of the 30 days | 0 of 6 (30 days first, one-line note under it) | 6 of 6 |
| Home at 1440 × 900, bottom of the Mit Sygehusvalg link: default / brokoperation / child psychiatry | 899 / 899 / 899 px | 747 / 747 / 891 px |
| Home next-step block at 1440, height and words (default) | 692 px, 161 words | 540 px, 126 words |
| Home at 375 × 812, Mit Sygehusvalg link bottom (default / brok, Sjælland) | 2,255 / 2,379 px | 2,103 / 2,227 px |
| Lighthouse `/` (local, preview `noindex`) | 0.99 / 1 / 1 / 0.66 | 0.99 / 1 / 1 / 0.66 |

Task check: T2's Peter, on home with "Brokoperation", reads the free choice, the 30-day rule and the two links, with
the Mit Sygehusvalg link and its search name on the first screen at 1440. T2's parent on home reads the child rule
with its law, as on that group's pages. T1, T3 to T8 unchanged. Pins: `tests/e2e/child-psych-rule.spec.ts` (all 60
home choices print one rule, the chosen group's; the rule follows the picker both ways; the static HTML has the 30 days
and no child line; the link at 1440 × 900; the block fits 1440 × 768; the three home tests fail on the base build) and
`tests/unit/child-psych-rule.test.tsx`.

## Funnel pass: the next step names the region's patient guidance (24.11.2026 q, base `orch/sl-funnel-20261124p`)

**Finding:** the next step ("Hvis du selv vil vælge sygehus") ended, on all 63 pages, with "Spørg din læge eller
regionens patientvejledning, hvis du er i tvivl om dine muligheder." No office name, no number, no link. It is the line
for the reader who has just read the 30-day right and does not know whether it applies to her: the step the site
cannot take for her, and the only one it pointed at without a way to take it. Region pages know the region; home knows
it once picked. Styrelsen for Patientsikkerhed lists each region's office with phone and page (read 24.11.2026; the
four numbers also on the regions' own pages). Local build, Chromium. Analytics: no data (none by decision).

**Change:** `PATIENT_GUIDANCE` (constants, with source and date, on `/metode`), `PatientGuidance` in `InfoBlocks.tsx`
renders the same sentence with the region's office linked to its page and its phone as a `tel:` link; `RightsBox` takes
`region` (region pages) or a `guidance` slot (home's `HomePatientGuidance`, which reads the region picker from
`home-choice.ts`). The side column (`rule={false}`) leaves the line to the reading column from 64rem, under the rules.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Region pages whose next step names the region's office | 0 of 50 | 50 of 50 |
| Region pages with a dialable phone (`tel:`) | 0 of 50 | 40 of 50 (Hovedstaden has one per hospital: overview link) |
| Home region choices that name their office (the treatment does not change it) | 0 of 5 | 5 of 5 (follows the picker and a sent link) |
| Pages linking the overview of all five offices (treatment pages, home with "Hele landet") | 0 | 10 treatment pages, home |
| T6 at 1440 × 900, top of "Galdestensoperation" on `/speciale/brok/sjaelland` | 895 px | 846 px |
| Home next-step block at 1440 × 768: default / child psychiatry, Sjælland / brok, Midtjylland | 540 / 684 / 560 px | 540 / 704 / 621 px (all under 744) |
| Lighthouse `/` and `/speciale/kunstig-hofte/syddanmark` (local, preview `noindex`) | 0.99 / 1 / 1 / 0.66 | 0.99 / 1 / 1 / 0.66 |

Task check: T2's Peter, on Region Sjælland's page or with Sjælland picked on home, reads "patientvejledningen i Region
Sjælland, telefon 70 15 50 01" under the links and taps the number. T1, T3 to T8 unchanged; T6's links rise 49 px at
1440. Pins: `tests/e2e/patient-guidance.spec.ts` (all 50 region pages at 375 and 1440 name their office once, visible,
with page and phone; treatment pages link the overview; home follows the picker and a sent link) and
`tests/unit/patient-guidance.test.tsx` (the five offices and numbers, the sentences, the side column without it).


## Funnel pass: the answer says which courses it counts (24.11.2026 r, base `orch/sl-funnel-20261124q`)

**Finding:** Sundhedsdatastyrelsen counts only "et planlagt (ikke-akut) og offentligt finansieret behandlingsforløb",
and leaves out "forløb over 730 kalenderdage (2 år)" (Excel, "Dokumentation", edition of 11.09.2026; in
`data/manifest.json` as `definition.planned` and `definition.scope`). Only `/metode` said so. The result note on all
60 treatment and region pages, the explanation a search lands next to, and home's "Hvad betyder tallet?" did not,
although DESIGN.md's rule from funnel pass 24.11.2026 b said home gave "the 730-day cut, planned and publicly paid
courses only". A reader whose relative had an acute operation, or paid for it privately, read "53 dage" as covering
that course too; nothing said the longest waits are not in the mean. Local build, Chromium. Analytics: no data (none
by decision).

**Change:** `CountedCourses` in `InfoBlocks.tsx`, two sentences in the publisher's terms: "Tallet gælder planlagte, ikke
akutte forløb, som det offentlige betaler. Forløb med mere end 2 års ventetid er ikke med." `ResultNote` prints them
after "ikke en forventning til, hvor længe du skal vente"; `MeaningBox` as its second paragraph (`counted`). No
gloss, no example, no new constant: `data:check` already stops a refresh whose definition loses these words.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Result pages whose note says planned, non-acute, publicly paid and the 2-year cut | 0 of 60 | 60 of 60 |
| Home "Hvad betyder tallet?" says it | no | yes (static HTML too) |
| Result note at 375, `/speciale/kunstig-hofte/syddanmark` / `/speciale/kunstig-hofte`: height, words | 312 / 336 px, 76 / 82 | 360 / 408 px, 96 / 102 |
| Mit Sygehusvalg link bottom at 375 (same pages) | 2,405 / 2,384 px | 2,453 / 2,456 px |
| Same at 1440 (side column, above the note) | 443 / 409 px | 443 / 409 px |
| Home "Hvad betyder tallet?" height at 375 / 1440 | 580 / 412 px | 664 / 472 px |
| Sideways scroll at 320, 375, 1440 and 200 % text | none | none |
| Lighthouse `/` and `/speciale/kunstig-hofte/syddanmark` (local, preview `noindex`) | 0.99 / 1 / 1 / 0.66 (pass q's table, not re-run) | 1 / 1 / 1 / 0.66 (`/` 0.96 once, then 1 twice) |

Task check: T1's Hanne reads in the note under her figure which courses it covers; T5's journalist finds the scope
next to the figure, not only on `/metode`. The figure, the national line and the first screen are unchanged on every
page (the note is below the list); T2's Mit Sygehusvalg link moves 48 to 72 px down on phones, unchanged at 1440. T3,
T4, T6 to T8 unchanged. Pins: `tests/e2e/counted.spec.ts` (all 60 notes once, home before and after both pickers, the
static HTML, 320 px; the first three fail on the base build) and `tests/unit/counted.test.tsx` (the manifest's two
sentences, the copy, its place in both blocks).


## Funnel pass: the closest group is the narrowest one on the list (24.11.2026 s, base `orch/sl-funnel-20261124r`)

**Finding:** home's "Hvis din behandling ikke står på listen" (T8) said "Skal du opereres, kommer Alle operationer
nærmest". The list has a narrower group for a large share of the operations readers ask about: "Operationer på knogler,
muskler og led" is operationskapitel KN, "Operationer på bevægeapparatet", whose eight subchapters are "Operationer på
ryg og hals", "skulder og overarm", "albue og underarm", "håndled og hånd", "bækken", "hofte og lår", "knæ og underben"
and "ankel og fod" (Sundhedsdatastyrelsen, Klassifikation af operationer, kapitel N, KNA-KNH, the PDF `/metode` links,
read 24.11.2026). A reader referred for a shoulder, back or foot operation was sent to the mean of all surgery past the
group that holds hers. Local build, Chromium. Analytics: no data (none by decision).

**Change:** `MUSCULOSKELETAL_REGIONS` in `constants.ts` (the eight subchapters, source and date, listed on `/metode`).
`NotListedBox` names "Operationer på knogler, muskler og led" first, "for eksempel i ryg, skulder, hånd, hofte, knæ
eller fod" (`NOT_LISTED_EXAMPLES`, each a word of a subchapter, held by a unit test), then "Alle operationer" for other
operations, then somatik, and ends with "Kilde: Sundhedsdatastyrelsens klassifikation af operationer".

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Groups the block names as closest | 2 (alle operationer, somatik) | 3 (knogler-muskler-led first) |
| Body parts the block names for the musculoskeletal group | 0 | 6, all inside KN's subchapters |
| `/metode` constants | 7 | 8 (chapter KN's subchapters with source and date) |
| Block height at 320 / 375 / 1440 | 483 / 459 / 308 px | 603 / 555 / 356 px |
| Sideways scroll at 320, 375, 1440 and 320 with 200 % text | none | none |
| Lighthouse `/` (local, preview `noindex`) | 0.99 / 1 / 1 / 0.66 (pass q) | 0.99 / 1 / 1 / 0.66 |

Task check: T8's reader with a shoulder operation reads "Operationer på knogler, muskler og led" as the closest group
and taps through to its page. Birgit (grå stær) still reads "Alle operationer" for her operation and Mit Sygehusvalg
for the one treatment. The first screen, the pickers and every result page are unchanged. Pins:
`tests/e2e/not-listed-closest.spec.ts` (order and words at 375 and 1440, the link opens the group page, static HTML,
`/metode`, 200 % text; four fail on the base build) and `tests/unit/not-listed-closest.test.tsx`.


## Funnel pass: a mixed group's pages say it is a mix (24.11.2026 t, base `orch/sl-funnel-20261124s`)

**Finding:** home's "Hvis din behandling ikke står på listen" says of somatik, alle operationer and knogler, muskler og
led: "Alle tre er gennemsnit for mange slags forløb. De viser niveauet i regionerne, ikke ventetiden på netop din
behandling." None of the 30 treatment and region pages of the five mixed groups said it (counted in the static HTML of
the base build: 0 of 30). Those are the pages a search for "ventetid operation Region Syddanmark" or "ventetid
psykiatri Nordjylland" lands on, and there "39 dage" read as the wait for the reader's own operation. Local build,
Chromium. Analytics: no data (none by decision).

**Change:** `GroupMix` and `isMixedGroup` in `InfoBlocks.tsx`. Mixed = any sheet but the publisher's "Data - kirurgi
(grp)", read from `data/`. The result note opens, after the group gloss, with the two sentences; somatik, alle
operationer and knogler-muskler-led add "Disse behandlinger har deres egne tal:" with the five operation groups linked
(region kept on region pages). The psychiatry groups have nothing narrower and get the two sentences only.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Result pages that say a mixed group's figure is a mix | 0 of 30 | 30 of 30 |
| Single-group result pages that carry it | 0 | 0 |
| Links from a somatic mix's note to a group with its own figure | 0 | 5 on each of 18 pages |
| Result note height at 375, alle operationer, Region Syddanmark | 408 px | 528 px |
| T2's Mit Sygehusvalg link at 375 on those 18 pages | 2,487 px | 2,607 px (+120; psychiatry +48) |
| Same at 1440 | 395 px | 395 px (side column, unchanged) |
| Sideways scroll at 375 and 1440 | 0 | 0 |

T8 gains on result pages; T1, T3 to T7 unchanged; T2 is 120 px longer on phones on the 18 somatic-mix pages. Pins:
`tests/e2e/group-mix.spec.ts` (60 pages' static HTML, 375 and 1440, a link click, psychiatry) and
`tests/unit/group-mix.test.tsx` (the five mixed groups from the sheets, copy, links, place in the note).


## Funnel pass: the result note in short paragraphs (25.11.2026 a, base `orch/sl-funnel-20261124t`)

**Finding:** the funnel passes from 21.11 to 24.11 t each added a qualifier to the note under the result, always to the
same muted `<p>`. On the base build it was one paragraph of 96 to 142 words on all 60 treatment and region pages: 15 to
24 lines at 375 px, 18 to 27 at 320. The qualifiers T1, T3 and T8 rely on (bopælsregion, not the reader's expected wait,
which courses count, when the clock runs, a mixed group's mean, the caution on comparing regions) sat in one grey block.
Local build, Chromium. Analytics: no data (none by decision). Every other check was already clean before the change:
axe (WCAG 2.2 AA and best practice) on all 63 pages, internal links, duplicate ids, heading order, Lighthouse on `/`
(performance 0.98, accessibility 1, best practices 1; SEO 0.66 only from the deliberate noindex until a real domain).

**Change:** `ResultNote` in `InfoBlocks.tsx` renders short paragraphs, same words, same order; new `mix` prop so a mixed
group's `GroupMix` is its own paragraph after the gloss. The pages pass `lead` and `mix` only when they have text, so no
empty paragraph.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Longest paragraph of the note at 375 px, 60 pages | 15 to 24 lines | 7 lines |
| Same at 320 px | 18 to 27 lines | 8 lines |
| Words in the note | 96 to 142 | 96 to 142 (unchanged) |
| Note height at 375, kunstig hofte, Region Syddanmark | 360 px | 400 px |
| Same, somatik and alle operationer, Region Syddanmark | 528 px | 584 px |
| T2's Mit Sygehusvalg link at 375, kunstig hofte, Region Syddanmark | 2,405 px | 2,445 px (+40) |
| Same, somatik, Region Syddanmark / psykiatri voksne, Region Nordjylland | 2,665 / 2,535 px | 2,721 / 2,615 px (+56 / +80) |
| Same at 1440 (side column) | 395 px | 395 px (unchanged) |
| axe violations, 63 pages | 0 | 0 |

T1, T3 and T8 read the note's points one at a time; T2 is 40 to 80 px longer on phones, the cost of the paragraph gaps;
desktop first screens unchanged. Pins: `tests/e2e/result-note-paragraphs.spec.ts` (60 pages at 375, no empty paragraph,
lead and mix order) and `tests/unit/result-note-paragraphs.test.tsx` (same words as before, three to five paragraphs).


## Funnel pass: the country's figure in "Andre behandlinger i {region}" (25.11.2026 b, base `orch/sl-funnel-20261125a`)

**Finding:** every regional figure on the site has the country's next to it (the answer's "Hele landet: 41 dage", the
share's "(hele landet 52 %)", the ranked list's tick), except one: the region page's "Andre behandlinger i {region}",
where home's "Andre behandlinger i {region}" also lands. There each of the 9 other treatments printed only the
region's figure, so on Region Syddanmark's page "65 dage" for kunstigt knæ and "52 dage" for børne- og
ungdomspsykiatri gave no hint whether that is long; the country's 52 and 42 days were one page load away each. Counted
in the static HTML of the base build: 0 of 450 rows (50 pages × 9) carried a national figure. Local build, Chromium.
Analytics: no data (none by decision). Before the change the base was clean: lint, typecheck, 247 unit tests, 220 e2e
(axe on the main pages included).

**Change:** `Rail.tsx`: each row's figure is now the first of two lines; the second is "hele landet N dage" (muted
`text-sm`, right-aligned, `other-treatment-national`) for the same treatment and quarter from `data/`. Under `20em`
(enlarged text) it stacks under the figure at the name's edge; from `20em` a wrapped figure block keeps to the right
edge. A 4 px row gap was tried and dropped: it pushed a seventh link off the 1440 × 900 first screen.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Rows in "Andre behandlinger i {region}" with the country's figure, 50 pages | 0 of 450 | 450 of 450 |
| List height, 375 / 1440 (brok, Region Syddanmark) | 404 / 404 px | 406 / 410 px |
| Links fully on the 1440 × 900 first screen (kunstig hofte, Region Nordjylland) | 7 of 9 | 7 of 9 |
| Sideways scroll at 375, 768, 1440 and at 200 % text on a phone | 0 | 0 |
| Lighthouse (perf, a11y, best practices) | `/` 0.98, 1, 1 (reported in #58) | `/` and a region page 0.99, 1, 1 (SEO 0.66 from the deliberate noindex) |

T6 gains (each second figure is read against the country without a tap); T1 to T5, T7, T8 unchanged. Pins:
`tests/e2e/other-national.spec.ts` (450 rows' static HTML against `data/waits.json`, layout at 375 and 1440, seven links
on the 1440 × 900 screen, 200 % text) and the updated 1440 alignment check in `tests/e2e/funnel.spec.ts`.


## Funnel pass: what a row in the ranked list is (25.11.2026 c, base `orch/sl-funnel-20261125b`)

**Finding:** T2's walk reads "Alle regioner, kortest først" and then the next step, which opens with "Når du er
henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region". Nothing at
the list said that a row is the patients who live in the region: round 2 renamed the heading from "Efter bopælsregion,
kortest først", and since then only the list's aria-label ("efter bopælsregion", screen readers only), the H1 lead's
"bopælsregion" (300 to 500 px above) and the note under the block ("ikke sygehusets", after the list and the source
line) said it. So "Region Nordjylland 20 dage" read as the wait at Nordjylland's hospitals, at the moment the page
tells Peter he may choose one: a likely wrong reading, T2 fail. Counted in the static HTML of the base build: 0 of 61
lists (home, 10 treatment pages, 50 region pages) had visible words between the heading and the first row that say
what a row is. Analytics: no data (none by decision). The base was otherwise clean: lint, typecheck, 247 unit tests,
226 e2e, 0 broken internal links or anchors on 63 pages, no tap target under 44 px outside running text at 375, and
no sideways scroll or clipping with WCAG 1.4.12 text spacing at 320, 375 and 1440.

**Change:** `ListBasis` in `WaitList.tsx`, rendered by `TickLegend short` (the legend of exactly these lists): one
muted 1rem line under the heading, "Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på.", in the
words of home's "Hvad betyder tallet?". No new term, no link (Mit Sygehusvalg is in the next step). The legend's top
margin went from 16 to 12 px, so heading, line and legend read as one preamble.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Lists that say at the list what a row is, 61 lists | 0 | 61 |
| Line length, 1440 / 768 / 375 | | 1 / 1 / 2 lines |
| First list row, 375, kunstig hofte, Region Syddanmark | 806 px | 854 px (+48) |
| First list row, 1440, same page | 706 px | 730 px (+24) |
| Answer figure, every page and width | | unchanged |
| T2's Mit Sygehusvalg link at 375, same page (link top) | 2,188 px | 2,236 px (+48) |
| Side column at 1440 (next step, other treatments) | | unchanged |
| Sideways scroll at 320, 375, 768, 1440 | 0 | 0 |
| Lighthouse `/` and `/speciale/kunstig-hofte/syddanmark` (perf, a11y, best practices, SEO) | 0.99, 1, 1, 0.66 (#59) | 0.99, 1, 1, 0.66 on both |

T2 fail → pass for "is Nordjylland's 20 days the wait at its hospitals?" (the list says no before the next step
offers the choice); T1 and T3 read the same words a block earlier than the note; T4 to T8 unchanged. Cost: 24 px at
1440, 48 px on phones before the list. Pins: `tests/e2e/list-basis.spec.ts` (61 lists' static HTML: once, between
heading, legend and first row, exact words; line count and position at 320, 375, 768 and 1440; home keeps one line
when the picker changes).


## Funnel pass: the reading column's rules get their heading (25.11.2026 d, base `orch/sl-funnel-20261125c`)

**Finding:** from 64rem, treatment and region pages print the hospital-choice rules (frit sygehusvalg, the 30-day or
child-psychiatry deadline) and the patient guidance sentence in the reading column under the result note, because the
side column's next step leaves them out so T6's links stay on the 1440 × 900 screen (23.11.2026 c, i; 24.11.2026 q).
They had no heading there. At 1440 the two paragraphs that tell a referred reader what she may do followed "Hvilken
region hører min kommune til?" straight after the muted note, and the side column's "Hvis du selv vil vælge sygehus"
1,400 px above held only the two links. In the heading outline (and a screen reader's heading list) the rules fell
under the list heading "Alle regioner, kortest først". Counted on the base build: 0 of 60 result pages had a heading
over the reading column's rules at 1024 or 1440. Analytics: no data (none by decision). The base was otherwise clean:
lint, typecheck, 247 unit tests, 232 e2e, all 20 external links answer (`npm run links`). This is a different area
from #58 to #60 (result note, side-column rows, ranked list).

**Change:** `ChoiceRulesSection` in `InfoBlocks.tsx`, used by both result pages in place of the three loose
`hidden lg:block` blocks: one `section` with the section heading "Frit og udvidet frit sygehusvalg" (1.375rem bold,
48 px above, like every section), then the same three blocks in the same order with the same words. The heading names
the two rights the paragraphs define ("Det hedder frit sygehusvalg", "Det hedder udvidet frit sygehusvalg"), in the
words of the side column's borger.dk link. It is not "Hvis du selv vil vælge sygehus", so no heading list holds the
same words twice. Below 64rem the section stays hidden and the next step is unchanged.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Result pages whose reading-column rules have a heading at 1024 and 1440 (60 pages) | 0 | 60 |
| Heading the rules fall under in the outline | "Alle regioner, kortest først" (h3) | "Frit og udvidet frit sygehusvalg" (h2) |
| Duplicate heading names on a page, 1024 / 1440 | 0 | 0 |
| History heading at 1440, kunstig hofte, Region Syddanmark | 2,063 px | 2,134 px (+71) |
| Side column at 1440 (next step at 307 px, other treatments) | | unchanged |
| Every position below 64rem (375, 768) | | unchanged (history 2,696 / 2,291 px) |
| Sideways scroll at 375, 768, 1024, 1440 | 0 | 0 |
| Lighthouse `/` and `/speciale/kunstig-hofte/syddanmark`, mobile and desktop (perf, a11y, best practices, SEO) | 0.99, 1, 1, 0.66 (#60) | 0.99 to 1, 1, 1, 0.66 |

T2 on a desktop: the rules read as a section a reader acts on, not as more of the grey note, and are one heading jump
away for a screen reader. T1, T3 to T8 unchanged. Cost: 71 px above the history at 1024 and 1440. Pins:
`tests/e2e/choice-rules-heading.spec.ts` (60 pages' static HTML: one section, one heading, after the municipality list,
rules and guidance in order, before the history; at 1024 and 1440 visible, unique heading names, outline order, side
column's next step still on the first screen; at 375 and 768 hidden, next step holds the rules).

## Funnel pass: what Mit Sygehusvalg's figures are (25.11.2026 e, base `orch/sl-funnel-20261125d`)

**Finding:** T2's executive path ends at "Forventet ventetid på det enkelte sygehus: Mit Sygehusvalg". The reader
leaves "53 dage", a realised mean in days for patients living in the region, for figures that are the hospitals' own
expected waits in **weeks**, updated several times a day (MSV4, re-read live 25.11.2026, quoted in `docs/DATA.md`). The
next step said neither the unit nor that the figures are expectations, so 53 could be set against "8", or weeks read as
days. Only home's "Hvis din behandling ikke står på listen" and `/metode` said "i uger"; the next step on home and on
60 result pages did not (0 of 61). Mit Sygehusvalg's "ventetid til behandling" starts, like ours, at the end of the
examinations, which no page said either. Analytics: no data (none by decision). Base clean: lint, typecheck, 247 unit,
237 e2e, links.

**Change:** the link reads "Forventet ventetid i uger på det enkelte sygehus: Mit Sygehusvalg" in every copy. Below
64rem (home and result pages) `MsvUnits` follows it and the search name, in the same list item, muted text-sm:
"Tallene på Mit Sygehusvalg er sygehusenes egne forventninger, ikke afsluttet ventetid som her. Ventetid til behandling
regnes også der fra endt udredning.", linked to MSV4. From 64rem it is hidden: four lines in the 320 px side column
pushed home's sticky column past 1440 × 768 with child psychiatry's rule (809 px with the 24 px margin) and would push
T6's links on result pages; there the link's "i uger" carries it.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Next steps that say Mit Sygehusvalg's unit (home + 60 result pages) | 0 of 61 | 61 of 61 |
| ... and that its figures are expectations and when its treatment wait starts, below 64rem | 0 of 61 | 61 of 61 |
| History heading at 375, kunstig hofte, Region Syddanmark | 2,696 px | 2,756 px (+60) |
| Side column at 1440 (link 48 px tall, seven of nine other treatments on screen) | | unchanged |
| Home's sticky column at 1440 × 768, child psychiatry | fits | fits (unchanged) |
| Lighthouse `/speciale/kunstig-hofte/syddanmark` mobile (perf, a11y, best practices, SEO) | 0.99, 1, 1, 0.66 (#61) | 1, 1, 1, 0.66 |

Pins: `tests/e2e/msv-units.spec.ts` (static HTML of home and 60 pages: one line, in the next step, MSV4 linked, the
link says "i uger"; at 375 and 768 the line sits under the link or search name with no sideways scroll; at 1440 the
side column has no line, the link is two lines and T6's seventh link is on screen; home follows every treatment at 375
and still fits 1440 × 768).

## Funnel pass: the answer names the next step on phones (25.11.2026 f, base `orch/sl-funnel-20261125e`)

**Finding:** T2's walk goes from the answer to the next step. Below 64rem the next step ("Hvis du selv vil vælge
sygehus") follows the list, the share button, the source line, the note's paragraphs, the municipality list and, on
region pages, the "Andre behandlinger" jump. Measured on the base build in Chromium, its heading sat 1,732 to 1,952 px
under the answer figure at 375 × 812 on the 60 result pages (2,074 px from the top for kunstig hofte in Region
Syddanmark, 2,349 px for somatik there) and 1,480 to 1,644 px at 768. Nothing on the first screen said it was there:
the answer panel named the history ("Udvikling over tid") but not the next step, so a reader asking "may I go
elsewhere?" scrolled two screens of qualifiers hoping something followed. The v2 rule says the next step follows the
result, never only after the explanations; the funnel passes that grew the note (21.11 to 25.11) and added the
municipality list (24.11 g) had moved it there. From 64rem the side column opens with it at 307 px, so desktop was
fine. Analytics: no data (none by decision). Base clean: lint, typecheck, 247 unit, 242 e2e.

**Change:** `RightsJump` in `InfoBlocks.tsx`, used on treatment and region pages straight under `HistoryJump`, inside
the answer panel: one in-page link, "Hvis du selv vil vælge sygehus", the heading's own words, to `#rettigheder`
(the reading column's next step, now `RIGHTS_ID`), 44 px target, `lg:hidden print:hidden`. A jump, not a move: the note
still reads as the result's note, and no block is copied. Home is unchanged (its next step is about 1,100 px under the
figure, after the list's links).

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Result pages whose answer panel names the next step, below 64rem | 0 of 60 | 60 of 60 |
| ... with the link fully on the first screen at 375 × 812 / 768 × 1024 | 0 / 0 | 55 / 60 of 60 (the five somatik region pages end it 21 px below 812) |
| Taps from the answer to the next step's heading at 375 | scroll 1,732 to 1,952 px | one tap, heading lands under 120 px |
| List heading at 375, kunstig hofte, Region Syddanmark | 730 px | 774 px (+44) |
| History heading at 375 / 768 | 2,756 / 2,331 px | 2,800 / 2,375 px (+44) |
| Every position at 1440 (side column next step at 307 px) | | unchanged |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Lighthouse `/speciale/kunstig-hofte/syddanmark` and `/` mobile (perf, a11y, best practices, SEO) | 1, 1, 1, 0.66 (#62) | 0.99, 1, 1, 0.66 |

T2 on a phone: the first screen names both places the answer leads to, the history and the next step. T1, T3 to T8
unchanged; the cost is 44 px above the list on phones and tablets. Pins: `tests/e2e/rights-jump.spec.ts` (60 pages'
static HTML: one jump, `#rettigheder`, after the history jump and before the list, one target; at 375 and 768 it starts
on the first screen straight under the history jump, 44 px tall, no sideways scroll, and the tap lands on the heading;
at 1440 hidden with the side column's next step on screen; hidden on paper).

## Funnel pass 25.11.2026 g: missing-treatment links keep the region

Finding from #63's code/build: `NotListedBox` linked all three closest groups with `groupPath`, even after the reader
chose a home region. T8's reader got a national answer and had to find her region again. No analytics: no data.
The current open PR list (#34 to #63) covers other gaps, including which group comes closest, not this lost region.

Change: `HomeNotListedBox` subscribes to the existing region store, as the patient-guidance line does, and passes the
region to `NotListedBox`. Only the three hrefs change. National/default/invalid-region cases stay national. Same
text, source, figure data, order, classes and geometry. No new animation, controls or styling; product system retained.

| Task | Before | After |
|---|---|---|
| T8: follow a closest group after choosing a region | fail: all 15 regional/group combinations open the country | unit rendering passes for all 15; actual click and timing pending browser access |
| T1 to T7, executive and audit paths | existing behaviour | unchanged by code inspection; browser regression pending |
| First screen / layout | no intended visual change | no CSS or copy changes; screenshot verification blocked |

Planned shots: `.orchestra/shots/g/before/home-{375,768,1440}.png` and `after/` at the same sizes. None captured:
Chromium terminates before navigation with sandbox MachPortRendezvousServer Permission denied (1100). E2e and
Lighthouse share that blocker. No browser task scores, tap-target, contrast or overflow pass claimed. Existing intentional
noindex remains. See uncommitted ORCHESTRA_BLOCKED.md for the remaining browser checks.

Review against anti-slop: no new composition, type, colours, decoration, clipping, motion or label treatment. The
relevant change fixes a live-control destination. Server-rendered text and source links are preserved by unit checks.
Code-only baseline UI, accessibility and motion/performance passes: native links retained, no focus interception or
new announcement, no motion or layout code added. Visual checks remain pending, not passed.

Five read-only review passes (consistency, mobile, states, scenario, launch; batched for the runner's concurrency
limit) found one test expectation error: the destination's prose says "patienter bosat i regionen", not the full region
name. Fixed the test to assert the data record id for the chosen treatment, region and latest quarter, and added a
browser-Back assertion. No product-code findings. All review passes were source-only under the browser blocker.

## Funnel pass 25.11.2026 j: a treatment page's other treatments carry the country's figure

**Finding** (local build of #64's head, code and Chromium shots; analytics: no data, none by decision): on the 10
treatment pages (`/speciale/{gruppe}`), the pages a search for "ventetid kunstig hofte" lands on, "Andre behandlinger"
was nine bare links, while the region pages' list has carried each other treatment's figure since 22.11 (k) and the
country's under it since 25.11 (b). A reader who wanted a second treatment's figure paid a page load per figure, and the
list was the one treatment list on the site with no figure (and, `print:hidden`, the paper kept nothing of it). No open
or merged PR covers it; #59 left treatment pages out on purpose (their figures are national, so a "hele landet" line
would repeat itself), which this pass keeps.

**Change:** `Rail` renders one figure block for both page kinds: on a treatment page each of the 9 rows prints the
country's mean for that treatment and the latest quarter (`other-treatment-figure`, `data-figure="wait"`, "Ikke
offentliggjort" when missing), under "Gennemsnitlig ventetid i hele landet, {kvartal}", with the stale flag and a source
line; no "hele landet" second line. Link targets, heading text and the region page's output are unchanged.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Treatment pages whose "Andre behandlinger" rows carry a figure | 0 of 10 (0 of 90 rows) | 10 of 10 (90 of 90), each equal to `data/waits.json` |
| ... with a basis line and a source line | 0 | 10 |
| ... printed | 0 (list hidden on paper) | 10 |
| "Andre behandlinger" heading at 375 / 768 / 1440, `/speciale/kunstig-hofte` | 3,804 / 2,998 / 730 px | same |
| Last row's bottom at 375 / 768 / 1440 | 4,232 / 3,426 / 1,158 px | 4,264 / 3,458 / 1,210 px (+32 basis line, +20 more at 1440 where it wraps) |
| Sideways scroll at 375, 768, 1440 and at 200 % text | 0 | 0 |
| Lighthouse `/` and `/speciale/kunstig-hofte` (perf, a11y, best practices, SEO) | | 0.99, 1, 1, 0.66 (SEO is the intentional noindex) |

T6 from a search: the second treatment's national figure is read without a tap, before the reader picks a region. T1
to T5, T7, T8 unchanged: nothing above the list moved. Pins: `tests/e2e/treatment-others.spec.ts` (90 rows against
the data, basis and source lines, link targets, heading position, row geometry at 375, 768, 1440 and at 200 % text);
`print.spec.ts` now expects the list on paper; `other-national.spec.ts` keeps "no 'hele landet' line" on treatment pages.

Base fix in the same PR: #64's e2e had not run (browser blocked there). Two specs failed on its head for test reasons
only: `funnel.spec.ts` still expected the closest-group links without the region #64 adds, and
`not-listed-region.spec.ts` used a non-exact `getByLabel("Behandling")` that matches five elements. Both updated; no
product code touched for them.

## Funnel pass 25.11.2026 k: home's answer says a mixed group's figure is a mix

**Finding** (local build of #65's head, code and Chromium; analytics: no data, none by decision): home's default answer
is "Alle behandlinger på sygehus (somatik)" for the whole country, "29 dage", the first figure every visitor reads. Since
24.11 (t) the 30 result pages of the five mixed groups say in their note "Tallet er et gennemsnit for mange slags
forløb. Det viser niveauet, ikke ventetiden på netop din behandling.", but home has no result note: for the same 30
choices (5 mixed groups × 6 region choices) it said so only in "Hvis din behandling ikke står på listen", about 2,000 px
below the answer at 375, in a block a reader whose treatment is on the list has no reason to open. No open or merged PR
covers home (#57 lists home as unchanged).

**Change:** `HomeTool` renders `GroupMix` inside the answer card after "Et år før", for mixed groups only, with the
chosen region (none for "Hele landet") and `noPrefetch` (a prefetch of `/speciale/kunstig-hofte/nordjylland.txt` named
the choice in a request; `privacy.spec.ts` caught it). Same words and links as the result pages; no new component,
colour or control.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Home choices whose answer says the figure is a mix | 0 of 30 mixed (0 of 60) | 30 of 30, 0 of the 30 single-group choices |
| ... with the five own-figure links, region kept | 0 of 18 somatic mixes | 18 of 18 |
| Region select's y when the treatment changes | fixed | fixed (same) |
| "Alle regioner" heading at 375 / 768 / 1440, default home | 796 / 630 / 630 px | 952 / 738 / 738 px |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Lighthouse `/` mobile (perf, a11y, best practices, SEO) | | 1, 1, 1, 0.66 (SEO is the intentional noindex) |

T8 and T1 on home: pass (the qualifier sits under the figure's lines); was fail for a reader who read the default or a
mixed choice as the wait for one treatment. T2 to T7 unchanged: the next step, the history and the sources did not
move relative to the list. The cost is the list 156 px lower at 375 on mixed choices (below the first screen there
either way). Pins: `tests/e2e/home-group-mix.spec.ts` (all 60 choices, links and hrefs, position between "Et år før"
and the list, no sideways scroll, select fixed, a link click keeps the region).

## Funnel pass 25.11.2026 l: a way in to the country's other-treatment figures

**Finding** (local build of #66's head, code and Chromium; analytics: no data, none by decision): since 25.11 (j) a
treatment page's "Andre behandlinger" carries the country's figure for each of the 9 other treatments, but nothing led
there. Home's default answer is "Hele landet", and with it home had no "Andre behandlinger" link: `HomeTool` left it out
because "the treatment page's links are navigation without figures", a reason #65 removed. On a phone the list sat 3,804
to 4,027 px down a treatment page (2,998 to 3,163 at 768) with no jump, while a region page has had "Andre behandlinger
i {region}" under its note since v2 r2. No open or merged PR covers it (#65 changed only the list; #30 added home's
link for a region only).

**Change:** home with "Hele landet" prints "Andre behandlinger i hele landet" in the same slot as the region link,
linking `/speciale/{gruppe}#andre-behandlinger`; treatment pages print the same words below 64rem under the note as a
jump to the list, the region page's pattern. No new component, colour or copy beyond the link text.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Home "Hele landet" choices with a link to the other treatments' national figures | 0 of 10 | 10 of 10 |
| Treatment pages with a jump to "Andre behandlinger" at 375 / 768 | 0 of 10 | 10 of 10 (jump at 2,088 to 2,331 px at 375, 1,747 to 1,933 at 768; the list heading at 3,856 to 4,118 / 3,050 to 3,215) |
| ... at 1440 | 0 (list beside the result, heading 709 to 743 px) | 0 (unchanged) |
| Home link's y, default home, 375 / 768 / 1440 | none | 1,580 / 1,338 / 1,338 px |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Lighthouse `/` and `/speciale/kunstig-hofte` (perf, a11y, best practices, SEO) | | 0.99, 1, 1, 0.66 (SEO is the intentional noindex) |

T6 without a region: one tap from home's default answer or from under a treatment page's note to the 9 national figures,
was a select change per figure on home and a scroll of about 3,900 px on a phone. T1 to T5, T7, T8 unchanged; the cost
is home's next step 44 px lower with "Hele landet", and a treatment page's next step 52 px lower below 64rem. Pins:
`tests/e2e/national-other-treatments.spec.ts` (10 home choices and 10 pages, hrefs, order, 44 px targets, landing in
view with the data's figures, hidden at 1440 and on paper, region links unchanged); `home-other-treatments.spec.ts`
now expects the national link; `treatment-others.spec.ts`'s heading pins move 52 px at 375 and 768.

## Funnel pass 25.11.2026 m: /metode's way home gives the choice back

**Finding** (local build of #67's head, code and Chromium; analytics: no data, none by decision): T5's audit path is
one tap to `/metode` from any figure ("Sådan er tallene opgjort" in every result note, "Metode og kilder" in the header
and footer). The way back was not. On home with kunstig hofte and Region Nordjylland, "Metode og kilder" and then
`/metode`'s "Til forsiden" opened home on "Alle behandlinger på sygehus (somatik)" and "Hele landet": both picks lost.
From a region page, the note's link and `/metode`'s "Forside" did the same, although that page's own breadcrumb has
kept its choice since 23.11 (d). Pass d left `/metode` "a fresh start" because nothing told `/metode` where the reader
came from. No open or merged PR covers it.

**Change:** every link to `/metode` carries the reader's choice in `/metode`'s hash: on home its own hash once it holds a
choice (following the pickers), on a treatment or region page that page's choice from its path, already in the static
HTML (`choiceToCarry`, `useMethodHref`, `MethodLink`). `/metode`'s "Forside" / "Til forsiden" reads it on arrival and
links home with it (`carriedHomeHref`, `CarriedHomeLink`), and keeps it when "På denne side" replaces the hash. A bare
or damaged hash keeps the bare `/`; the JSON-LD trail stays canonical. A hash only: no request, cookie or storage. With
a hash that names no element, Next.js scrolled `<main>` to the top and hid the header (44 px at 375); those links pass
`scroll={false}` and `/metode` starts at its top in a layout effect. No text, figure, control or position changes.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Picks on home after home (choice) → `/metode` → "Til forsiden" | 2 | 0 |
| ... after region page → "Sådan er tallene opgjort" → "Forside" | 2 | 0 |
| ... after treatment page → header link → "Til forsiden" | 2 | 1 (the region; as its own breadcrumb) |
| Pages whose links to `/metode` carry the choice | 0 of 61 | 61 of 61 (home with a choice, 10 treatment, 50 region pages; header, footer, note) |
| `/metode` scroll on arrival from home's header or footer, with a hash | | 0 px (44 px before the scroll fix) |
| Requests carrying `behandling=`, `region=`, the treatment or the region | 0 | 0 |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Lighthouse `/` and `/metode` (perf, a11y, best practices, SEO) | | 0.99, 1, 1, 0.66 (SEO is the intentional noindex) |

T5: pass, now including the way back. T1, T3, T6 readers who check the method keep their answer. T2, T4, T7, T8
unchanged. Cost: `/metode`'s address shows the choice after `#` when reached from a page with one. Pins:
`tests/e2e/metode-keeps-choice.spec.ts` (round trip on a phone and at desktop, the links follow the pickers, an in-page
anchor on home and on `/metode`, every treatment page and five region pages, the footer link from the page's bottom
opens `/metode` at its top, bare and damaged hashes, the JSON-LD trail, no request carries the choice) and
`tests/unit/carried-choice.test.ts`. `funnel.spec.ts` and `tab-title.spec.ts` now expect the carried hash.
Shots: `.orchestra/shots/m/` (not committed).

## Funnel pass 25.11.2026 n: home's municipality list picks the region directly

**Finding** (local build of #68's head, code and Chromium; analytics: no data, none by decision): in T1 a reader who
knows her town (Aalborg, Vejle, Hedensted, Odsherred) opens "Hvilken region hører min kommune til?" under "Din region"
on home. On all 60 treatment and region pages every region name in that list is clickable and opens her region's answer
in one tap (24.11 g). On home, where the picker lives, all five region names were plain bold text (`0 of 5` selectable).
Opened on home, the list is 801 px tall at 375 and 1440 px: Region Nordjylland sits 404 px below the select at 375 px,
and Region Syddanmark sits 612 px below it (below the 812 px fold on a phone and below the 900 px fold on a 1440 px
desktop). After finding her town, she had to scroll back up to "Din region", open the select and choose the region
there. When a region was already chosen, home also kept Region Hovedstaden first instead of her chosen region. No open
or merged PR covers it (#23 added the list, #34 closed it on select change, #44 linked the region names on result pages
only).

**Change:** `RegionHelp` gains an optional `onPick?: (region: string) => void` prop, and `HomeTool` passes
`current={mine?.region}` and `onPick={ready ? pickRegionFromHelp : undefined}` plus a ref to the "Din region" select.
With JavaScript active, each non-current region name renders as an inline spruce underlined button
(`aria-label="Vælg {region}"`), matching the look and inline wrapping of the 60 result pages' links. Tapping it updates
the region, keeps the treatment, rewrites the hash, closes the disclosure and moves focus to "Din region" so focus is
never dropped to `<body>` and a reader who scrolled down to Nordjylland or Syddanmark lands back on the select and the
new answer. When a region is already chosen, it sits first in bold (`data-current`) with no button, as on region pages.
In static HTML and without JavaScript (`ready === false`) all five remain plain bold text (no dead buttons).

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Selectable region names in home's municipality list (default "Hele landet") | 0 of 5 | 5 of 5 (4 of 5 when a region is already chosen, chosen first in bold) |
| Actions to choose Syddanmark after finding Vejle in home's list | scroll up 612 px + open select + pick | 1 tap (scroll returns from 683 to 35 px at 375, 505 to 0 px at 1440) |
| New answer figure & national line in viewport after picking Syddanmark at 375 × 812 | n/a | yes (figure 539-657 px, national 697 px, select at 382 px) |
| Focus after list closes on pick | n/a | "Din region" `<select>` (never lost to `<body>`) |
| Requests carrying the choice / cookies / storage | 0 / 0 / 0 | 0 / 0 / 0 |
| Sideways scroll at 375, 768, 1440 (and 200 % text at 320-414) | 0 | 0 |
| Axe violations on open `region-help` | 0 | 0 |
| Lighthouse `/` (perf, a11y, best practices, SEO) | | 1, 1, 1, 0.66 (CLS 0; SEO is the intentional noindex) |

T1 on home: pass (1 tap from town to regional answer, matching the 60 result pages). T2 to T8 unchanged; no copy,
figure, closed height or select position changed. Pins: `tests/e2e/home-region-help-pick.spec.ts` (375 and 1440 scroll +
pick + viewport + axe + dependent home blocks, reopen with current region first and 1-tap switch, all 5 regions with
privacy check, keyboard Enter activation + focus, no-JS renders 0 buttons) and two new unit tests in
`tests/unit/region-help-pages.test.tsx`.
Shots (not committed): `.orchestra/shots/n/before/` and `.orchestra/shots/n/after/` at 375, 768 and 1440 px.

## Funnel pass 25.11.2026 o: treatment pages' "Andre behandlinger" sits before "Regioner"

**Finding** (local build of #69's head, code and Chromium; analytics: no data, none by decision): on all 50 region
pages, the side column (`Rail`) puts "Andre behandlinger i {region}" first right after "Hvis du selv vil vælge sygehus"
so 7 of 9 other treatments with their figures sit on the 1440 × 900 first screen (T6, v2 r1). On the 10 treatment
pages (`/speciale/{gruppe}`), `Rail` still put "Regioner" first — a leftover from before 25.11 (j), when a treatment
page's "Andre behandlinger" carried no figures. Right beside the side column, the main panel's "Alle regioner, kortest
først" already links all five regions with their bars and figures on the same first screen, so "Regioner" (276 px tall)
duplicated those links and pushed "Andre behandlinger" down to 709–743 px at 1440 × 900, leaving only 1 to 2 of 9
other treatments on the first screen (18 of 90 rows across the 10 pages; on `/speciale/brok`, T6's peer
"Galdestensoperation" sat at 1,166 px, 266 px below the fold). On phones at 375 px it also pushed "Andre behandlinger"
276 px further below the history table. No open or merged PR covers it (#65 added the figures, #67 added the jumps/links
without reordering the side column).

**Change:** `Rail.tsx` removes the `region ? ... : ...` branch and renders `{treatments}` before `{regions}` on both
treatment and region pages. Zero copy, figure, link or style changes; net code reduction in `Rail.tsx`.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| "Andre behandlinger" rows fully on the 1440 × 900 first screen (10 treatment pages) | 1 to 2 of 9 (18 of 90 rows) | 8 of 9 on all 10 pages (80 of 90 rows) |
| "Andre behandlinger" heading top at 1440 × 900 (10 treatment pages) | 709 to 743 px | 433 to 467 px (276 px higher) |
| T6 pair at 1440 × 900: Galdestensoperation on `/speciale/brok` / Brokoperation on `/speciale/galdesten` | 1,166 / 1,166 px (below fold) | 890 / 890 px (on first screen) |
| "Andre behandlinger" heading at 375 / 768 on `/speciale/kunstig-hofte` | 3,856 / 3,050 px (right col at 768) | 3,580 / 3,050 px (276 px higher at 375; left col at 768) |
| "Regioner" links kept in side nav (all 10 treatment pages) | 5 of 5 | 5 of 5 (right below "Andre behandlinger") |
| Sideways scroll at 375, 768, 1440 (and 200 % text) | 0 | 0 |
| Axe violations on treatment page side column | 0 | 0 |
| Lighthouse `/` and `/speciale/brok` (perf, a11y, best practices, SEO) | | 1, 1, 1, 0.66 on both (CLS 0; SEO is the intentional noindex) |

T6 on treatment pages: pass (8 of 9 other treatments' national figures on the 1440 × 900 first screen, matching region
pages; Mette's Brokoperation ↔ Galdestensoperation pair visible without scrolling). T1 to T5, T7, T8 unchanged. Cost:
"Regioner" in the side column moves below "Andre behandlinger" (to 1,068–1,098 px at 1440), while all five regions
remain linked with their bars and figures in "Alle regioner, kortest først" right beside the side column on the first
screen. Pins: `tests/e2e/treatment-rail-order.spec.ts`, `tests/unit/rail-order.test.tsx`, and updated heading pins in
`tests/e2e/treatment-others.spec.ts`.
Shots (not committed): `.orchestra/shots/o/before/` and `.orchestra/shots/o/after/` at 375, 768 and 1440 px.

Base fix in the same PR: on #69's head, `a11y.spec.ts` ("tap targets are at least 44 px") failed on `/` because
Chromium computes `<button className="inline">` inside `RegionHelp` as `display: inline-block` (`24 px` tall). Adding
the same pseudo-element hit area used on home's label link (`relative after:absolute after:inset-x-0 after:-bottom-5
after:-top-1 after:content-['']`) raises each region button's tap target to 48 px without shifting layout or overlapping
the summary above it.

## Funnel pass 25.11.2026 p: /metode's treatment list links each group (keeping the carried region)

**Finding** (local build of #70's head, code and Chromium; analytics: no data, none by decision): `/metode`'s
"Behandlinger og officielle betegnelser" (`#behandlinger`, `[data-testid="mapping"]`) is the audit path for T6 and T8,
and the only place on the site that prints Sundhedsdatastyrelsen's official title and Excel sheet for each of the ten
groups (such as `Kirurgi, operationskapitel KN (Operationer på bevægeapparatet)`). Every other treatment list on the
site links each group to its figures (home `<noscript>`, home `GroupMix`, home `HomeNotListedBox`, result pages' `Rail`,
and the 404). On `/metode`, 0 of 10 group names were links — every label was a plain `<span>`, sitting 3,976 px down
`/metode` at 375 px (2,609 px at 1440). A reader who checked which official group covers her treatment hit a dead end
and had to scroll back up to "Til forsiden" (or use Back) and pick the group again, even though `/metode`'s hash already
carries her region from home or a region page since 25.11 (m). No open or merged PR covers it.

**Change:** `carriedRegion(hash, regions)` in `src/lib/url-state.ts` reads a valid place region from `/metode`'s carried
hash (ignoring `"hele-landet"`, unknown slugs, anchors and damaged hashes). `MethodGroupList` in
`src/components/MethodLink.tsx` renders `[data-testid="mapping"]` on `/metode` (receiving the 10 groups and 5 region
slugs from the server page so `/metode`'s client bundle never pulls `waits.json`): in static HTML, without JavaScript
and without a carried region, all 10 group names link to `/speciale/{slug}`; when `/metode` arrived with a carried
region (e.g. `#behandling=brok&region=sjaelland`), all 10 link to `/speciale/{slug}/{region}` and keep that region even
after jumping via "På denne side" (`#behandlinger`). Links pass `prefetch={false}` so no background request names the
carried region, and use a padded 44 px hit area (`-my-2.5 py-2.5 min-h-11`, focus ring on the words) so list height,
page height and visual proximity to each official title stay unchanged.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Linked treatments in `/metode` "Behandlinger og officielle betegnelser" | 0 of 10 | 10 of 10 (10 of 10 in static HTML / no-JS) |
| Carried region kept on `/metode` treatment links (incl. after `#behandlinger` jump) | 0 of 5 regions | 5 of 5 regions (1 tap from official name to regional page) |
| Minimum tap target height of the 10 group links | n/a | 44 px |
| List / page height at 375, 768, 1440 px | 789 / 647 / 647; 7,090 / 5,207 / 5,015 px | 789 / 647 / 647; 7,090 / 5,207 / 5,015 px (0 px shift) |
| Requests carrying the carried choice before click | 0 | 0 |
| Sideways scroll at 375, 768, 1440 (and 150 % / 200 % text at 320–414) | 0 | 0 |
| Axe violations on `[data-testid="mapping"]` and `/metode` | 0 | 0 |
| Lighthouse `/` and `/metode` (perf, a11y, best practices, SEO) | | 1, 1, 1, 0.66 on both (CLS 0; SEO is the intentional noindex) |

T6 and T8 audit paths on `/metode`: pass (1 tap from any official group definition straight to its figures, keeping the
reader's region when carried from home or a region page). T1 to T5 and T7 unchanged. Cost: `/metode` First Load JS grows
from 108 to 109 kB (+1 kB). Pins: `tests/e2e/metode-groups.spec.ts` (bare `/metode` + 44 px targets + axe + click,
carried region + `#behandlinger` jump + privacy + click, all 5 regions + `hele-landet` / treatment-only / unknown /
damaged hashes, no-JS static HTML) and unit tests in `tests/unit/carried-choice.test.ts` and
`tests/unit/metode-groups.test.tsx`.
Shots (not committed): `.orchestra/shots/p/before/metode{,-behandlinger}-{375,768,1440}{,-fold}.png` and
`.orchestra/shots/p/after/metode{,-behandlinger}-{375,768,1440}{,-fold}.png`.

## Funnel pass 26.11.2026 b: the other-treatments jump sits in the answer panel

**Finding** (local build of #71's head, code and Chromium; analytics: no data, none by decision): home's answer lists
its three links under the figure ("Ventetid på ..., alle regioner", "Udvikling over tid i ...", "Andre behandlinger i
..."). Below 64rem the result pages' panel named only two ("Udvikling over tid", "Hvis du selv vil vælge sygehus"):
the jump to "Andre behandlinger" followed the note's five paragraphs and the municipality list, 2,026 to 2,331 px from
the top and 1,637 to 1,909 px under the figure at 375 (1,700 to 1,933 and 1,389 to 1,589 at 768), on all 60 pages. A
reader who landed from a search on a group that is not hers (T3, T8), or wants a second treatment's figure for her region
(T6), had to read past the whole qualifier to learn the list existed. No open or merged PR covers it (#67 added the
treatment page's jump under the note; #70 moved the list itself in the side column; #63 added the rights jump).

**Change:** `OtherTreatmentsJump` in `src/components/Rail.tsx`, rendered in the answer panel of region and treatment
pages right after `RightsJump`; the two inline copies after the note are removed. Same words, target, test id, 44 px
target, `lg:hidden print:hidden`.

| Measure (local build, Chromium, 60 result pages) | Before | After |
|---|---|---|
| Jump inside the answer panel | 0 of 60 | 60 of 60 |
| Jump distance under the figure, 375 | 1,637 to 1,909 px | 301 to 377 px |
| Jump from the top, 375 / 768 | 2,026 to 2,331 / 1,700 to 1,933 px | 656 to 833 / 564 to 626 px |
| Jump on the first screen, 375 × 812 / 768 × 1024 | 0 / 0 of 60 | 26 / 60 of 60 |
| Copies of the jump per page | 1 | 1 |
| Side list heading on `/speciale/kunstig-hofte`, 375 / 768 / 1440 | 3,580 / 3,050 / 454 px | 3,572 / 3,042 / 454 px |
| Sideways scroll at 375 and 768 | 0 | 0 |
| Lighthouse `/` and `/speciale/kunstig-hofte/syddanmark` | | 0.99, 1, 1, 0.66 (CLS 0; SEO is the intentional noindex) |

T6 on a phone: the second treatment is one tap from the panel, without passing the note. T3 and T8 readers who landed on
the wrong group see the way to the others under the figure. T1, T2, T4, T5, T7 unchanged; desktop unchanged.
Pins: `tests/e2e/answer-other-treatments-jump.spec.ts` (50 region pages at 375 and 768, click lands on the list, hidden
at 1440), updated `national-other-treatments.spec.ts`, `funnel.spec.ts` and `treatment-others.spec.ts` (8 px).
Shots (not committed): `.orchestra/shots/q/before/` and `.orchestra/shots/q/after/`.


## Funnel pass 27.11.2026 a: home's answer names the next step on phones

**Finding** (local build of #72's head, code and Chromium; analytics: no data, none by decision): since 25.11.2026 f
every result page's answer names the next step ("Hvis du selv vil vælge sygehus", `RightsJump`) under its lines. Home's
answer did not: DESIGN.md kept home's order because its next step was "about 1,100 px under the figure". Since then
home's answer gained the mixed-group sentence (25.11.2026 k), and on all 60 home choices the next step's heading now
sits **1,152 to 1,444 px under the figure** at 375 (1,724 to 2,016 px from the top) and 1,048 to 1,216 px at 768, with
nothing in the answer naming it: home's own links (history, other treatments) sit under the list. Home is where most
readers start (T1, T2, T8). No open or merged PR covers it (#63 is result pages only).

**Change:** `<RightsJump />` in `HomeTool.tsx`, at the end of the answer's lines, before the list. Same component, words,
target, test id, 44 px, `lg:hidden print:hidden` as on the result pages. Nothing moved; desktop unchanged.

| Measure (local build, Chromium, 60 home choices) | Before | After |
|---|---|---|
| Jump in home's answer | 0 of 60 | 60 of 60 |
| From the figure to the way to the next step, 375 | 1,152 to 1,444 px (the heading) | 200 to 468 px (the jump) |
| From the figure to the way to the next step, 768 | 1,048 to 1,216 px | 152 to 300 px |
| Way to the next step on the first screen, 768 × 1024 / 390 × 844 / 375 × 812 | 0 / 0 / 0 | 60 / 30 / 0 (starts on it for 5; top 772 to 1,040 px) |
| Next step heading from the top, 375 | 1,724 to 2,016 px | 1,768 to 2,060 px (+44) |
| Tap keeps the choice (`#behandling=brok&region=sjaelland`) | | yes, address and both pickers |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Lighthouse `/` | | 0.99, 1, 1, 0.66 (CLS 0; SEO is the intentional noindex) |

T2 on home on a phone: the answer names where to go next without scrolling past the list. T1, T3 to T8 unchanged;
desktop unchanged. Pins: `tests/e2e/home-rights-jump.spec.ts` (60 choices: in the answer, before the list, under 500 px
from the figure, 44 px; tap at 375 and 768 lands on the heading and keeps the choice; hidden at 1440 and on paper).
Shots (not committed): `.orchestra/shots/r/before/` and `.orchestra/shots/r/after/` (home default and
`#behandling=kunstig-hofte&region=nordjylland` at 375 and 1440, full page and `-fold`, plus
`after/hofte-nordjylland-375-jump.png`).

## Funnel pass 27.11.2026 b: home's answer holds its links

**Finding** (local build of #73's head, code and Chromium; analytics: no data, none by decision): DESIGN.md's rule "the
answer panel names every place the answer leads to" held on the 60 result pages (history, next step and other
treatments under the figure since 22.11.2026 h, 25.11.2026 f and 26.11.2026 b) but not on home, where most readers
start. Home's "Udvikling over tid i ..." and "Andre behandlinger i ..." sat under the five-row list with the share
button: **802 to 1,139 px under the figure at 375, 730 to 943 px at 768 and 686 to 899 px at 1440**, off the first
screen at every width for all 60 choices. T3 from home (is it getting longer?) and T6 from home (a second treatment's
figure) had to scroll past the whole list to learn the links were there, even on a desktop. No open or merged PR
covers it (#72 is result pages only; #73 added only the next-step jump on home).

**Change:** `HomeTool.tsx` moves the two links out of the list's link group into the answer, after `RightsJump`, before
"Alle regioner, kortest først". Same words, targets, test id (`home-other-treatments`), 44 px, `print:hidden`; the
history link's paragraph gets `home-history`. "Ventetid på ..., alle regioner" and the share button stay under the list.
The next step stays first on phones: with history above it, the jump left the 390 × 844 first screen on 25 of the 30
choices #73 had put it on.

| Measure (local build, Chromium, 60 home choices) | Before | After |
|---|---|---|
| "Udvikling over tid" under the figure, 375 / 768 / 1440 | 802 to 1,095 / 730 to 899 / 686 to 855 px | 198 to 466 / 150 to 298 / 106 to 254 px |
| "Andre behandlinger" under the figure, 375 / 768 / 1440 | 846 to 1,139 / 774 to 943 / 730 to 899 px | 242 to 510 / 194 to 342 / 150 to 298 px |
| Both whole on the first screen, 768 × 1024 / 1440 × 900 | 0 / 0 of 60 | 60 / 60 of 60 |
| Both on the first screen, 375 × 812 | 0 | 0 (history top 816 to 1,084 px) |
| "Hvis du selv vil vælge sygehus" (#73), 375 / 390 × 844 / 768 | top 772 to 1,040 px, 30 of 60 on the 390 × 844 screen, 60 of 60 at 768 | the same |
| Next step heading from the top, 375 | 1,768 to 2,060 px | the same (answer +88 px, list group -88 px) |
| Sideways scroll at 375, 768, 1440 | 0 | 0 |
| Cost: list rows whole on the first screen, 1440 × 900 (0 / 1 / 2 rows) | 20 / 35 / 5 choices | 55 / 5 / 0 |
| Cost: the same at 768 × 1024 (0 / 1 / 2 / 3 rows) | 0 / 22 / 33 / 5 | 28 / 27 / 5 / 0 |

The list was never readable on a first screen (at most 2 of 5 rows at 1440, 3 at 768); its heading stays on it at
1440 and 768. The two links the reader acts on take the rows' place.

T3 and T6 from home: the history and the other treatments are named under the figure, on the first screen from 768.
T1, T2, T4, T5, T7, T8 unchanged; result pages and `/metode` unchanged. Pins: `tests/e2e/home-answer-links.spec.ts`
(60 choices at 768 and 1440: both in the answer, before the list, whole on the first screen, 44 px; phone order next
step, history, other treatments, list, alle regioner, share; one copy each; history target and hidden on paper).
Shots (not committed): `.orchestra/shots/s/before/` and `.orchestra/shots/s/after/`.

## Funnel pass 27.11.2026 c: a treatment page's municipality list sits with the region names

**Finding** (local build of #74's head, code and Chromium; analytics: no data, none by decision): a treatment page
(`/speciale/{gruppe}`) is where a search without a region lands ("ventetid kunstig hofte"), and it has no region
chosen. Its ranked list's region names are the way to one. "Hvilken region hører min kommune til?", the help for a
reader who knows her town but not her region, sat under the result note: **1,725 to 1,901 px under the figure at 375,
1,429 to 1,581 px at 768 and 1,341 to 1,493 px at 1440**, off the first screen at every width on all 10 pages, read only
after the five rows, the spread, the share button, the source line and the note. Home puts the same list right under
its region select (DESIGN.md: "help that answers the picker's own question sits at the picker"). No open or merged PR
covers it (#44 and the 24.11.2026 g pass put it under the note; #69 made home's names pick the region).

**Change:** `src/app/speciale/[slug]/page.tsx` moves `RegionHelp` into the answer panel, through a new optional `help`
slot in `TickLegend` (short form): after "Efter hvor patienterne bor, ikke hvilket sygehus de blev behandlet på.",
before "Stregen på hver linje er hele landet." and the rows. Same component, summary, 98 names, region links, source
line, closed, 44 px, left out on paper. A move, one copy per page. Region pages keep it under the note: there a region
is already chosen, and the list checks it.

| Measure (local build, Chromium, 10 treatment pages) | Before | After |
|---|---|---|
| List under the figure, 375 / 768 / 1440 | 1,725 to 1,901 / 1,429 to 1,581 / 1,341 to 1,493 px | 449 / 377 / 289 px |
| List whole on the first screen, 768 × 1024 / 1440 × 900 | 0 / 0 of 10 | 10 / 10 of 10 |
| List whole on the first screen, 375 × 812 / 390 × 844 | 0 / 0 | 0 / 0 (top 804 to 872 px, before the first row) |
| Sideways scroll at 375, 390, 768, 1440 | 0 | 0 |
| **Cost:** list rows whole on the 1440 × 900 screen (2 / 3 rows) | 2 / 8 pages | 10 / 0 |
| **Cost:** the same at 768 × 1024 (2 / 3 rows) | 0 / 10 | 2 / 8 |
| **Cost:** first row from the top, all widths | | +48 px |

T3 landed on a treatment page: Lise's father lives in Odense; the list that names Odense under Region Syddanmark, and
links its page for the treatment, sits above the rows she picks from. T1 via a search on the treatment page: the same.
T2, T4 to T8, region pages, home and `/metode` unchanged. Pins: `tests/e2e/treatment-region-help.spec.ts` (10 pages: one
copy, after the basis line, before the legend and the rows, in the panel; whole on the 768 × 1024 and 1440 × 900 first
screens, 44 px; at 375 under 500 px from the figure, opening it does not move the figure, a Hedensted reader lands on
Region Midtjylland; region pages still under the note), and `region-help-pages.spec.ts` updated for treatment pages.
Shots (not committed): `.orchestra/shots/t/before/` and `.orchestra/shots/t/after/`.

## Funnel pass 28.11.2026 a: "Mangler din behandling?" under "Andre behandlinger" on all 60 result pages

**Finding** (local build of #75's head, code and Chromium; analytics: no data, none by decision): home's treatment picker
has carried "Mangler din behandling?" since 22.11.2026 g, explaining why Sundhedsdatastyrelsen publishes only ten groups,
naming the narrowest closest group (with `Operationer på knogler, muskler og led` first for shoulder, back or foot
operations since 24.11 s, keeping the chosen region since 25.11 g), and linking Mit Sygehusvalg for individual treatments
such as grå stær (T8). On all 60 treatment and region pages — where search engines and shared links land — "Andre
behandlinger" listed the nine other groups and stopped at its source line, with **0 of 60 pages** carrying "Mangler din
behandling?" or explaining where an unlisted treatment goes. A reader like Birgit (T8, cataract / grå stær) or a
shoulder-surgery patient who landed from search on `/speciale/alle-operationer/syddanmark` or
`/speciale/kunstig-hofte/syddanmark` scanned the nine groups and hit a dead end. No open or merged PR covers it.

**Change:** shared `NotListedBody` extracted from `NotListedBox` in `src/components/InfoBlocks.tsx` plus a new closed
native disclosure `NotListedHelp` (`data-testid="not-listed-help"`), rendered in `src/components/Rail.tsx` directly
after "Andre behandlinger" (`other-treatments`, inside the same wrapper column so the 768 px two-column grid stays
balanced and 0 rows move off the 1440 × 900 first screen) and before "Regioner". Summary "Mangler din behandling?" (44 px
target, same link look as `RegionHelp` and "Ældre kvartaler"), closed by default, works without JavaScript, keeps the
page's region on all 50 region pages (national on all 10 treatment pages), renders the current page's group as bold text
with `aria-current="page"` instead of a self-link on the 18 pages of `knogler-muskler-led`, `alle-operationer` and
`somatik`, and hides on paper while closed (`globals.css`, `[data-testid="not-listed-help"]:not([open])`) while printing
when opened.

| Measure (local build, Chromium, 60 result pages) | Before | After |
|---|---|---|
| Result pages carrying "Mangler din behandling?" (T8) | 0 of 60 | 60 of 60 (static HTML, works without JS) |
| Closest-group links keeping the region on region pages | 0 of 50 | 50 of 50 |
| Self-links on `knogler-muskler-led`, `alle-operationer`, `somatik` (18 pages) | n/a | 0 (`aria-current="page"` in bold instead) |
| "Andre behandlinger" rows whole on 1440 × 900 first screen (treatment / region) | 8 of 9 / 7–8 of 9 | 8 of 9 / 7–8 of 9 (0 rows moved) |
| Summary & Mit Sygehusvalg tap target height | n/a | 44 px / 44+ px |
| Layout shift to figure or "Andre behandlinger" when opened (375 / 768 / 1440) | n/a | 0 px |
| Sideways scroll at 320, 375, 414, 768, 1440 (incl. 150 % / 200 % text, disclosures open) | 0 | 0 |
| Axe violations with disclosure opened (375 & 1440) | n/a | 0 |
| First Load JS on `/speciale/[slug]` and `/speciale/[slug]/[region]` | 126 kB | 126 kB (+0 kB) |
| Lighthouse `/`, `/speciale/kunstig-hofte/syddanmark`, `/speciale/brok` | | 0.98–0.99, 1, 1, 0.66 (CLS 0; SEO is intentional noindex) |
| **Cost:** "Regioner" heading below "Andre behandlinger" (375 / 1440; 768 unchanged) | | +52 px (44 px summary + 8 px gap) |

T8 on result pages: pass (Birgit or a shoulder/back surgery reader landing from search on any treatment or region page
finds "Mangler din behandling?" directly under the 9 other treatments, opens it in one tap with no page load and no
region lost, and reaches the narrowest closest group in her region or Mit Sygehusvalg). T1 to T7, home, `/metode` and
the 404 unchanged. Pins: `tests/e2e/result-not-listed.spec.ts` (all 60 static pages, interactive 375/768/1440, 0 shift,
region kept, no self-link, print closed/opened, no-JS, axe) and 5 new unit tests in `tests/unit/not-listed-closest.test.tsx`.
Shots (not committed): `.orchestra/shots/u/before/` and `.orchestra/shots/u/after/`.

## Polish pass 30.11.2026 a: home's closest-group links never prefetch the chosen region

**Finding** (local build of #76's head, code and Chromium; analytics: no data, none by decision): every page footer
states "Valgene på forsiden bliver i din browser.", `/metode#privatliv` states "På forsiden står valgene i adressen
efter #, som browseren ikke sender til serveren. Åbner du siden for en bestemt behandling eller region, henter
browseren den side fra serveren som alle andre sider", and every other choice-dependent `<Link>` on home
(`HomeTool.tsx` × 5, `WaitList.tsx`, `GroupMix` with `noPrefetch`) disables Next.js prefetching. When `HomeNotListedBox`
(PR #64, `orch/sl-funnel-20261125g`) made the three closest-group links in `NotListedBody` (`src/components/InfoBlocks.tsx`)
point to `/speciale/{knogler-muskler-led,alle-operationer,somatik}/{region}`, it omitted `prefetch={false}`. As a
result, picking a region on `/` and scrolling down or tapping "Mangler din behandling?" (`#ikke-paa-listen`) immediately
triggered 3 background RSC prefetch requests naming the reader's chosen region (`GET /speciale/.../{region}.txt`)
without the reader ever clicking a link to leave `/`, and switching regions while scrolled sent 3 more requests per
region. `tests/e2e/privacy.spec.ts` did not catch it because it asserted requests at the top of `/` before
`#ikke-paa-listen` entered the viewport. No open or merged PR covers it.

**Change:** add optional `noPrefetch = false` to `NotListedBody` and `NotListedBox` in `src/components/InfoBlocks.tsx`
(matching `GroupMix`), passing `prefetch={noPrefetch ? false : undefined}` to `<Link>`. `HomeNotListedBox` passes
`noPrefetch`; `NotListedHelp` on result pages keeps default prefetching. Zero copy, layout or visual change.

| Measure (local build, Chromium) | Before | After |
|---|---|---|
| Background `/speciale/.../{region}.txt` requests on `/` when picking a region + tapping "Mangler din behandling?" | 3 per region (15 across 5 regions) | 0 |
| Background region-naming requests while scrolling `/` top to bottom or switching all 5 regions | 3 per region | 0 |
| Background region-naming requests on direct `/#behandling=...&region=...` load scrolled to `#ikke-paa-listen` | 3 | 0 |
| Closest-group click navigation to `/speciale/{group}/{region}` | works | works |
| First Load JS on `/` | 133 kB | 133 kB (+0 kB) |
| Visual / layout change | - | 0 px |

Privacy contract on `/` restored across full-page scroll and T8 ("Mangler din behandling?"). Pins:
`tests/unit/home-not-listed-prefetch.test.tsx` (3 tests verifying `prefetch={false}` on `HomeNotListedBox` and
`NotListedBox noPrefetch` across all 5 regions + default, and default prefetch kept on `NotListedHelp`) and new E2E
regression test in `tests/e2e/privacy.spec.ts` (pick + jump to `#ikke-paa-listen` + full scroll + all 5 regions +
direct shared hash load + click navigation).

## Polish pass 30.11.2026 c: answer pages explain "Egne beregninger" and the 30-day share on the page

**Finding** (local build of `orch/sl-funnel-20261128a` + #77/#79, code and Chromium; analytics: no data, none by decision):
every one of the 61 answer pages (`/`, 10 `/speciale/[slug]`, 50 `/speciale/[slug]/[region]`) prints
"Højst 30 dages ventetid: N % af forløbene", closes its answer block with "Kilde: Egne beregninger baseret på tal fra
Sundhedsdatastyrelsen..." (as required by Sundhedsdatastyrelsen's terms for processed figures), and prints the statutory
30-day rule of udvidet frit sygehusvalg directly beside or below it. Yet **0 of 61 pages** explained in their own note
(`MeaningBox` on `/`, `ResultNote` on the 60 result pages) which figures are our own calculations vs published directly
by Sundhedsdatastyrelsen, or that the 30-day share does not measure whether the statutory deadline of udvidet frit
sygehusvalg was met — only `/metode` said so. A reader or journalist (T1, T2, T5) seeing "Egne beregninger" right under
"53 dage" could read the mean itself as our calculation, or misread "Højst 30 dages ventetid: 36 %" next to "inden for
30 dage" as legal-deadline compliance. In addition, home's "Hvad betyder tallet?" lacked a "Sådan er tallene opgjort"
link to `/metode`, and treatment pages hardcoded `SourceLine derived` unconditionally instead of gating on
`hasWithin30(national) || s.median !== null`. No open or merged PR covers this gap.

**Change:** added `derivedKind` and `DerivedFiguresNote` (`"share"`, `"share-and-median"`, `"median"`) in
`src/components/InfoBlocks.tsx`, rendered as its own short paragraph (`data-testid="derived-note"`) in `MeaningBox` on
`/` (when the edition has 0-30 dage counts) and in `ResultNote` on all 60 result pages (naming the 30-day share on home
and the 50 region pages, and both the 30-day share and median on the 10 treatment pages). Added
`<MethodLink>Sådan er tallene opgjort</MethodLink>` to `MeaningBox` on `/` (carrying the chosen treatment and region in
the hash without leaking to the server), and gated treatment pages' `SourceLine derived` on `Boolean(derived)`.

| Measure (local build, Chromium, 61 answer pages) | Before | After |
|---|---|---|
| Answer pages explaining "Egne beregninger" and separating the 30-day share from udvidet frit sygehusvalg | 0 of 61 | 61 of 61 (static HTML, works without JS) |
| Home "Hvad betyder tallet?" linking `/metode` ("Sådan er tallene opgjort", keeping choice in hash) | no | yes (0 leaking requests) |
| `derived-note` paragraph height at 320 px / 375 px | n/a | ≤ 7 lines / ≤ 6 lines (limit 8) |
| First-screen layout shift (375 / 768 / 1440) | - | 0 px |
| Sideways scroll at 320, 375, 768, 1440 (incl. 200 % browser text) | 0 | 0 |
| Axe violations across all tested pages and states | 0 | 0 |
| First Load JS on `/` / `/speciale/[slug]` / `/speciale/[slug]/[region]` | 133 / 126 / 126 kB | 133 / 126 / 126 kB (+0 kB) |
| Page height: home / treatment / region at 375 px | 4,847 / 4,969 / 4,961 | 4,979 / 5,121 / 5,089 |
| Page height: home / treatment / region at 1440 px | 3,303 / 3,185 / 3,125 | 3,435 / 3,289 / 3,229 |

T1, T2 and T5 improved: readers and checkers on every answer page see immediately which figures are derived vs published
and do not confuse the 30-day interval share with the statutory deadline. Pins: `tests/unit/derived-note.test.tsx`
(9 unit tests) and `tests/e2e/derived-note.spec.ts` (3 E2E tests covering all 61 static pages, home hash-carrying
`/metode` link with privacy check, and ≤ 8 lines + 0 overflow at 320 and 375 px). Shots (not committed):
`.orchestra/shots/sl-polish-20261130c/{before,after}/`.

## Polish pass 01.12.2026 a: site `WebSite` JSON-LD on `/` and `WebPage` JSON-LD on all 60 result pages

**Finding** (local build of #76's head `orch/sl-funnel-20261128a`, checked against the Lønspænd showcase bar): `/`
carried **0 JSON-LD blocks** (no `WebSite` markup for the site), and all **60 treatment and region pages** carried
**only `BreadcrumbList`** with no entity/page structured data, while `/metode` carried `Dataset` + `BreadcrumbList`.
No open or merged PR covers it.

**Change:** added `websiteLd` and `resultPageLd` (sharing `siteOrg` and `sourceDataset` with `datasetLd`) in
`src/lib/seo.ts`, and `publishedPeriod` in `src/lib/data.ts`. Wired `websiteLd` into `src/app/page.tsx` (`website-ld`)
and `resultPageLd` into `src/app/speciale/[slug]/page.tsx` and `src/app/speciale/[slug]/[region]/page.tsx`
(`webpage-ld`). Speciallægetjek stays `publisher` of the site and its pages, while Sundhedsdatastyrelsen is credited as
`creator` and `publisher` of the source `Dataset` in `isBasedOn` (matching the terms rule on `/metode`). Each result
page's `temporalCoverage` comes from `publishedPeriod`, so `boerne-og-ungdomspsykiatri` states `2024-07-01/2026-06-30`
rather than claiming 2020.

| Measure (local static build, `out/`) | Before | After |
|---|---|---|
| Home `/` `WebSite` JSON-LD | 0 | 1 (`@id` `/#website`, `publishingPrinciples` `/metode`) |
| Result pages with `WebPage` JSON-LD (alongside `BreadcrumbList`) | 0 of 60 | 60 of 60 |
| `boerne-og-ungdomspsykiatri` pages stating accurate `2024-07-01` start | n/a | 6 of 6 (other 54 start `2020-01-01`) |
| 404 JSON-LD scripts | 0 | 0 |
| `/metode` JSON-LD scripts (`BreadcrumbList` + `Dataset`) | 2 | 2 |
| First Load JS (`/` / `/speciale/[slug]` / `/speciale/[slug]/[region]`) | 133 / 126 / 126 kB | 133 / 126 / 126 kB (+0 kB) |
| Visual / layout shift | 0 | 0 px |

Pins: `tests/unit/page-ld.test.ts` (8 unit tests) and `tests/e2e/page-ld.spec.ts` (3 Playwright tests checking `/`, all
60 result pages, 404 and live rendered DOM).
