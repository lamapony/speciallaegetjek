# Speciallægetjek: design system

Read this file before any UI change. It is the product's own system, built from five live references of the same
reader job (`REFERENCE.md`), the reader tasks (`TASKS.md`), the approved brand direction (logo, spruce, Atkinson) and
the complaints that came back across rounds 1-3 (`ROUNDS.md`). It is not a shared premium look. The root `DESIGN.md`
keeps the token history per round; where the two differ, this file wins.

Order of goals when they compete: **facts first** (every figure traceable to `data/`, its date and publisher), then
**the reader's question, answer and next step**, then composition, then brand and detail.

## The reader's job

"How long do people where I live wait for this treatment, compared with the rest of the country, and where do I look
next?" (`PRODUCT.md`). Two reading speeds on every result page:

- **Executive path:** H1, context line (quarter), the one big figure, its one-sentence meaning, the national figure,
  the ranked list, the next step.
- **Audit path:** source line under every figure block, the history table, the caution notes, `/metode`.

## Composition

Chosen in v2 round 1 by the task rubric over a side-by-side band (variant B, `ROUNDS.md`). Container 72rem.

```
375 px                              1440 px
Wordmark            Metode           Wordmark                                    Metode
H1 (question)                        H1 + lead + scope line (58ch)
scope line                           [Behandling v] [Din region v]  |  Hvis du selv vil
[Behandling v]                       +-- result panel (44rem) ----+  |  vælge sygehus
[Din region v]                       | context line                |  borger.dk
+-- result panel --+                 | 29 dage  (answer figure)    |  Mit Sygehusvalg
| context, figure  |                 | sentence, national line     |  (sticky on home)
| national line    |                 | Alle regioner, kortest først|
| ranked list      |                 | ranked list, links, source  |  inner pages:
| source line      |                 +-----------------------------+  Andre behandlinger
+------------------+                 Hvad betyder tallet? / specialists   Regioner
Hvis du selv vil vælge sygehus
Hvad betyder tallet? ...
```

- **One reading column, max 44rem**, holding the selects (side by side from 48rem), the result panel, then the
  explanations. The answer figure opens the panel; the ranked list follows in the same panel.
- **Side column 20rem from 64rem**, right of the reading column, never empty on the first screen: it opens with the
  next step ("Hvis du selv vil vælge sygehus"). On home it is sticky down the whole reading column (one grid area
  spanning both rows). On treatment and region pages it continues with the navigation ("Andre behandlinger" first on
  both, keeping the region on region pages, then "Regioner"; funnel pass 25.11.2026 o) and is not sticky, because it is
  taller than a laptop screen.
- **Below 64rem** the next step comes straight after the result (on region pages before the history), then the
  explanations, then the navigation lists (two columns from 48rem). On region pages one link, "Andre behandlinger i
  {region}", jumps to the region-keeping treatment list at the end (T6, v2 r2); on treatment pages "Andre behandlinger
  i hele landet" jumps to the list with the country's figures (funnel pass 25.11.2026 l). Both sit inside the answer
  panel, under "Hvis du selv vil vælge sygehus" and before "Alle regioner, kortest først", as home's answer lists its
  links under the figure (funnel pass 26.11.2026 b; before, they followed the note, 1,637 to 1,909 px under the figure).
- **Rule: the answer panel names every place the answer leads to.** A jump to another block on the same page goes in
  the panel's link group under the figure, never after the note, where a phone reader meets it only after the whole
  qualifier. Move a jump there; do not print a second copy.
- **`/metode`** follows the same grid: 44rem reading column on the left, its contents list as the 20rem side column on
  the right (sticky), first in the DOM; below 64rem the contents list sits under the lead (v2 r2). The lead says
  which figures are reproduced as published (waits, course counts: nothing estimated, rounded or filled in) and which
  are ours (the 30-day share and the median, whose source lines begin "Egne beregninger"), and that rules and other
  fixed values carry their own source. Plain text, no links, so the contents list stays the first stop after the
  breadcrumb (funnel pass 24.11.2026 m).
- **Region page:** two figure blocks, each closing with its own source line: (1) figure, national line and all
  regions; (2) the history table with its caution note. The bopælsregion qualifier sits between them.
- **Treatment page:** the same two-block shape for the country (funnel pass 22.11.2026 f): (1) national figure, all
  regions and the spread; (2) "Udvikling i hele landet", the national history with its caution and source line, after
  the next step below 64rem. Home with "Hele landet" links to it, as home with a region links to the region page.
- **The history is named from the answer** (funnel pass 22.11.2026 h): on treatment and region pages one link under
  the national comparison, "Udvikling over tid i {region}" / "Udvikling over tid i hele landet", jumps to the history table
  at every width; home's links with the same words land on the same table (`#udvikling`), never on a page top. The
  table sat 1.5 screens down at 1440 and 2.2 at 375, behind the note and the next step, with nothing in the first
  screen to say it was there (T3).
