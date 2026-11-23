"use client";
import Link from "next/link";
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { MUNICIPALITIES } from "@/lib/constants";
import { DATA, findGroup, latestRecords, nationalRecord, yearBefore } from "@/lib/data";
import type { Group } from "@/lib/types";
import { rankRecords } from "@/lib/rank";
import { groupPath, regionPath } from "@/lib/seo";
import { pageMeta } from "@/lib/share";
import { isToolHash, parseHash, toHash, type ToolState } from "@/lib/url-state";
import { AnswerFigure } from "./AnswerFigure";
import { HISTORY_ID, YearAgoLine } from "./History";
import { NOT_LISTED_ID } from "./InfoBlocks";
import { OTHER_TREATMENTS_ID } from "./Rail";
import { ShareButton } from "./ShareButton";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";
import { TickLegend, WaitList } from "./WaitList";
import { Within30Line, hasWithin30 } from "./Within30";

const DEFAULT: ToolState = { group: "somatik", region: "hele-landet" };
const GROUPS = DATA.groups.map((g) => g.slug);
const REGIONS = DATA.regions.map((r) => r.slug);

/**
 * Label, native select, then its hint. `reserve` keeps two lines for a hint whose text changes with the choice, so the
 * control below never moves under the finger (tests/e2e/round1.spec.ts measures it for every treatment). `inlineHint`
 * puts a short, fixed hint on the label's line instead (v2 r2: the region hint cost a line of the first phone screen).
 * `disabled` until the script has started: before that a choice would not change the answer below it.
 * `aside` is a link on the label's line (not a description of the control, so not in aria-describedby).
 */
