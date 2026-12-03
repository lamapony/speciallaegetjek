import { HomeExtendedChoiceRule } from "@/components/HomeExtendedChoiceRule";
import { HomeMsvSearchTerm } from "@/components/HomeMsvSearchTerm";
import { HomePatientGuidance } from "@/components/HomePatientGuidance";
import { HomeNotListedBox } from "@/components/HomeNotListedBox";
import { HomeTool } from "@/components/HomeTool";
import { MeaningBox, RightsBox, ScopeLine, SpecialistsLater } from "@/components/InfoBlocks";
import { hasWithin30 } from "@/components/Within30";
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { DATA, latestRecords, nationalRecord } from "@/lib/data";

import { HOME_OG, ldJson, websiteLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { ...HOME_OG, url: "/" } };

export default function Home() {
  const showDerived = DATA.groups.some((g) => hasWithin30(nationalRecord(g.slug)) || latestRecords(g.slug).some(hasWithin30));
  return (
    <>
      <script type="application/ld+json" data-testid="website-ld" dangerouslySetInnerHTML={{ __html: ldJson(websiteLd(DATA.source, SITE_URL)) }} />
      {/* The quarter is printed once, in the answer's context line, as on the inner pages (round 3). The scope line says
          what the figures cover before anything else, because the name invites the eye-specialist question (v2 r1, T4). */}
      <div className="max-w-[58ch] pb-4 pt-4 sm:pb-8 sm:pt-6">
        <h1 className="text-2xl font-bold">Hvor længe venter man på behandling på sygehus?</h1>
        <p className="mt-2 text-lg text-muted sm:mt-3">
          <span className="hidden sm:block">Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion.</span>
          <span className="block text-base sm:text-lg" data-testid="scope">
            <ScopeLine />
          </span>
        </p>
      </div>
      {/* v2 r1, variant A: one reading column (selects, answer, list, then the explanations); the next step (choosing a
          hospital) follows the result in the DOM and on phones, and from 64rem sits beside the column, in view down its
          whole length (one grid area spanning both rows, sticky inside it). */}
      <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:grid-rows-[auto_1fr] lg:justify-between lg:gap-x-12">
        <div className="lg:col-start-1 lg:row-start-1">
          <HomeTool />
        </div>
        <aside aria-label="Næste skridt" className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {/* The name to search for in Mit Sygehusvalg (funnel pass 24.11.2026 l) and the deadline rule (funnel pass 24.11.2026 p)
              follow the treatment picker. */}
          <RightsBox className="mt-12 lg:sticky lg:top-6 lg:mt-0" searchTerm={<HomeMsvSearchTerm />} extendedRule={<HomeExtendedChoiceRule />} guidance={<HomePatientGuidance />} />
        </aside>
        <div className="lg:col-start-1 lg:row-start-2">
          <MeaningBox source={DATA.source} showDerived={showDerived} />
          {/* "Mangler din behandling?" on the treatment select's label line lands here (funnel pass 22.11.2026 g). */}
          <HomeNotListedBox />
          <SpecialistsLater />
        </div>
      </div>
    </>
  );
}
