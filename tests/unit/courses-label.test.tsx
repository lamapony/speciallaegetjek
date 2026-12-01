// Pins the funnel pass of 22.11.2026 (m): the count next to a figure says what it is. A bare "761 forløb" after a wait
// could be read as 761 people waiting; it is Sundhedsdatastyrelsen's "Antal forløb i alt", the courses the mean is
// taken over (live PDF ventetid_beh_2k26.pdf, re-read 22.11.2026).
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AnswerFigure } from "@/components/AnswerFigure";
import { TickLegend } from "@/components/WaitList";
import { latestRecords, nationalRecord } from "@/lib/data";
import { formatDays, formatNumber } from "@/lib/format";

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

describe("the count of courses says the mean is taken over them", () => {
  it("answer figure: 'beregnet ud fra N forløb'", () => {
    const rec = latestRecords("kunstig-hofte").find((r) => r.region === "syddanmark")!;
    const t = text(renderToStaticMarkup(<AnswerFigure record={rec} who="patienter bosat i regionen" />));
    expect(t).toContain(`gennemsnitlig ventetid fra endt udredning til behandling for patienter bosat i regionen, beregnet ud fra ${formatNumber(rec.courses!)} forløb.`);
  });
  it("national line: '(ud fra N forløb)'", () => {
    const nat = nationalRecord("kunstig-hofte");
    const t = text(renderToStaticMarkup(<TickLegend national={nat} plain />));
    expect(t).toContain(`Hele landet: ${formatDays(nat.waitDays!)} (ud fra ${formatNumber(nat.courses!)} forløb)`);
  });
  it("a missing figure prints no count and no 'beregnet ud fra'", () => {
    const rec = { ...latestRecords("kunstig-hofte")[0], waitDays: null, courses: null };
    const t = text(renderToStaticMarkup(<AnswerFigure record={rec} who="patienter i hele landet" />));
    expect(t).not.toContain("forløb");
    expect(t).toContain("Ikke offentliggjort");
  });
});