- **The next step is named from the answer below 64rem** (funnel pass 25.11.2026 f): under that link, on treatment
  and region pages, a second jump in the next step's own heading words, "Hvis du selv vil vælge sygehus"
  (`RightsJump`, `#rettigheder`, 44 px target, `lg:hidden print:hidden`). The passes that added the note's paragraphs
  and the municipality list had pushed the next step 1,730 to 1,950 px under the figure at 375 (1,480 to 1,640 at 768),
  and nothing on the first screen said it was there. From 64rem the next step opens the side column on the first
  screen, so no link. Home keeps its order: its next step is about 1,100 px under the figure.
  Superseded in funnel pass 27.11.2026 a: home's answer has since gained the mixed-group sentence (25.11.2026 k), and
  its next step sits 1,152 to 1,444 px under the figure at 375 (1,724 to 2,016 px from the top, over two phone
  screens), with its other links under the list. Home's answer now prints the same `RightsJump` under its lines and
  before "Alle regioner, kortest først" (no moved block, same order), so every answer names the next step in one place.
  Funnel pass 27.11.2026 b: home's "Udvikling over tid i ..." and "Andre behandlinger i ..." follow that jump in the
  answer instead of the list (they sat 802 to 1,139 px under the figure at 375 and 686 to 899 px at 1440, off the first
  screen at every width). Order on home below 64rem: next step, history, other treatments (the result pages put
  history first; on home that pushed the jump off the 390 × 844 screen for 25 of 30 choices); from 64rem, where the
  jump is hidden, the same order as the result pages. Under the list stay only "Ventetid på ..., alle regioner" and the
  share button.
- **A year before, next to the answer** (funnel pass 23.11.2026 b): above that link, one muted line with the same
  place's figure for the same quarter a year earlier, "Et år før i regionen: 44 dage (2. kvartal 2025)" ("i hele landet"
  on treatment pages), figure in bold like the national line. The same quarter, never the previous one, so holiday
  quarters meet holiday quarters. No verb, arrow, colour or percentage: the publisher asks for caution on comparing over
  time, and that caution sits with the table the link opens. The figure is a row of that table.
  Home's answer prints the same line under the share within 30 days (funnel pass 23.11.2026 m): one answer, one set
  of lines, on every page that gives it.
- **Not chosen, and why:** a full-width band with the answer left and the list right (variant B) showed all five
  rows on the first desktop screen but left an empty half beside the list on inner pages, squeezed the answer to
  about 290 px at 768, and pushed the next step and the treatment links two screens down (T2, T6).

## Tokens

Light only (dark mode deferred, recorded in `ROUNDS.md`). Values live in `src/app/globals.css` `@theme`.

| Token | Value | Use |
|---|---|---|
| `paper` | `#f2f5f4` | page background, cool mineral (not cream, not Lønspænd blue) |
| `surface` | `#ffffff` | the result panel and inputs only |
| `ink` | `#16211e` | text, 14.9:1 on paper |
| `muted` | `#4e5c58` | secondary text, input borders, row source links, 6.6:1 on paper |
| `line` | `#cfd8d5` | hairlines |
| `spruce` | `#1e5b4f` | links, the chosen region's bar and rule, focus ring; 7.7:1 on white |
| `spruce-bar` | `#9cc3b7` | every other bar (one tint for all regions) |
| `spruce-tint` | `#cfe2dc` | quiet tints (rare) |

Type: one family, **Atkinson Hyperlegible Next**, weights 400 and 700, self-hosted by `next/font`. Six sizes only
(rem): `0.875` meta, `1` body and context lines, `1.125` lead and row figures, `1.375` H2, `1.75` H1, `2.25` the answer
figure only. Line height 1.5 body, 1.2 headings. Tabular figures for every number. Sentence case, no all-caps.
Running text max `50ch`; heads and footer small print `58ch`; headings `text-wrap: balance`.

Spacing: 4 px base (`4 8 12 16 24 32 48 64`). Sections 48 px apart, on every page including `/metode` (v2 r2). Inside
the side column the next-step block and the lists are 32 px apart: one column, one group, and the region-keeping
treatment links stay on the first 1440 × 900 screen (T6). On region pages those links carry their figure on the right,
body size and tabular, under one muted quarter line, and the list closes with its own source line (funnel pass k). Tap
targets at least 44 px, selects 48 px.
Gutters 12 px below 22.5rem, 16 px above, 24 px from 40rem.

Shape: radius 6 px on inputs and the result panel, 2 px on bars. **No shadows.** Hierarchy comes from space, size and
one hairline. The footer sits on paper with a hairline above; white `surface` is for panels and inputs only.

Motion: none. The bars used to animate `width`; they now change with the figure, instantly (v2 r2, `baseline-ui`,
`fixing-motion-performance`). Add motion only for a reader task, and then only `transform` or `opacity`.

Headings, four roles only: H1 (1.75rem bold); section heading (1.375rem bold: explanations and the next-step block,
also when it opens the side column); list heading (1rem bold ink: "Alle regioner, kortest først", "Udvikling ...");
navigation heading (1rem bold muted: "Regioner", "Andre behandlinger", "På denne side"). The context line above a figure
is 1rem normal muted, and the 404's lead-in to its list is a plain 1rem sentence, not a heading role.

## Components

- **Context line:** muted 1rem above the big figure: "{behandling}, {kvartal}" / "Hele landet, {kvartal}" /
  "{Region}, {kvartal}". Phones drop the part already in the select or H1 right above (screen readers hear it all).
- **Answer figure** (`AnswerFigure.tsx`): 2.25rem bold, the largest text on every page; under it one sentence at body
  size in ink that says what the number is ("gennemsnitlig ventetid for patienter bosat i ..., beregnet ud fra N
  forløb"; never a bare "N forløb", which reads as N people waiting). Only the figure and its sentence are
  `aria-live` (polite from the first render); the "Ældre tal" flag sits just outside. When no figure was published the
  slot keeps its height and says "Ikke offentliggjort" in muted 1.375rem, and the sentence says no mean was published.
- **National line:** "Hele landet: N dage (ud fra N forløb)" right under the answer whenever a region is the answer.
- **Ranked list ("the queue"):** heading "Alle regioner, kortest først", then one muted line "Efter hvor patienterne
  bor, ikke hvilket sygehus de blev behandlet på." (`ListBasis`, funnel pass 25.11.2026 c: the next step after the list
  says a patient may choose another region's hospital, so a row read as that region's hospitals), legend "Stregen på
  hver linje er hele landet.", one bar per region on one shared scale, the chosen region solid spruce with a 4 px spruce rule on the left,
  a 2 px national tick through every row. Region names are spruce links; row source links are muted and underlined.
