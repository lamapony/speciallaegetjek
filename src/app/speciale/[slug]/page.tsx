import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SourceLine } from "@/components/SourceLine";
import { NationalNote, WaitList } from "@/components/WaitList";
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
    <article className="max-w-[44rem] pt-6">
      <p className="text-sm"><Link href="/" className="inline-flex min-h-11 items-center">Alle behandlinger</Link></p>
      <h1 className="text-2xl font-bold sm:text-3xl">Ventetid på {lower}</h1>
      <p className="mt-3 text-lg text-muted">
        Gennemsnitlig ventetid til behandling på offentlige sygehuse i {period}, efter patientens bopælsregion. {g.note}
      </p>

      <section aria-labelledby="spredning" className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6" data-testid="spread">
        <h2 id="spredning" className="text-xl font-bold">Forskellen mellem regionerne</h2>
        <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Kortest</dt>
            <dd className="tabular text-lg font-bold"><span data-figure="wait">{formatDays(s.shortest?.waitDays ?? null)}</span></dd>
            <dd className="text-sm">{s.shortest?.regionName ?? "Ikke offentliggjort"}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Midterste region (median, egen beregning)</dt>
            <dd className="tabular text-lg font-bold"><span data-figure="median">{formatDays(s.median)}</span></dd>
            <dd className="text-sm">af {s.n} regioner med tal</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Længst</dt>
            <dd className="tabular text-lg font-bold"><span data-figure="wait">{formatDays(s.longest?.waitDays ?? null)}</span></dd>
            <dd className="text-sm">{s.longest?.regionName ?? "Ikke offentliggjort"}</dd>
          </div>
        </dl>
        <NationalNote national={national} />
        <SourceLine source={DATA.source} derived />
      </section>

      <section aria-labelledby="regioner" className="mt-8 rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6" data-testid="result">
        <h2 id="regioner" className="text-xl font-bold">Alle regioner, kortest først</h2>
        <WaitList ranked={ranked} national={national} regionHref={(r) => regionPath(g, { slug: r.region })} label={`Ventetid på ${lower}, efter bopælsregion`} />
        <SourceLine source={DATA.source} />
      </section>

      <p className="mt-6 text-sm text-muted">
        Regionen er patientens bopælsregion, ikke sygehusets. Ventetiden er afsluttet ventetid, ikke en forventning.{" "}
        <Link href="/metode">Sådan er tallene opgjort</Link>.
      </p>

      <nav aria-labelledby="andre" className="mt-10">
        <h2 id="andre" className="text-xl font-bold">Andre behandlinger</h2>
        <ul className="mt-3 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {DATA.groups.filter((o) => o.slug !== g.slug).map((o) => (
            <li key={o.slug}><Link href={groupPath(o)} className="inline-flex min-h-11 items-center">{o.label}</Link></li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
