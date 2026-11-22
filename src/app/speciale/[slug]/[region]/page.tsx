import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswerFigure } from "@/components/AnswerFigure";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ResultNote, RightsBox, ScopeLine } from "@/components/InfoBlocks";
import { SourceLine } from "@/components/SourceLine";
import { Rail } from "@/components/Rail";
import { StaleFlag } from "@/components/StaleFlag";
import { TickLegend, WaitList } from "@/components/WaitList";
import { DATA, findGroup, findRegion, history, latestRecords, nationalRecord, placeRegions } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { rankRecords } from "@/lib/rank";
import { isStale } from "@/lib/stale";
import { OG_BASE, groupPath, regionMeta, regionPath } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return DATA.groups.flatMap((g) => placeRegions().map((r) => ({ slug: g.slug, region: r.slug })));
}

type Params = { params: Promise<{ slug: string; region: string }> };

async function resolve(params: Params["params"]) {
  const p = await params;
  const g = findGroup(p.slug);
  const r = findRegion(p.region);
  if (!g || !r || r.slug === "hele-landet") return null;
  return { g, r };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const x = await resolve(params);
  if (!x) return {};
  const m = regionMeta(x.g, x.r, DATA.source.period.latestLabel, {
    national: nationalRecord(x.g.slug),
    mine: latestRecords(x.g.slug).find((rec) => rec.region === x.r.slug),
    stale: isStale(DATA.source.period.latestEnd, new Date(DATA.source.fetchedAt)),
  });
  return { ...m, alternates: { canonical: regionPath(x.g, x.r) }, openGraph: { ...OG_BASE, ...m, url: regionPath(x.g, x.r) } };
}