- **Row meta:** "Oplyst {dato}" only when it differs from the source line's "Udgivet" date (owner decision,
  21.11.2026), or when the row is old: an old row keeps its date next to the flag even when it equals the source line;
  the "Sundhedsdatabanken" link on every row (accessible name "Kilde: Sundhedsdatabanken, tal for {region}");
  "Ældre tal" on its own line under an old row. The row date stays short ("11. sep. 2026") so date and link share a
  line at 320 px.
- **"Ældre tal" flag:** plain text, "Ældre tal:" in bold, the rest normal, 0.875rem ink. Never boxed. One flag under
  the big figure covers its national line and spread sentence; every list row and the history table carry their own.
  The static HTML judges it against the data's fetch date, the browser against today.
- **Own row on a region page:** the region's name is plain text with `aria-current="page"`, not a link to itself.
- **Source line:** under every figure block, hairline above, muted 0.875rem: publisher, dataset link, quarter,
  "Udgivet {dato}", planned next release while ahead.
- **Scope line:** under the H1 on every result page: "Gælder behandling på sygehus, ikke hos praktiserende
  speciallæger", the last words linking to the specialists explanation on the front page.
- **Next step ("Hvis du selv vil vælge sygehus"):** borger.dk (frit sygehusvalg) and Mit Sygehusvalg (expected wait
  per hospital) plus the patient-guidance line, directly after the result on home, treatment and region pages.
  Under the heading, before the links, the one rule a reader weighs the figure against (funnel pass 23.11.2026 c):
  "Er du henvist, og kan din region ikke udrede eller behandle dig inden for 30 dage, kan du vælge et privathospital,
  som regionerne har aftale med. Det hedder udvidet frit sygehusvalg. Fristen gælder dit eget forløb, ikke regionens
  gennemsnit." in body size, with a muted inline "Kilde: Sundheds- og Kirkeministeriet". The days come from
  `EXTENDED_CHOICE_DAYS` (constants, listed on `/metode`). A rule printed on the page carries its own source line, in
  the ministry's words, and says it is about the reader's course, so a mean over 30 days never reads as an entitlement.
  A rule that differs by treatment is printed per treatment (funnel pass 24.11.2026 e): børne- og ungdomspsykiatri's
  pages print its own deadlines instead of the 30 days ("Er dit barn henvist til børne- og ungdomspsykiatrien, gælder
  andre frister. ... inden for 1 måned ... inden for 2 måneder efter henvisningen ..."), from `CHILD_PSYCH_DEADLINES`
  with "Kilde: lov nr. 1762 af 29. december 2025". Home, whose treatment is the reader's choice, prints the rule of
  the treatment in the picker (`HomeExtendedChoiceRule`, funnel pass 24.11.2026 p): one rule, the chosen group's, as
  on its result pages. It no longer prints both: the child line for every choice put a rule that is not hers in front
  of a hernia reader and the 30 days first in front of a parent, and pushed the Mit Sygehusvalg link to the last pixel
  of a 1440 × 900 screen. A block on home that depends on the treatment follows the picker, never a list of every case.
  On treatment and region pages from 64rem the side column's copy leaves the sentence out (at 1440 × 900 it pushed the
  region page's other-treatment links below the first screen, T6) and the reading column prints it under the result
  note; home's side column keeps it. Before it, the right that needs no deadline (funnel pass 23.11.2026 i): "Når du
  er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region. Det
  hedder frit sygehusvalg. Bed din læge om at henvise dig til det sygehus, du vælger. Transporten betaler du som
  hovedregel selv.", muted "Kilde: Sundheds- og Kirkeministeriet og borger.dk". Printed wherever the 30-day rule is,
  directly above it. The page compares regions, so the next step says first that the reader may go to another
  region; no number, and nothing that reads as "go to the shortest region": the figures are by home region, not by
  hospital, and Mit Sygehusvalg has the hospitals' waits. On a treatment's own pages (treatment and region pages, both
  copies of the block) the Mit Sygehusvalg link is followed, in the same list item, by one muted text-sm line with the
  entry to search for there: "Søg der på »Kunstig hofte«.", "Søg der på fx »Lyskebrok« eller »Navlebrok«." (funnel pass
  23.11.2026 n). An outside tool without deep links gets the reader's next keystrokes, in its own words, not ours: our
  "Galdestensoperation" and "Brokoperation" find nothing there. One line at most in the 20rem side column; no line for
  groups that mix many treatments. On home the line follows the treatment picker (`HomeMsvSearchTerm`, which reads the
  tool's choice from `lib/home-choice.ts`): a reader who chose "Galdestensoperation" on home otherwise typed our name
  and found nothing (funnel pass 24.11.2026 l). It is not announced; nothing above it moves, and home's sticky side
  column still fits 1440 × 768 with the longest name. The Mit Sygehusvalg link reads "Forventet ventetid i uger på det
  enkelte sygehus: Mit Sygehusvalg" in every copy, and below 64rem (home and result pages) a second muted line follows
  it: "Tallene på Mit Sygehusvalg er sygehusenes egne forventninger, ikke afsluttet ventetid som her. Ventetid til
  behandling regnes også der fra endt udredning.", "sygehusenes egne forventninger" linked to the publisher's method
  page (MSV4). A link that sends the reader to other figures says how they differ from ours (unit, expected against
  realised, the start of the clock) before she compares them. From 64rem the 320 px side columns have no room for its
  four lines (T6's links on result pages, home's sticky column at 1440 × 768), so there the link's "i uger" carries it
  (funnel pass 25.11.2026 e). From 64rem the side column's nav follows the next step at its
  own 24 px rhythm, so T6's links stay on the first screen.
  The block's last line, "Spørg din læge eller regionens patientvejledning, hvis du er i tvivl om dine muligheder."
  (muted text-sm), names whom to ask wherever a region is known (funnel pass 24.11.2026 q): "Spørg din læge eller
  patientkontoret i Region Syddanmark, telefon 76 63 14 90, hvis ...", office linked to the region's page, phone a
  `tel:` link kept on one line, from `PATIENT_GUIDANCE`. A pointer to a person carries the number a reader dials, in the
  same sentence, not a separate contact card. Region Midtjylland adds its contact form and its conditional phone;
  Region Hovedstaden says "en på hvert hospital" and links Styrelsen for Patientsikkerhed's overview; with no region
  (treatment pages, home with "Hele landet") the words link that overview. Home follows the region picker
  (`HomePatientGuidance`). From 64rem treatment and region pages print the sentence in the reading column under the
  rules and leave it out of the side column, like the rules, so T6's links stay on the 1440 × 900 screen.
  From 64rem the reading column's copy of the rules and that sentence is one section with its own section heading,
  "Frit og udvidet frit sygehusvalg" (`ChoiceRulesSection`, 48 px above it like any section; funnel pass 25.11.2026
  d). Without it the two paragraphs followed "Hvilken region hører min kommune til?" as more of the note, and the
  heading outline put them under "Alle regioner, kortest først". The heading names the two rights the paragraphs
  define, in the words of the side column's borger.dk link, and never repeats the side column's "Hvis du selv vil
  vælge sygehus": a page's heading list holds no two headings with the same words. Below 64rem the section is hidden.
- **Selects:** native `<select>`, label above, hint below; a hint whose text changes reserves two lines, so nothing
  under the finger moves. A short fixed hint sits on the label's line, outside the `<label>` (the control's name is
  the label alone). Disabled until the script has started; hover darkens the border to ink. The treatment select's
  label line also carries "Mangler din behandling?", an in-page link to the block for treatments outside the ten
  groups; its 44 px target is an absolute `::after`, so the label line keeps its height (funnel pass 22.11.2026 g).
  The region select is followed by a closed native disclosure, "Hvilken region hører min kommune til?" (one 44 px
  line), that lists the 98 municipalities under their region from Danmarks Statistik: readers know their town, not
  always their region. Help that answers the picker's own question sits at the picker, closed, never as a block
  further down (funnel pass 23.11.2026). It closes again when a region is chosen: help that opens between a control
  and the answer it changes must not stay open over that answer (funnel pass 23.11.2026 l). Each region name in home's
  list is an inline button (`onPick`) that selects that region directly, closes the disclosure and moves focus to "Din
  region" (keeping focus out of `<body>` and bringing the select and new answer back into view when the reader scrolled
  down to Nordjylland or Syddanmark); when a region is already chosen, it sits first in bold without a button (`current`),
  and without JavaScript all five stay plain bold text so no dead buttons appear (funnel pass 25.11.2026 n). Treatment and region
  pages carry the same disclosure right under the result note, closed, because a search or a shared link lands there,
  not on home: there each region name links to the same treatment's page for that region, and a region page lists its
  own region first, bold, without a link. Help a reader needs to check that a page is hers goes on every page that
  answers, not only on the page with the pickers (funnel pass 24.11.2026 g). On a treatment page no region is chosen
  yet and the ranked list's region names are the picker, so the disclosure sits with them: in the answer panel under
  "Efter hvor patienterne bor", before the tick legend and the rows. Under the note it was 1,341 to 1,901 px under the
  figure, read only after all five rows (funnel pass 27.11.2026 c). Region pages, where a region is already chosen,
  keep it under the note.
