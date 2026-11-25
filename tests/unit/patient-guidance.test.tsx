// Funnel pass 24.11.2026 (q): the next step's "Spørg din læge eller regionens patientvejledning" names whom to ask. It had
// no office, number or link, so a reader in doubt about the 30-day right had to search for the region's office.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomePatientGuidance } from "@/components/HomePatientGuidance";
import { PatientGuidance, RightsBox, telHref } from "@/components/InfoBlocks";
import { CONSTANTS, LINKS, PATIENT_GUIDANCE } from "@/lib/constants";
import { getHomeRegion, getServerHomeRegion, publishHomeRegion, subscribeHomeRegion } from "@/lib/home-choice";
import { placeRegions } from "@/lib/data";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const places = placeRegions();

describe("PATIENT_GUIDANCE", () => {
  it("has one office for each of the five regions in the data, and nothing else", () => {
    expect(Object.keys(PATIENT_GUIDANCE.value).sort()).toEqual(places.map((r) => r.slug).sort());
  });

  it("holds the numbers Styrelsen for Patientsikkerhed lists (read 24.11.2026)", () => {
    const v = PATIENT_GUIDANCE.value;
    expect(v.nordjylland.phone).toBe("97 64 80 10");
    expect(v.syddanmark.phone).toBe("76 63 14 90");
    expect(v.sjaelland.phone).toBe("70 15 50 01");
    expect(v.midtjylland.phone).toBeUndefined();
    expect(v.midtjylland.phoneOnly?.phone).toBe("78 41 04 44");
    expect(v.hovedstaden.phone).toBeUndefined();
    expect(v.hovedstaden.perHospital).toBe(true);
  });

  it("links the regions' own pages from config/sources.json, and the overview for Region Hovedstaden", () => {
    const v = PATIENT_GUIDANCE.value;
    expect(v.nordjylland.url).toBe(LINKS.patientGuidanceNordjylland);
    expect(v.midtjylland.url).toBe(LINKS.patientGuidanceMidtjylland);
    expect(v.sjaelland.url).toBe(LINKS.patientGuidanceSjaelland);
    expect(v.syddanmark.url).toBe(LINKS.patientGuidanceSyddanmark);
    expect(v.hovedstaden.url).toBe(LINKS.patientGuidanceOverview);
  });

  it("is a listed constant with source, link and date, so /metode shows it", () => {
    expect(CONSTANTS).toContain(PATIENT_GUIDANCE);
    expect(PATIENT_GUIDANCE.sourceUrl).toBe(LINKS.patientGuidanceOverview);
    expect(PATIENT_GUIDANCE.verifiedOn).toBe("2026-11-24");
  });
});

describe("PatientGuidance", () => {
  it("dials with the Danish country code", () => {
    expect(telHref("76 63 14 90")).toBe("tel:+4576631490");
  });

  it("without a region: the old sentence, with 'regionens patientvejledning' linking the overview", () => {
    const html = renderToStaticMarkup(<PatientGuidance />);
    expect(text(html)).toBe("Spørg din læge eller regionens patientvejledning, hvis du er i tvivl om dine muligheder.");
    expect(html).toContain(`href="${LINKS.patientGuidanceOverview}"`);
    expect(html).not.toContain("tel:");
  });

  it("a region with one office: its name linked to the region's page, and its phone", () => {
    const html = renderToStaticMarkup(<PatientGuidance region="syddanmark" />);
    expect(text(html)).toBe("Spørg din læge eller patientkontoret i Region Syddanmark, telefon 76 63 14 90, hvis du er i tvivl om dine muligheder.");
    expect(html).toContain(`href="${LINKS.patientGuidanceSyddanmark}"`);
    expect(html).toContain('href="tel:+4576631490"');
    expect(text(renderToStaticMarkup(<PatientGuidance region="sjaelland" />))).toContain("patientvejledningen i Region Sjælland, telefon 70 15 50 01");
    expect(text(renderToStaticMarkup(<PatientGuidance region="nordjylland" />))).toContain("patientkontoret i Region Nordjylland, telefon 97 64 80 10");
  });

  it("Region Midtjylland: the contact form first, the phone only with the source's condition", () => {
    const t = text(renderToStaticMarkup(<PatientGuidance region="midtjylland" />));
    expect(t).toBe(
      "Spørg din læge eller patientkontoret i Region Midtjylland, hvis du er i tvivl om dine muligheder. Du kontakter det via en formular på regionens side. Er du fritaget for digital post eller har du ikke MitID, kan du ringe på 78 41 04 44.",
    );
  });

  it("Region Hovedstaden: a guide at each hospital, and the overview that names them; no invented number", () => {
    const html = renderToStaticMarkup(<PatientGuidance region="hovedstaden" />);
    expect(text(html)).toBe(
      "Spørg din læge eller patientvejlederen på dit hospital, hvis du er i tvivl om dine muligheder. Region Hovedstaden har en på hvert hospital: oversigt hos Styrelsen for Patientsikkerhed.",
    );
    expect(html).not.toContain("tel:");
  });

  it("'hele-landet' or an unknown slug reads as no region", () => {
    const none = renderToStaticMarkup(<PatientGuidance />);
    expect(renderToStaticMarkup(<PatientGuidance region="hele-landet" />)).toBe(none);
    expect(renderToStaticMarkup(<PatientGuidance region="aalborg" />)).toBe(none);
  });
});

describe("RightsBox and home", () => {
  it("the next step carries the region's sentence; the side column (rule={false}) leaves it to the reading column", () => {
    expect(text(renderToStaticMarkup(<RightsBox region="sjaelland" />))).toContain("patientvejledningen i Region Sjælland, telefon 70 15 50 01");
    expect(renderToStaticMarkup(<RightsBox rule={false} region="sjaelland" />)).not.toContain("patient-guidance");
  });

  it("home follows the published region; the static HTML links the overview", () => {
    expect(getServerHomeRegion()).toBeNull();
    expect(text(renderToStaticMarkup(<HomePatientGuidance />))).toContain("regionens patientvejledning");
    let calls = 0;
    const off = subscribeHomeRegion(() => calls++);
    publishHomeRegion("nordjylland");
    publishHomeRegion("nordjylland");
    expect(calls).toBe(1);
    expect(getHomeRegion()).toBe("nordjylland");
    off();
  });
});
