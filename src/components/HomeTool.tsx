"use client";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { DATA, findGroup, latestRecords, nationalRecord, yearBefore } from "@/lib/data";
import type { Group } from "@/lib/types";
import { rankRecords } from "@/lib/rank";
import { publishHomeGroup, publishHomeRegion } from "@/lib/home-choice";
import { groupPath, regionPath } from "@/lib/seo";
import { choiceTitle, pageMeta } from "@/lib/share";
import { looseSlugs } from "@/lib/near-miss";
import { isToolHash, parseHash, toHash, type ToolState } from "@/lib/url-state";
import { AnswerFigure } from "./AnswerFigure";
import { HISTORY_ID, YearAgoLine } from "./History";
import { RegionHelp } from "./RegionHelp";
import { GroupMix, isMixedGroup, NOT_LISTED_ID, RightsJump } from "./InfoBlocks";
import { OTHER_TREATMENTS_ID } from "./Rail";
import { ShareButton } from "./ShareButton";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";
import { TickLegend, WaitList } from "./WaitList";
import { Within30Line, hasWithin30 } from "./Within30";

const DEFAULT: ToolState = { group: "somatik", region: "hele-landet" };
const GROUPS = DATA.groups.map((g) => g.slug);
const REGIONS = DATA.regions.map((r) => r.slug);
// A full stop, "&amp;", "æ" or a label in a sent link still opens its choice, as on the 404 (funnel pass 24.11.2026 o).
const LOOSE = looseSlugs(DATA);

/**
 * Label, native select, then its hint. `reserve` keeps two lines for a hint whose text changes with the choice, so the
 * control below never moves under the finger (tests/e2e/round1.spec.ts measures it for every treatment). `inlineHint`
 * puts a short, fixed hint on the label's line instead (v2 r2: the region hint cost a line of the first phone screen).
 * `disabled` until the script has started: before that a choice would not change the answer below it.
 * `aside` is a link on the label's line (not a description of the control, so not in aria-describedby).
 */
