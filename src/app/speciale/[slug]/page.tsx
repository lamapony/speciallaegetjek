import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswerFigure } from "@/components/AnswerFigure";
import { Breadcrumb } from "@/components/Breadcrumb";
import { HISTORY_ID, HistoryBlock, HistoryJump } from "@/components/History";
import { ChoiceRulesSection, derivedKind, GroupMix, isMixedGroup, ResultNote, RightsBox, RightsJump, ScopeLine } from "@/components/InfoBlocks";
import { OtherTreatmentsJump, Rail } from "@/components/Rail";
import { RegionHelp } from "@/components/RegionHelp";
import { ShareButton } from "@/components/ShareButton";
import { SourceLine } from "@/components/SourceLine";
import { StaleFlag } from "@/components/StaleFlag";
import { Within30Line, hasWithin30 } from "@/components/Within30";
import { TickLegend, WaitList } from "@/components/WaitList";
import { SITE_URL } from "@/lib/constants";
import { DATA, findGroup, history, latestRecords, nationalRecord, placeRegions, publishedPeriod, yearBefore } from "@/lib/data";
import { formatDays } from "@/lib/format";
import { rankRecords, spread } from "@/lib/rank";
import { OG_BASE, groupPath, ldJson, regionLinks, regionPath, resultPageLd } from "@/lib/seo";
import { pageMeta, resultOgImages } from "@/lib/share";
import { homeHref } from "@/lib/url-state";

