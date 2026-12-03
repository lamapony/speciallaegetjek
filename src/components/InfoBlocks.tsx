import Link from "next/link";
import { Fragment } from "react";
import { MethodLink } from "@/components/MethodLink";
import {
  CHILD_PSYCH_DEADLINES,
  EXTENDED_CHOICE_DAYS,
  LINKS,
  MSV_SEARCH_TERMS,
  MUSCULOSKELETAL_REGIONS,
  PATIENT_GUIDANCE,
  REFERRAL,
} from "@/lib/constants";
import { DATA, findGroup, findRegion, placeRegions } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { groupPath, regionPath } from "@/lib/seo";
import type { Group, Source } from "@/lib/types";

/**
 * Which courses the figure counts, in the publisher's terms (Excel, "Dokumentation": "et planlagt (ikke-akut) og
 * offentligt finansieret behandlingsforløb", "ekskl. forløb over 730 kalenderdage (2 år)"; quoted in docs/DATA.md,
 * `definition.planned` and `definition.scope` in data/manifest.json, both asserted by `data:check`). Funnel pass
 * 24.11.2026 r: only /metode said it. A reader whose operation came acutely, or who paid for it privately, read "53 dage"
 * as covering their own course too, and nothing said the longest waits (over two years) are left out of the mean.
 */
export function CountedCourses() {
  return (
    <>
      Tallet gælder planlagte, ikke akutte forløb, som det offentlige betaler. Forløb med mere end{" "}
      <span className="keep">2 års</span> ventetid er ikke med.
    </>
  );
}

/** The publisher's sheet for single operation groups (kunstig hofte to menisk); every other sheet is a mix of many kinds. */
const SINGLE_GROUP_SHEET = "Data - kirurgi (grp)";

/** A group whose figure is a mean over many kinds of courses: somatik, the two psychiatry groups, all surgery and chapter KN. */
export const isMixedGroup = (g: Pick<Group, "official">) => g.official.sheet !== SINGLE_GROUP_SHEET;

/**
 * Funnel pass 24.11.2026 t: a mixed group's own pages say it is a mix. Home's "Hvis din behandling ikke står på listen"
 * said "Alle tre er gennemsnit for mange slags forløb ... ikke ventetiden på netop din behandling", but the 30 treatment
 * and region pages of the five mixed groups, where a search for "ventetid operation Region Syddanmark" lands, printed
 * "39 dage" with nothing saying it is not the wait for the reader's operation. Somatic mixes then name the groups that
 * have their own figures (read from the data, the publisher's operation-group sheet), linked with the page's region;
 * the psychiatry groups have none narrower, so they get the first two sentences only. No claim of which group holds
 * which, which the publisher's file does not state. Since funnel pass 25.11.2026 a it is its own paragraph of the result
 * note, so it ends without a trailing space.
 */
export function GroupMix({ group, region, noPrefetch = false }: { group: Group; region?: string; noPrefetch?: boolean }) {
  if (!isMixedGroup(group)) return null;
  const own = group.official.sheet === "Data - psykiatri" ? [] : DATA.groups.filter((g) => !isMixedGroup(g));
  return (
    <span data-testid="group-mix">
      Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling.
      {own.length > 0 && (
        <>
          {" "}Disse behandlinger har deres egne tal:{" "}
          {own.map((g, i) => (
            <Fragment key={g.slug}>
              {i > 0 && (i === own.length - 1 ? " og " : ", ")}
              {/* On home (`noPrefetch`) a prefetch would name the chosen region in a request (tests/e2e/privacy.spec.ts). */}
              <Link prefetch={noPrefetch ? false : undefined} href={region ? regionPath(g, { slug: region }) : groupPath(g)}>{g.label}</Link>
            </Fragment>
          ))}
          .
        </>
      )}
    </span>
  );
}

