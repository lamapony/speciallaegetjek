# Speciallægetjek: reader tasks

Who opens the tool, what they must decide or understand, and how fast. The critic walks these tasks on the Playwright
shots (`.orchestra/shots/<round>/<tag>/`, full page and `-fold` = first viewport only) and on a live build. A round
passes on these walks, not on a beauty score.

Written 21.11.2026 for redesign v2 round 1, from `PRODUCT.md` ("How long do people where I live wait for this treatment,
compared with the rest of the country, and where do I look next?"), the inventory and the data that exists
(`docs/DATA.md`: realised mean wait by home region, 10 treatment groups, latest quarter plus history; no hospital or
practising-specialist figures).

Time boxes assume a phone at 375 × 812 unless the task says otherwise. "Viewport" means the first screen without
scrolling. Each task names its **executive path** (what must be readable without opening anything) and its **audit
path** (what must stay one step away).

## T1. Referred for a hip: my region against the country (home, phone)

- **Who:** Hanne, 67, Aalborg. Her GP has referred her for a new hip. Her daughter sent her the link.
- **Must decide:** whether the wait where she lives is roughly normal, or clearly longer than elsewhere, before she
  talks to the hospital or her GP.
- **Walk:** open `/`, choose "Kunstig hofte" and "Region Nordjylland", read the figure and the national figure. If
  she knows only "Aalborg", "Hvilken region hører min kommune til?" under the region select names her region
  without leaving the picker (funnel pass 23.11.2026); tapping "Region Nordjylland" directly in that list selects it,
  closes the list and returns focus and view to "Din region" and the new figure (1 tap, instead of scrolling 400 to
  612 px back up to the select; funnel pass 25.11.2026 n), and picking in the select still closes the list too
  (funnel pass 23.11.2026 l). If she already has a region chosen and reopens the list, her chosen region sits first in
  bold and the other four switch in one tap. If her daughter sent the region page
  itself, the same list sits under the result note there, with Region Nordjylland first, so she can check that
  Aalborg is in it; a reader in Hedensted sent Region Syddanmark's page finds her town under Region Midtjylland and
  taps through to the same treatment there (funnel pass 24.11.2026 g). If the link her daughter pasted picked up the message's full
  stop (`.../nordjylland.`), the 404 says "Mente du:" and links the page she was sent (funnel pass 23.11.2026 e).
  If what she pasted was home's address from her own bar (`/#behandling=kunstig-hofte&region=nordjylland.`), home
  opens on kunstig hofte and Region Nordjylland, not silently on "Hele landet" (funnel pass 24.11.2026 o).
  The daughter's side of the walk: after the answer she taps "Send tallene til en anden" and sends the region page,
  whose message and preview carry the figure and the quarter (funnel pass 23.11.2026 g). In iMessage or WhatsApp, which
  show the link as its image and title, the image is that page's own card: "53 dage", Hele landet, the quarter and
  the source, not the site's generic question (funnel pass 24.11.2026 h). If Hanne prints the page to take to her
  GP, the paper keeps the bars with the national line through them, which the legend "Stregen på hver linje er hele
  landet." refers to, and leaves out the share button, the jumps and the menus that do nothing on paper (funnel pass
  24.11.2026 n).
- **Time box:** 30 seconds, two choices, no more than one short scroll after the second choice.
- **Executive path:** her region's figure, what it is (mean, patients living in the region, quarter, and that it runs
  "fra endt udredning til behandling", so the examinations after her referral come on top: funnel pass 24.11.2026 b;
  and, in the note under the result, that it counts planned, non-acute courses the public pays for and leaves out
  waits over two years: funnel pass 24.11.2026 r; on a phone that note reads as short paragraphs, one point each, not
  one grey block of up to 24 lines: funnel pass 25.11.2026 a),
  the national
  figure next to it, and how many of the region's courses waited at most 30 days, with the country's share in brackets
  ("Højst 30 dages ventetid: 36 % af forløbene (hele landet 52 %)", funnel pass 23.11.2026 k): a mean of 53 days does
  not say whether most waited a month or a few waited a year.
- **Audit path:** the source line (publisher, dataset link, quarter, published date), "Hvad betyder tallet?".

## T2. Would another region be shorter? (home or treatment page, phone or desktop)

