// Pins funnel pass 24.11.2026 t: a mixed group's own pages say the figure is a mean over many kinds of courses, and the
// somatic mixes name the groups with their own figures, linked with the page's region. Home's not-listed block said it;
// the 30 treatment and region pages of the five mixed groups did not.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GroupMix, ResultNote, isMixedGroup } from "@/components/InfoBlocks";
import { DATA, findGroup } from "@/lib/data";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const MIX = "Tallet er et gennemsnit for mange slags forløb. Det viser niveauet, ikke ventetiden på netop din behandling.";
const OWN = "Disse behandlinger har deres egne tal: Kunstig hofte, Kunstigt knæ, Brokoperation, Galdestensoperation og Meniskoperation.";

describe("a mixed group says it is a mix", () => {
  it("reads the five mixed groups from the publisher's sheets, not a hand list", () => {
    expect(DATA.groups.filter(isMixedGroup).map((g) => g.slug)).toEqual([
      "somatik",
      "psykiatri-voksne",
      "boerne-og-ungdomspsykiatri",
      "alle-operationer",
      "knogler-muskler-led",
    ]);
  });
  it("a single operation group prints nothing", () => {
    for (const slug of ["kunstig-hofte", "kunstigt-knae", "brok", "galdesten", "menisk"]) {
      expect(renderToStaticMarkup(<GroupMix group={findGroup(slug)!} region="syddanmark" />)).toBe("");
    }
  });
  it("somatic mixes name the five own-figure groups, linked to their region page when there is a region", () => {
    for (const slug of ["somatik", "alle-operationer", "knogler-muskler-led"]) {
      const html = renderToStaticMarkup(<GroupMix group={findGroup(slug)!} region="syddanmark" />);
      expect(text(html)).toBe(`${MIX} ${OWN}`);
      expect([...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual([
        "/speciale/kunstig-hofte/syddanmark",
        "/speciale/kunstigt-knae/syddanmark",
        "/speciale/brok/syddanmark",
        "/speciale/galdesten/syddanmark",
        "/speciale/menisk/syddanmark",
      ]);
    }
  });
  it("on a treatment page the links open the treatment pages", () => {
    const html = renderToStaticMarkup(<GroupMix group={findGroup("alle-operationer")!} />);
    expect(html).toContain('href="/speciale/kunstig-hofte"');
    expect(html).not.toMatch(/href="\/speciale\/[^/"]+\/[^"]+"/);
  });
  it("psychiatry says it is a mix and names no surgical group", () => {
    for (const slug of ["psykiatri-voksne", "boerne-og-ungdomspsykiatri"]) {
      const html = renderToStaticMarkup(<GroupMix group={findGroup(slug)!} region="midtjylland" />);
      expect(text(html)).toBe(MIX);
      expect(html).not.toContain("<a");
    }
  });
  it("sits at the start of the result note, before 'Regionen er patientens bopælsregion'", () => {
    const t = text(renderToStaticMarkup(<ResultNote lead={<GroupMix group={findGroup("somatik")!} />} />));
    expect(t.startsWith(MIX)).toBe(true);
    expect(t.indexOf(OWN)).toBeLessThan(t.indexOf("Regionen er patientens bopælsregion"));
  });
});