/**
 * Which own calculations the answer block above this note prints (polish pass 30.11.2026 c). Every answer block with
 * the 30-day share (and treatment pages, which also print the median) carries "Kilde: Egne beregninger baseret på tal
 * fra Sundhedsdatastyrelsen" in its source line, yet neither home's "Hvad betyder tallet?" nor the 60 result pages'
 * note said which figures are ours and which are published directly by Sundhedsdatastyrelsen, or that the 30-day share
 * does not measure whether the statutory deadline of udvidet frit sygehusvalg was met. Only `/metode` said so.
 */
export type DerivedKind = "share" | "share-and-median" | "median";

export function derivedKind(hasShare: boolean, hasMedian = false): DerivedKind | undefined {
  if (hasShare && hasMedian) return "share-and-median";
  if (hasShare) return "share";
  if (hasMedian) return "median";
  return undefined;
}

export function DerivedFiguresNote({ kind }: { kind: DerivedKind }) {
  if (kind === "median") {
    return <>Medianen er vores egen beregning ud fra regionernes gennemsnit; ventetiderne er gengivet, som de er offentliggjort.</>;
  }
  if (kind === "share-and-median") {
    return (
      <>
        Andelen med højst <span className="keep">30 dages</span> ventetid og medianen er vores egne beregninger ud fra
        Sundhedsdatastyrelsens tal; ventetiderne er gengivet, som de er offentliggjort. Andelen viser ikke, om fristen i
        udvidet frit sygehusvalg blev overholdt.
      </>
    );
  }
  return (
    <>
      Andelen med højst <span className="keep">30 dages</span> ventetid er vores egen beregning ud fra
      Sundhedsdatastyrelsens tal for <span className="keep">»0-30 dage«</span>; ventetiderne er gengivet, som de er
      offentliggjort. Andelen viser ikke, om fristen i udvidet frit sygehusvalg blev overholdt.
    </>
  );
}