function Select({ label, hint, inlineHint, aside, reserve = false, disabled = false, selectRef, value, onChange, children }: { label: string; hint?: string; inlineHint?: string; aside?: React.ReactNode; reserve?: boolean; disabled?: boolean; selectRef?: React.Ref<HTMLSelectElement>; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  const described = hint || inlineHint ? `${id}-hint` : undefined;
  return (
    <div>
      {/* The inline hint sits beside the label, not inside it, so the control's name stays just the label. */}
      <div className="flex flex-wrap items-baseline gap-x-2">
        <label htmlFor={id} className="block text-base font-bold">{label}</label>
        {inlineHint && <span id={described} className="text-sm text-muted" data-testid="select-hint">{inlineHint}</span>}
        {aside}
      </div>
      <select
        ref={selectRef}
        id={id}
        aria-describedby={described}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block h-12 w-full rounded-[var(--radius-panel)] border border-muted bg-surface px-3 text-base text-ink hover:border-ink disabled:opacity-100"
      >
        {children}
      </select>
      {hint && <p id={described} className={`mt-1 text-sm text-muted ${reserve ? "min-h-[2.9em]" : ""}`} data-testid="select-hint">{hint}</p>}
    </div>
  );
}

/** What the chosen group covers: the note where it adds something, otherwise the publisher's own group name. */
export function groupHint(g: Group): string {
  return g.showNote ? g.note : `Sundhedsdatastyrelsens gruppe: ${g.official.title}.`;
}

export function HomeTool() {
  const [state, setState] = useState<ToolState>(DEFAULT);
  const [ready, setReady] = useState(false);
  // Whether the address carries a choice (a sent link, the breadcrumb's way home, or a picker the reader changed).
  const [chosen, setChosen] = useState(false);
  // The choice as last shown, and whether the address carried one: an in-page anchor then puts it back (v2 r2 critic:
  // after "#speciallaeger" a reload or a shared address showed the defaults).
  const shown = useRef<ToolState | null>(null);
  const regionHelp = useRef<HTMLDetailsElement>(null);
  const regionSelect = useRef<HTMLSelectElement>(null);

  // Before paint: a result page's way home ("Forside", funnel pass 23.11.2026 d) is a client-side navigation, where
  // layout.tsx's pending guard does not run; with a plain effect the default figure showed for one frame first.
  useLayoutEffect(() => {
    const read = () => {
      const hash = window.location.hash;
      // In-page anchors (#speciallaeger, the skip link's #indhold) are not choices: keep the reader's state (v2 r2).
      if (!isToolHash(hash)) {
        if (shown.current) window.history.replaceState(null, "", toHash(shown.current));
        return;
      }
      const next = parseHash(hash, GROUPS, REGIONS, DEFAULT, LOOSE);
      shown.current = next;
      setState(next);
      setChosen(true);
      // A damaged value is read as the slug it meant, else falls back field by field; the address bar then shows what
      // the page shows, so a link copied from it again is clean.
      if (toHash(next) !== hash) window.history.replaceState(null, "", toHash(next));
    };
    read();
    setReady(true);
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  // A shared link hides the answer until it shows the linked choice, so the default figure never flashes first (the
  // inline script in layout.tsx sets the flag; it gives up by itself if the script never starts).
  useEffect(() => {
    if (ready) delete document.documentElement.dataset.pending;
  }, [ready]);

  const update = (next: ToolState) => {
    // The municipality list did its job once a region is chosen. Left open, it kept the answer 1,331 px down at 375
    // (574 px closed), under 98 names, so the figure that changed was off screen. Closing it lifts the answer back
    // under the select; the select itself, above the list, does not move (funnel pass 23.11.2026 l).
    if (next.region !== state.region && regionHelp.current) regionHelp.current.open = false;
    shown.current = next;
    setState(next);
    window.history.replaceState(null, "", toHash(next));
    setChosen(true);
  };

  // Picking a region from the municipality list updates the choice, closes the list and moves focus to "Din region" so
  // focus is never lost when the activated button disappears inside the closed <details>, and a reader who scrolled
  // down to Nordjylland or Syddanmark lands back on the select and the new answer (funnel pass 25.11.2026 n).
  const pickRegionFromHelp = (region: string) => {
    if (regionHelp.current) regionHelp.current.open = false;
    update({ ...state, region });
    regionSelect.current?.focus();
  };

  // Blocks outside the tool that follow the treatment (the next step's Mit Sygehusvalg search name, funnel pass
  // 24.11.2026 l) read it from here. Before paint, so a sent link never shows another treatment's name for a frame.
  useLayoutEffect(() => {
    publishHomeGroup(state.group);
  }, [state.group]);
  // The next step's patient guidance names the chosen region's office (funnel pass 24.11.2026 q).
  useLayoutEffect(() => {
    publishHomeRegion(state.region);
  }, [state.region]);

  const group = findGroup(state.group)!;
  const ranked = rankRecords(latestRecords(state.group));
  const national = nationalRecord(state.group);
  const mine = ranked.find((r) => r.record.region === state.region)?.record;
  const period = DATA.source.period.latestLabel;
  const lower = group.label.charAt(0).toLowerCase() + group.label.slice(1);

  const answer = mine ?? national;

  // The answer's link group (funnel pass 27.11.2026 b): the next step (phones), history, other treatments. "Udvikling over tid" and "Andre behandlinger" sat under the list with the share button, 802 to
  // 1,139 px under the figure at 375 and 686 to 899 px at 1440, below the first screen at every width for all 60 choices,
  // while the result pages print both under the figure (22.11.2026 h, 26.11.2026 b). DESIGN.md: the answer panel names
  // every place the answer leads to. A move, not a second copy; same words, targets and test ids. Not on paper.
  const historyLink = (
    <p className="print:hidden" data-testid="home-history">
      {/* With "Hele landet" (the default) the history is the treatment page's national table (funnel pass 22.11.2026 f).
          Both links land on the table itself; the region link opened the page top, 2.2 screens above it at 375 (h). */}
      {state.region !== "hele-landet" ? (
        <Link prefetch={false} href={`/speciale/${group.slug}/${state.region}#${HISTORY_ID}`} className="inline-flex min-h-11 items-center">
          Udvikling over tid i {mine?.regionName}
        </Link>
      ) : (
        <Link prefetch={false} href={`/speciale/${group.slug}#${HISTORY_ID}`} className="inline-flex min-h-11 items-center">
          Udvikling over tid i hele landet
        </Link>
      )}
    </p>
  );

  // With a region, comparing treatments there took one select change per figure (nine for all ten). The region page's
  // side list holds every other treatment's figure for the region and quarter (funnel pass 22.11.2026 k); this lands
  // on it, in the region page's own words (funnel pass 23.11.2026 h). With "Hele landet" (the default) it lands on the
  // treatment page's list, which carries the country's figure for every other treatment since funnel pass 25.11.2026 j
  // (funnel pass 25.11.2026 l): before, the default answer had no way to a second treatment but the select.
  const otherTreatmentsLink = mine ? (
    <p className="print:hidden">
      <Link prefetch={false} href={`${regionPath(group, { slug: mine.region })}#${OTHER_TREATMENTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="home-other-treatments">
        Andre behandlinger i {mine.regionName}
      </Link>
    </p>
  ) : (
    state.region === "hele-landet" && (
      <p className="print:hidden">
        <Link prefetch={false} href={`${groupPath(group)}#${OTHER_TREATMENTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="home-other-treatments">
          Andre behandlinger i hele landet
        </Link>
      </p>
    )
  );

  const links = (
    <ul className="mt-4 text-base print:hidden">
      <li>
        <Link prefetch={false} href={`/speciale/${group.slug}`} className="inline-flex min-h-11 items-center">
          Ventetid på {lower}, alle regioner
        </Link>
      </li>
      {/* Sends the result page for this choice, not home's hash: its preview carries the figure (funnel pass 23.11.2026 g). */}
      <li>
        <ShareButton meta={pageMeta(state.group, state.region)!} />
      </li>
    </ul>
  );

  // The tab, a bookmark and the history entry name a choice the address carries, in the result page's own title
  // (funnel pass 24.11.2026 i): every choice was "Speciallægetjek: ventetid til behandling i din region". A bare "/"
  // keeps the home title, the one a search engine reads. Head hydration puts the layout's <title> back after this
  // component has mounted, so the title is re-applied whenever <head> changes while home is the page on screen; the
  // pathname check and the synchronous cleanup leave the next page's own title alone.
  const tabTitle = chosen ? choiceTitle(state.group, state.region) : null;
  useLayoutEffect(() => {
    if (!tabTitle) return;
    const apply = () => {
      if (window.location.pathname === "/" && document.title !== tabTitle) document.title = tabTitle;
    };
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [tabTitle]);

  return (
    <>
      {/* Both selects side by side from 48rem, right above the answer they change (v2 r1: no separate control rail). */}
      <form className="space-y-3 md:grid md:grid-cols-2 md:gap-x-6 md:space-y-0" onSubmit={(e) => e.preventDefault()} aria-label="Vælg behandling og region">
        {/* Many treatments are not one of the ten groups; the label's line says where that reader goes, at no cost to the
            first screen (funnel pass 22.11.2026 g). An in-page anchor keeps the choices (v2 r2). */}
        <Select
          label="Behandling"
          hint={groupHint(group)}
          aside={<a href={`#${NOT_LISTED_ID}`} className="relative text-sm print:hidden after:absolute after:inset-x-0 after:-bottom-1 after:-top-5 after:content-['']" data-testid="not-listed-link">Mangler din behandling?</a>}
          reserve
          disabled={!ready}
          value={state.group}
          onChange={(g) => update({ ...state, group: g })}
        >
          {DATA.groups.map((g) => (
            <option key={g.slug} value={g.slug}>{g.label}</option>
          ))}
        </Select>
        <div>
          <Select label="Din region" inlineHint="hvor du bor, fremhæves i listen" disabled={!ready} selectRef={regionSelect} value={state.region} onChange={(r) => update({ ...state, region: r })}>
            {DATA.regions.map((r) => (
              <option key={r.slug} value={r.slug}>{r.slug === "hele-landet" ? "Hele landet (alle regioner)" : r.name}</option>
            ))}
          </Select>
          <RegionHelp ref={regionHelp} current={mine?.region} onPick={ready ? pickRegionFromHelp : undefined} />
        </div>
      </form>

      <section
        aria-labelledby="svar"
        className="mt-4 rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:mt-6 sm:p-6"
        data-testid="result"
        data-pending-hide=""
      >
        <div>
          <h2 id="svar" className="text-base font-normal text-muted">
            {/* Phones: the treatment is in the select right above, so only the quarter shows (screen readers hear both). */}
            <span className="sr-only sm:not-sr-only">{group.label}, </span>
            {period}
          </h2>
          <div className="mt-1" data-testid="my-region" data-record-id={answer.id}>
            {/* Only the figure and its sentence are live; the "Ældre tal" flag is not read again on every change (v2 r2).
                Kept "polite" from the first render: a region switched on with the change itself is often not read. */}
            <div aria-live="polite" aria-atomic="true">
            <AnswerFigure record={answer} who={mine ? `patienter bosat i ${mine.regionName}` : "patienter i hele landet"} />
            </div>
            <StaleFlag periodEnd={answer.periodEnd} className="mt-2 inline-block" />
          </div>
          {/* With a region chosen, the national comparison sits with the answer, as on the region page (round 2). */}
          {mine && <TickLegend national={national} plain />}
          {/* The share within 30 days, after the national line, as on the result pages (funnel pass 23.11.2026 k). */}
          <Within30Line record={answer} national={mine ? national : undefined} />
          {/* The same place's figure a year before, in the result pages' words and order (funnel pass 23.11.2026 m). Not
              in the live region: like the share, it is read where it sits, not announced on every change. */}
          <YearAgoLine record={yearBefore(state.group, answer.region)} where={mine ? "i regionen" : "i hele landet"} />
          {/* A mixed group's figure is not the wait for one treatment (funnel pass 25.11.2026 k). The result pages say so in
              their note since 24.11.2026 t, but home, whose default answer is the somatic mix, said it only in "Hvis din
              behandling ikke står på listen", about 2,000 px down at 375. Same words and links as the result pages, the
              links keeping the chosen region, never prefetched; nothing for the five single operation groups. Not in the live region. */}
          {isMixedGroup(group) && (
            <p className="mt-3 max-w-measure text-base text-muted" data-testid="home-group-mix">
              <GroupMix group={group} region={mine?.region} noPrefetch />
            </p>
          )}
          {/* Below 64rem the next step follows the list, 1,152 to 1,444 px under the figure at 375, and nothing in the answer
              named it; the result pages' answer names it in the same place (funnel pass 25.11.2026 f), now home's too
              (funnel pass 27.11.2026 a). From 64rem it opens the side column on the first screen, so the link is hidden
              there. An in-page anchor: the reader's choice stays in the address (v2 r2). Then history and other treatments
              (funnel pass 27.11.2026 b). The next step stays first: with history above it, it left the 390 x 844 first
              screen on 25 of the 30 choices where it was on it. From 64rem (no jump) the order is the result pages'. */}
          <RightsJump />
          {historyLink}
          {otherTreatmentsLink}
        </div>
        <div>
          <h3 className="mt-6 text-base font-bold">Alle regioner, kortest først</h3>
          <TickLegend national={national} short />
          <WaitList
            ranked={ranked}
            national={national}
            sourcePublished={DATA.source.published}
            highlight={state.region}
            regionHref={(r) => regionPath(group, { slug: r.region })}
            label={`Ventetid på ${lower}, efter bopælsregion, kortest først`}
          />
          {links}
        </div>
        <SourceLine source={DATA.source} derived={hasWithin30(answer)} />
      </section>
      <noscript>
        <div className="mt-4 text-base" data-testid="noscript-links">
          <p>Valgene kræver JavaScript, så tallet ovenfor er alle behandlinger i hele landet, også hvis du har fået et link til et andet valg. Du kan i stedet åbne siden for hver behandling:</p>
          <ul className="mt-1">
            {DATA.groups.map((g) => (
              <li key={g.slug}><a href={groupPath(g)} className="inline-flex min-h-11 items-center">{g.label}</a></li>
            ))}
          </ul>
        </div>
      </noscript>
    </>
  );
}
