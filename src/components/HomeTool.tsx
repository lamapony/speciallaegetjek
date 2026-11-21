"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { DATA, findGroup, latestRecords, nationalRecord } from "@/lib/data";
import type { Group } from "@/lib/types";
import { formatDays, formatNumber } from "@/lib/format";
import { rankRecords } from "@/lib/rank";
import { groupPath, regionPath } from "@/lib/seo";
import { LAYOUT } from "@/lib/layout";
import { parseHash, toHash, type ToolState } from "@/lib/url-state";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";
import { TickLegend, WaitList } from "./WaitList";

const DEFAULT: ToolState = { group: "somatik", region: "hele-landet" };
const GROUPS = DATA.groups.map((g) => g.slug);
const REGIONS = DATA.regions.map((r) => r.slug);

/**
 * Label, native select, then its hint. `reserve` keeps two lines for a hint whose text changes with the choice, so the
 * control below never moves under the finger (tests/e2e/round1.spec.ts measures it for every treatment).
 */
function Select({ label, hint, reserve = false, value, onChange, children }: { label: string; hint?: string; reserve?: boolean; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold">{label}</label>
      <select
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block h-12 w-full rounded-[var(--radius-panel)] border border-muted bg-surface px-3 text-base text-ink"
      >
        {children}
      </select>
      {hint && <p id={`${id}-hint`} className={`mt-1 text-sm text-muted ${reserve ? "min-h-[2.9em]" : ""}`} data-testid="select-hint">{hint}</p>}
    </div>
  );
}

/** What the chosen group covers: the note where it adds something, otherwise the publisher's own group name. */
export function groupHint(g: Group): string {
  return g.showNote ? g.note : `Sundhedsdatastyrelsens gruppe: ${g.official.title}.`;
}

export function HomeTool() {
  const [state, setState] = useState<ToolState>(DEFAULT);

  useEffect(() => {
    const read = () => setState(parseHash(window.location.hash, GROUPS, REGIONS, DEFAULT));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const update = (next: ToolState) => {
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
  const b = LAYOUT === "b";

  const links = (
    <ul className={`flex flex-col gap-2 text-base ${b ? "mt-4" : "mt-5"}`}>
      <li>
        <Link prefetch={false} href={`/speciale/${group.slug}`} className="inline-flex min-h-11 items-center">
          Ventetid på {lower}, alle regioner
        </Link>
      </li>
      {state.region !== "hele-landet" && (
        <li>
          <Link prefetch={false} href={`/speciale/${group.slug}/${state.region}`} className="inline-flex min-h-11 items-center">
            Udvikling over tid i {mine?.regionName}
          </Link>
        </li>
      )}
    </ul>
  );

  return (
    <>
      {/* Both selects side by side from 48rem, right above the answer they change (v2 r1: no separate control rail). */}
      <form className="space-y-3 md:grid md:grid-cols-2 md:gap-x-6 md:space-y-0" onSubmit={(e) => e.preventDefault()} aria-label="Vælg behandling og region">
        <Select label="Behandling" hint={groupHint(group)} reserve value={state.group} onChange={(g) => update({ ...state, group: g })}>
          {DATA.groups.map((g) => (
            <option key={g.slug} value={g.slug}>{g.label}</option>
          ))}
        </Select>
        <Select label="Din region" hint="Hvor du bor. Den bliver fremhævet i listen." value={state.region} onChange={(r) => update({ ...state, region: r })}>
          {DATA.regions.map((r) => (
            <option key={r.slug} value={r.slug}>{r.slug === "hele-landet" ? "Hele landet (alle regioner)" : r.name}</option>
          ))}
        </Select>
      </form>
      <noscript>
        <div className="mt-4 text-base" data-testid="noscript-links">
          <p>Valgene kræver JavaScript. Du kan i stedet åbne siden for hver behandling:</p>
          <ul className="mt-1">
            {DATA.groups.map((g) => (
              <li key={g.slug}><a href={groupPath(g)} className="inline-flex min-h-11 items-center">{g.label}</a></li>
            ))}
          </ul>
        </div>
      </noscript>

      <section
        aria-labelledby="svar"
        className={`mt-4 rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:mt-6 sm:p-6 ${b ? "md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-10" : ""}`}
        data-testid="result"
      >
        <div>
          <h2 id="svar" className="text-base font-normal text-muted">
            {/* Phones: the treatment is in the select right above, so only the quarter shows (screen readers hear both). */}
            <span className="sr-only sm:not-sr-only">{group.label}, </span>
            {period}
          </h2>
          <div className="mt-1" data-testid="my-region" data-record-id={answer.id} aria-live="polite" aria-atomic="true">
            <p className="tabular text-3xl font-bold">
              {answer.waitDays !== null ? <span data-figure="wait">{formatDays(answer.waitDays)}</span> : "Ikke offentliggjort"}
            </p>
            <p className="mt-1 text-base">
              {mine ? `gennemsnitlig ventetid for patienter bosat i ${mine.regionName}` : "gennemsnitlig ventetid for patienter i hele landet"}
              {answer.courses !== null && <>, <span data-figure="courses">{formatNumber(answer.courses)}</span> forløb</>}.
            </p>
            <StaleFlag periodEnd={answer.periodEnd} className="mt-2 inline-block" />
          </div>
          {/* With a region chosen, the national comparison sits with the answer, as on the region page (round 2). */}
          {mine && <TickLegend national={national} plain />}
          {b && <div className="hidden md:block">{links}</div>}
        </div>
        <div>
          <h3 className={`mt-6 text-base font-bold ${b ? "md:mt-0" : ""}`}>Alle regioner, kortest først</h3>
          <TickLegend national={national} short />
          <WaitList
            ranked={ranked}
            national={national}
            sourcePublished={DATA.source.published}
            highlight={state.region}
            regionHref={(r) => regionPath(group, { slug: r.region })}
            label={`Ventetid på ${lower}, efter bopælsregion, kortest først`}
          />
          <div className={b ? "md:hidden" : ""}>{links}</div>
        </div>
        <div className={b ? "md:col-span-2" : ""}>
          <SourceLine source={DATA.source} />
        </div>
      </section>
    </>
  );
}
