import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { configLinks, extractLinks, judge, retryable, sameAddress, summary } from "../../scripts/links.mjs";

const config = JSON.parse(readFileSync(path.join(__dirname, "../../config/sources.json"), "utf8"));
const DATASET = config.fetch.realisedWaits.pageUrl as string;

describe("external link check (scripts/links.mjs)", () => {
  it("reads only external <a href> addresses, once each, with &amp; decoded", () => {
    const html = `
      <link rel="canonical" href="https://speciallaegetjek.pages.dev/metode"/>
      <a href="/speciale/brok">intern</a>
      <a class="x" href="https://sundhedsdatabank.dk/a?x=1&amp;y=2">kilde</a>
      <a href="https://sundhedsdatabank.dk/a?x=1&amp;y=2" rel="noopener noreferrer">kilde igen</a>
      <a href="#speciallaeger">anker</a>
      <a href="mailto:x@example.org">mail</a>`;
    expect(extractLinks(html)).toEqual(["https://sundhedsdatabank.dk/a?x=1&y=2"]);
  });

  it("takes the source page, links and terms from config/sources.json, never the file host prefix", () => {
    const urls = configLinks(config);
    expect(urls).toContain(DATASET);
    expect(urls).toContain(config.links.mitSygehusvalg);
    expect(urls).toContain(config.terms.esundhedTerms);
    expect(urls).not.toContain(config.fetch.realisedWaits.fileHostAllow);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("an address is the same across http/https, host case and one trailing slash, not across paths", () => {
    expect(sameAddress("https://www.sundhed.dk/findbehandler/", "https://WWW.sundhed.dk/findbehandler")).toBe(true);
    expect(sameAddress("http://minlaegeapp.dk/", "https://minlaegeapp.dk")).toBe(true);
    expect(sameAddress(DATASET, "https://sundhedsdatabank.dk/")).toBe(false);
    expect(sameAddress(DATASET, DATASET.replace("sundhedsdatabank.dk", "digitalsundhed.example"))).toBe(false);
  });

  it("2xx in place is ok; landing on another page after a move fails; 4xx, 5xx and no answer fail", () => {
    expect(judge(DATASET, { status: 200, finalUrl: DATASET }).verdict).toBe("ok");
    const moved = judge(DATASET, { status: 200, finalUrl: "https://www.example.org/" });
    expect(moved.verdict).toBe("moved");
    expect(moved.detail).toContain("https://www.example.org/");
    expect(judge(DATASET, { status: 404, finalUrl: DATASET })).toEqual({ verdict: "broken", detail: "HTTP 404" });
    expect(judge(DATASET, { status: 503, finalUrl: DATASET }).verdict).toBe("broken");
    expect(judge(DATASET, { status: 302, finalUrl: DATASET }).verdict).toBe("broken");
    expect(judge(DATASET, { error: "ENOTFOUND" })).toEqual({ verdict: "unreachable", detail: "ENOTFOUND" });
  });

  it("retries only what may pass a moment later", () => {
    expect(retryable({ error: "TimeoutError" })).toBe(true);
    expect(retryable({ status: 429 })).toBe(true);
    expect(retryable({ status: 502 })).toBe(true);
    expect(retryable({ status: 404 })).toBe(false);
    expect(retryable({ status: 200 })).toBe(false);
  });

  it("the summary puts failures first and says how many pages carry each address", () => {
    const md = summary(
      [
        { url: "https://a.example/", pages: 1, verdict: "ok", detail: "HTTP 200" },
        { url: DATASET, pages: 62, verdict: "moved", detail: "lands on https://b.example/" },
      ],
      63,
    );
    expect(md).toContain("1 of 2 fail");
    expect(md).toContain("2 addresses from 63 built pages");
    expect(md.indexOf(DATASET)).toBeLessThan(md.indexOf("https://a.example/"));
    expect(md).toContain(`| moved | 62 | ${DATASET} |`);
    expect(summary([{ url: "https://a.example/", pages: 1, verdict: "ok", detail: "HTTP 200" }], 1)).toContain("all answer");
  });
});
