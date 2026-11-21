# Reference: NHS My Planned Care

**One main reference: [My Planned Care](https://www.myplannedcare.nhs.uk/)** (NHS England), in particular a hospital
page such as `/london/homerton/` (specialty list, then a "Waiting Times" table per specialty).

Why this one: it is the same product type. It is a public, official tool that tells a worried patient how long people
wait for planned hospital care where they live. It is built on the NHS.UK frontend, which is designed for the same
audience (older readers, often on a phone). It reads as public information, not a consumer app, which is the tone the
`CLAUDE.md` taste section asks for ("closer to borger.dk than to a consumer app"). We take its *rules*, not its look:
no NHS blue, no Frutiger, no cookie banner (we have no cookies), no blue header bar. The spruce palette, Atkinson
Hyperlegible Next and the approved three-bar mark stay, and so does the family look shared with Lønspænd (calm
official figures, phone first, one accent).

Values below were read from the live site's computed styles with Playwright on 21.11.2026 (1440 px viewport), not
from memory.

## What the CSS says

| Element | My Planned Care (computed) | Speciallægetjek before round 1 |
|---|---|---|
| Page background / panels | `rgb(240 244 245)` grey-blue paper, white panels, no shadows | `#f2f5f4` mineral paper, white panels, no shadows |
| Body | 16 px / 24 px, ink `rgb(33 43 50)` | 16 / 24, ink `#16211e` |
| Container | `max-width: 960px` | 66 rem (1056 px) |
| H1 | 48 / 56, weight 600, **48 px below** | 36 / 41, 700, 32 px below |
| H2 (section) | 32 / 40, 600, 24 px below | 22 / 27.5, 700, 12 px below |
| H3 (table title, "Breast - Waiting Times") | 24 / 32, 600, 24 px below | 16, 700 |
| Wait table head ("Average waiting time for ...") | 19 / 28.5, 600 | 14 px muted |
| Wait table value ("2 weeks") | 19 / 28.5, 400 | 16 px bold |
| Wayfinding | Breadcrumb "Home > London > Hospital" above the H1 on every inner page | One back link above the H1 |

## Rules we take from it

1. **Breadcrumbs on every inner page.** My Planned Care puts "Home > region > hospital" above every H1, so a reader who
   lands from a search engine knows where they are and can go one level up. For us: "Forside > {behandling} >
   {region}" as a real `<nav aria-label="Brødkrumme">` with an ordered list, the current page as text with
   `aria-current="page"`. It replaces the single back link (which only went one way), and it costs one line.
2. **Say what the number is, in the reader's words, at the size of the number.** The NHS table header is a full
   sentence ("Average waiting time for first outpatient appointment") at the same 19 px as the value, not a muted
   caption. For us: the explanation directly under the big answer figure is at body size in ink (already so), and the
   history table's column heads say what is measured in words ("Patienter bosat i {region}", "Hele landet"), not just a
   place name.
3. **More air after the page title than between blocks, and a clear step down from H1 to H2.** My Planned Care uses
   48 px under the H1 and 24 px under each H2. For us, within our six sizes: the page head keeps 32 px under it at phone
   and gets 48 px at desktop, section H2s keep 12 px to their first line, and sections stay 48 px apart. No new type
   size: our scale is fixed at six in `DESIGN.md`.

## What we do not take

- NHS blue, the blue header bar and Frutiger. Spruce and Atkinson Hyperlegible Next are decided (`CLAUDE.md` taste).
- The cookie banner and Google Analytics: Speciallægetjek has no cookies and no analytics (`docs/DECISIONS.md` #5).
- Hospital-level expected waits: we have no allowed source for them (`docs/DATA.md`); we link to Mit Sygehusvalg instead.
- "8 in 10 patients will be seen within ..." percentile sentences: our source publishes means only, and we never show a
  number that is not in `data/`.
