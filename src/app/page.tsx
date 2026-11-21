import { HomeTool } from "@/components/HomeTool";
import { MeaningBox, RightsBox, ScopeLine, SpecialistsLater } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";
import { LAYOUT } from "@/lib/layout";

export default function Home() {
  const head = (
    // The quarter is printed once, in the answer's context line, as on the inner pages (round 3). The scope line says
    // what the figures cover before anything else, because the name invites the eye-specialist question (v2 r1, T4).
    <div className="max-w-[58ch] pb-5 pt-4 sm:pb-8 sm:pt-6">
      <h1 className="text-2xl font-bold">Hvor længe venter man på behandling på sygehus?</h1>
      <p className="mt-2 text-lg text-muted sm:mt-3">
        <span className="hidden sm:block">Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion.</span>
        <span className="block text-base sm:text-lg" data-testid="scope">
          <ScopeLine />
        </span>
      </p>
    </div>
  );

  if (LAYOUT === "b")
    return (
      <>
        {head}
        <HomeTool />
        <div className="max-w-[44rem]">
          <RightsBox />
          <MeaningBox source={DATA.source} />
          <SpecialistsLater />
        </div>
      </>
    );

  return (
    <>
      {head}
      {/* Reading column with the tool; the next step (choosing a hospital) sits beside it from 64rem, after it below. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12">
        <div>
          <HomeTool />
        </div>
        <aside aria-label="Næste skridt" className="lg:sticky lg:top-6 lg:self-start lg:pt-[calc(1.5rem+0.25rem)]">
          <RightsBox className="mt-12 lg:mt-0" />
        </aside>
      </div>
      <div className="max-w-[44rem]">
        <MeaningBox source={DATA.source} />
        <SpecialistsLater />
      </div>
    </>
  );
}
