import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnswerFigure } from "@/components/AnswerFigure";
import { Breadcrumb } from "@/components/Breadcrumb";
import { HISTORY_ID, HistoryBlock, HistoryJump } from "@/components/History";
import { ExtendedChoiceRule, FreeChoiceRule, GroupMix, isMixedGroup, PatientGuidance, PatientGuidanceLine, ResultNote, RightsBox, ScopeLine } from "@/components/InfoBlocks";
import { SourceLine } from "@/components/SourceLine";
import { OTHER_TREATMENTS_ID, Rail } from "@/components/Rail";
import { RegionHelp } from "@/components/RegionHelp";
import { ShareButton } from "@/components/ShareButton";
import { StaleFlag } from "@/components/StaleFlag";
import { Within30Line, hasWithin30 } from "@/components/Within30";
import { TickLegend, WaitList } from "@/components/WaitList";
import { DATA, findGroup, findRegion, history, latestRecords, nationalRecord, placeRegions, yearBefore } from "@/lib/data";
import { rankRecords } from "@/lib/rank";
import { OG_BASE, groupPath, regionLinks, regionPath } from "@/lib/seo";
import { pageMeta, resultOgImages } from "@/lib/share";
import { homeHref } from "@/lib/url-state";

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
  const m = x && pageMeta(x.g.slug, x.r.slug);
  if (!m) return {};
  const { path, title, description } = m;
  return { title, description, alternates: { canonical: path }, openGraph: { ...OG_BASE, images: resultOgImages(x.g.slug, x.r.slug), title, description, url: path } };
}

export default async function RegionPage({ params }: Params) {
  const x = await resolve(params);
  if (!x) notFound();
  const { g, r } = x;
  const ranked = rankRecords(latestRecords(g.slug));
  const national = nationalRecord(g.slug);
  const mine = ranked.find((x) => x.record.region === r.slug)!;
  const hist = history(g.slug, r.slug, DATA.quarters.length);
  const natHist = history(g.slug, "hele-landet", DATA.quarters.length);
  const lower = g.label.charAt(0).toLowerCase() + g.label.slice(1);

  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-2 lg:pb-12">
        <Breadcrumb items={[{ label: "Forside", href: homeHref({ group: g.slug, region: r.slug }) }, { label: g.label, href: groupPath(g), phoneLabel: "Alle regioner for denne behandling" }, { label: r.name }]} path={regionPath(g, r)} />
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
        <Within30Line record={mine.record} national={national} />
        <HistoryJump place={r.name} yearAgo={yearBefore(g.slug, r.slug)} where="i regionen" />

        {/* Round 2: how the region compares comes before how it has changed. */}
        <div className="mt-8" data-testid="result">
          <h3 id="alle" className="text-base font-bold">Alle regioner, kortest først</h3>
          <TickLegend national={national} short />
          <WaitList ranked={ranked} national={national} sourcePublished={DATA.source.published} highlight={r.slug} markLabel="valgt region" current={r.slug} regionHref={(x) => regionPath(g, { slug: x.region })} label={`Ventetid på ${lower}, efter bopælsregion`} />
          {/* Funnel pass 23.11.2026 g: after the answer and the list, before the source line that closes the block. */}
          <ShareButton meta={pageMeta(g.slug, r.slug)!} className="mt-4" />
        </div>
        {/* The share of courses within 30 days is our calculation from the publisher's counts (funnel pass 23.11.2026 k). */}
        <SourceLine source={DATA.source} derived={hasWithin30(mine.record)} />
      </section>

      <ResultNote lead={g.showNote ? g.note : undefined} mix={isMixedGroup(g) ? <GroupMix group={g} region={r.slug} /> : undefined} />
      {/* The note says the region is where the patient lives; the list says which towns that is, with this region first
          and the others opening the same treatment's page for theirs (funnel pass 24.11.2026 g). */}
      <RegionHelp className="mt-2" current={r.slug} links={regionLinks(g, placeRegions())} />
      {/* From 64rem the side column's next step leaves out the hospital-choice rules (they pushed T6's links below the first screen), so
          they follow the note here; below 64rem they are in the next-step block (funnel pass 23.11.2026 c, i). */}
      <FreeChoiceRule className="mt-4 hidden lg:block" />
      <ExtendedChoiceRule className="mt-3 hidden lg:block" group={g.slug} />
      <PatientGuidanceLine className="mt-2 hidden lg:block">
        <PatientGuidance region={r.slug} />
      </PatientGuidanceLine>
      {/* Below 64rem the side column's treatment links come after the history, about three screens down: one link here
          takes the reader to them, region kept (TASKS.md T6, v2 r2). It follows the qualifier, so the qualifier still
          reads as the result's note. From 64rem the links are in view beside the result. */}
      <p className="mt-2 lg:hidden print:hidden">
        <a href={`#${OTHER_TREATMENTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="other-treatments-jump">
          Andre behandlinger i {r.name}
        </a>
      </p>
      {/* Below 64rem the next step follows the list, before the history (T2); from 64rem it opens the side column. */}
      <RightsBox className="mt-12 lg:hidden" group={g.slug} region={r.slug} />

      <HistoryBlock national={natHist} region={{ name: r.name, rows: hist }} headingId={HISTORY_ID} testId="region-history" />
      </div>
      <Rail group={g} current={r.slug} />
      </div>
    </>
  );
}