/** What the number means, as defined by the publisher. */
export function MeaningBox({ source, showDerived = true }: { source: Source; showDerived?: boolean }) {
  return (
    <section aria-labelledby="betydning" className="mt-12">
      <h2 id="betydning" className="text-xl font-bold">Hvad betyder tallet?</h2>
      <div className="mt-3 max-w-measure space-y-3">
        <p>
          Tallet er den gennemsnitlige ventetid i dage for de patienter, der begyndte en behandling på sygehus i
          kvartalet. Det er afsluttet ventetid, ikke en forventning til, hvor længe du skal vente.
        </p>
        <p data-testid="counted">
          <CountedCourses />
        </p>
        <p data-testid="measure">
          Ventetiden regnes fra, at patienten er færdigudredt på sygehuset, til behandlingen begynder. Tiden fra
          henvisning til endt udredning er altså ikke med. Er patienten udredt et andet sted end på sygehus, regnes den
          fra, at sygehuset har modtaget henvisningen.
        </p>
        {showDerived && (
          <p data-testid="derived-note">
            <DerivedFiguresNote kind="share" />
          </p>
        )}
        <p>
          Regionen er den region, patienten boede i, da behandlingen begyndte. Den siger ikke, hvilket sygehus
          patienten blev behandlet på.
        </p>
        <p>
          Gennemsnittet omfatter også forløb med <span className="keep">0 dages</span> ventetid, typisk patienter, der
          udredes og begynder behandling samme dag. Sundhedsdatastyrelsen skriver, at regionerne registrerer de forløb
          forskelligt, og at regionale sammenligninger derfor skal foretages med ekstra varsomhed.{" "}
          <a href={source.pageUrl} rel="noopener noreferrer">Læs publikationen hos Sundhedsdatabanken</a>.{" "}
          <MethodLink>Sådan er tallene opgjort</MethodLink>.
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
 * Funnel pass 24.11.2026 b: it says what the clock leaves out. The publisher measures "fra patienten er endeligt udredt
 * på sygehus til behandling påbegyndes" (Excel, "Dokumentation"), so the time from the referral to the end of the
 * examinations is not in the figure; no page said so.
 * Funnel pass 24.11.2026 r: it says which courses are counted (`CountedCourses`); only /metode did.
 * Funnel pass 25.11.2026 a: one point per short paragraph, same words. The passes above each added a sentence to one
 * muted paragraph, which grew to 15 to 24 lines on a phone (96 to 142 words), a block a reader skims past with the
 * qualifiers in it. Now: the group (when there is a lead), where and what, which courses and when the clock runs, the
 * comparison caution with the /metode link; the group's gloss (`lead`) and a mixed group's `GroupMix` (`mix`) each get
 * their own paragraph first. The longest block is 7 lines at 375 px. Pass `lead` and `mix` only when they have text.
 * Polish pass 30.11.2026 c: when `derived` is set, its own short paragraph names which figures are our calculations
 * (the 30-day share, and on treatment pages the median) vs Sundhedsdatastyrelsen's published waits, and says the share
 * does not show whether the statutory deadline of udvidet frit sygehusvalg was met.
 */
export function ResultNote({ lead, mix, derived }: { lead?: React.ReactNode; mix?: React.ReactNode; derived?: DerivedKind }) {
  return (
    <div className="mt-6 max-w-measure space-y-2 text-base text-muted" data-testid="result-note">
      {lead && <p data-testid="result-note-lead">{lead}</p>}
      {mix && <p data-testid="result-note-mix">{mix}</p>}
      <p>
        Regionen er patientens bopælsregion, ikke sygehusets, og tallet er afsluttet ventetid, ikke en forventning til,
        hvor længe du skal vente.
      </p>
      <p>
        <CountedCourses /> Ventetiden regnes fra, at patienten er færdigudredt, til behandlingen begynder, så tiden fra
        henvisning til endt udredning er ikke med.
      </p>
      {derived && (
        <p data-testid="derived-note">
          <DerivedFiguresNote kind={derived} />
        </p>
      )}
      <p>
        Gennemsnittet omfatter også forløb med <span className="keep">0 dages</span> ventetid, typisk patienter, der
        udredes og begynder behandling samme dag. Regionerne registrerer de forløb forskelligt, så Sundhedsdatastyrelsen
        opfordrer til ekstra varsomhed ved sammenligning mellem regioner. <MethodLink>Sådan er tallene opgjort</MethodLink>.
      </p>
    </div>
  );
}

/**
 * Frit sygehusvalg (the ordinary one) in plain words, with its sources. Funnel pass 23.11.2026 i: T2's reader compares
 * five regions and asks whether another region would be shorter, but the page only named the private-hospital right
 * after 30 days; nothing said that a referred patient may choose any of the regions' hospitals, in another region too,
 * without waiting for a deadline. The sources' words are quoted in docs/DATA.md "Frit sygehusvalg"; the copy says
 * "regionernes sygehuse", as the review-fixes guard keeps the data's own wording. "Som udgangspunkt" carries the
 * exceptions (acute admission, highly specialised treatment, limits in psychiatry), which the borger.dk link spells out.
 */
export function FreeChoiceRule({ className = "mt-3" }: { className?: string }) {
  return (
    <p className={`${className} max-w-measure`} data-testid="free-choice">
      Når du er henvist, kan du som udgangspunkt vælge mellem regionernes sygehuse i hele landet, også i en anden region.
      Det hedder frit sygehusvalg. Bed din læge om at henvise dig til det sygehus, du vælger. Transporten betaler
      du som hovedregel selv.{" "}
      <span className="text-sm text-muted">
        Kilde:{" "}
        <a href={LINKS.extendedHospitalChoice} rel="noopener noreferrer">
          Sundheds- og Kirkeministeriet
        </a>{" "}
        og{" "}
        <a href={LINKS.fritSygehusvalg} rel="noopener noreferrer">
          borger.dk
        </a>
        .
      </span>
    </p>
  );
}

/** "1 måned", "2 måneder". */
const months = (n: number) => `${n} ${n === 1 ? "måned" : "måneder"}`;

/** "Kilde: lov nr. 1762 af 29. december 2025." for the child and adolescent psychiatry deadlines. */
function ChildPsychSource() {
  return (
    <span className="text-sm text-muted">
      Kilde:{" "}
      <a href={CHILD_PSYCH_DEADLINES.sourceUrl} rel="noopener noreferrer">
        lov nr. 1762 af 29. december 2025
      </a>
      .
    </span>
  );
}

/**
 * Udvidet frit sygehusvalg in one sentence, in the ministry's words, with its own source line.
 * Funnel pass 23.11.2026 c: the next step only linked "Frit og udvidet frit sygehusvalg på borger.dk", so a reader
 * looking at 53 or 65 days (T2) could not tell from the page that a wait over 30 days for her own course gives a right
 * to a private hospital; she had to open borger.dk, which still describes the 2-month period that ended 31.12.2024. The
 * last clause says the deadline is about her course, not the mean, so the figure is never read as an entitlement.
 * Funnel pass 24.11.2026 e: the 30 days are not the rule in børne- og ungdomspsykiatri. Since 1 January 2026 a child
 * referred there has 1 month until the examinations begin and 2 months until treatment begins, both from the referral
 * (`CHILD_PSYCH_DEADLINES`, lov nr. 1762 af 29. december 2025). That group's pages print its rule instead of the 30 days.
 * Funnel pass 24.11.2026 p: home printed the 30 days and then the child rule for every choice, so a hernia reader read a
 * rule that is not hers and a parent read the 30 days first. Home now passes the picker's treatment
 * (`HomeExtendedChoiceRule`), so every page prints one rule, the chosen treatment's. `group` undefined (home's static
 * HTML, whose default is somatik) prints the 30 days.
 */
export function ExtendedChoiceRule({ className = "mt-3", group }: { className?: string; group?: string }) {
  const child = CHILD_PSYCH_DEADLINES.value;
  if (group === child.group) {
    return (
      <p className={`${className} max-w-measure`} data-testid="extended-choice" data-rule="child-psych">
        Er dit barn henvist til børne- og ungdomspsykiatrien, gælder andre frister. Kan regionen ikke begynde udredningen
        inden for <span className="keep">{months(child.startMonths)}</span>, eller ikke udrede færdigt og begynde
        behandlingen inden for <span className="keep">{months(child.treatMonths)}</span> efter henvisningen, kan I vælge
        et privathospital, som regionerne har aftale med. Det hedder udvidet frit sygehusvalg. Fristerne regnes fra
        henvisningen og gælder dit barns eget forløb, ikke regionens gennemsnit. De gælder for henvisninger fra{" "}
        <span className="keep">{formatDate(child.referredFrom)}</span>. <ChildPsychSource />
      </p>
    );
  }
  return (
    <p className={`${className} max-w-measure`} data-testid="extended-choice" data-rule="general">
      Er du henvist, og kan din region ikke udrede eller behandle dig inden for{" "}
      <span className="keep">{EXTENDED_CHOICE_DAYS.value} dage</span>, kan du vælge et privathospital, som regionerne har
      aftale med. Det hedder udvidet frit sygehusvalg. Fristen gælder dit eget forløb, ikke regionens gennemsnit.{" "}
      <span className="text-sm text-muted">
        Kilde:{" "}
        <a href={EXTENDED_CHOICE_DAYS.sourceUrl} rel="noopener noreferrer">
          Sundheds- og Kirkeministeriet
        </a>
        .
      </span>
    </p>
  );
}

/** "»A«, »B«, »C« eller »D«": Danish list of quoted search terms, each kept on one line. */
function quotedList(terms: string[]) {
  return terms.map((t, i) => (
    <span key={t}>
      {i === 0 ? "" : i === terms.length - 1 ? " eller " : ", "}
      <span className="keep">»{t}«</span>
    </span>
  ));
}

/**
 * Under the Mit Sygehusvalg link on a treatment's own pages: the name to type in its search (funnel pass 23.11.2026 n).
 * Mit Sygehusvalg has no address per treatment, and our names are not always its names: "Galdestensoperation" and
 * "Brokoperation" find nothing there, and "brok" suggests five other kinds of hernia. `MSV_SEARCH_TERMS` holds its own
 * names, with source and date. Nothing for the groups that mix many treatments, and nothing for an unknown slug.
 */
export function MsvSearchTerm({ group }: { group?: string }) {
  const terms = group ? MSV_SEARCH_TERMS.value[group] : undefined;
  if (!terms?.length) return null;
  return (
    <span className="block text-sm text-muted" data-testid="msv-term">
      Søg der på {terms.length > 1 ? "fx " : ""}{quotedList(terms)}.
    </span>
  );
}

/**
 * Under the Mit Sygehusvalg link, below 64rem (phone and tablet, home and result pages): what its figures are, against
 * ours (funnel pass 25.11.2026 e). The reader leaves "53 dage", a realised mean in days by
 * home region, for the hospitals' own expected waits in weeks, updated several times a day (MSV4, quoted in
 * docs/DATA.md "B. Mit Sygehusvalg"). Without a word she compares 53 with "8" or reads weeks as days. Its "ventetid til
 * behandling" starts where ours does, at the end of the examinations, so that is the figure to put next to ours. From
 * 64rem every next step is a 320 px side column with no room for four more lines: on result pages they pushed T6's
 * links down (`rule={false}` leaves the line out), and home's sticky column at 1440 × 768 no longer fit with child
 * psychiatry's rule. There the link's own words carry "i uger".
 */
export function MsvUnits() {
  return (
    <span className="block text-sm text-muted lg:hidden" data-testid="msv-units">
      Tallene på Mit Sygehusvalg er{" "}
      <a href={LINKS.mitSygehusvalgMethod} rel="noopener noreferrer">
        sygehusenes egne forventninger
      </a>
      , ikke afsluttet ventetid som her. Ventetid til behandling regnes også der fra endt udredning.
    </span>
  );
}

/** "76 63 14 90" as a dialable `tel:` address with the Danish country code. */
export function telHref(phone: string): string {
  return `tel:+45${phone.replace(/\D/g, "")}`;
}

/**
 * The next step's last line, "Spørg din læge eller regionens patientvejledning, hvis du er i tvivl om dine muligheder"
 * (funnel pass 24.11.2026 q), now says whom to ask. It named no office, number or link, so a reader in doubt about the
 * 30-day right had to search for it. With a region (region pages, home with a region chosen) the sentence names that
 * region's office, linked to the region's page, and its phone as a `tel:` link, from `PATIENT_GUIDANCE` (Styrelsen for
 * Patientsikkerhed's overview, with date; `/metode` lists it). Without one (treatment pages, home with "Hele landet")
 * "regionens patientvejledning" links the overview of all five. One sentence, not a block: the side columns must keep
 * T6's links and home's sticky next step on the first screen. A static page cannot know where the reader lives, so a
 * region page names the page's region, as the list marks it "valgt region".
 */
export function PatientGuidance({ region }: { region?: string }) {
  const r = region ? placeRegions().find((x) => x.slug === region) : undefined;
  const g = r ? PATIENT_GUIDANCE.value[r.slug as keyof typeof PATIENT_GUIDANCE.value] : undefined;
  const tail = ", hvis du er i tvivl om dine muligheder.";
  const phone = (p: string) => (
    <a href={telHref(p)} className="keep" data-testid="patient-guidance-phone">
      {p}
    </a>
  );
  if (!r || !g) {
    return (
      <span data-testid="patient-guidance" data-region="">
        Spørg din læge eller{" "}
        <a href={PATIENT_GUIDANCE.sourceUrl} rel="noopener noreferrer">
          regionens patientvejledning
        </a>
        {tail}
      </span>
    );
  }
  if (g.perHospital) {
    return (
      <span data-testid="patient-guidance" data-region={r.slug}>
        Spørg din læge eller patientvejlederen på dit hospital{tail} <span className="keep">{r.name}</span> har en på hvert
        hospital:{" "}
        <a href={g.url} rel="noopener noreferrer">
          {g.linkText}
        </a>
        .
      </span>
    );
  }
  return (
    <span data-testid="patient-guidance" data-region={r.slug}>
      Spørg din læge eller{" "}
      <a href={g.url} rel="noopener noreferrer">
        {g.office.toLowerCase()} i <span className="keep">{r.name}</span>
      </a>
      {g.phone && <>, telefon {phone(g.phone)}</>}
      {tail}
      {g.phoneOnly && (
        <>
          {" "}
          Du kontakter det via en formular på regionens side. {g.phoneOnly.when}, kan du ringe på {phone(g.phoneOnly.phone)}.
        </>
      )}
    </span>
  );
}

/** The patient guidance sentence in its muted small line, in the next step and, from 64rem, under the result note. */
export function PatientGuidanceLine({ className = "mt-2", children }: { className?: string; children: React.ReactNode }) {
  return <p className={`${className} max-w-measure text-sm text-muted`}>{children}</p>;
}

/** The heading id of the reading column's next step ("Hvis du selv vil vælge sygehus") below 64rem. */
export const RIGHTS_ID = "rettigheder";

/**
 * Patient rights: free choice of public hospital (`FreeChoiceRule`), the deadline rule (`ExtendedChoiceRule`), then links
 * to the official explanations. `rule={false}` in the result pages' side column leaves out the rules and the patient
 * guidance sentence: at 1440 × 900 they pushed the region page's other-treatment links (T6) below the first screen, so
 * from 64rem those pages print them in the reading column under the result note. `group` (treatment and region pages) adds the name to search for in Mit Sygehusvalg.
 * `searchTerm` replaces that line where the treatment is not the page's but the reader's choice: home passes
 * `HomeMsvSearchTerm`, which follows the picker (funnel pass 24.11.2026 l). `extendedRule` replaces the deadline rule the
 * same way: home passes `HomeExtendedChoiceRule` (funnel pass 24.11.2026 p). `region` names that region's patient
 * guidance under the last line (region pages); `guidance` replaces it where the region is the reader's choice: home
 * passes `HomePatientGuidance` (funnel pass 24.11.2026 q).
 */
export function RightsBox({
  className = "mt-12",
  headingId = RIGHTS_ID,
  rule = true,
  group,
  searchTerm,
  extendedRule,
  region,
  guidance,
}: {
  className?: string;
  headingId?: string;
  rule?: boolean;
  group?: string;
  searchTerm?: React.ReactNode;
  extendedRule?: React.ReactNode;
  region?: string;
  guidance?: React.ReactNode;
}) {
  return (
    <section aria-labelledby={headingId} className={className} data-testid="rights">
      <h2 id={headingId} className="text-xl font-bold">Hvis du selv vil vælge sygehus</h2>
      {rule && (
        <>
          <FreeChoiceRule />
          {extendedRule ?? <ExtendedChoiceRule group={group} />}
        </>
      )}
      <ul className={`${rule ? "mt-2" : "mt-3"} max-w-measure space-y-1`}>
        <li>
          <a href={LINKS.fritSygehusvalg} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Frit og udvidet frit sygehusvalg på borger.dk
          </a>
        </li>
        <li>
          <a href={LINKS.mitSygehusvalg} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Forventet ventetid i uger på det enkelte sygehus: Mit Sygehusvalg
          </a>
          {searchTerm ?? <MsvSearchTerm group={group} />}
          {rule && <MsvUnits />}
        </li>
      </ul>
      {/* The side column (rule={false}) leaves the sentence to the reading column, with the rules: there it named the
          region's office and phone and pushed T6's links below the 1440 × 900 screen (funnel pass 24.11.2026 q). */}
      {rule && <PatientGuidanceLine>{guidance ?? <PatientGuidance region={region} />}</PatientGuidanceLine>}
    </section>
  );
}

/**
 * Below 64rem, one link from the answer to the next step on the same page, in the next step's own heading words.
 * Funnel pass 25.11.2026 f: on a phone the next step sat after the list, the source line, the note and the municipality
 * list, 1,730 to 1,950 px under the figure on result pages (2,074 px from the top for kunstig hofte in Region
 * Syddanmark at 375), and nothing on the first screen said it was there; T2's reader who wants to know whether he may go
 * elsewhere had to scroll past everything. It sits under "Udvikling over tid", the same kind of jump, so the first screen
 * names both places the answer leads to. From 64rem the next step opens the side column on the first screen, so the
 * link is hidden there; it does nothing on paper. Home's answer prints it in the same place, under the answer's lines and
 * before the list (funnel pass 27.11.2026 a): there the next step follows the list, 1,152 to 1,444 px under the figure
 * at 375, and the answer's links to history and other treatments sit under the list too.
 */
export function RightsJump() {
  return (
    <p className="lg:hidden print:hidden">
      <a href={`#${RIGHTS_ID}`} className="inline-flex min-h-11 items-center" data-testid="rights-jump">
        Hvis du selv vil vælge sygehus
      </a>
    </p>
  );
}

/** The heading id of the reading column's rules block on treatment and region pages from 64rem. */
export const CHOICE_RULES_ID = "frit-sygehusvalg";

/**
 * From 64rem, treatment and region pages print the hospital-choice rules and the patient guidance in the reading column
 * under the result note, because the side column's next step leaves them out (T6, funnel passes 23.11.2026 c, i and
 * 24.11.2026 q). Funnel pass 25.11.2026 d: they had no heading there. The two paragraphs that tell a referred reader
 * what she may do sat straight under "Hvilken region hører min kommune til?" and read as more of the muted note, and
 * in the heading outline they fell under "Alle regioner, kortest først". The heading names the two rights the
 * paragraphs define ("Det hedder frit sygehusvalg", "Det hedder udvidet frit sygehusvalg"), in the words of the
 * borger.dk link in the side column. It is not the side column's "Hvis du selv vil vælge sygehus", so a heading list
 * never holds the same words twice. Below 64rem the whole block is the next step (`RightsBox`) and this one is hidden.
 */
export function ChoiceRulesSection({ group, region }: { group: string; region?: string }) {
  return (
    <section aria-labelledby={CHOICE_RULES_ID} className="mt-12 hidden lg:block" data-testid="choice-rules">
      <h2 id={CHOICE_RULES_ID} className="text-xl font-bold">
        Frit og udvidet frit sygehusvalg
      </h2>
      <FreeChoiceRule />
      <ExtendedChoiceRule group={group} />
      <PatientGuidanceLine>
        <PatientGuidance region={region} />
      </PatientGuidanceLine>
    </section>
  );
}

export const NOT_LISTED_ID = "ikke-paa-listen";

/**
 * Plain body parts for the musculoskeletal example, each one inside a KN subchapter's name (`MUSCULOSKELETAL_REGIONS`);
 * the unit test holds them to it. Hip and knee stay: korsbånd or a hip arthroscopy is not "Kunstig hofte" or "Menisk".
 */
export const NOT_LISTED_EXAMPLES = ["ryg", "skulder", "hånd", "hofte", "knæ", "fod"];

/**
 * For the reader whose treatment is not one of the ten groups (TASKS.md T8, funnel pass 22.11.2026 g). The groups are
 * every group the publisher's file has (`unmappedLabels` is empty in data/manifest.json), so the tool cannot add more;
 * it can say which group comes closest, that a mean over many kinds of courses is not the wait for one treatment, and
 * where the wait for the one treatment is: Mit Sygehusvalg, "for en given undersøgelse eller behandling (f.eks. grå
 * stær)", the hospitals' own expected waits in weeks (MSV4, `links.mitSygehusvalgMethod`).
 * Funnel pass 24.11.2026 s: "Skal du opereres, kommer Alle operationer nærmest" sent a reader with a shoulder, back or
 * foot operation to the mean of all surgery, although "Operationer på knogler, muskler og led" (chapter KN, whose eight
 * subchapters are ryg og hals to ankel og fod, `MUSCULOSKELETAL_REGIONS`) is on the list and holds her operation. That
 * group comes first now, "Alle operationer" for other operations, somatik for the rest.
 */
function NotListedBody({ region, currentGroup, firstGap = "mt-3", noPrefetch = false }: { region?: string; currentGroup?: string; firstGap?: string; noPrefetch?: boolean }) {
  const place = region ? findRegion(region) : undefined;
  const href = (slug: string) => {
    const group = findGroup(slug)!;
    return place && place.slug !== "hele-landet" ? regionPath(group, place) : groupPath(group);
  };
  const groupRef = (slug: string, label: string) =>
    slug === currentGroup ? (
      <span aria-current="page" className="font-bold">
        {label}
      </span>
    ) : (
      // On home (`noPrefetch`) a prefetch when scrolled into view would name the chosen region in a server request (tests/e2e/privacy.spec.ts).
      <Link prefetch={noPrefetch ? false : undefined} href={href(slug)}>{label}</Link>
    );
  return (
    <>
      <p className={firstGap}>
        Sundhedsdatastyrelsen offentliggør ventetiden efter bopælsregion for de ti grupper på listen, ikke for hver
        enkelt behandling.
      </p>
      <p className="mt-3" data-testid="not-listed-closest">
        Skal du opereres i knogler, muskler eller led, for eksempel i {NOT_LISTED_EXAMPLES.slice(0, -1).join(", ")}{" "}
        eller {NOT_LISTED_EXAMPLES[NOT_LISTED_EXAMPLES.length - 1]}, kommer{" "}
        {groupRef("knogler-muskler-led", "Operationer på knogler, muskler og led")} nærmest.
        Ved andre operationer er det {groupRef("alle-operationer", "Alle operationer")}, og
        ellers {groupRef("somatik", "Alle behandlinger på sygehus (somatik)")}. Alle tre er
        gennemsnit for mange slags forløb. De viser niveauet i regionerne, ikke ventetiden på netop din behandling.{" "}
        <span className="text-sm text-muted">
          Kilde:{" "}
          <a href={MUSCULOSKELETAL_REGIONS.sourceUrl} rel="noopener noreferrer">
            Sundhedsdatastyrelsens klassifikation af operationer
          </a>
          .
        </span>
      </p>
      <p className="mt-3">
        Mit Sygehusvalg viser sygehusenes egne forventede ventetider i uger for den enkelte undersøgelse eller
        behandling, for eksempel grå stær.
      </p>
      <ul className="mt-2">
        <li>
          <a href={LINKS.mitSygehusvalg} rel="noopener noreferrer" className="inline-flex min-h-11 items-center">
            Ventetid på din behandling på det enkelte sygehus: Mit Sygehusvalg
          </a>
        </li>
      </ul>
    </>
  );
}

export function NotListedBox({ region, noPrefetch = false }: { region?: string; noPrefetch?: boolean } = {}) {
  return (
    <section aria-labelledby={NOT_LISTED_ID} className="mt-12" data-testid="not-listed">
      <div className="max-w-measure">
        <h2 id={NOT_LISTED_ID} className="text-xl font-bold">Hvis din behandling ikke står på listen</h2>
        <NotListedBody region={region} noPrefetch={noPrefetch} />
      </div>
    </section>
  );
}

/**
 * Closed native disclosure under "Andre behandlinger" on treatment and region pages (TASKS.md T8, funnel pass
 * 28.11.2026 a). Home's treatment picker has carried "Mangler din behandling?" since 22.11.2026 g, but the 60 result
 * pages where search engines and shared links land listed only the 9 other groups with no explanation of why only ten
 * groups exist, which group comes closest for a shoulder, back or foot operation, or where individual treatments such
 * as grå stær live. Uses the same body and sources as `NotListedBox`, keeps the page's region on the three
 * closest-group links, and renders the current page's group as bold text with `aria-current="page"` (no self-link).
 * Closed by default (one 44 px line below the list, so zero rows move off the 1440 × 900 first screen) and hidden on
 * paper unless opened.
 */
export function NotListedHelp({ group, region, className = "mt-2" }: { group: string; region?: string; className?: string }) {
  return (
    <details className={className} data-testid="not-listed-help">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden text-sm text-spruce underline underline-offset-[0.18em] hover:decoration-2">
        Mangler din behandling?
      </summary>
      <div className="max-w-measure text-base">
        <NotListedBody region={region} currentGroup={group} firstGap="mt-1" />
      </div>
    </details>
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
