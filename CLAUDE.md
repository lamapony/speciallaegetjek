# Speciallægetjek: notes for agents

- Static Next.js export (`out/`), no server code. Data: `npm run data` → `data/*.json` (committed) →
  `npm run data:build` → `public/data/waits.json` (imported at build time).
- Only sources marked "used" in `docs/DATA.md` may be fetched. All URLs live in `config/sources.json`.
- Never show a number that is not in `data/`. Missing = "Ikke offentliggjort", never 0. Every figure block has a
  `data-testid="source"` line; figures carry `data-figure`.
- Constants not in the data go in `src/lib/constants.ts` with source URL and verified date.

## taste

- Before any UI change read `docs/redesign/DESIGN.md` (the design system), `docs/redesign/TASKS.md` (reader tasks the critic walks) and `docs/redesign/INVENTORY.md` (nothing may be dropped). Redesign v2 (21.11.2026).

- Calm public-information tone, closer to borger.dk than to a consumer app. Plain Danish, sentence case, no exclamation marks.
- No alarm colours for long waits: all bars share one spruce tint; only the user's own region is solid.
- Accent spruce `#1e5b4f` on cool mineral paper `#f2f5f4` (deliberately not Lønspænd's blue, not cream + terracotta).
- One typeface, Atkinson Hyperlegible Next: legibility over fashion for a health audience.
- Wordmark: "Speciallægetjek" in bold plus the approved Recraft mark (direction A, three-bar queue, 18.11.2026) from `src/components/Mark.tsx`; never redraw it or use the outlined wordmark in the live header.
- Native `<select>` over custom dropdowns: phone pickers, accessibility, 48 px targets.
- Lead with the answer: a treatment and "hele landet" are preselected so the page is never empty.
- Say what the number is in one sentence next to it ("patienter bosat i ..."), and link to the publisher rather than paraphrasing rules.
- No numbered markers, no eyebrows, no middle-dot meta strings, no arrows appended to links, no shadows.
- Desktop: one reading column max 44rem with the selects side by side above the answer, and a 20rem side column on the right that opens with "Hvis du selv vil vælge sygehus" (v2 round 1, replaces the sticky left control rail: it was empty below the selects).
- The answer comes first as one big figure (text-3xl) with a one-line explanation under it; the ranked list follows.
- Row metadata (date, source link) is small and muted; the chosen region is marked by a spruce rule on the left, not a filled box.
- Treatment and region pages get a side column (next step, then other treatments and regions) instead of an empty right half at 1440 px; on region pages the other-treatment links keep the region (v2 round 1).
- Running text max 50ch (about 74 characters in Atkinson; 58ch ran to 86); heads and footer small print keep 58ch; headings use text-wrap: balance (round 3).
- The user's region is not remembered across pages: that would need storage, and the tool stores nothing.
- Describe the data in the publisher's words: "behandling på sygehus", never narrowed to "offentlige sygehuse".
- No "nummer X af Y" rank sentences: the list order says enough, and PRODUCT.md rules out rankings that shame a region.
- Region names in lists are ordinary spruce, underlined links, so they read as links without relying on weight.
- Old figures carry the "Ældre tal" flag wherever they appear: list rows, the big answer figure and the history table.
- Screen readers hear only the answer figure when a picker changes, not the whole list.
- The answer figure (2.25rem) is the largest text on every page; H1 is 1.75rem at all widths (round 1).
- Panel headings above an answer figure are one muted 1rem context line, not a bold H2 that repeats the picker.
- Inner pages carry a breadcrumb (after NHS My Planned Care, see `docs/redesign/REFERENCE.md`); phones show only the parent link.
- The national tick is one straight 2 px line through every row: ink on light bars, white only where it crosses the solid own-region fill, ink stubs kept, so no bar looks split (round 2).
- The 404 is left aligned like every other page and links to all treatment pages.
- Spruce in a list means "region link" only: row source links are muted ink, still underlined (round 2).
- The list has one name on every screen, "Alle regioner, kortest først"; the national figure has one sentence, "for patienter i hele landet".
- Static pages say "valgt region", never "din region": they do not know where the reader lives (round 2).
- The national comparison sits with the answer figure, not in the list legend, whenever a region is the answer.
- Summary sentences that repeat the bars (the spread) come after the list in plain weight; the big figure is the only number read first.
- The quarter is printed once above the figure (the context line), not again in the lead.
- Multi-column link lists (404, `/metode` contents) read top to bottom (CSS columns), never across rows; the rail lists sit side by side from 48rem (round 2).
- External links open in the same tab: a silent new tab breaks Back for older readers (GOV.UK and NHS practice); no icon or arrow (round 3).
- Forced colours keep the list's picture: bars as CanvasText outlines, the chosen region solid, the tick in Highlight, Canvas where it crosses the solid bar (round 3).
- Plain Danish on `/metode`: quarters written out, times in Danish time, Danish »…« quotes, no pipeline words (round 3).
- Dates, quarters and quoted terms never split across lines (round 3).
- Below 22.5rem gutters and panel padding are 12 px, so a row's date and source link share one line at 320 (round 3).
- A list row prints "Oplyst {dato}" only when it differs from the source line's "Udgivet" date; old rows keep their date with "Ældre tal" on its own line below; the Sundhedsdatabanken link stays on every row (Dima, 21.11.2026).
- Every result page says its scope under the H1: "Gælder behandling på sygehus, ikke hos praktiserende speciallæger", linking to the explanation on the front page; the name invites the eye-specialist question (v2 round 1).
- The next step ("Hvis du selv vil vælge sygehus": borger.dk, Mit Sygehusvalg) follows the result on every result page, never only after the explanations (v2 round 1).
- The region page has two figure blocks, each with its own source line: figure and all regions, then the history (v2 round 1; round 2's single block put the source line about 1,190 px below the figure on phones).
- "Ældre tal" is plain text led by bold "Ældre tal:", never a bordered box; one flag under the big figure covers its national line and spread (v2 round 2).
- Keep-together text (dates, quarters, "N dage", short quoted terms) uses the `keep` class, nowrap only from 20em, so the reader's own larger text wraps instead of scrolling the page sideways (v2 round 2).
- In-page links on home (`#speciallaeger`, the skip link) never reset the reader's choices; the selects are disabled until the script runs (v2 round 2).
- On region pages below 64rem one link under the result, "Andre behandlinger i {region}", jumps to the region-keeping treatment list (v2 round 2).
- `/metode` uses the same grid as every page: reading column left, contents as the 20rem side column right, plus a breadcrumb (v2 round 2).
- No motion: the bars change with the figure, instantly (v2 round 2).
- The history shows every quarter the data has: eight in the table, the older ones behind a closed "Ældre kvartaler" disclosure; `/metode` never names a period no page shows (funnel pass 23.11.2026 f).
- Treatment and region pages share one note under the result (`ResultNote`): bopælsregion not hospital, completed wait not the reader's expected wait, the publisher's caution on comparing regions, and a link to `/metode`; a search lands on the region page, so it may never carry less (funnel pass, 21.11.2026).
- The caution on comparing regions says what varies, in the publisher's words: the mean includes "forløb med 0 dages ventetid, typisk patienter, der udredes og begynder behandling samme dag", and the regions register those differently (funnel pass, 22.11.2026).
- The count next to a figure says what it is, "beregnet ud fra N forløb" (national line "ud fra N forløb"): a bare "761 forløb" after a wait reads as 761 people waiting; it is the publisher's »Antal forløb i alt«, the courses the mean is taken over (funnel pass, 22.11.2026).
- Treatment and region pages' search and share descriptions carry the page's own answer, dated by its quarter in the same sentence ("53 dage i gennemsnit, hele landet 41 dage"; "hele landet 41 dage, regionerne fra 20 til 53 dage"): a promise of "ventetid ... og hele landet" without the number made the reader open the page to learn it; a missing figure is left out, never 0 (funnel pass, 22.11.2026).
- Treatment pages carry the national history ("Udvikling i hele landet", own source line, after the next step on phones), and home with "Hele landet" links to it as home with a region links to the region page: the country's trend was only a region table's second column (funnel pass, 22.11.2026).
- A reader whose treatment is not one of the ten groups gets an answer at the picker: "Mangler din behandling?" on the treatment label's line leads to a home block that names the closest group ("Alle operationer", else "Alle behandlinger på sygehus (somatik)"), says a group mean is not the wait for one treatment, and links Mit Sygehusvalg for the one treatment; the publisher has no more groups to add (funnel pass, 22.11.2026).
- The answer names the history: under the national figure (treatment pages) or the national line (region pages), "Udvikling over tid i {region}" (or "i hele landet") jumps to the table at every width, and home's links with those words land on the table, not the page top: the history sat 1.5 to 2.2 screens down with nothing on the first screen saying it was there (funnel pass, 22.11.2026).
- On region pages every link in "Andre behandlinger i {region}" carries that treatment's figure for the same region and quarter, right of the link in body size, with the quarter printed once in a muted line under the heading, one "Ældre tal" flag for the list and its own source line: comparing two treatments where you live took one page load per figure (funnel pass, 22.11.2026 k). Treatment pages keep plain links: their list is navigation, not a comparison.
- Home's region select is followed by a closed disclosure, "Hvilken region hører min kommune til?", listing the 98 municipalities under their region (Danmarks Statistik NUTS, a constant in `constants.ts` with source and date, Christiansø left out): the picker asked for a region while a reader knows her town, and a border municipality (Odsherred, Hedensted, Mariagerfjord) is a guess for anyone. Closed it is one 44 px line; opening it moves nothing above it (funnel pass, 23.11.2026).
- Treatment and region pages print, between the national comparison and "Udvikling over tid", the same place's figure for the same quarter a year before ("Et år før i regionen: 44 dage (2. kvartal 2025)"): T3's "is it getting longer here?" took reading eight table rows two screens down. Same quarter, not the previous one; a plain figure, no "steget"/"faldet", no arrow or colour, since the publisher's caution on comparing over time stays with the table (funnel pass, 23.11.2026 b).
- The next step states the rule before its links: "Er du henvist, og kan din region ikke udrede eller behandle dig inden for 30 dage, kan du vælge et privathospital, som regionerne har aftale med. Det hedder udvidet frit sygehusvalg. Fristen gælder dit eget forløb, ikke regionens gennemsnit.", with "Kilde: Sundheds- og Kirkeministeriet" (skim.dk; borger.dk still describes the 2-month period that ended 31.12.2024). The 30 is `EXTENDED_CHOICE_DAYS` in `constants.ts`. T2's reader saw 53 or 65 days and a link, and had to leave the page to learn there is a 30-day right. On result pages from 64rem the sentence sits under the result note, not in the side column, so T6's links stay on the first screen (funnel pass, 23.11.2026 c).
- The breadcrumb's way home from a treatment or region page carries that page's choice in the hash (`/#behandling=kunstig-hofte`, plus `&region=` on region pages; `homeHref` in `url-state.ts`): a reader who landed from a search and tapped "Til forsiden" got the defaults and had to pick her treatment again. Home reads the hash in a layout effect, because a client-side navigation skips the pending guard and the default figure painted for a frame. The header logo, the 404 and `/metode` stay a bare `/`, a fresh start (funnel pass, 23.11.2026 d).
- The 404 reads an almost-right result address instead of dropping it: `/speciale/kunstig-hofte/syddanmark.` (the full stop an SMS or post can add), `/speciale/brok/Region-Sjælland` and `/speciale/kunstig-hofte/aalborg` get "Mente du:" and one link to the page they meant (`nearMiss` in `near-miss.ts`; a town names its region from home's municipality list, with source). Exact matches after folding only, no fuzzy guess, no automatic redirect; the links under it wait for the path to be read so nothing shifts (funnel pass, 23.11.2026 e).
- Every answer block ends, before its source line, with one text button, "Send tallene til en anden": the system share sheet (else copy, "Linket er kopieret" in the button's own label for 4 s) with the result page's own address and its meta description as text, from `pageMeta` (`src/lib/share.ts`, which the page metadata uses too). Home sends the result page for its current choice, not `/#behandling=...`: a hash link previews as the generic front page with no figure. The reader shares; the site sends, counts and stores nothing; hidden without JavaScript via `data-js-only` (funnel pass 23.11.2026 g).
- Home with a region chosen links "Andre behandlinger i {region}" (under "Udvikling over tid i {region}", before "Send tallene til en anden") to the region page's side list, `#andre-behandlinger`, where every other treatment carries its figure for the region and quarter: on home each second figure cost one select change. A link, not a second list on home, so the figures keep one source line; no link with "Hele landet", whose treatment-page list has no figures (funnel pass 23.11.2026 h).
- The next step says, before the 30-day rule and wherever it is printed, that a referred patient may choose another region's hospital: "Når du er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region. Det hedder frit sygehusvalg. Bed din læge om at henvise dig til det sygehus, du vælger. Transporten betaler du som hovedregel selv.", with "Kilde: Sundheds- og Kirkeministeriet og borger.dk" (`FreeChoiceRule`). T2's reader compares five regions and asks whether another would be shorter; the page named only the private-hospital right after 30 days, never that he may go to another region's hospital now. "Regionernes sygehuse", not "offentlige sygehuse" (the review-fixes guard); "som udgangspunkt" for the exceptions borger.dk lists; no number, and no "choose the shortest region": the figures are by home region, not hospital (funnel pass 23.11.2026 i).