- **Breadcrumb** on inner pages; phones show only the parent link, worded as a way back.
- **Side column / navigation lists:** the next-step block first (from 64rem), then "Andre behandlinger" and "Regioner"
  on both treatment and region pages (on region pages "Andre behandlinger i {region}", keeping the region; treatment
  pages moved to the same order in funnel pass 25.11.2026 o once their list carried national figures, lifting 8 of 9
  rows onto the 1440 × 900 first screen instead of behind five region links that duplicate the ranked list beside them).
  Both lists of other treatments carry a figure per row for the page's own scope: the region's on a region page, the
  country's on a treatment page (funnel pass 25.11.2026 j). A list of treatments is never names only. Directly below
  "Andre behandlinger" (after its source line, before "Regioner", inside the same column so the tablet 2-column grid
  stays balanced and 0 rows move off the 1440 × 900 screen) sits a closed native disclosure, "Mangler din behandling?"
  (`NotListedHelp`, one 44 px line, styled like `RegionHelp` and "Ældre kvartaler"): it shares home's `NotListedBox`
  explanation, keeps the page's region on the three closest-group links, renders the current page's own group as bold
  text with `aria-current="page"` instead of a self-link, works without JavaScript, and hides on paper while closed
  (funnel pass 28.11.2026 a). Help for an unlisted treatment goes on every page that lists treatments, not only home.

## Do

