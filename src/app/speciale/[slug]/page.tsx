import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { RightsBox, ScopeLine } from "@/components/InfoBlocks";
import { Rail } from "@/components/Rail";
import { SourceLine } from "@/components/SourceLine";
import { StaleFlag } from "@/components/StaleFlag";
import { TickLegend, WaitList } from "@/components/WaitList";
import { DATA, findGroup, latestRecords, nationalRecord } from "@/lib/data";
import { formatDays, formatNumber } from "@/lib/format";
import { LAYOUT } from "@/lib/layout";
import { rankRecords, spread } from "@/lib/rank";
import { OG_IMAGES, groupMeta, groupPath, regionPath } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return DATA.groups.map((g) => ({ slug: g.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const g = findGroup((await params).slug);
  if (!g) return {};
  const m = groupMeta(g, DATA.source.period.latestLabel);
  return { ...m, alternates: { canonical: groupPath(g) }, openGraph: { ...m, url: groupPath(g), images: OG_IMAGES } };
}

export default async function GroupPage({ params }: Params) {
  const g = findGroup((await params).slug);
  if (!g) notFound();
  const records = latestRecords(g.slug);
  const ranked = rankRecords(records);
  const national = nationalRecord(g.slug);
  const s = spread(records);
  const period = DATA.source.period.latestLabel;
  const lower = g.label.charAt(0).toLowerCase() + g.label.slice(1);

  const b = LAYOUT === "b";
  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-2 lg:pb-12">
        <Breadcrumb items={[{ label: "Forside", href: "/" }, { label: g.label }]} />
        <h1 className="mt-2 text-2xl font-bold">Ventetid på {lower}</h1>
        {/* The quarter belongs to the context line above the figure; the lead does not print it a third time (round 2). */}
        <p className="mt-3 text-lg text-muted">
          Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion. <ScopeLine href="/#speciallaeger" />
        </p>
      </div>
      <div className={b ? "" : "lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12"}>
        <div>
          <section
            aria-labelledby="landet"
            className={`rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6 ${b ? "md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-10" : ""}`}
            data-testid="result"
          >
            <div>
              <h2 id="landet" className="text-base font-normal text-muted">Hele landet, {period}</h2>
              <div className="mt-1" data-testid="national-figure" data-record-id={national.id}>
                <p className="tabular text-3xl font-bold">
                  {national.waitDays !== null ? <span data-figure="wait">{formatDays(national.waitDays)}</span> : "Ikke offentliggjort"}
                </p>
                <p className="mt-1 text-base">
                  gennemsnitlig ventetid for patienter i hele landet
                  {national.courses !== null && <>, <span data-figure="courses">{formatNumber(national.courses)}</span> forløb</>}.
                </p>
                <StaleFlag periodEnd={national.periodEnd} className="mt-2 inline-block" />
              </div>
            </div>
            <div>
              <h3 className={`mt-6 text-base font-bold ${b ? "md:mt-0" : ""}`}>Alle regioner, kortest først</h3>
              <TickLegend national={national} short />
              <WaitList ranked={ranked} national={national} sourcePublished={DATA.source.published} regionHref={(r) => regionPath(g, { slug: r.region })} label={`Ventetid på ${lower}, efter bopælsregion, kortest først`} />
              {/* The spread summarises the list it follows, in plain text: the big figure above stays the one number to read (round 2). */}
              {s.shortest && s.longest ? (
                <p className="mt-6 max-w-measure text-base" data-testid="spread">
                  Fra <span className="tabular" data-figure="wait">{formatDays(s.shortest.waitDays)}</span> i {s.shortest.regionName} til{" "}
                  <span className="tabular" data-figure="wait">{formatDays(s.longest.waitDays)}</span> i {s.longest.regionName}. Den midterste af
                  de {s.n} regioner ligger på <span className="tabular" data-figure="median">{formatDays(s.median)}</span> (medianen).
                </p>
              ) : (
                <p className="mt-6 max-w-measure text-base" data-testid="spread">Ingen regioner har offentliggjorte tal for {period}.</p>
              )}
            </div>
            <div className={b ? "md:col-span-2" : ""}>
              <SourceLine source={DATA.source} derived />
            </div>
          </section>
          <p className="mt-6 max-w-measure text-base text-muted">
            Tallene gælder Sundhedsdatastyrelsens gruppe »{g.official.label ?? g.official.title}«. Regionen er patientens bopælsregion, ikke sygehusets, og tallet er afsluttet ventetid, ikke en
            forventning. <Link href="/metode">Sådan er tallene opgjort</Link>.
          </p>
          <RightsBox />
        </div>
        <Rail group={g} bottom={b} />
      </div>
    </>
  );
}
