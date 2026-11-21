import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { RightsBox, ScopeLine } from "@/components/InfoBlocks";
import { SourceLine } from "@/components/SourceLine";
import { Rail } from "@/components/Rail";
import { StaleFlag } from "@/components/StaleFlag";
import { TickLegend, WaitList } from "@/components/WaitList";
import { DATA, findGroup, findRegion, history, latestRecords, nationalRecord, placeRegions } from "@/lib/data";
import { formatDays, formatNumber } from "@/lib/format";
import { LAYOUT } from "@/lib/layout";
import { rankRecords } from "@/lib/rank";
import { OG_IMAGES, groupPath, regionMeta, regionPath } from "@/lib/seo";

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
  const m = regionMeta(x.g, x.r, DATA.source.period.latestLabel);
  return { ...m, alternates: { canonical: regionPath(x.g, x.r) }, openGraph: { ...m, url: regionPath(x.g, x.r), images: OG_IMAGES } };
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
  const b = LAYOUT === "b";

  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-2 lg:pb-12">
        <Breadcrumb items={[{ label: "Forside", href: "/" }, { label: g.label, href: groupPath(g), phoneLabel: "Alle regioner for denne behandling" }, { label: r.name }]} />
        {/* "i {region}" never splits: the long somatik title otherwise leaves "i" alone at a line end on phones (round 3). */}
        <h1 className="mt-2 text-2xl font-bold">Ventetid på {lower} <span className="whitespace-nowrap">i {r.name}</span></h1>
        <p className="mt-3 text-lg text-muted">
          Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion. <ScopeLine href="/#speciallaeger" />
        </p>
      </div>
      <div className={b ? "" : "lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12"}>
      <div>

      {/* One block: the latest figure, all regions, then the history, with one source line (round 1 and 2: repeated source lines were noise). */}
      <section
        aria-labelledby="seneste"
        className={`rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6 ${b ? "md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-10" : ""}`}
        data-testid="region-latest"
      >
        <div>
        <h2 id="seneste" className="text-base font-normal text-muted">
          {/* Phones: the region is in the H1 right above, so only the quarter shows (screen readers hear both). */}
          <span className="sr-only sm:not-sr-only">{r.name}, </span>
          {mine.record.periodLabel}
        </h2>
        <div className="mt-1" data-testid="my-region" data-record-id={mine.record.id}>
          <p className="tabular text-3xl font-bold">
            {mine.record.waitDays !== null ? <span data-figure="wait">{formatDays(mine.record.waitDays)}</span> : "Ikke offentliggjort"}
          </p>
          <p className="mt-1 text-base">
            gennemsnitlig ventetid for patienter bosat i regionen
            {mine.record.courses !== null && <>, <span data-figure="courses">{formatNumber(mine.record.courses)}</span> forløb</>}.
          </p>
          <StaleFlag periodEnd={mine.record.periodEnd} className="mt-2 inline-block" />
        </div>
        <TickLegend national={national} plain />
        </div>

        {/* Round 2: how the region compares comes before how it has changed; one block, one source line. */}
        <div className={`mt-8 ${b ? "md:mt-0" : ""}`} data-testid="result">
          <h3 id="alle" className="text-base font-bold">Alle regioner, kortest først</h3>
          <TickLegend national={national} short />
          <WaitList ranked={ranked} national={national} sourcePublished={DATA.source.published} highlight={r.slug} markLabel="valgt region" regionHref={(x) => regionPath(g, { slug: x.region })} label={`Ventetid på ${lower}, efter bopælsregion`} />
        </div>

        <div className={`mt-10 ${b ? "md:col-span-2" : ""}`} data-testid="history">
          <h3 id="udvikling" className="text-base font-bold">Udvikling, seneste {hist.length} kvartaler</h3>
          {/* The newest row decides: older rows are history by design, but the whole table is old once the newest is. */}
          <StaleFlag periodEnd={hist[0].periodEnd} className="mt-2 inline-block" />
          {/* From 40rem the table fits its columns and the caution note wraps to the table's width (it does not widen it), so the block has one right edge. */}
          <div className="sm:w-fit">
          <table className="tabular mt-2 w-full text-left text-base sm:w-auto">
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
                <tr key={h.id} className="border-b border-line/60" data-testid="history-row" data-record-id={h.id}>
                  <th scope="row" className="whitespace-nowrap py-2 pr-3 font-normal sm:pr-8">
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
          <p className="mt-3 max-w-measure text-sm text-muted sm:w-0 sm:min-w-full">
            Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved sammenligning over tid, fordi registreringen stadig ensrettes.
          </p>
          </div>
          <SourceLine source={DATA.source} />
        </div>
      </section>


      {/* The Mit Sygehusvalg link moved into the next-step block right below (v2 r1); the qualifier stays here. */}
      <p className="mt-6 max-w-measure text-sm text-muted">
        Regionen er patientens bopælsregion, ikke sygehusets. Den forventede ventetid på et bestemt sygehus står på Mit
        Sygehusvalg.
      </p>
      <RightsBox />
      </div>
      <Rail group={g} current={r.slug} bottom={b} />
      </div>
    </>
  );
}
