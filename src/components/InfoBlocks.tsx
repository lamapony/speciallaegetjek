import { LINKS, REFERRAL } from "@/lib/constants";
import type { Source } from "@/lib/types";

/** What the number means, as defined by the publisher. */
export function MeaningBox({ source }: { source: Source }) {
  return (
    <section aria-labelledby="betydning" className="mt-12">
      <h2 id="betydning" className="text-xl font-bold">Hvad betyder tallet?</h2>
      <div className="mt-3 max-w-[58ch] space-y-3">
        <p>
          Tallet er den gennemsnitlige ventetid i dage for de patienter, der begyndte en behandling på sygehus i
          kvartalet. Det er afsluttet ventetid, ikke en forventning til, hvor længe du skal vente.
        </p>
        <p>
          Regionen er den region, patienten boede i, da behandlingen begyndte. Den siger ikke, hvilket sygehus
          patienten blev behandlet på.
        </p>
        <p>
          Sundhedsdatastyrelsen skriver, at registreringspraksis varierer mellem regionerne, og at regionale
          sammenligninger derfor skal foretages med ekstra varsomhed.{" "}
          <a href={source.pageUrl} target="_blank" rel="noopener noreferrer">Læs publikationen hos Sundhedsdatabanken</a>.
        </p>
      </div>
    </section>
  );
}

/** Patient rights: links to the official explanations, no paraphrased rules. */
export function RightsBox() {
  return (
    <section aria-labelledby="rettigheder" className="mt-12">
      <h2 id="rettigheder" className="text-xl font-bold">Hvis du selv vil vælge sygehus</h2>
      <ul className="mt-3 max-w-[58ch] space-y-1">
        <li>
          <a href={LINKS.fritSygehusvalg} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Frit og udvidet frit sygehusvalg på borger.dk
          </a>
        </li>
        <li>
          <a href={LINKS.mitSygehusvalg} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Forventet ventetid på det enkelte sygehus: Mit Sygehusvalg
          </a>
        </li>
      </ul>
      <p className="mt-2 max-w-[58ch] text-sm text-muted">
        Spørg din læge eller regionens patientvejledning, hvis du er i tvivl om dine muligheder.
      </p>
    </section>
  );
}

/** Practising specialists: no allowed open source, so no figures and no promise of a date. Explained, with links to the official lookups. */
export function SpecialistsLater() {
  return (
    <section aria-labelledby="speciallaeger" className="mt-12 rounded-[var(--radius-panel)] border border-line bg-surface p-4 sm:p-6" data-testid="specialists-later">
      <div className="max-w-[58ch]">
      <h2 id="speciallaeger" className="text-xl font-bold">Ventetid hos praktiserende speciallæger</h2>
      <p className="mt-3">
        Øjenlæger, ørelæger, hudlæger, psykiatere og andre praktiserende speciallæger oplyser deres ventetid på
        sundhed.dk. Der findes endnu ingen åben, officiel datafil med de tal, som vi må hente. Derfor viser vi dem ikke
        her, i stedet for at gætte.
      </p>
      <ul className="mt-3 space-y-1">
        <li>
          <a href={LINKS.findBehandler} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Find speciallæge og ventetid på sundhed.dk
          </a>
        </li>
        <li>
          <a href={LINKS.minLaegeApp} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Min Læge-appen (Find speciallæge)
          </a>
        </li>
      </ul>
      <h3 className="mt-4 text-base font-bold">Skal du have en henvisning?</h3>
      <ul className="mt-2 space-y-1" data-testid="referral">
        {REFERRAL.value.withoutReferral.map((s) => (
          <li key={s}>{s}: kræver ikke henvisning fra egen læge.</li>
        ))}
        <li>
          {REFERRAL.value.withReferral}: kræver som udgangspunkt henvisning fra egen læge. Bekendtgørelsen har flere
          undtagelser, så spørg din læge, hvis du er i tvivl.
        </li>
      </ul>
      <p className="mt-2 text-sm text-muted">
        Gælder sygesikringsgruppe 1. Kilde:{" "}
        <a href={REFERRAL.sourceUrl} target="_blank" rel="noopener noreferrer">Bekendtgørelse nr. 605 af 4. juni 2024, <span className="whitespace-nowrap">§ 7</span></a>.
      </p>
      </div>
    </section>
  );
}
