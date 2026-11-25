# References

Redesign v2 (21.11.2026) replaces the single reference with five live references of the **same reader job**: a
public, official page that tells a patient how long people wait for planned hospital care, where they live, and
where to go next. We take rules, not looks: no other brand's colours, typefaces, header bars or cookie banners
(Speciallægetjek has no cookies). Spruce, Atkinson Hyperlegible Next and the approved three-bar mark stay.

All five were opened with Playwright on 21.11.2026 at 375 and 1440 px; computed styles were read from the live pages,
not from memory. First-screen shots are in `.orchestra/refs/` (not committed). Cookie dialogs were hidden locally in
the browser for the shot where possible; nothing was accepted or sent.

| # | Reference | Same job because | Live URL |
|---|---|---|---|
| 1 | NHS My Planned Care (NHS England) | Official waits for planned hospital care, by area and hospital, for worried patients on phones | https://www.myplannedcare.nhs.uk/london/homerton/ |
| 2 | Helsenorge, Velg behandlingssted (Norway) | Official waits per treatment and hospital, framed around the patient's right to choose | https://www.helsenorge.no/velg-behandlingssted/ |
| 3 | SKR, Väntetider i vården: Aktuellt vårdgarantiläge (Sweden) | Regions against the whole country on waiting-time guarantees, official statistics | https://extra.skr.se/vantetiderivarden/vantetidsstatistik/aktuelltvardgarantilage.46227.html |
| 4 | Sundhedsdatabanken, Ventetid til behandling (our publisher) | The source of every figure we show; its wording is the wording we must keep | https://sundhedsdatabank.dk/behandling-og-pleje/ventetid-menu/ventetid-til-behandling |
| 5 | eSundhed / Mit Sygehusvalg (Danish Health Data Authority) | The Danish place for expected waits per hospital, the next step our readers take | https://mitsygehusvalg.dk/ |

## What each one teaches (and what we refuse)

### 1. NHS My Planned Care

Computed: body 16/24 px, ink `rgb(33 43 50)` on `rgb(240 244 245)`; H1 48/56 weight 600 with 48 px below; table
head is a full sentence ("Average waiting time for first outpatient appointment at this hospital") at 19 px, the
value ("2 weeks") at the same 19 px.

- **Take:** breadcrumbs on every inner page; say what the number is in the reader's words at the size of the number;
  the instruction is framed in the patient's own situation ("the specialty you have been referred to"); a next-step
  link ("Find out more about your hospital visit") follows the data directly.
- **Refuse:** NHS blue header bar, Frutiger, the cookie banner and analytics, percentile sentences we have no data for.

### 2. Helsenorge, Velg behandlingssted

Computed: body 20/30 px Source Sans Pro, black on white; H1 48/58 weight 600; H2 32/38. The landing lead is the
reader's right ("Du har rett til å velge behandlingssted for alle planlagte undersøkelser og behandlinger"), and the
practising specialists ("Avtalespesialister") are a sibling link on the same landing, not a footnote.

- **Take:** the scope of the figures and the place for *other* waits (practising specialists) are visible near the
  top; the right to choose is the frame for "where next". This is the rule behind our scope line and the next-step
  block right after the result (TASKS.md T2, T4).
- **Refuse:** search-first entry (we have ten groups, a native select is faster), pictogram icons per category, the
  consent dialog.

### 3. SKR, Väntetider i vården

Computed: body 16/26 px Open Sans on `rgb(245 244 241)`; H1 Georgia 42/52.5 weight 400; H2 Georgia 28/38. "Alla
regioner" is preselected, so the page opens with an answer. A data-quality caveat (regions changing record systems)
sits right above the controls it affects.

- **Take:** preselected "all regions" so the page is never empty; regions are read against the whole country; the
  caveat sits next to the figures it qualifies, not only on a method page.
- **Refuse (named reflexes):** the red warning box, the spider chart, four coloured donut "KPI" circles in
  different colours, a legend instead of direct labels, a "Visa statistik" submit button for a two-field filter.
  These are exactly the generated-design reflexes listed in `DESIGN.md`.

### 4. Sundhedsdatabanken (our publisher)

Computed: body 16/24 px Montserrat, ink `rgb(37 37 37)`; H1 30/36 weight 700; breadcrumb "Du er her: Forside /
Behandling og pleje / Ventetid / Ventetid til behandling". One sentence says what the publication covers ("opgørelser
for ventetid til behandling på sygehus fra 2020 og frem"), then the files.

- **Take:** the publisher's own words for the data ("ventetid til behandling på sygehus"), the dataset name exactly as
  printed in our source lines, a link to this page from every figure block. Calm government tone, sentence case.
- **Refuse:** dark navy footer slab, file-type icons as decoration.

### 5. eSundhed / Mit Sygehusvalg

Computed: body 14/21 px Titillium Web on `rgb(246 245 240)`; H1 40/48 weight 500. The landing names the reader's job
in one line ("Vælg din behandling og dit sygehus") and separates citizens from professionals.

- **Take:** the reader's job named in plain words; a clear hand-off: this is where hospital-level expected waits
  live, so our next-step block links here with that exact description.
- **Refuse:** a stock-photo hero, an all-caps green call-to-action button inside a card, a floating feedback tab,
  two identical cards side by side.

## Rules carried into `DESIGN.md`

1. Scope and the place for other waits near the top (2, 5).
2. The next step follows the result directly on every result page (1, 2, 5).
3. Preselected national answer; regions read against the whole country on one scale (3).
4. Caveats next to the figures they qualify (3), publisher wording and dataset names verbatim (4).
5. Breadcrumbs on inner pages; one-sentence explanation at the size of the figure's context (1, 4).
6. None of the reflexes listed under "Refuse" (3, 5).

---

# Round 1 reference (kept for the record)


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
