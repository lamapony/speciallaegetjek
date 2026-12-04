import type { Metadata } from "next";
import manifestJson from "../../../data/manifest.json";
import { CONSTANTS, LINKS, SITE_URL } from "@/lib/constants";
import { DATA, lateSeries } from "@/lib/data";
import { formatDate, formatNumber, formatTimestamp } from "@/lib/format";
import { Breadcrumb } from "@/components/Breadcrumb";
import { KeepTogether } from "@/components/KeepTogether";
import { datasetLd, ldJson, OG_BASE } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Metode og kilder",
  description: "Hvor tallene kommer fra, hvad de betyder, hvornår de er opdateret, og hvad værktøjet ikke viser endnu.",
  alternates: { canonical: "/metode" },
  // Its own share card: without it a shared /metode link showed the front page's title and address (v2 r2).
  openGraph: {
    ...OG_BASE,
    title: "Metode og kilder",
    description: "Hvor tallene kommer fra, hvad de betyder, hvornår de er opdateret, og hvad værktøjet ikke viser endnu.",
    url: "/metode",
  },
};

type Manifest = Omit<typeof manifestJson, "unmappedLabels"> & { unmappedLabels: { sheet: string; label: string | null }[] };
const manifest = manifestJson as unknown as Manifest;

/**
 * Groups whose figures start after the period's first quarter (børne- og ungdomspsykiatri from 3. kvartal 2024): the
 * "Periode" and "Rækker" rows say so, since a reader saw "1. kvartal 2020" here and a table on the group's pages that
 * stops at 2024, and "108 ikke offentliggjort" with nothing saying where they are (funnel pass 23.11.2026 o).
 */
const late = lateSeries();
const lateRows = late.reduce((n, l) => n + l.emptyRows, 0);
const lateList = late.map((l) => (
  <span key={l.group.slug}>{l.group.label.charAt(0).toLowerCase() + l.group.label.slice(1)} før <span className="keep">{l.first.label}</span></span>
));

// Below 40rem each label sits above its value, so long values (links, terms) get the full width instead of breaking.
const SECTIONS = [
  ["kilde", "Kilde"],
  ["definition", "Hvad tallet betyder"],
  ["behandlinger", "Behandlinger og officielle betegnelser"],
  ["mangler", "Hvad værktøjet ikke viser endnu"],
  ["konstanter", "Faste værdier, der ikke kommer fra datasættet"],
  ["privatliv", "Privatliv"],
] as const;

const th = "block pt-3 pr-3 align-top text-sm font-normal text-muted sm:table-cell sm:py-2";
const td = "block pb-1 align-top [overflow-wrap:anywhere] sm:table-cell sm:py-2";

