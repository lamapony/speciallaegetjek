import Link from "next/link";
import { LINKS, REFERRAL } from "@/lib/constants";
import type { Source } from "@/lib/types";

/** What the number means, as defined by the publisher. */
export function MeaningBox({ source }: { source: Source }) {
  return (
    <section aria-labelledby="betydning" className="mt-12">
      <h2 id="betydning" className="text-xl font-bold">Hvad betyder tallet?</h2>
      <div className="mt-3 max-w-measure space-y-3">
        <p>
          Tallet er den gennemsnitlige ventetid i dage for de patienter, der begyndte en behandling på sygehus i
          kvartalet. Det er afsluttet ventetid, ikke en forventning til, hvor længe du skal vente.
        </p>
        <p>
          Regionen er den region, patienten boede i, da behandlingen begyndte. Den siger ikke, hvilket sygehus
          patienten blev behandlet på.
        </p>
        <p>
          Gennemsnittet omfatter også forløb med <span className="keep">0 dages</span> ventetid, typisk patienter, der
          udredes og begynder behandling samme dag. Sundhedsdatastyrelsen skriver, at regionerne registrerer de forløb
          forskelligt, og at regionale sammenligninger derfor skal foretages med ekstra varsomhed.{" "}
          <a href={source.pageUrl} rel="noopener noreferrer">Læs publikationen hos Sundhedsdatabanken</a>.
        </p>
      </div>
    </section>
  );
}

/**
 * The note under the result on treatment and region pages: what the figure is not. The region page is where a search
 * lands (TASKS.md T3), and until the funnel pass of 21.11.2026 it said only "bopælsregion, ikke sygehusets": nothing
 * there said the figure is not the reader's expected wait, nothing warned about comparing regions, and nothing linked
 * to /metode, although the list ranks the regions. One component, so both pages say the same.
 * Funnel pass 22.11.2026: the caution now says what varies. The publisher's own table title reads "inkl. forløb med 0
 * dages ventetid", and its note names exactly those courses ("typisk patienter som udredes og påbegynder behandling
 * samme dag") as the registration that differs between regions; until then only /metode said so.
 */
export function ResultNote({ lead }: { lead?: React.ReactNode }) {
  return (
    <p className="mt-6 max-w-measure text-base text-muted" data-testid="result-note">
      {lead}Regionen er patientens bopælsregion, ikke sygehusets, og tallet er afsluttet ventetid, ikke en forventning
      til, hvor længe du skal vente. Gennemsnittet omfatter også forløb med{" "}
      <span className="keep">0 dages</span> ventetid, typisk patienter, der udredes og begynder behandling samme dag.
      Regionerne registrerer de forløb forskelligt, så Sundhedsdatastyrelsen opfordrer til ekstra varsomhed ved
      sammenligning mellem regioner. <Link href="/metode">Sådan er tallene opgjort</Link>.
    </p>
  );
}

/**
 * Patient rights: links to the official explanations, no paraphrased rules.
 * Funnel pass 22.11.2026: the closing line sent the reader to "regionens patientvejledning" with no link, and on a region
 * page "regionens" reads as the region on screen, which may not be where the reader lives (T3: Lise looks up her
 * father's region). borger.dk's own page now sits in the list in its words ("sygehusvalg, ventetider") and explains
 * where the offices are; the line keeps only the doctor, so the desktop rail still shows the other treatments on the
 * first screen (T6, `v2r1.spec.ts`).
 */
export function RightsBox({ className = "mt-12", headingId = "rettigheder" }: { className?: string; headingId?: string }) {
  return (
    <section aria-labelledby={headingId} className={className} data-testid="rights">
      <h2 id={headingId} className="text-xl font-bold">Hvis du selv vil vælge sygehus</h2>
      <ul className="mt-3 max-w-measure space-y-1">
        <li>
          <a href={LINKS.fritSygehusvalg} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Frit og udvidet frit sygehusvalg på borger.dk
          </a>
        </li>
        <li>
          <a href={LINKS.mitSygehusvalg} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Forventet ventetid på det enkelte sygehus: Mit Sygehusvalg
          </a>
        </li>
        <li>
          <a href={LINKS.patientvejledere} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Råd om sygehusvalg og ventetider: patientvejledere på borger.dk
          </a>
        </li>
      </ul>
      <p className="mt-2 max-w-measure text-sm text-muted">
        Spørg også din læge, hvis du er i tvivl om dine muligheder.
      </p>
    </section>
  );
}

/** Practising specialists: no allowed open source, so no figures and no promise of a date. Explained, with links to the official lookups. */
/**
 * What the figures cover, said near the top: the name "Speciallægetjek" makes some readers look for an eye specialist's
 * wait, which the tool does not have (TASKS.md T4). Links to the explanation on the front page.
 */
export function ScopeLine({ href = "#speciallaeger" }: { href?: string }) {
  return (
    <>
      Gælder behandling på sygehus, ikke hos <a href={href}>praktiserende speciallæger</a>.
    </>
  );
}

export function SpecialistsLater() {
  return (
    <section aria-labelledby="speciallaeger" className="mt-12 border-t border-line pt-8" data-testid="specialists-later">
      <div className="max-w-measure">
      <h2 id="speciallaeger" className="text-xl font-bold">Ventetid hos praktiserende speciallæger</h2>
      <p className="mt-3">
        Øjenlæger, ørelæger, hudlæger, psykiatere og andre praktiserende speciallæger oplyser deres ventetid på
        sundhed.dk. Der findes endnu ingen åben, officiel datafil med de tal, som vi må hente. Derfor viser vi dem ikke
        her, i stedet for at gætte.
      </p>
      <ul className="mt-3 space-y-1">
        <li>
          <a href={LINKS.findBehandler} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Find speciallæge og ventetid på sundhed.dk
          </a>
        </li>
        <li>
          <a href={LINKS.minLaegeApp} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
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
        <a href={REFERRAL.sourceUrl} rel="noopener noreferrer">Bekendtgørelse nr. 605 af 4. juni 2024, <span className="keep">§ 7</span></a>.
      </p>
      </div>
    </section>
  );
}
