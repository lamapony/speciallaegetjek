import { HomeTool } from "@/components/HomeTool";
import { MeaningBox, RightsBox, SpecialistsLater } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";

export default function Home() {
  return (
    <>
      <div className="max-w-[58ch] pb-8 pt-6">
        <h1 className="text-2xl font-bold">Hvor længe venter man på behandling på sygehus?</h1>
        <p className="mt-3 text-lg text-muted">
          Vælg behandling og region. Tal fra Sundhedsdatastyrelsen, {DATA.source.period.latestLabel}.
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