- Lead with an answer: "somatik" and "hele landet" are preselected, so the page is never empty.
- Put the reader's next step right after the evidence that prompts it.
- Say what a number is next to it, in the publisher's words ("behandling på sygehus", "bopælsregion").
- Keep peer values on one scale, in one row shape, with the same type role.
- Use a table for exact lookup (history), bars only for the one comparison that is faster to see (regions).
- The history reaches as far back as the data: the table shows the last eight quarters, and every older quarter with a
  figure follows in a closed native disclosure under it, "Ældre kvartaler: 1. kvartal 2020 til 2. kvartal 2024", styled
  like home's "Hvilken region hører min kommune til?" (one 44 px line, link look, no marker). Never print a period on
  `/metode` that no page shows. Oldest quarters with no figure in any column are cut, so a series that starts later
  gets no disclosure (funnel pass 23.11.2026 f). Where that cut happens, one muted line in the disclosure's place says
  where the figures start, as a fact from the file and never with a reason the publisher does not give: "Ingen ældre
  tal: Sundhedsdatastyrelsen har ikke offentliggjort tal for denne behandling før 3. kvartal 2024." `/metode`'s
  "Periode" and "Rækker" rows name the same group and quarter (funnel pass 23.11.2026 o).
- Keep links in the same tab; no icons or arrows on links.
- A printed page keeps its picture and drops what does nothing on paper (funnel pass 24.11.2026 n). Browsers print
  without backgrounds by default, so the bars and the national tick (`.bar-fill`, `.tick`) carry
  `print-color-adjust: exact`; panels and the page tint stay off. The share button, in-page jumps ("Udvikling over tid
  i ...", "Andre behandlinger i ..."), the header and breadcrumb navigation, home's links under the answer, "Mangler din
  behandling?", the link-only "Regioner" list and closed help disclosures (the municipality list and "Mangler din
  behandling?") carry `print:hidden` or hide while closed (`:not([open])`). Figures, their source lines, notes, the next step and the history always print, and so do the
  other-treatment figures (region and treatment pages) and an opened disclosure. A list row, a table row or an other-treatment row
  never splits across two sheets; a heading stays with what follows. A new control that does nothing on paper gets
  `print:hidden`; a new mark drawn as a background gets `print-color-adjust: exact`.
- Dates, quarters, figures with their unit and short quoted terms never split across lines: class `keep`, which is
  `nowrap` only from `20em` (an em media query, so the reader's own text size lets them wrap rather than scroll the
  page sideways). Data tables and long words may break as a last resort (`overflow-wrap: anywhere` on the history
  table and `/metode` cells); at default size they never do.
- A row that pairs a name with a figure (the ranked list, "Andre behandlinger i {region}") must wrap, never push the
  page sideways: the browser's text size at 150 % or more makes one long Danish word ("Galdestensoperation") plus
  "25 dage" wider than a phone. Under `20em` of screen (a phone with enlarged text) the side list stacks every row,
  name then figure, with a 12 px gap before the next name, and the stacked name's tap target is 44 CSS px, not
  `2.75rem`; from `20em` the row is as before and wraps only if the longest word and the figure cannot share a line
  (funnel pass 24.11.2026 k).
- A regional figure never stands without the country's: in "Andre behandlinger i {region}" each figure has
  "hele landet N dage" under it (muted `text-sm`, right-aligned, stacked under the figure below `20em`), the same
  words as the answer's "(hele landet 52 %)". The two lines fit the row's 44 px; do not add a row gap, which pushed a
  seventh link off the 1440 × 900 first screen (funnel pass 25.11.2026 b). On a treatment page the list's figures are
  already the country's, so a row has one figure and no "hele landet" line; the basis line says "i hele landet"
  (funnel pass 25.11.2026 j).
- Every page sets its own title; no page inherits a canonical or `og:url` it does not own (the 404 has none).
- A page with a visible breadcrumb carries the same trail as schema.org `BreadcrumbList` (`Breadcrumb` with `path`),
  in the crumbs' own words, every step a canonical address: a search result then names the page "Forside › Kunstig
  hofte › Region Syddanmark" where the engine shows a trail, not "speciale › kunstig-hofte". The way home's
  `#behandling=` hash stays on the page and never goes into markup; home and the 404 have no trail (funnel pass
  24.11.2026 j).
- Home carries schema.org `WebSite` (`websiteLd`, `@id` `/#website`, `publishingPrinciples` `/metode`, no `SearchAction`)
  and every treatment and region page carries schema.org `WebPage` (`resultPageLd`, linked via `isPartOf`) with its
  canonical URL, title, dated description, OG card (`primaryImageOfPage`), treatment group (`about`), region or country
  (`spatialCoverage`) and actual published quarter span (`publishedPeriod`, so børne- og ungdomspsykiatri states
  `2024-07-01/...`, never `2020-01-01/...`). Every page keeps Speciallægetjek as `publisher` and credits
  Sundhedsdatastyrelsen on `isBasedOn`, matching `/metode`'s `Dataset`. The 404 carries no JSON-LD (polish pass
  01.12.2026 a).
- Home with a choice in its address (a sent link, the breadcrumb's way home, a picker changed) carries the result
  page's own full title for that choice ("Ventetid på kunstig hofte i Region Nordjylland | Speciallægetjek",
  `choiceTitle` in `share.ts`), so the tab, a bookmark and the history entry say what is on the screen. A bare `/`
  keeps the home title: that is the one a search engine reads. The title names the choice, never the figure, which
  changes every quarter while a bookmark stays (funnel pass 24.11.2026 i).
- In-page anchors never change tool state: only a hash with `behandling` or `region` does.
- The way home from a result page keeps that page's choice: the breadcrumb's home link carries it in the hash
  (`homeHref`), and home reads the hash before paint, so no default figure flashes. Only the header logo and the 404
  link a bare `/` (funnel pass 23.11.2026 d).