- **Who:** Peter, 54, Næstved, waiting for a knee operation. He has heard about "frit sygehusvalg".
- **Must decide:** whether it is worth looking at hospitals outside his region, and where to look next.
- **Walk:** from the answer, read all five regions in order, see where his region sits, then find the official place
  for hospital-level waits and the rules for choosing a hospital (Mit Sygehusvalg, borger.dk).
- **Time box:** 45 seconds from the answer to the right outside link, without reading the whole page.
- **Executive path:** under the answer, the share of his region's courses that waited at most 30 days, next to the
  country's (funnel pass 23.11.2026 k), then the ranked list on one scale with his region marked, under a line that
  says a row is where the patients live, not which hospital treated them, so "Region Nordjylland 20 dage" is not read
  as the wait at Nordjylland's hospitals right before the next step tells him he may choose one (funnel pass
  25.11.2026 c), then a visible "where to look next" that
  states the 30-day rule for udvidet frit sygehusvalg and that it is about his own course, not the mean (funnel pass
  23.11.2026 c), and before it, that a referred patient may choose the regions' hospitals anywhere in the country,
  in another region too, by asking his doctor for the referral (frit sygehusvalg, funnel pass 23.11.2026 i). Under the
  Mit Sygehusvalg link, the treatment's own pages name what to type in its search, in its words ("Søg der på fx
  »Lyskebrok« eller »Navlebrok«."): Mit Sygehusvalg has no link per treatment, and our "Brokoperation" or
  "Galdestensoperation" finds nothing there (funnel pass 23.11.2026 n). On home the same line follows the treatment
  picker, so Peter, who chose "Brokoperation" there, reads "Søg der på fx »Lyskebrok« eller »Navlebrok«." under the
  link too (funnel pass 24.11.2026 l). Before he taps, the link says Mit Sygehusvalg's waits are in weeks, and on a phone
  the line under it says they are the hospitals' own expectations, not realised waits like the "53 dage" he just read,
  and that its "ventetid til behandling" starts, like ours, at the end of the examinations, so he does not set 53
  against "8" or read weeks as days (funnel pass 25.11.2026 e). A parent on børne- og ungdomspsykiatri's
  pages reads that group's own rule, not the 30 days: since 1 January 2026 the examinations must begin within 1 month
  and treatment within 2 months of the referral, else the family may choose a private hospital (lov nr. 1762 af 29.
  december 2025, funnel pass 24.11.2026 e). On home the rule follows the picker: the parent who chose børne- og
  ungdomspsykiatri reads that rule in place of the 30 days, and Peter, who chose "Brokoperation", reads only the 30 days,
  with the Mit Sygehusvalg link well inside a 1440 × 900 screen (funnel pass 24.11.2026 p).
  If Peter is in doubt about his rights, the last line names Region Sjælland's patientvejledning with its phone,
  "telefon 70 15 50 01", one tap on a phone, and links its page; on Region Midtjylland's pages the contact form and the
  phone for readers without MitID; on home it follows his region picker (funnel pass 24.11.2026 q).
  On a desktop the rules and that line sit in the reading column under the result note (the side column keeps the two
  links), under their own heading "Frit og udvidet frit sygehusvalg", so Peter scanning down finds them as a section,
  not as more of the grey note, and a screen reader's heading list has them (funnel pass 25.11.2026 d).
  On a phone or tablet, the answer's first screen names the next step: "Hvis du selv vil vælge sygehus" under
  "Udvikling over tid" jumps to it, so Peter does not scroll 1,700 to 1,950 px past the list, the note and the
  municipality list hoping something follows (funnel pass 25.11.2026 f). On home, where he chose "Brokoperation" and
  Region Sjælland, the same link sits under the answer's lines, before the list (200 to 468 px under the figure at
  375, on the first screen at 768 for all 60 choices), instead of the next step 1,152 to 1,444 px down with nothing in
  the answer naming it; the tap keeps both choices (funnel pass 27.11.2026 a).
- **Audit path:** the rules' sources (Sundheds- og Kirkeministeriet, borger.dk) and `/metode` constants, the patient-guidance line,
  the caveat that regions register differently.

## T3. Is it getting longer here? (region page, landed from a search engine)

- **Who:** Lise, 45, searched "ventetid kunstig hofte Region Syddanmark" for her father and landed on
  `/speciale/kunstig-hofte/syddanmark`.
