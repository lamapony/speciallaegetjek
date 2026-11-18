import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Rail } from "@/components/Rail";
import { SourceLine } from "@/components/SourceLine";
import { TickLegend, WaitList } from "@/components/WaitList";
import { DATA, findGroup, latestRecords, nationalRecord } from "@/lib/data";
import { formatDays } from "@/lib/format";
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

  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-6">
        <p className="text-sm"><Link href="/" className="inline-flex min-h-11 items-center">Alle behandlinger</Link></p>
        <h1 className="text-2xl font-bold sm:text-3xl">Ventetid på {lower}</h1>
        <p className="mt-3 text-lg text-muted">Gennemsnitlig ventetid til behandling på offentlige sygehuse, {period}, efter bopælsregion.</p>
      </div>
      <div className="lg:grid lg:grid-cols-[18rem_minmax(0,44rem)] lg:gap-12">
        <div className="lg:order-2">
          <section aria-labelledby="regioner" className="rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6" data-testid="result">
            <h2 id="regioner" className="text-xl font-bold">Forskellen mellem regionerne</h2>
            {s.shortest && s.longest ? (
              <p className="mt-3 max-w-[58ch] text-lg" data-testid="spread">
                Fra <strong className="tabular" data-figure="wait">{formatDays(s.shortest.waitDays)}</strong> i {s.shortest.regionName} til{" "}
                <strong className="tabular" data-figure="wait">{formatDays(s.longest.waitDays)}</strong> i {s.longest.regionName}. Den midterste af
                de {s.n} regioner ligger på <strong className="tabular" data-figure="median">{formatDays(s.median)}</strong> (medianen).
              </p>
            ) : (
              <p className="mt-3 max-w-[58ch] text-lg" data-testid="spread">Ingen regioner har offentliggjorte tal for {period}.</p>
            )}
            <TickLegend national={national} />
            <WaitList ranked={ranked} national={national} regionHref={(r) => regionPath(g, { slug: r.region })} label={`Ventetid på ${lower}, efter bopælsregion, kortest først`} />
            <SourceLine source={DATA.source} derived />
          </section>
          <p className="mt-6 max-w-[58ch] text-base text-muted">
            Tallene gælder Sundhedsdatastyrelsens gruppe &quot;{g.official.label ?? g.official.title}&quot;. Regionen er patientens bopælsregion, ikke sygehusets, og tallet er afsluttet ventetid, ikke en
            forventning. <Link href="/metode">Sådan er tallene opgjort</Link>.
          </p>
        </div>
        <Rail group={g} />
      </div>
    </>
  );
}