- A detour to `/metode` keeps the choice too: every link to it carries the reader's choice in `/metode`'s hash (home's
  own hash, or a result page's choice from its path, `choiceToCarry`), and `/metode`'s "Forside" / "Til forsiden"
  links it back (`carriedHomeHref`, `CarriedHomeLink`); an in-page anchor there does not lose it. Without a choice, or
  with a hash that names no treatment, it stays a bare `/`. A hash that names no element must not let Next.js scroll:
  such links pass `scroll={false}` and the target page starts at its top before paint (funnel pass 25.11.2026 m). Every
  treatment in `/metode`'s "Behandlinger og officielle betegnelser" (`MethodGroupList`) also links directly to its
  result page (`/speciale/{slug}` in static HTML and without a region, `/speciale/{slug}/{region}` when `/metode`
  arrived with a carried place region via `carriedRegion`, kept after in-page jumps such as `#behandlinger`, with
  `prefetch={false}` and a 44 px padded hit area whose focus ring draws on the words): a reader who checks which
  official group covers her treatment never hits a dead end 2,600 to 3,976 px down the page (funnel pass 25.11.2026 p).
- An almost-right result-page address is read, not thrown away: the 404 names the page a `/speciale/...` path meant
  ("Mente du:" and the page's title as the link, `near-miss.ts`), after folding case, æ/ø/å, punctuation and the word
  "Region", and a municipality in the region slot names its region with the Danmarks Statistik source. Exact matches
  only, never a guess between two treatments; nothing redirects by itself. The links below wait for the path to be
  read (the `data-pending` guard), so the suggestion moves nothing (funnel pass 23.11.2026 e).
- Home's address is read with the same folding (`looseSlugs` into `parseHash`, funnel pass 24.11.2026 o): a choice in
  `/#behandling=...&region=...` that a message ended with a full stop, bracket or comma, that an email turned into
  `&amp;`, or that a hand names with "æ", "Region", a label or a municipality opens that choice, and the address bar is
  rewritten to the clean slugs. A value that names nothing still falls back for that field only. Any new address a
  reader can copy is read this loosely wherever it is read.

- A muted note is short paragraphs, one point each, never one block that grows with every qualifier: the result note
  (`ResultNote`) is the group gloss, a mixed group's mix sentence (`mix`), where and what, which courses and when the
  clock runs, which figures are our own calculations (`derived`, when the block prints the 30-day share and/or median,
  saying the waits are reproduced as published and that the 30-day share does not measure compliance with udvidet frit
  sygehusvalg; polish pass 30.11.2026 c), then the comparison caution with the `/metode` link, 8 px apart. Home's "Hvad
  betyder tallet?" carries the same derived-figure paragraph and ends with `<MethodLink>Sådan er tallene opgjort</MethodLink>`.
  No paragraph runs over 8 lines at 320 px; a new qualifier joins the paragraph it belongs to or becomes its own, never
  lengthens the longest. No headings, bullets or bold lead-ins inside it. Each pass had added a sentence to one paragraph,
  which reached 15 to 24 lines at 375 px, a block readers skim past with the qualifiers in it (funnel pass 25.11.2026 a).

## Do not

- No alarm colours (red, amber, green) for long waits; no ranking sentences that shame a region ("nummer X af Y").
- No eyebrows, numbered markers, middle-dot meta strings, badges or pills for ordinary metadata.
- No second visual identity: no dark mode toggle, no Inter, no gradients, no glass, no shadows.
- No custom dropdowns, wizards or "Vis" submit buttons for two fields.
- Do not repeat the answer in a second summary block at the same weight; the spread sentence follows the list in
  plain weight.

## Data honesty

- Never show a number that is not in `data/`. Missing is "Ikke offentliggjort", never 0, sorted last, no bar.
- A published 0 is "0 dage" with no bar.
- Every figure block has a `data-testid="source"` line; every figure carries `data-figure`.
- Old figures (quarter ended more than 200 days ago, computed in the browser) carry "Ældre tal" wherever they appear.
- Own calculations (the median on treatment pages) are labelled "Egne beregninger baseret på tal fra ...".
- No estimates, no "your expected wait", no hospital-level or practising-specialist figures until an allowed source
  exists (`docs/DATA.md`). Say where those figures live instead (sundhed.dk, Mit Sygehusvalg).
- Constants not in the data live in `src/lib/constants.ts` with source URL and verified date. A date the publisher
  plans and publishes itself is read from the publisher with the data, not kept by hand: the next edition comes from
  Sundhedsdatabankens udgivelseskalender (`nextRelease` in `data/manifest.json`), and `/metode`'s source table prints
  it with the calendar link and the check time, or "Ingen planlagt dato fundet". A hand-kept date went stale with the
  edition it named and silenced the source lines' cue on every page (funnel pass 24.11, a).
- Treatment and region pages' meta and share descriptions carry the page's own answer from `data/`, dated by its
  quarter in the same sentence (a cached preview stays true after the next release): region pages "N dage i
  gennemsnit, hele landet N dage", treatment pages "hele landet N dage, regionerne fra N til N dage". "(ældre tal)"
  after the quarter when the static page already carries the flag. A missing figure is left out, never written as 0;
  with none at all the old wording stays (funnel pass 22.11, d). The generic `/og.png` (home, `/metode`, the 404) keeps
  no figures; result pages have their own card since funnel pass 24.11 h, below.
- "Send tallene til en anden" sends a result page's own address with that page's description as text (`pageMeta`,
  one function for both), so the message and its preview carry the figure and quarter. From home it sends the result
  page for the current choice, never home's hash, whose preview is the generic front page. One quiet text button
  after the list, before the source line; the system share sheet where there is one, else copy, with the outcome in
  the button's own label so nothing moves; hidden without JavaScript. The site sends and counts nothing (funnel pass
  23.11, g).
- Every treatment and region page with a figure has its own preview image, `/og/{behandling}.png` and
  `/og/{behandling}/{region}.png` (`og-card.ts`, built at export): the generic card's frame, then treatment, place and
  quarter in one muted line (the quarter never splits), the figure at 120 px, the answer block's sentence ("gennemsnitlig
  ventetid fra endt udredning til behandling for patienter bosat i regionen"), "Hele landet: N dage" (treatment cards
  "Regionerne: fra N til N dage"), "Ældre tal: ..." when the static page carries the flag, and "Kilde:
  Sundhedsdatastyrelsen". iMessage and WhatsApp show a shared link as image and title, mostly without the description,
  so the figure the description carried never reached the person it was sent to. Dated by its quarter like the
  description, so a cached preview stays true. Ink only, no bars, no colour for long waits; the alt text is the card as
  one sentence. A page without a figure keeps `/og.png`, never a 0 (funnel pass 24.11, h).