- **Must understand:** this quarter's figure, how it compares with the country, and whether it has gone up or down over
  the last two years.
- **Walk:** read the figure in the first viewport, then find the history table. If she then goes to home to look at
  something else, the breadcrumb's way home keeps kunstig hofte (and, from the full trail, Region Syddanmark) chosen,
  so she changes one picker, not two (funnel pass 23.11.2026 d). Had she searched with her father's town
  ("ventetid kunstig hofte Odense"), the page now holds that word: the municipality list under the result note names
  all 98 municipalities, Odense under Region Syddanmark first (funnel pass 24.11.2026 g). Had the search landed her on
  the treatment page (`/speciale/kunstig-hofte`, no region yet), the same list sits in the answer panel under "Efter hvor
  patienterne bor", before the five rows she picks her father's region from: on the 1440 × 900 screen, 289 px under the
  figure, instead of under the note 1,341 px down, after the rows (funnel pass 27.11.2026 c).
  In a search result that shows a trail, the page reads "Forside › Kunstig hofte › Region Syddanmark" before she taps,
  from the page's own breadcrumb, not the address's "speciale › kunstig-hofte" (funnel pass 24.11.2026 j).
  If her father reads the page himself on his phone with the browser's text set large, it reads top to bottom
  without sideways scrolling, and in "Andre behandlinger i Region Syddanmark" each figure sits under its own
  treatment (funnel pass 24.11.2026 k).
- **Time box:** figure and national figure in the first viewport; history in one scroll at 1440, two at 375.
- **Executive path:** H1 that repeats her search, the figure, the national line, the region's figure for the same
  quarter a year before ("Et år før i regionen", funnel pass 23.11.2026 b; on home's answer too, so a reader who goes
  home keeps it, funnel pass 23.11.2026 m), the history table's newest rows one tap away
  through "Udvikling over tid i {region}" under the national line (funnel pass 22.11.2026 h).
- **Audit path:** the caution note on comparisons over time, one source line for the block, `/metode`, and the older
  quarters back to 1. kvartal 2020 behind "Ældre kvartaler" under the table (funnel pass 23.11.2026 f). There Region
  Syddanmark's 4. kvartal 2021 and 2022 (100 days for a new hip in 3. kvartal 2022) carry "Påvirket af fejl" with the
  publisher's sentence under the table, so Lise does not read a registration error as the worst year (funnel pass
  24.11.2026 c). Under the same older table the publisher's caveat that "ventetiden i flere af kvartalerne kan være
  påvirket af sygehusenes prioritering af COVID-19" is quoted once, so the 2020 to 2022 quarters are not read as
  ordinary years; no cell is marked, because the publisher names no quarters (funnel pass 24.11.2026 d).

## T4. Looking for an eye specialist's wait (home, phone)

- **Who:** Ahmed, 72, wants to know how long he will wait for an eye specialist (øjenlæge). The name "Speciallægetjek"
  made him think this is the place.
- **Must understand:** that the tool shows waits for treatment at hospitals, not for practising specialists, and where
  the practising specialists' own waits are (sundhed.dk, Min Læge), plus whether he needs a referral.
- **Walk:** open `/`, read the first viewport, find the practising-specialists explanation and its links.
- **Time box:** the scope is clear from the first viewport; the sundhed.dk link is reachable in 20 seconds.
- **Executive path:** a scope sentence near the top, a link to the explanation.
- **Audit path:** the referral rules with their legal source (BEK 605 § 7), `/metode` "Hvad værktøjet ikke viser endnu".

## T5. How old is this, and can I trust it? (any page)

- **Who:** a journalist or a patient-association volunteer checking a figure before quoting it.
- **Must understand:** the quarter, the publication date, the publisher, the dataset link, whether the figure is old,
  and what the number does not mean.
- **Walk:** from any figure, find its source line; open `/metode` and find the source table and "Hvad tallet betyder".
- **Way back:** a patient who checked "Sådan er tallene opgjort" or the header's "Metode og kilder" and taps
  `/metode`'s "Til forsiden" gets home on the treatment and region she had, not "Alle behandlinger på sygehus
  (somatik)" and "Hele landet", so she does not pick both again (funnel pass 25.11.2026 m).
