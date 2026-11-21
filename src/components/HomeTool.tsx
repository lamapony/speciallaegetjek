"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { DATA, findGroup, latestRecords, nationalRecord } from "@/lib/data";
import { formatDays, formatNumber } from "@/lib/format";
import { rankRecords } from "@/lib/rank";
import { groupPath, regionPath } from "@/lib/seo";
import { parseHash, toHash, type ToolState } from "@/lib/url-state";
import { SourceLine } from "./SourceLine";
import { StaleFlag } from "./StaleFlag";
import { TickLegend, WaitList } from "./WaitList";

const DEFAULT: ToolState = { group: "somatik", region: "hele-landet" };
const GROUPS = DATA.groups.map((g) => g.slug);
const REGIONS = DATA.regions.map((r) => r.slug);

function Select({ label, hint, value, onChange, children }: { label: string; hint?: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold">{label}</label>
      {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      <select
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 block h-12 w-full rounded-[var(--radius-panel)] border border-muted bg-surface px-3 text-base text-ink"
      >
        {children}
      </select>
    </div>
  );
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

  return (
    <div className="lg:grid lg:grid-cols-[22rem_minmax(0,44rem)] lg:gap-12">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Vælg behandling og region">
          <Select label="Behandling" value={state.group} onChange={(g) => update({ ...state, group: g })}>
            {DATA.groups.map((g) => (
              <option key={g.slug} value={g.slug}>{g.label}</option>
            ))}
          </Select>
          <Select label="Din region" hint="Den region, du bor i. Den bliver fremhævet i listen." value={state.region} onChange={(r) => update({ ...state, region: r })}>
            {DATA.regions.map((r) => (
              <option key={r.slug} value={r.slug}>{r.slug === "hele-landet" ? "Hele landet (alle regioner)" : r.name}</option>
            ))}
          </Select>
        </form>
        {group.showNote && <p className="mt-3 text-sm text-muted">{group.note}</p>}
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
      </div>

      <section aria-labelledby="svar" className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6 lg:mt-0" data-testid="result">
        <h2 id="svar" className="text-base font-normal text-muted">
          {group.label}, {period}
        </h2>
        <div className="mt-1" data-testid="my-region" data-record-id={answer.id} aria-live="polite" aria-atomic="true">
          <p className="tabular text-3xl font-bold">
            {answer.waitDays !== null ? <span data-figure="wait">{formatDays(answer.waitDays)}</span> : "Ikke offentliggjort"}
          </p>
          <p className="mt-1 text-base">
            {mine ? `gennemsnitlig ventetid for patienter bosat i ${mine.regionName}` : "gennemsnitlig ventetid i hele landet"}
            {answer.courses !== null && <>, <span data-figure="courses">{formatNumber(answer.courses)}</span> forløb</>}.
          </p>
          <StaleFlag periodEnd={answer.periodEnd} className="mt-2 inline-block" />
        </div>
        <h3 className="mt-6 text-base font-bold">Efter bopælsregion, kortest først</h3>
        <TickLegend national={national} short={!mine} />
        <WaitList
          ranked={ranked}
          national={national}
          highlight={state.region}
          regionHref={(r) => regionPath(group, { slug: r.region })}
          label={`Ventetid på ${lower}, efter bopælsregion, kortest først`}
        />
        <ul className="mt-5 flex flex-col text-base">
          <li>
            <Link prefetch={false} href={`/speciale/${group.slug}`} className="inline-flex min-h-11 items-center">
              Alle regioner for {lower}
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
        <SourceLine source={DATA.source} />
      </section>
    </div>
  );
}
