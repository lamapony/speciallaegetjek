import { HomeTool } from "@/components/HomeTool";
import { MeaningBox, RightsBox, SpecialistsLater } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";

export default function Home() {
  return (
    <>
      {/* Phones: tighter space and a shorter lead, so the national comparison shows above the fold at 375 × 812 (round 2).
          The quarter is printed once, in the answer's context line, as on the inner pages (round 3). */}
      <div className="max-w-[58ch] pb-6 pt-4 sm:pb-8 sm:pt-6">
        <h1 className="text-2xl font-bold">Hvor længe venter man på behandling på sygehus?</h1>
        <p className="mt-2 text-lg text-balance text-muted sm:mt-3">
          Vælg behandling og region.<span className="hidden sm:inline"> Tal fra Sundhedsdatastyrelsen, efter patientens bopælsregion.</span>
        </p>
      </div>
      <HomeTool />
      <div className="lg:max-w-[44rem] lg:ml-[calc(22rem+3rem)]">
        <MeaningBox source={DATA.source} />
        <RightsBox />
        <SpecialistsLater />
      </div>
    </>
  );
}