- **Time box:** 15 seconds to the source line from any figure; one tap to `/metode`, one tap back to the same answer.
- **Executive path:** context line (quarter) above the figure, source line under the block.
- **Audit path:** the result note on all 60 result pages and home's "Hvad betyder tallet?" say which figures behind
  "Egne beregninger" are our own calculations (the 30-day share, and on treatment pages the median) while the waiting
  times are reproduced as published, and that the 30-day share does not show whether udvidet frit sygehusvalg was met,
  each linking "Sådan er tallene opgjort" to `/metode` with the reader's choice carried (polish pass 30.11.2026 c);
  `/metode`'s lead, which says before anything else which figures are reproduced as published (the
  waits and course counts) and which are ours (the 30-day share, rounded to whole percent, and the median, both under
  a source line that begins "Egne beregninger"), so the journalist does not read "intet er afrundet" above a rounded
  share (funnel pass 24.11.2026 m); then the source table, the mapping to official group names, constants with their sources, and in
  "Hvad tallet betyder" the publisher's definition of when the wait starts and stops, quoted from the Excel file's
  "Dokumentation" (funnel pass 24.11.2026 b). The period
  the source table names (1. kvartal 2020 til 2. kvartal 2026) is on the result pages too: the older quarters sit
  behind "Ældre kvartaler" under each history table (funnel pass 23.11.2026 f). Before quoting a 2020 to 2022 figure,
  the journalist finds the publisher's COVID-19 caveat inside "Ældre kvartaler" and in "Hvad tallet betyder" on
  `/metode` (funnel pass 24.11.2026 d).

## T6. Compare treatments in my region (desktop, a relative or a GP's secretary)

- **Who:** Mette, 38, helps her parents in Region Sjælland; one needs a gallstone operation, the other a hernia operation.
- **Must decide:** nothing urgent, she wants both figures for her region side by side in her head.
- **Walk:** on the region page for one treatment, switch to the other treatment for the same region (rail or home tool),
  read both figures. Starting on home with her region chosen, "Andre behandlinger i {region}" in the answer (under the
  figure's lines, on the 1440 × 900 and 768 × 1024 first screens for all 60 choices, was under the list and off every
  first screen: funnel pass 27.11.2026 b) lands on
  the region page's list with every other treatment's figure, instead of one select change per figure (funnel pass
  23.11.2026 h).
- **Time box:** 30 seconds at 1440 for the second figure.
- **Executive path:** the treatment links next to the result, the region kept, each with its figure for the region and
  quarter, so the second figure is read without a tap (funnel pass 22.11.2026 k), and the country's figure for that
  treatment under it ("65 dage", "hele landet 52 dage"), so she can tell which of her parents' waits is long for the
  country without opening the second page (funnel pass 25.11.2026 b). If a search landed her on the treatment page
  instead (`/speciale/galdesten`), its "Andre behandlinger" carries each other treatment's figure for the whole
  country, read from the data, so the second treatment's national figure needs no page load before she picks her
  region (funnel pass 25.11.2026 j), and sits before "Regioner" in the side column (matching region pages) so 8 of 9
  other treatments, including Brokoperation on `/speciale/galdesten` and Galdestensoperation on `/speciale/brok`, are
  readable on the 1440 × 900 first screen without scrolling past five duplicate region links (funnel pass 25.11.2026 o). On a phone that list is about 3,900 px down the treatment page; "Andre
  behandlinger i hele landet" in the answer panel, under "Hvis du selv vil vælge sygehus", jumps to it (on region pages
  "Andre behandlinger i {region}"; both moved there from under the note in funnel pass 26.11.2026 b, 301 to 377 px
  under the figure instead of 1,637 to 1,909 px), and home's default
  answer ("Hele landet") links it too, so a reader who has not picked a region reaches the second treatment's national
  figure in one tap instead of a select change (funnel pass 25.11.2026 l).
- **Audit path:** the group's official name (hint under the select, note on treatment pages, `/metode`, where every
  treatment in "Behandlinger og officielle betegnelser" links directly to its result page, keeping her region when she
  arrived with one; funnel pass 25.11.2026 p).
- If she keeps both choices open in two tabs of home, or bookmarks them for her parents, each tab and bookmark is
  named after its choice ("Ventetid på galdestensoperation i Region Sjælland | Speciallægetjek"), not twice
  "Speciallægetjek: ventetid til behandling i din region" (funnel pass 24.11.2026 i).

