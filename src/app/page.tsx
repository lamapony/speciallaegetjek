import { HomeTool } from "@/components/HomeTool";
import { MeaningBox, RightsBox, SpecialistsLater } from "@/components/InfoBlocks";
import { DATA } from "@/lib/data";

export default function Home() {
  return (
    <>
      <div className="max-w-[44rem] pb-8 pt-6 lg:ml-[calc(18rem+3rem)]">
        <h1 className="text-2xl font-bold sm:text-3xl">Hvor længe venter man på behandling på sygehus?</h1>
        <p className="mt-3 text-lg text-muted">
          Vælg en behandling og din region. Du ser, hvor mange dage patienterne i gennemsnit ventede i{" "}
          {DATA.source.period.latestLabel}, efter Sundhedsdatastyrelsens opgørelse.
        </p>
      </div>
      <HomeTool />
      <div className="lg:ml-[calc(18rem+3rem)]">
        <MeaningBox source={DATA.source} />
        <RightsBox />
        <SpecialistsLater />
      </div>
    </>
  );
}
