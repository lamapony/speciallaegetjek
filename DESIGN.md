# Speciallægetjek: design tokens

## Layout decision (one layout, no variants)

Phone (375 px): one left-aligned column. Wordmark, a one-sentence question as H1, two native selects (treatment,
region), then the answer: the chosen region's figure in a sentence, the ranked "queue" bars, the national reference,
the source line. Below: what the number means, your rights (links), practising specialists ("kommer senere").

Desktop (1440 px): the same column, max 44rem for reading, with the controls in a sticky left rail (18rem) so the
picker stays in reach while scanning results. Content is left aligned throughout; nothing centred except the 404.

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

Measure: running text max `58ch` (Atkinson's wide zero makes 68ch ≈ 89 characters).

Six sizes only (rem): `0.875` small/meta, `1` body, `1.125` lead and row figures, `1.375` H2, `1.75` H1 (phone),
`2.25` H1 (desktop) and the "din region" figure. Weights: 400 and 700. Line height 1.5 body, 1.2 headings.
Sentence case everywhere; no all-caps labels, no eyebrows.

## Spacing

4 px base: `4, 8, 12, 16, 24, 32, 48, 64`. Section gap 48 (phone) / 64 (desktop). Tap targets ≥ 44 px (selects 48).

## Shape

Radius 6 px on inputs and the answer panel, 2 px on bars. No shadows; hierarchy from space and one hairline.