## T7. A missing or old figure (any page)

- **Who:** anyone who picks a group and region where the publisher printed no figure, or who opens the page after the
  next release is overdue.
- **Must understand:** that there is no figure (not zero, not a guess) or that the figure is old, and still see the
  rest of the comparison.
- **Walk:** read "Ikke offentliggjort" or the "Ældre tal" flag where it sits, find the source line date. The source
  line's next-edition date is the publisher's own calendar, read with the data, so after the December edition it does
  not fall silent until someone edits a constant; `/metode` names the calendar and when it was checked (funnel pass
  24.11.2026 a).
- **Time box:** the state is readable at the place of the figure, without opening `/metode`.
- **Executive path:** "Ikke offentliggjort" in the figure slot, the row sorted last with no bar, the "Ældre tal" flag.
- **Audit path:** "Hvad værktøjet ikke viser endnu" and the source table on `/metode`. A history that starts later than
  the others (børne- og ungdomspsykiatri, from 3. kvartal 2024) says so under its table, and `/metode`'s period and
  row count name it, so an empty source is not read as years the site left out (funnel pass 23.11.2026 o). A figure the
  publisher names as wrong (after a new EPJ) keeps its place and says "Påvirket af fejl" under it, with the sentence
  under the table and on `/metode` (funnel pass 24.11.2026 c).

## T8. My treatment is not on the list (home, phone)

- **Who:** Birgit, 70, Vejle, referred for a cataract operation (grå stær). She opens the treatment picker and finds
  ten groups, none of them hers.
- **Must understand:** that the publisher has waits by region only for these ten groups, which group comes closest
  (and that its mean is not the wait for her operation), and where the wait for her own treatment is (Mit Sygehusvalg).
- **Walk:** open `/`, open the treatment picker, find "Mangler din behandling?" on its label line, read the block it
  lands on, keep her region choice.
- **Time box:** the link is in the first viewport next to the picker; the block and the Mit Sygehusvalg link in one tap.
- **Executive path:** the label-line link, the closest group, the Mit Sygehusvalg link. The closest group is the
  narrowest one on the list: a reader referred for a shoulder, back or foot operation reads "Operationer på knogler,
  muskler og led" first, not "Alle operationer", which was named for every operation until funnel pass 24.11.2026 s.
  If a search sends her to a mixed group's own page (somatik, alle operationer, knogler, muskler og led, psychiatry),
  the note under the result says the figure is a mean over many kinds of courses, not the wait for her treatment, and
  on the somatic mixes links the five groups that have their own figures, for the same region (funnel pass 24.11.2026 t).
  On home, where she starts, the same sentence sits in the answer card under the figure's lines whenever the picker
  holds a mixed group, the default "Alle behandlinger på sygehus (somatik)" included, so "29 dage" is not read as the
  wait for her operation before she has opened the picker; the somatic mixes link the five own-figure groups with her
  region kept (funnel pass 25.11.2026 k). If a search or shared link lands her on any of the 60 treatment or region
  pages instead, "Mangler din behandling?" sits right under "Andre behandlinger" as a closed native disclosure with the
  same explanation, closest-group links (keeping her region on all 50 region pages, and bold text with
  `aria-current="page"` when she is already on one of them) and the Mit Sygehusvalg link (funnel pass 28.11.2026 a).
- **Audit path:** `/metode` "Behandlinger og officielle betegnelser" (every group in the publisher's file is listed,
  and each links straight to its figures — keeping her region when she came with one — so she opens the group she
  identified in one tap; funnel pass 25.11.2026 p).

Added in the funnel pass of 22.11.2026 (g).

## How the critic scores a task

For each task and page in the round: **pass**, **slow** (answer found, but over the time box or only after reading
setup or scrolling past unrelated blocks) or **fail** (answer not found, wrong reading likely, or a material qualifier
missing). Plus the template's seven questions (first viewport, time to answer, audit path, language, composition,
evidence and restraint, mobile and trust), each 0-2. Notes say what blocked the reader, with a screenshot name.

## T8 regression walk (25.11.2026 g)

After choosing Region Syddanmark, Birgit opens "Mangler din behandling?" and follows any of the three closest-group
links. The next answer must still name Region Syddanmark, without a second region selection. Repeat with each region,
a sent hash link and a region change; "Hele landet" and no JavaScript still open national results.