function Select({ label, hint, inlineHint, aside, reserve = false, disabled = false, value, onChange, children }: { label: string; hint?: string; inlineHint?: string; aside?: React.ReactNode; reserve?: boolean; disabled?: boolean; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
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

/**
 * "Din region" asks for a region, but a reader knows her town: Hanne in Aalborg (TASKS.md T1) may not know it is Region
 * Nordjylland, and a border municipality (Odsherred, Hedensted, Mariagerfjord) is a guess for anyone. A closed native
 * disclosure under the select lists the 98 municipalities under their region, from Danmarks Statistik (constants.ts),
 * so the reader finds her town and picks the region right above. Closed it costs one 44 px line; opening it is the
 * reader's own act, so nothing moves under the finger (funnel pass 23.11.2026).
 * `ref` lets the tool close it once a region is chosen: open, it holds 98 names between the select and the answer.
 */
export function RegionHelp({ ref }: { ref?: React.Ref<HTMLDetailsElement> }) {
  const regions = DATA.regions.filter((r): r is typeof r & { slug: keyof typeof MUNICIPALITIES.value } => r.slug in MUNICIPALITIES.value);
  return (
    <details ref={ref} className="mt-1" data-testid="region-help">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden text-sm text-spruce underline underline-offset-[0.18em] hover:decoration-2">
        Hvilken region hører min kommune til?
      </summary>
      <div className="mt-1 max-w-measure space-y-2 text-base">
        {regions.map((r) => (
          <p key={r.slug} data-region={r.slug}>
            <span className="font-bold">{r.name}:</span>{" "}
            {/* A name never splits at its hyphen (Ringkøbing-Skjern), as dates and quarters do not (round 3). */}
            {MUNICIPALITIES.value[r.slug].map((m, i, all) => (
              <Fragment key={m}>
                <span className="keep">{m}</span>
                {i < all.length - 1 ? ", " : "."}
              </Fragment>
            ))}
          </p>
        ))}
        <p className="text-sm text-muted">
          Kommunerne efter <a href={MUNICIPALITIES.sourceUrl} rel="noopener noreferrer">Danmarks Statistik</a>. Tallene
          gælder den region, patienten bor i.
        </p>
      </div>
    </details>
  );
}

export function HomeTool() {
  const [state, setState] = useState<ToolState>(DEFAULT);
  const [ready, setReady] = useState(false);
  // The choice as last shown, and whether the address carried one: an in-page anchor then puts it back (v2 r2 critic:
  // after "#speciallaeger" a reload or a shared address showed the defaults).
  const shown = useRef<ToolState | null>(null);
  const regionHelp = useRef<HTMLDetailsElement>(null);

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
      const next = parseHash(hash, GROUPS, REGIONS, DEFAULT);
      shown.current = next;
      setState(next);
      // A bad or shouted value falls back field by field; the address bar then shows what the page shows.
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
  };

  const group = findGroup(state.group)!;
  const ranked = rankRecords(latestRecords(state.group));
  const national = nationalRecord(state.group);
  const mine = ranked.find((r) => r.record.region === state.region)?.record;
  const period = DATA.source.period.latestLabel;
  const lower = group.label.charAt(0).toLowerCase() + group.label.slice(1);

  const answer = mine ?? national;

  const links = (
    <ul className="mt-4 text-base">
      <li>
        <Link prefetch={false} href={`/speciale/${group.slug}`} className="inline-flex min-h-11 items-center">
          Ventetid på {lower}, alle regioner
        </Link>
      </li>
      {/* With "Hele landet" (the default) the history is the treatment page's national table (funnel pass 22.11.2026 f).
          Both links land on the table itself; the region link opened the page top, 2.2 screens above it at 375 (h). */}
      <li>
        {state.region !== "hele-landet" ? (
          <Link prefetch={false} href={`/speciale/${group.slug}/${state.region}#${HISTORY_ID}`} className="inline-flex min-h-11 items-center">
            Udvikling over tid i {mine?.regionName}
          </Link>
        ) : (
          <Link prefetch={false} href={`/speciale/${group.slug}#${HISTORY_ID}`} className="inline-flex min-h-11 items-center">
            Udvikling over tid i hele landet
          </Link>
        )}
      </li>
      {/* With a region, comparing treatments there took one select change per figure (nine for all ten). The region page's
          side list holds every other treatment's figure for the region and quarter (funnel pass 22.11.2026 k); this lands
          on it, in the region page's own words (funnel pass 23.11.2026 h). "Hele landet" has no such list: the treatment
          page's links are navigation without figures. */}
      {mine && (
        <li>
          <Link prefetch={false} href={`${regionPath(group, { slug: mine.region })}#${OTHER_TREATMENTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="home-other-treatments">
            Andre behandlinger i {mine.regionName}
          </Link>
        </li>
      )}
      {/* Sends the result page for this choice, not home's hash: its preview carries the figure (funnel pass 23.11.2026 g). */}
      <li>
        <ShareButton meta={pageMeta(state.group, state.region)!} />
      </li>
    </ul>
  );

  return (
    <>
      {/* Both selects side by side from 48rem, right above the answer they change (v2 r1: no separate control rail). */}
      <form className="space-y-3 md:grid md:grid-cols-2 md:gap-x-6 md:space-y-0" onSubmit={(e) => e.preventDefault()} aria-label="Vælg behandling og region">
        {/* Many treatments are not one of the ten groups; the label's line says where that reader goes, at no cost to the
            first screen (funnel pass 22.11.2026 g). An in-page anchor keeps the choices (v2 r2). */}
        <Select
          label="Behandling"
          hint={groupHint(group)}
          aside={<a href={`#${NOT_LISTED_ID}`} className="relative text-sm after:absolute after:inset-x-0 after:-bottom-1 after:-top-5 after:content-['']" data-testid="not-listed-link">Mangler din behandling?</a>}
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
          <Select label="Din region" inlineHint="hvor du bor, fremhæves i listen" disabled={!ready} value={state.region} onChange={(r) => update({ ...state, region: r })}>
            {DATA.regions.map((r) => (
              <option key={r.slug} value={r.slug}>{r.slug === "hele-landet" ? "Hele landet (alle regioner)" : r.name}</option>
            ))}
          </Select>
          <RegionHelp ref={regionHelp} />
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