- Home with a region chosen lists "Andre behandlinger i {region}" under "Udvikling over tid i {region}" (in the
  answer before the list since funnel pass 27.11.2026 b), linking the
  region page's side list (`#andre-behandlinger`), which carries every other treatment's figure for that region and
  quarter. Same words as the region page's own jump. With "Hele landet" it reads "Andre behandlinger i hele landet"
  and links the treatment page's list (`/speciale/{gruppe}#andre-behandlinger`), which carries the country's figures
  since funnel pass 25.11 j (funnel pass 25.11, l; until then there was no link, the list being names only). A link,
  not a second list on home: the figures and their source line stay in one place (funnel pass 23.11, h).
- Say what the clock measures in the publisher's definition, at the figure: the sentence under every answer figure
  reads "gennemsnitlig ventetid fra endt udredning til behandling for ...", the result note says "tiden fra henvisning
  til endt udredning er ikke med", and home's "Hvad betyder tallet?" and `/metode` give the rest (the start for a
  patient assessed elsewhere, the periods taken out, the 730-day cut, planned and publicly paid courses only), with
  the publisher's own sentence quoted on `/metode`. The definition sentences are read with the data
  (`definition` in `data/manifest.json`, from the Excel file's "Dokumentation" text box) and `data:check` asserts
  their key words, so a reworded definition stops the refresh instead of leaving the copy behind (funnel pass 24.11, b).
- Say which courses the figure counts wherever the figure is explained: the result note on every treatment and region
  page and home's "Hvad betyder tallet?" both read "Tallet gælder planlagte, ikke akutte forløb, som det offentlige
  betaler. Forløb med mere end 2 års ventetid er ikke med." (`CountedCourses`), right after "ikke en forventning til,
  hvor længe du skal vente". The rule above promised home gave "the 730-day cut, planned and publicly paid courses
  only"; until funnel pass 24.11 r only `/metode` did. The publisher's words, no gloss (no "sundhedsforsikring", no
  example of an acute course): the two sentences rest on `definition.planned` and `definition.scope`, which `data:check`
  asserts (funnel pass 24.11, r).