export default async function RegionPage({ params }: Params) {
  const x = await resolve(params);
  if (!x) notFound();
  const { g, r } = x;
  const ranked = rankRecords(latestRecords(g.slug));
  const national = nationalRecord(g.slug);
  const mine = ranked.find((x) => x.record.region === r.slug)!;
  const hist = history(g.slug, r.slug, 8);
  const natHist = history(g.slug, "hele-landet", 8);
  const lower = g.label.charAt(0).toLowerCase() + g.label.slice(1);

  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-2 lg:pb-12">
        <Breadcrumb items={[{ label: "Forside", href: "/" }, { label: g.label, href: groupPath(g), phoneLabel: "Alle regioner for denne behandling" }, { label: r.name }]} />
        {/* "i" never ends a line (a no-break space ties it to "Region"), but the region name may wrap: a nowrap span here
            made the page scroll sideways once text was enlarged (round 3, v2 r2). */}
        <h1 className="mt-2 text-2xl font-bold">Ventetid på {lower} i{"\u00a0"}{r.name}</h1>
        <p className="mt-3 text-lg text-muted">
          Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion. <ScopeLine href="/#speciallaeger" />
        </p>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12">
      <div>

      {/* v2 r1: two figure blocks, each with its own source line. Round 2 had one block with one source line after the
          history, about 1,190 px below the figure at 375 (TASKS.md T5); the answer and the list now close with theirs. */}
      <section aria-labelledby="seneste" className="rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6" data-testid="region-latest">
        <h2 id="seneste" className="text-base font-normal text-muted">
          {/* Phones: the region is in the H1 right above, so only the quarter shows (screen readers hear both). */}
          <span className="sr-only sm:not-sr-only">{r.name}, </span>
          {mine.record.periodLabel}
        </h2>
        <div className="mt-1" data-testid="my-region" data-record-id={mine.record.id}>
          <AnswerFigure record={mine.record} who="patienter bosat i regionen" />
          <StaleFlag periodEnd={mine.record.periodEnd} className="mt-2 inline-block" />
        </div>
        <TickLegend national={national} plain />

        {/* Round 2: how the region compares comes before how it has changed. */}
        <div className="mt-8" data-testid="result">
          <h3 id="alle" className="text-base font-bold">Alle regioner, kortest først</h3>
          <TickLegend national={national} short />
          <WaitList ranked={ranked} national={national} sourcePublished={DATA.source.published} highlight={r.slug} markLabel="valgt region" current={r.slug} regionHref={(x) => regionPath(g, { slug: x.region })} label={`Ventetid på ${lower}, efter bopælsregion`} />
        </div>
        <SourceLine source={DATA.source} />
      </section>

      <ResultNote lead={g.showNote && <>{g.note} </>} />
      {/* Below 64rem the side column's treatment links come after the history, about three screens down: one link here
          takes the reader to them, region kept (TASKS.md T6, v2 r2). It follows the qualifier, so the qualifier still
          reads as the result's note. From 64rem the links are in view beside the result. */}
      <p className="mt-2 lg:hidden">
        <a href="#andre-behandlinger" className="inline-flex min-h-11 items-center" data-testid="other-treatments-jump">
          Andre behandlinger i {r.name}
        </a>
      </p>
      {/* Below 64rem the next step follows the list, before the history (T2); from 64rem it opens the side column. */}
      <RightsBox className="mt-12 lg:hidden" />

      <section aria-labelledby="udvikling" className="mt-12 rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6" data-testid="region-history">
        <div data-testid="history">
          <h2 id="udvikling" className="text-base font-bold">Udvikling, seneste {hist.length} kvartaler</h2>
          {/* The newest row decides: older rows are history by design, but the whole table is old once the newest is. */}
          <StaleFlag periodEnd={hist[0].periodEnd} className="mt-2 inline-block" />
          {/* The table spans the panel, as every evidence table does (DESIGN.md); at 1440 a fitted table left half the panel
              empty (v2 r1 carried item). The caution note keeps the running-text measure. */}
          <div>
          <table className="tabular mt-2 w-full text-left text-base [overflow-wrap:anywhere]">
            <caption className="sr-only">Gennemsnitlig ventetid i dage for {r.name} og hele landet, pr. kvartal</caption>
            <thead>
              <tr className="border-b border-line text-sm text-muted">
                <th scope="col" className="py-2 pr-3 align-bottom font-normal sm:pr-8">Kvartal</th>
                <th scope="col" className="py-2 pr-3 text-right align-bottom font-normal sm:pr-8">
                  <span className="hidden sm:inline">Bosat i </span>{r.name.replace("Region ", "")}
                </th>
                <th scope="col" className="py-2 text-right align-bottom font-normal">Hele landet</th>
              </tr>
            </thead>
            <tbody>
              {hist.map((h, i) => (
                <tr key={h.id} className="border-b border-line" data-testid="history-row" data-record-id={h.id}>
                  <th scope="row" className="keep py-2 pr-3 font-normal sm:pr-8">
                    {/* Written out as everywhere else from 40rem; phones get the abbreviation, expanded for screen readers. */}
                    <abbr title={h.periodLabel} className="no-underline sm:hidden">{h.periodLabel.replace("kvartal", "kvt.")}</abbr>
                    <span className="hidden sm:inline">{h.periodLabel}</span>
                  </th>
                  <td className="py-2 pr-3 text-right font-bold sm:pr-8">{h.waitDays !== null ? <span data-figure="wait">{formatDays(h.waitDays)}</span> : <span className="font-normal text-muted">Ikke offentliggjort</span>}</td>
                  <td className="py-2 text-right">{natHist[i].waitDays !== null ? <span data-figure="wait">{formatDays(natHist[i].waitDays)}</span> : <span className="text-muted">Ikke offentliggjort</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 max-w-measure text-sm text-muted">
            Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved sammenligning over tid, fordi registreringen stadig ensrettes.
          </p>
          </div>
          <SourceLine source={DATA.source} />
        </div>
      </section>
      </div>
      <Rail group={g} current={r.slug} />
      </div>
    </>
  );
}
