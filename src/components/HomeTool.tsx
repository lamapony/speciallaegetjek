"use client";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { DATA, findGroup, latestRecords, nationalRecord } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { rankRecords } from "@/lib/rank";
import { parseHash, toHash, type ToolState } from "@/lib/url-state";
import { SourceLine } from "./SourceLine";
import { NationalNote, WaitList } from "./WaitList";

const DEFAULT: ToolState = { group: "somatik", region: "hele-landet" };
const GROUPS = DATA.groups.map((g) => g.slug);
const REGIONS = DATA.regions.map((r) => r.slug);

function Select({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-base font-bold">{label}</label>
      <select
        id={id}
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

  return (
    <div className="lg:grid lg:grid-cols-[18rem_minmax(0,44rem)] lg:gap-12">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Vælg behandling og region">
          <Select label="Behandling" value={state.group} onChange={(g) => update({ ...state, group: g })}>
            {DATA.groups.map((g) => (
              <option key={g.slug} value={g.slug}>{g.label}</option>
            ))}
          </Select>
          <Select label="Din region" value={state.region} onChange={(r) => update({ ...state, region: r })}>
            {DATA.regions.map((r) => (
              <option key={r.slug} value={r.slug}>{r.slug === "hele-landet" ? "Hele landet (alle regioner)" : r.name}</option>
            ))}
          </Select>
        </form>
        <p className="mt-3 text-sm text-muted">{group.note}</p>
      </div>

      <section aria-labelledby="svar" aria-live="polite" className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6 lg:mt-0" data-testid="result">
        <h2 id="svar" className="text-xl font-bold">
          {group.label}, {period.replace("kvartal", "kvt.")}
        </h2>
        {mine ? (
          <p className="mt-2 text-lg" data-testid="my-region">
            Patienter bosat i {mine.regionName} ventede i gennemsnit{" "}
            {mine.waitDays !== null ? (
              <strong className="tabular" data-figure="wait">{formatDays(mine.waitDays)}</strong>
            ) : (
              <strong>(ikke offentliggjort)</strong>
            )}{" "}
            på at begynde behandlingen.
          </p>
        ) : (
          <p className="mt-2 text-lg">
            Gennemsnitlig ventetid efter bopælsregion, kortest først. Vælg din region for at se den fremhævet.
          </p>
        )}
        <WaitList
          ranked={ranked}
          national={national}
          highlight={state.region}
          label={`Ventetid på ${lower}, efter bopælsregion, kortest først`}
        />
        <NationalNote national={national} />
        <p className="mt-4 text-sm">
          <Link prefetch={false} href={`/speciale/${group.slug}`} className="inline-flex min-h-11 items-center">
            Mere om ventetid på {lower}
          </Link>
          {state.region !== "hele-landet" && (
            <>
              {" "}
              <Link prefetch={false} href={`/speciale/${group.slug}/${state.region}`} className="inline-flex min-h-11 items-center">
                Udvikling i {mine?.regionName}
              </Link>
            </>
          )}
        </p>
        <SourceLine source={DATA.source} />
      </section>
    </div>
  );
}