export default function Method() {
  const src = manifest.sources[0];
  const next = DATA.source.nextRelease;
  return (
    <article className="pt-2">
      <Breadcrumb items={[{ label: "Forside", href: "/", phoneLabel: "Til forsiden", carried: true }, { label: "Metode og kilder" }]} path="/metode" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(datasetLd(src, DATA.quarters[0].start, SITE_URL)) }} />
      <h1 className="mt-2 text-2xl font-bold">Metode og kilder</h1>
      {/*
        Funnel pass 24.11.2026 m: the lead used to say "Alle tal på siden kommer fra én officiel kilde. Intet er
        skønnet, afrundet eller udfyldt." The same page names two figures of our own (the 30-day share, rounded to whole
        percent, and the median) and lists fixed values from other sources (30 dage, 200 dage). A reader checking a
        figure (T5) read the first claim and then its exceptions; the lead now says which figures are reproduced as
        published and which are ours, with the words their source lines use. Plain text, no links: the contents list
        stays the first stop after the breadcrumb (round 3) and names both sections.
      */}
      <p className="mt-3 max-w-[58ch] text-lg text-muted" data-testid="metode-lead">
        Ventetiderne og antallet af forløb er gengivet, som Sundhedsdatastyrelsen har offentliggjort dem: intet er
        skønnet, afrundet eller udfyldt. Mangler et tal, står der <span className="keep">»Ikke offentliggjort«</span>.
        Andelen med højst <span className="keep">30 dages</span> ventetid og medianen regner vi selv ud fra dem; deres
        kildelinje begynder med <span className="keep">»Egne beregninger«</span>. Frister og andre faste værdier står med
        deres egen kilde.
      </p>
      {/* Below 64rem the section list sits under the lead, like GOV.UK's contents list; from 64rem it is the rail (round 2). */}
      <nav aria-label="På denne side" className="mt-8 lg:hidden" data-testid="metode-contents">
        <h2 className="text-base font-bold text-muted">På denne side</h2>
        <ul className="mt-1 md:columns-2 md:gap-x-6">
          {SECTIONS.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 min-w-11 items-center">{label}</a></li>
          ))}
        </ul>
      </nav>

      <div className="mt-12 lg:grid lg:grid-cols-[minmax(0,44rem)_20rem] lg:justify-between lg:gap-12">
      {/* From 64rem the contents list is the side column on the right, 20rem, as on every other page (v2 r2; it was a
          22rem column on the left). It stays first in the DOM, so keyboard users reach the contents before the article. */}
      <nav aria-label="På denne side" className="hidden lg:order-2 lg:sticky lg:top-6 lg:block lg:self-start">
        <h2 className="text-base font-bold text-muted">På denne side</h2>
        <ul className="mt-2">
          {SECTIONS.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 min-w-11 items-center">{label}</a></li>
          ))}
        </ul>
      </nav>
      {/* The column is the 44rem reading track, so the source card lines up with the panels on other pages; only running
          text keeps the 50ch measure (round 3). */}
      <div className="max-w-[44rem] lg:order-1 [&_li]:max-w-measure [&_p]:max-w-measure">
      <section aria-labelledby="kilde">
        <h2 id="kilde" className="text-xl font-bold">Kilde</h2>
        <div className="mt-3 overflow-hidden rounded-[var(--radius-panel)] border border-line bg-surface p-3 xs:p-4 sm:p-6" data-testid="manifest">
          <table className="block w-full text-left text-base sm:table">
            <caption className="sr-only">Datakilde og hentning</caption>
            <tbody className="block sm:table-row-group">
              <tr className="block sm:table-row"><th scope="row" className={th}>Udgiver</th><td className={td}>{src.publisher} ({src.site})</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Datasæt</th><td className={td}><a href={src.pageUrl} rel="noopener noreferrer">{src.dataset}</a></td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Udgave</th><td className={td}>»{src.edition}«</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Periode</th><td className={td}><KeepTogether text={`${DATA.quarters[0].label} til ${src.period.latestLabel}`} />{late.map((l) => <span key={l.group.slug}>. {l.group.label} fra <span className="keep">{l.first.label}</span></span>)}</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Udgivet</th><td className={td}><span className="keep">{formatDate(src.published)}</span></td></tr>
              {/* From the publisher's release calendar, read with the data (funnel pass 24.11.2026 a); was a hand-kept constant. */}
              <tr className="block sm:table-row"><th scope="row" className={th}>Næste udgivelse</th><td className={td} data-testid="next-release-row">{next ? <><span className="keep">{formatDate(next.date)}</span>{next.period && <>, tal til og med <span className="keep">{next.period}</span></>}. Efter <a href={LINKS.releaseCalendar} rel="noopener noreferrer">Sundhedsdatabankens udgivelseskalender</a>, kontrolleret <KeepTogether text={formatTimestamp(next.checkedAt)} />.</> : <>Ingen planlagt dato fundet. Se <a href={LINKS.releaseCalendar} rel="noopener noreferrer">Sundhedsdatabankens udgivelseskalender</a>.</>}</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Hentet</th><td className={td} data-testid="fetched-at"><KeepTogether text={formatTimestamp(src.fetchedAt)} /></td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Rækker</th><td className={td}>{formatNumber(src.rows.total)} i alt, {formatNumber(src.rows.withValue)} med tal, {formatNumber(src.rows.missing)} ikke offentliggjort{late.length > 0 && <>{lateRows === src.rows.missing ? ", alle for " : `, heraf ${formatNumber(lateRows)} for `}{lateList.flatMap((el, i) => (i ? [" og ", el] : [el]))}</>}</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Fil</th><td className={td}><a href={src.fileUrl} rel="noopener noreferrer">Excel-fil hos Sundhedsdatastyrelsen</a></td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Vilkår</th><td className={td}>{src.licence} <a href={src.termsUrls[0]} rel="noopener noreferrer">Anvendelsesvilkår</a>, <a href={src.termsUrls[1]} rel="noopener noreferrer">Om Sundhedsdatabanken</a>.</td></tr>
              <tr className="block sm:table-row"><th scope="row" className={th}>Eksempeldata</th><td className={td} data-testid="sample-flag">{manifest.sample ? "Ja: tallene er eksempler, ikke rigtige tal" : "Nej: alle tal er hentet fra kilden"}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="definition" className="mt-12 space-y-3">
        <h2 id="definition" className="text-xl font-bold">Hvad tallet betyder</h2>
        <p>
          Gennemsnitlig ventetid til behandling i hele dage, for forløb hvor behandlingen begyndte i kvartalet, inklusive
          forløb med <span className="keep">0 dages</span> ventetid. Kilden er Landspatientregisteret og CPR.
        </p>
        <div className="space-y-3" data-testid="measure-definition">
          <p>
            Ventetiden regnes fra, at patienten er færdigudredt på sygehuset, til behandlingen begynder. Tiden fra
            henvisning til endt udredning er altså ikke med. Er patienten udredt et andet sted end på sygehus, regnes
            den fra, at sygehuset har modtaget henvisningen til behandling. Perioder, hvor patienten ikke venter, fordi
            patienten selv har ønsket det, fx på grund af ferie, eller af kliniske grunde, er trukket fra. Tid til at
            overveje, om man vil sige ja til den tilbudte behandling, kan være med.
          </p>
          <p>
            Tallene omfatter planlagte, ikke akutte forløb, som det offentlige betaler, og hvor ventetiden sluttede i kvartalet.
            Forløb med mere end <span className="keep">730 dages</span> ventetid (2 år) er ikke med.
          </p>
          {DATA.source.measure && (
            <p className="text-sm text-muted">
              Sundhedsdatastyrelsens definition: »{DATA.source.measure}« Kilde: fanen{" "}
              <span className="keep">»Dokumentation«</span> i{" "}
              {src.fileUrl ? <a href={src.fileUrl} rel="noopener noreferrer">Excel-filen</a> : "Excel-filen"}.
            </p>
          )}
        </div>
        <p>
          Antallet af forløb ved hvert tal er Sundhedsdatastyrelsens <span className="keep">»Antal forløb i alt«</span>:
          de forløb, gennemsnittet er beregnet ud fra. Det er ikke antallet af patienter på venteliste.
        </p>
        <p>
          Regionen er patientens bopælsregion, da behandlingen begyndte. Børn og unge er 0-18 år, voksne 19 år og ældre.
        </p>
        <p>
          Sundhedsdatastyrelsen skriver, at opgørelsen bygger på et indberetningsområde, som stadig valideres og ensrettes,
          og at registreringen af forløb med <span className="keep">0 dages</span> ventetid, typisk patienter, der udredes
          og begynder behandling samme dag, varierer mellem regionerne. Sammenligninger over tid og mellem regioner skal
          derfor foretages med ekstra varsomhed.
        </p>
        {/* Funnel pass 24.11.2026 (c): the quarters the publisher names as wrong for one region after a new patient record
            system. The history tables mark those cells "Påvirket af fejl" and quote the sentence; here it is said once for
            the whole site, quoted from data/, so it cannot drift from the file. */}
        {DATA.source.registrationNotes.length > 0 && (
          <div className="space-y-3" data-testid="registration-notes">
            <p>
              Nogle regioners tal for enkelte kvartaler er påvirket af fejl, efter at regionen skiftede til en ny elektronisk
              patientjournal. I udviklingen over tid står der <span className="keep">»Påvirket af fejl«</span> ved de tal.
              Landstallene for de kvartaler er ikke markeret, for det gør Sundhedsdatastyrelsen ikke.
            </p>
            {DATA.source.registrationNotes.map((n) => (
              <p key={n.text} className="text-sm text-muted">Sundhedsdatastyrelsen: »{n.text}«</p>
            ))}
          </div>
        )}
        {/* Funnel pass 24.11.2026 (d): the publisher's COVID-19 caveat, quoted from data/. It names no quarters; the
            history tables quote it under "Ældre kvartaler", where the quarters from 2020 are. */}
        {DATA.source.covidNote && (
          <div className="space-y-3" data-testid="covid-note-metode">
            <p>
              Sundhedsdatastyrelsen skriver også, at ventetiden i flere kvartaler kan være påvirket af, hvordan sygehusene
              prioriterede under covid-19. Styrelsen siger ikke hvilke, så vi markerer ingen enkelte tal. Sætningen står under{" "}
              <span className="keep">»Ældre kvartaler«</span> i udviklingen over tid.
            </p>
            <p className="text-sm text-muted">Sundhedsdatastyrelsen: »{DATA.source.covidNote}«</p>
          </div>
        )}
        <p>
          Andelen med højst <span className="keep">30 dages</span> ventetid er vores egen beregning: Sundhedsdatastyrelsens
          antal forløb med <span className="keep">»0-30 dage«</span> ventetid delt med antallet af forløb, det samme antal
          som gennemsnittet er beregnet ud fra, afrundet til hele procent. Den siger ikke, om fristen i det udvidede frie
          sygehusvalg blev overholdt: den gælder hver patients eget forløb.
        </p>
        <p>
          Medianen på siderne for hver behandling er også vores egen beregning: den midterste af de fem regioners
          gennemsnit. Kildelinjen ved tal, vi har regnet på, begynder med <span className="keep">»Egne beregninger«</span>.
          Alle andre tal er gengivet, som de er offentliggjort.
        </p>
      </section>

      <section aria-labelledby="behandlinger" className="mt-12">
        <h2 id="behandlinger" className="text-xl font-bold">Behandlinger og officielle betegnelser</h2>
        <ul className="mt-3 space-y-4" data-testid="mapping">
          {DATA.groups.map((g) => (
            <li key={g.slug}>
              <span className="font-bold">{g.label}</span>
              <span className="mt-1 block text-sm text-muted">{g.official.title} (ark <KeepTogether text={`»${g.official.sheet}«`} />)</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          {/* The pipeline's mapping check, said plainly: every label in the file belongs to one of the groups above. */}
          {manifest.unmappedLabels.length === 0
            ? "Alle behandlingsgrupper i Excel-filen er med på listen ovenfor."
            : `Grupper i Excel-filen, som ikke er med på listen: ${manifest.unmappedLabels.map((u) => `${u.sheet}: ${u.label}`).join(", ")}.`}{" "}
          Operationskapitel KN er <span className="keep">»Operationer på bevægeapparatet«</span> i{" "}
          <a href={LINKS.sksOperationClassification} rel="noopener noreferrer">Sundhedsdatastyrelsens klassifikation af operationer</a>.
        </p>
      </section>

      <section aria-labelledby="mangler" className="mt-12 space-y-3">
        <h2 id="mangler" className="text-xl font-bold">Hvad værktøjet ikke viser endnu</h2>
        <p>
          <strong>Ventetid på det enkelte sygehus.</strong> Sundhedsdatastyrelsen viser forventede ventetider i uger på{" "}
          <a href={LINKS.mitSygehusvalg} rel="noopener noreferrer">Mit Sygehusvalg</a>, men der findes ingen
          dokumenteret datafil eller anden åben dataadgang. Vi henter ikke tal gennem sidens interne funktioner.
        </p>
        <p>
          <strong>Praktiserende speciallæger.</strong> Klinikkerne oplyser ventetid på{" "}
          <a href={LINKS.findBehandler} rel="noopener noreferrer">sundhed.dk</a>. Der findes ingen åben
          datafil, og sundhed.dk tillader ikke, at de data hentes automatisk. Tallene vises først her, hvis der
          kommer en åben datafil eller en skriftlig tilladelse.
        </p>
      </section>

      <section aria-labelledby="konstanter" className="mt-12">
        <h2 id="konstanter" className="text-xl font-bold">Faste værdier, der ikke kommer fra datasættet</h2>
        <ul className="mt-3 space-y-3" data-testid="constants">
          {CONSTANTS.map((c) => (
            <li key={c.label}>
              <span className="font-bold"><KeepTogether text={c.label} /></span>
              <span className="block text-sm text-muted">
                Kilde: <a href={c.sourceUrl} rel="noopener noreferrer"><KeepTogether text={c.source} /></a>. Kontrolleret <span className="keep">{formatDate(c.verifiedOn)}</span>.
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="privatliv" className="mt-12 space-y-3">
        <h2 id="privatliv" className="text-xl font-bold">Privatliv</h2>
        <p>
          Værktøjet spørger kun om behandling og region. På forsiden står valgene i adressen efter #, som browseren ikke
          sender til serveren. Åbner du siden for en bestemt behandling eller region, henter browseren den side fra
          serveren som alle andre sider, så serveren kan se, hvilken side der blev vist. Ingen cookies, ingen statistik,
          intet indhold fra andre domæner.
        </p>
      </section>
      </div>
      </div>
    </article>
  );
}