export const dynamicParams = false;
export function generateStaticParams() {
  return DATA.groups.map((g) => ({ slug: g.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const m = pageMeta(slug);
  if (!m) return {};
  const { path, title, description } = m;
  return { title, description, alternates: { canonical: path }, openGraph: { ...OG_BASE, images: resultOgImages(slug), title, description, url: path } };
}

export default async function GroupPage({ params }: Params) {
  const g = findGroup((await params).slug);
  if (!g) notFound();
  const records = latestRecords(g.slug);
  const ranked = rankRecords(records);
  const national = nationalRecord(g.slug);
  const s = spread(records);
  const derived = derivedKind(hasWithin30(national), s.median !== null);
  const period = DATA.source.period.latestLabel;
  const lower = g.label.charAt(0).toLowerCase() + g.label.slice(1);
  const meta = pageMeta(g.slug)!;
  const pageLd = resultPageLd({
    ...meta,
    group: g,
    image: resultOgImages(g.slug)[0],
    temporalCoverage: publishedPeriod(g.slug),
    src: DATA.source,
    siteUrl: SITE_URL,
  });

  return (
    <>
      <script type="application/ld+json" data-testid="webpage-ld" dangerouslySetInnerHTML={{ __html: ldJson(pageLd) }} />
      <div className="max-w-[58ch] pb-8 pt-2 lg:pb-12">
        <Breadcrumb items={[{ label: "Forside", href: homeHref({ group: g.slug }), phoneLabel: "Til forsiden" }, { label: g.label }]} path={groupPath(g)} />
        <h1 className="mt-2 text-2xl font-bold">Ventetid på {lower}</h1>
        {/* The quarter belongs to the context line above the figure; the lead does not print it a third time (round 2). */}
        <p className="mt-3 text-lg text-muted">
          Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion. <ScopeLine href="/#speciallaeger" />
        </p>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12">
        <div>
          <section
            aria-labelledby="landet"
            className="rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6"
            data-testid="result"
          >
            <div>
              <h2 id="landet" className="text-base font-normal text-muted">Hele landet, {period}</h2>
              <div className="mt-1" data-testid="national-figure" data-record-id={national.id}>
                <AnswerFigure record={national} who="patienter i hele landet" />
                <StaleFlag periodEnd={national.periodEnd} className="mt-2 inline-block" />
              </div>
              <Within30Line record={national} className="mt-4" />
              <HistoryJump place="hele landet" yearAgo={yearBefore(g.slug, "hele-landet")} where="i hele landet" gap={hasWithin30(national) ? "mt-1" : "mt-4"} />
              {/* Below 64rem the next step is about two screens down; this names it on the first screen (funnel pass 25.11.2026 f). */}
              <RightsJump />
              {/* Below 64rem the side column's "Andre behandlinger", with the country's figure for each (funnel pass
                  25.11.2026 j), is about 3,800 px down at 375: the panel names it under the next step, as home's answer
                  and region pages do (funnel passes 25.11.2026 l, 26.11.2026 b). */}
              <OtherTreatmentsJump place="hele landet" />
            </div>
            <div>
              <h3 className="mt-6 text-base font-bold">Alle regioner, kortest først</h3>
              {/* Funnel pass 27.11.2026 c: no region is chosen on a treatment page, and the list's region names are the way
                  to one, so the municipality list sits with them, under "Efter hvor patienterne bor", as home's sits under
                  its region select. It was under the note, 1,725 to 1,901 px under the figure at 375 and 1,341 to 1,493 px at 1440: a
                  reader from a search who knows only her town read all five rows before learning it was there. */}
              <TickLegend national={national} short help={<RegionHelp className="mt-1" links={regionLinks(g, placeRegions())} />} />
              <WaitList ranked={ranked} national={national} sourcePublished={DATA.source.published} regionHref={(r) => regionPath(g, { slug: r.region })} label={`Ventetid på ${lower}, efter bopælsregion, kortest først`} />
              {/* The spread summarises the list it follows, in plain text: the big figure above stays the one number to read (round 2). */}
              {s.shortest && s.longest ? (
                <p className="mt-6 max-w-measure text-base" data-testid="spread">
                  Fra <span className="tabular keep" data-figure="wait">{formatDays(s.shortest.waitDays)}</span> i {s.shortest.regionName} til{" "}
                  <span className="tabular keep" data-figure="wait">{formatDays(s.longest.waitDays)}</span> i {s.longest.regionName}. Den midterste af
                  de {s.n} regioner ligger på <span className="tabular keep" data-figure="median">{formatDays(s.median)}</span> (medianen).
                </p>
              ) : (
                <p className="mt-6 max-w-measure text-base" data-testid="spread">Ingen regioner har offentliggjorte tal for {period}.</p>
              )}
              {/* Funnel pass 23.11.2026 g: after the answer, the list and its summary, before the source line. */}
              <ShareButton meta={meta} className="mt-4" />
            </div>
            <SourceLine source={DATA.source} derived={Boolean(derived)} />
          </section>
          {/* The plain gloss for "(somatik)" and the other group names, which home shows under the select (v2 r2). */}
          <ResultNote lead={<>{g.showNote && <>{g.note} </>}Tallene gælder Sundhedsdatastyrelsens gruppe »{g.official.label ?? g.official.title}«.</>} mix={isMixedGroup(g) ? <GroupMix group={g} /> : undefined} derived={derived} />
          {/* From 64rem the side column's next step leaves out the hospital-choice rules (they pushed T6's links below the first screen), so
              they follow the note here under their own heading (funnel pass 25.11.2026 d); below 64rem they are in the next-step block
              (funnel pass 23.11.2026 c, i). */}
          <ChoiceRulesSection group={g.slug} />
          {/* From 64rem the same block opens the side column (Rail), on the first screen. */}
          <RightsBox className="mt-12 lg:hidden" group={g.slug} />
          {/* Funnel pass 22.11.2026 (f): the national history, as the region page has its region's. Below 64rem it follows
              the next step, as on the region page; from 64rem it follows the note, beside the side column. */}
          <HistoryBlock national={history(g.slug, "hele-landet", DATA.quarters.length)} headingId={HISTORY_ID} testId="national-history" />
        </div>
        <Rail group={g} />
      </div>
    </>
  );
}