- "Closest group" advice names the narrowest group on the list that holds the reader's treatment, never a wider one:
  "Hvis din behandling ikke står på listen" names "Operationer på knogler, muskler og led" first for an operation on
  bones, muscles or joints ("for eksempel i ryg, skulder, hånd, hofte, knæ eller fod", each a word from one of chapter
  KN's eight subchapters, `MUSCULOSKELETAL_REGIONS`), then "Alle operationer" for other operations, then somatik, with
  "Kilde: Sundhedsdatastyrelsens klassifikation af operationer". It said "Alle operationer" was closest for every
  operation, so a shoulder or back reader was sent to the mean of all surgery past a group on the list that holds hers
  (funnel pass 24.11, s).
- A figure that is a mean over many kinds of courses says so where it is explained, on its own pages too: the result
  note of the five mixed groups (any sheet but "Data - kirurgi (grp)") opens, after the group gloss, with "Tallet er et
  gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling."; the three somatic
  mixes then link the five groups with their own figures, in picker names and with the page's region. Inline links in
  the muted note, no new block, no claim of which group holds which (funnel pass 24.11, t).
  Home says it too, inside the answer card under "Et år før", because home's default answer is the somatic mix: same
  words and links (the chosen region kept, no prefetch), muted text-base, none for the five single operation groups
  (funnel pass 25.11, k). A qualifier that changes what the figure is belongs where the figure is read, on every page
  that prints it, not only in a block further down.
- A figure the publisher itself names as wrong says so at the figure: in the history tables, the region cells of the
  quarters Sundhedsdatastyrelsen names after a new patient record system (Region Syddanmark 4. kvartal 2021 and 2022,
  Region Nordjylland 2.-4. kvartal 2022) carry "Påvirket af fejl" on a muted line under the figure, and the table is
  followed by "Påvirket af fejl:" and the publisher's sentence quoted. Words, never a symbol or a numbered marker; the
  figure stays (it is published); the national column is not marked because the publisher does not mark it. The notes
  are read with the data (`registrationNotes` in `data/manifest.json`), never a constant (funnel pass 24.11, c).
- A caveat the publisher gives for unnamed quarters is quoted once where those quarters are, and marks no cell: the
  COVID-19 sentence ("ventetiden i flere af kvartalerne kan være påvirket af sygehusenes prioritering af COVID-19")
  follows the older table inside "Ældre kvartaler", led by bold "Covid-19:", like "Påvirket af fejl:". The eight newest
  quarters (from 3. kvartal 2024) do not carry it, the closed page does not grow, and no figure is called high or low
  because of it. Read with the data (`covidNote`), never a constant (funnel pass 24.11, d).

## Reject generated-design reflexes

A page fails review if it shows any of these:

1. A centred hero with a tagline, then a card grid.
2. Metric cards or KPI tiles (one box per number) instead of one composed answer and one list.
3. Cards inside cards, or borders used to fix weak hierarchy.
4. A badge or pill for ordinary metadata (dates, sources, "din region").
5. Decorative or redundant charts; a legend where a direct label fits; colour without meaning.
6. Bars that do not share one scale, or a coloured bar per region.
7. Two identical blocks side by side (two cards with the same silhouette for different questions).
8. A summary, conclusion or "key takeaway" block that repeats the figure.
9. Gradients, glows, glass, ornamental shadows, stock photos.
10. Tiny muted running text; inconsistent peer values; misaligned baselines.
11. A narrow table floating in a wide empty column, or an empty column next to content (an empty rail).
12. Setup (masthead, long intro, hints) filling the first phone screen while the answer waits below.
13. The next step (where to go, what you may do) buried after the explanation or missing on pages search engines land
    on.

## Named anti-patterns from earlier rounds

Recurring critic complaints, now rules:

| Name | Rule | Since |
|---|---|---|
| Second figure | Only the answer figure is 2.25rem; H1 1.75rem at all widths | round 1 |
| Split bar | The national tick is one straight line; white only where it crosses the solid bar | round 2 |
| Spruce soup | Spruce in a list means "region link" only; row source links are muted | round 2 |
| Echo heading | A panel heading above the figure is a muted context line, not a bold H2 repeating the picker | round 1 |
| Quarter three times | The quarter is printed in the context line and the source line, not in the lead | round 2 |
| Dead end | Every result page ends with a next step and navigation, never with the evidence alone | v2 round 1 |
| Hidden scope | The scope line sits under the H1 on every result page | v2 round 1 |
| Region dropped | Links from a region page to another treatment keep the region | v2 round 1 |
| Anchor reset | An in-page link (`#speciallaeger`, skip link) must never reset the reader's choices | v2 round 2 |
| Boxed flag | Metadata flags ("Ældre tal") are bold-led plain text, never a bordered box | v2 round 2 |
| Nowrap overflow | Keep-together text uses `keep` (em-gated), never a bare `whitespace-nowrap` on content | v2 round 2 |
| Inherited canonical | Canonical and `og:url` are set per page; the layout sets neither | v2 round 2 |
| Self link | The current region or page is text with `aria-current`, not a link to itself | v2 round 2 |
| Ring on the hit box | Padded hit areas draw their focus ring on the words (`group-focus-visible`), not around the box | v2 round 2 |
| Page-only next step | A line that depends on the treatment follows home's picker too (via `lib/home-choice.ts`), instead of being left off home because "the treatment changes": home is where T1 and T2 start | funnel pass 24.11.2026 l |
| Lead that the page contradicts | A summary sentence ("Alle tal ... fra én officiel kilde. Intet er ... afrundet") names its exceptions or is scoped to what it is true for; `/metode` said it above a 30-day share "afrundet til hele procent", a median of our own and fixed values from other sources | funnel pass 24.11.2026 m |
| Next step out of sight | When the reading column puts more than about two phone screens between the answer and the next step, the answer names it with one in-page jump in the heading's words, as it names the history; never a second copy of the block | funnel pass 25.11.2026 f |
| Unwrappable figure row | A name-and-figure row is `flex-wrap` (or stacks under `20em`); a `shrink-0` figure in a row that cannot wrap pushed all 50 region pages 147 px sideways at 200 % text | funnel pass 24.11.2026 k |

## How to check a change

1. Walk the affected `TASKS.md` tasks on shots at 375, 768 and 1440 (`node scripts/round-shots.mjs <round> <tag>
   <port>`, first viewport in `-fold.png`).
2. No horizontal overflow, no tap target under 44 px, nothing moves when a select changes (`tests/e2e/round1.spec.ts`).
   Also at 150 % and 200 % browser text on every page at phone widths (`Page.setFontSizes` over CDP,
   `tests/e2e/large-text.spec.ts`), not a CSS override: em media queries follow only the real setting. Measure
   overflow as `scrollWidth - clientWidth`, never against `window.innerWidth`: on a phone (and in the mobile e2e
   project) innerWidth grows with overflowing content, so that check can never fail.
3. Lighthouse on `/` at 0.9 or higher in every category (SEO is 0.66 on preview hosts because of the deliberate
   `noindex`; measure with `NEXT_PUBLIC_SITE_URL` set).
4. Lint, typecheck, unit tests, `data:check`, build, e2e.

## Funnel navigation rule (25.11.2026 g)

A closest-group link in home's missing-treatment explanation changes the treatment, not the chosen region. All three
links follow the existing home-region store and point at that group's regional result. With "Hele landet", before
hydration and without JavaScript, they remain national links. No new text or visual treatment. Like `GroupMix` and
every other choice-dependent `<Link>` on home, they pass `noPrefetch` (`prefetch={false}`): scrolling down to
`#ikke-paa-listen` or tapping "Mangler din behandling?" must never send the chosen region to the server in a background
prefetch request (polish pass 30.11.2026 a).

Anti-pattern: **regional choice lost at the fallback** (and **prefetched home choice**). Help for an unlisted treatment
must not silently replace a region's answer with the country's, and no link on `/` built from the reader's choice may
prefetch to the server. Check all three groups against five regions, a hash change, national reset, and full-page scroll
network requests.
