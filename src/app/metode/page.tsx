import type { Metadata } from "next";
import manifestJson from "../../../data/manifest.json";
import { CONSTANTS, LINKS } from "@/lib/constants";
import { DATA } from "@/lib/data";
import { formatDate, formatNumber, formatTimestamp } from "@/lib/format";

export const metadata: Metadata = {
  title: "Metode og kilder",
  description: "Hvor tallene kommer fra, hvad de betyder, hvornår de er opdateret, og hvad værktøjet ikke viser endnu.",
  alternates: { canonical: "/metode" },
};

type Manifest = Omit<typeof manifestJson, "unmappedLabels"> & { unmappedLabels: { sheet: string; label: string | null }[] };
const manifest = manifestJson as unknown as Manifest;

const th = "py-2 pr-3 align-top text-sm font-normal text-muted";
const td = "py-2 align-top";

export default function Method() {
  const src = manifest.sources[0];
  return (
    <article className="max-w-[58ch] pt-6">
      <h1 className="text-2xl font-bold sm:text-3xl">Metode og kilder</h1>
      <p className="mt-3 text-lg text-muted">
        Alle tal på siden kommer fra én officiel kilde. Intet er skønnet, afrundet eller udfyldt. Mangler et tal, står
        der &quot;Ikke offentliggjort&quot;.
      </p>

      <section aria-labelledby="kilde" className="mt-10">
        <h2 id="kilde" className="text-xl font-bold">Kilde</h2>
        <div className="mt-3 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface p-4" data-testid="manifest">
          <table className="w-full text-left text-base">
            <caption className="sr-only">Datakilde og hentning</caption>
            <tbody>
              <tr><th scope="row" className={th}>Udgiver</th><td className={td}>{src.publisher} ({src.site})</td></tr>
              <tr><th scope="row" className={th}>Datasæt</th><td className={td}><a href={src.pageUrl} target="_blank" rel="noopener noreferrer">{src.dataset}</a></td></tr>
              <tr><th scope="row" className={th}>Udgave</th><td className={td}>{src.edition}</td></tr>
              <tr><th scope="row" className={th}>Periode</th><td className={td}>{src.period.first} til {src.period.latest} (seneste: {src.period.latestLabel})</td></tr>
              <tr><th scope="row" className={th}>Udgivet</th><td className={td}>{formatDate(src.published)}</td></tr>
              <tr><th scope="row" className={th}>Hentet</th><td className={td} data-testid="fetched-at">{formatTimestamp(src.fetchedAt)}</td></tr>
              <tr><th scope="row" className={th}>Rækker</th><td className={td}>{formatNumber(src.rows.total)} i alt, {formatNumber(src.rows.withValue)} med tal, {formatNumber(src.rows.missing)} ikke offentliggjort</td></tr>
              <tr><th scope="row" className={th}>Fil</th><td className={`${td} break-all`}><a href={src.fileUrl} target="_blank" rel="noopener noreferrer">Excel-fil hos Sundhedsdatastyrelsen</a></td></tr>
              <tr><th scope="row" className={th}>Vilkår</th><td className={td}>{src.licence} <a href={src.termsUrls[0]} target="_blank" rel="noopener noreferrer">Anvendelsesvilkår</a>, <a href={src.termsUrls[1]} target="_blank" rel="noopener noreferrer">Om Sundhedsdatabanken</a>.</td></tr>
              <tr><th scope="row" className={th}>Eksempeldata</th><td className={td} data-testid="sample-flag">{manifest.sample ? "Ja: tallene er eksempler, ikke rigtige tal" : "Nej: alle tal er hentet fra kilden"}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="definition" className="mt-10 space-y-3">
        <h2 id="definition" className="text-xl font-bold">Hvad tallet betyder</h2>
        <p>
          Gennemsnitlig ventetid til behandling i hele dage, for forløb hvor behandlingen begyndte i kvartalet, inklusive
          forløb med 0 dages ventetid. Kilden er Landspatientregisteret og CPR.
        </p>
        <p>
          Regionen er patientens bopælsregion, da behandlingen begyndte. Børn og unge er 0-18 år, voksne 19 år og ældre.
        </p>
        <p>
          Sundhedsdatastyrelsen skriver, at opgørelsen bygger på et indberetningsområde, som stadig valideres og ensrettes,
          og at registreringen af forløb med 0 dages ventetid varierer mellem regionerne. Sammenligninger over tid og
          mellem regioner skal derfor foretages med ekstra varsomhed.
        </p>
        <p>
          Medianen på siderne for hver behandling er vores egen beregning: den midterste af de fem regioners
          gennemsnit. Alle andre tal er gengivet, som de er offentliggjort.
        </p>
      </section>

      <section aria-labelledby="behandlinger" className="mt-10">
        <h2 id="behandlinger" className="text-xl font-bold">Behandlinger og officielle betegnelser</h2>
        <ul className="mt-3 space-y-2" data-testid="mapping">
          {DATA.groups.map((g) => (
            <li key={g.slug}>
              <span className="font-bold">{g.label}</span>
              <span className="block text-sm text-muted">{g.official.title} (ark &quot;{g.official.sheet}&quot;)</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          Ikke-tilknyttede betegnelser i kilden: {manifest.unmappedLabels.length === 0 ? "ingen" : manifest.unmappedLabels.map((u) => `${u.sheet}: ${u.label}`).join(", ")}.
          Operationskapitel KN er &quot;Operationer på bevægeapparatet&quot; i{" "}
          <a href={LINKS.sksOperationClassification} target="_blank" rel="noopener noreferrer">Sundhedsdatastyrelsens klassifikation af operationer</a>.
        </p>
      </section>

      <section aria-labelledby="mangler" className="mt-10 space-y-3">
        <h2 id="mangler" className="text-xl font-bold">Hvad værktøjet ikke viser endnu</h2>
        <p>
          <strong>Ventetid på det enkelte sygehus.</strong> Sundhedsdatastyrelsen viser forventede ventetider i uger på{" "}
          <a href={LINKS.mitSygehusvalg} target="_blank" rel="noopener noreferrer">Mit Sygehusvalg</a>, men der findes ingen
          dokumenteret datafil eller API. Vi henter ikke tal gennem sidens interne funktioner.
        </p>
        <p>
          <strong>Praktiserende speciallæger.</strong> Klinikkerne oplyser ventetid på{" "}
          <a href={LINKS.findBehandler} target="_blank" rel="noopener noreferrer">sundhed.dk</a>. Der findes ingen åben
          datafil, og sundhed.dk&apos;s robots.txt udelukker automatisk adgang til de data. Tallene vises først her, hvis der
          kommer en åben datafil eller en skriftlig tilladelse.
        </p>
      </section>

      <section aria-labelledby="konstanter" className="mt-10">
        <h2 id="konstanter" className="text-xl font-bold">Faste værdier, der ikke kommer fra datasættet</h2>
        <ul className="mt-3 space-y-3" data-testid="constants">
          {CONSTANTS.map((c) => (
            <li key={c.label}>
              <span className="font-bold">{c.label}</span>
              <span className="block text-sm text-muted">
                Kilde: <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">{c.source}</a>. Kontrolleret {formatDate(c.verifiedOn)}.
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="privatliv" className="mt-10 space-y-3">
        <h2 id="privatliv" className="text-xl font-bold">Privatliv</h2>
        <p>
          Værktøjet spørger kun om behandling og region. På forsiden står valgene i adressen efter #, som browseren ikke
          sender til serveren. Åbner du siden for en bestemt behandling eller region, henter browseren den side fra
          serveren som alle andre sider, så serveren kan se, hvilken side der blev vist. Ingen cookies, ingen statistik,
          intet indhold fra andre domæner.
        </p>
      </section>
    </article>
  );
}
