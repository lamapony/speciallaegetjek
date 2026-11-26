# Speciallægetjek: design tokens

> Since redesign v2 (21.11.2026) the design system agents read before any UI change is `docs/redesign/DESIGN.md`.
> This file keeps the token history per round; where the two differ, `docs/redesign/DESIGN.md` wins.

## Layout decision (one layout, no variants)

Phone (375 px): one left-aligned column. Wordmark, a one-sentence question as H1, two native selects (treatment,
region), then the answer: the chosen region's figure in a sentence, the ranked "queue" bars, the national reference,
the source line. Below: what the number means, your rights (links), practising specialists (explained, no figures).

Desktop (1440 px): the same column, max 44rem for reading, with the controls in a sticky left rail (22rem, wide enough
for the longest treatment name in the native select) so the picker stays in reach while scanning results. Container
72rem. Content is left aligned throughout, the 404 included (round 1).

Why: the task is "pick two things, read one ranked answer". A public-information page that leads with the question
and answers immediately (somatik + hele landet preselected) beats a hero or a wizard. Native selects give 48 px tap
targets, full keyboard and screen-reader support, and the phone's own picker.

```
375px                         1440px
[≡ Speciallægetjek   Metode]  [≡ Speciallægetjek                         Metode]
Hvor længe venter man ...?    | Behandling [v]  |  Hvor længe venter man ...?
[Behandling      v]           | Din region [v]  |  answer sentence
[Din region      v]           |   (sticky)      |  ███████░░░ Nordjylland 20 dage
answer sentence               |                 |  ██████████░ ...
██████░░ Nordjylland 20 dage  |                 |  source line
█████████ ...                 |                 |  Hvad betyder tallet? / rettigheder
source line                   |                 |  Praktiserende speciallæger
```

## The one memorable element

The ranked list is drawn as a queue: each region is a horizontal bar whose length is its published mean in days, all
in one spruce tint, the chosen region in solid spruce, and a thin ink tick for the national figure. No red/amber/green.
The wordmark echoes it: three bars of different length.

## Round 1 additions

- Answer panels open with a muted 1rem context line ("{behandling}, {kvartal}", "Hele landet, {kvartal}", "{Region},
  {kvartal}"), then the 2.25rem figure, then one sentence. Treatment pages lead with the national figure.
- Breadcrumb "Forside / {behandling} / {region}" above the H1 on inner pages (1rem, 44 px targets); below 40rem only the
  parent link shows.
- National tick: 2 px ink, 6 px past the bar on both sides (round 2: white where it crosses the solid bar, see below).
- Row meta on one line: the "Sundhedsdatabanken" link, with "Oplyst {dato}" before it only when the date differs from the source line or the row is old; the "Ældre tal" flag goes on its own line below (21.11.2026).
- Source lines end with the planned next release while it is still ahead (hidden in the browser once it has passed).

## Round 2 additions

- One name for the list on every screen: "Alle regioner, kortest først" (bold 1rem). One national sentence: "gennemsnitlig
  ventetid for patienter i hele landet, N forløb."
- Row source links ("Sundhedsdatabanken") are muted ink, still underlined (6.6:1), so spruce in a list means "region
  link" only. Region links get a 44 px hit area with padding pulled back by a negative margin.
- With a region chosen, the "Hele landet: N dage (N forløb)" line sits right under the answer sentence (home and region
  page). The tick legend under the list heading is always "Stregen på hver linje er hele landet."
- National tick: one straight 2 px line through every row, 6 px past the bar. Where it crosses the solid fill it turns
  white; the ink stubs above and below stay, so it never reads as a notch or a split bar.
- Region page is one panel: context line, figure, sentence, national line, all regions, history (table fits its columns,
  caution note wraps to the table's width), one source line. Static pages mark the region as "valgt region"; only the
  home tool, where the reader picked it, says "din region".
- Treatment page: the spread sentence (shortest, longest, median) follows the list in plain weight, right before its
  "Egne beregninger" source line, so the national figure stays the one number to read first.
- Inner-page leads say "Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion."; the quarter lives in the context
  line and the source line. Home on phones: lead "Vælg behandling og region." and tighter head spacing, so with a region
  chosen the national line is above the fold at 375 × 812.
- From 48rem to 64rem the rail's two lists sit side by side; `/metode` contents and the 404 list use CSS columns (read
  top to bottom). `/metode` shows "På denne side" under the lead below 64rem.
- Practising specialists block sits on the paper under a hairline (no white card: it holds no figures).

## Round 3 additions

- Forced colours (`@media (forced-colors: active)` in `globals.css`): bars are CanvasText outlines, the chosen region's
  bar is solid CanvasText, the tick is Highlight and turns Canvas where it crosses the solid bar (stubs stay Highlight).
- Focus: region and source links in list rows sit above the bar (`relative z-10`), so the 3 px ring is never covered.
- Breakpoint `xs` = 22.5rem: below it gutters and panel padding are 12 px (16 above, 24 from 40rem in panels).
- External links open in the same tab. Dates, quarters and quoted terms are `whitespace-nowrap`.
- Header at 320: the menu link wraps whole under the wordmark, flush left.

## Logo

The approved logo is Recraft direction A, "three-bar queue" (approved 18.11.2026): one solid spruce bar over two
lighter bars (`#5a9082`), falling in length. Approved files are kept unchanged in `docs/brand/` and `public/`
(`icon.svg`, `icon-32.png`, `icon-64.png`, `apple-touch-icon.png`). The header and the OG card draw the same paths
from `src/components/Mark.tsx`, next to live "Speciallægetjek" text in Atkinson Hyperlegible Next, never the outlined
wordmark. Header mark 36 × 18 px inside the 44 px home link. The light bars are 3.3:1 on paper (graphic minimum 3:1);
the solid bar is 7.2:1. No medical cross. The OG card dropped its decorative bars: the mark now carries that motif.

## Colour (light only; dark mode deferred)

| Token | Hex | Use |
|---|---|---|
| `--paper` | `#f2f5f4` | page background (cool mineral, not cream) |
| `--surface` | `#ffffff` | answer panel, inputs |
| `--ink` | `#16211e` | text (14.9:1 on paper) |
| `--muted` | `#4e5c58` | secondary text (6.6:1 on paper) |
| `--line` | `#cfd8d5` | hairlines, input borders (borders on inputs use `--muted` for 3:1) |
| `--spruce` | `#1e5b4f` | accent: links, chosen bar, focus ring (7.7:1 on white) |
| `--spruce-tint` | `#cfe2dc` | quiet tints |
| `--spruce-bar` | `#9cc3b7` | bars for other regions (darkened after critic round 1; 1.1:1 was too faint) |

## Type

One family: **Atkinson Hyperlegible Next** (Braille Institute, 2024 successor of Atkinson Hyperlegible; `Atkinson_Hyperlegible_Next` in `next/font/google`), self-hosted at build via `next/font` (no runtime request).
Chosen for legibility of digits and similar letterforms for older or low-vision readers; it is not a default UI face.
Tabular figures for numbers in lists.

Measure: running text max `50ch` (`max-w-measure`, about 74 characters; Atkinson's wide zero made 58ch ≈ 86). Heads
(H1 + lead) and the footer small print keep `58ch` (round 3).

Six sizes only (rem): `0.875` small/meta, `1` body, panel context labels and rail headings, `1.125` lead and row
figures, `1.375` H2, `1.75` H1 (all widths), `2.25` the answer figure only, so the answer is always the largest text on
the page (round 1). Weights: 400 and 700. Line height 1.5 body, 1.2 headings.
Sentence case everywhere; no all-caps labels, no eyebrows.

## Spacing

4 px base: `4, 8, 12, 16, 24, 32, 48, 64`. Section gap 48 (phone) / 64 (desktop). Tap targets ≥ 44 px (selects 48).

## Shape

Radius 6 px on inputs and the answer panel, 2 px on bars. No shadows; hierarchy from space and one hairline.
