// Pins the fixes from the 20.11.2026 review of PR #1. One describe per review item.
import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeTool } from "@/components/HomeTool";
import { MeaningBox } from "@/components/InfoBlocks";
import { WaitList } from "@/components/WaitList";
import { DATA } from "@/lib/data";
import { rankRecords } from "@/lib/rank";
import { groupMeta, regionMeta } from "@/lib/seo";
import type { WaitRecord } from "@/lib/types";
import { findEdition } from "../../scripts/fetch-waits.mjs";
import { BadRequest, insideRoot, resolve } from "../../scripts/serve-out.mjs";

const ROOT = path.resolve(__dirname, "../..");
const read = (f: string) => readFileSync(path.join(ROOT, f), "utf8");
const UNSUPPORTED = /offentlig\w*\s+sygehus/i;

describe("copy says 'på sygehus' as the publisher does, never 'offentlige sygehuse'", () => {
  it("meta descriptions for every treatment and region", () => {
    for (const g of DATA.groups) {
      const d = groupMeta(g, "2. kvartal 2026").description;
      expect(d, g.slug).not.toMatch(UNSUPPORTED);
      expect(d, g.slug).not.toMatch(/sygehus på sygehus/);
      for (const r of DATA.regions) expect(regionMeta(g, r, "2. kvartal 2026").description).not.toMatch(UNSUPPORTED);
    }
  });
  it("the 'Hvad betyder tallet?' box", () => {
    const html = renderToStaticMarkup(<MeaningBox source={DATA.source} />);
    expect(html).not.toMatch(UNSUPPORTED);
    expect(html).toContain("begyndte en behandling på sygehus");
    // The publisher's table title: "inkl. forløb med 0 dages ventetid" (funnel pass 22.11.2026).
    expect(html.replace(/<[^>]+>/g, "")).toContain("forløb med 0 dages ventetid");
  });
  it("source files that render copy, and the group notes", () => {
    for (const f of ["src/app/speciale/[slug]/page.tsx", "src/components/InfoBlocks.tsx", "src/lib/seo.ts", "data/specialties.json"]) {
      expect(read(f), f).not.toMatch(UNSUPPORTED);
    }
    for (const g of DATA.groups) expect(g.note, g.slug).not.toMatch(UNSUPPORTED);
  });
});

describe("serve-out: malformed paths and the root prefix", () => {
  it("a malformed % sequence is a BadRequest, not an unhandled rejection", async () => {
    await expect(resolve("/%E0%A4%A")).rejects.toBeInstanceOf(BadRequest);
    await expect(resolve("/%")).rejects.toBeInstanceOf(BadRequest);
  });
  it("a sibling directory that shares the prefix is outside the root", () => {
    const root = path.join(path.sep, "srv", "out");
    expect(insideRoot(path.join(root, "index.html"), root)).toBe(true);
    expect(insideRoot(root, root)).toBe(true);
    expect(insideRoot(path.join(path.sep, "srv", "out-old", "secret.html"), root)).toBe(false);
  });
  it("path traversal does not leave the root", async () => {
    expect(await resolve("/../package.json", ROOT + "/out")).toBeNull();
  });
});

describe("fetcher edition label", () => {
  it("reads the edition from the publication page", () => {
    expect(findEdition("<h2>Ventetid til <b>behandling</b> 2 kvartal 2026</h2>")).toBe("Ventetid til behandling 2 kvartal 2026");
  });
  it("throws instead of writing edition: null", () => {
    expect(() => findEdition("<p>Ny side uden udgave</p>")).toThrow(/Edition label not found/);
  });
  it("the committed manifest has an edition, and data:check asserts it", () => {
    const manifest = JSON.parse(read("data/manifest.json"));
    expect(manifest.sources[0].edition).toMatch(/^Ventetid til behandling \d\.? kvartal \d{4}$/);
    expect(read("scripts/check-data.mjs")).toMatch(/edition label/);
  });
  it("the header comment counts the same 4 requests as the code and README (the release calendar since funnel pass 24.11.2026 a)", () => {
    expect(read("scripts/fetch-waits.mjs")).toContain("4 requests: robots.txt, page, file, release calendar");
    expect(read("README.md")).toContain("4 sequential requests");
  });
});

describe("home tool", () => {
  const html = renderToStaticMarkup(<HomeTool />);
  it("only the answer figure is a live region, not the whole list", () => {
    expect(html.match(/aria-live=/g)).toHaveLength(1);
    // The live node sits inside the answer block, around the figure and its sentence only (v2 r2).
    expect(html).toMatch(/data-testid="my-region"[^>]*><div aria-live="polite"/);
    expect(html).not.toMatch(/<section[^>]*aria-live/);
  });
  it("the group note is shown from a boolean in specialties.json, not from the note text", () => {
    for (const g of DATA.groups) expect(typeof g.showNote, g.slug).toBe("boolean");
    const somatik = DATA.groups.find((g) => g.slug === "somatik")!;
    expect(somatik.showNote).toBe(true);
    expect(html).toContain(somatik.note);
    expect(read("src/components/HomeTool.tsx")).not.toContain("startsWith(");
  });
});

describe("region page", () => {
  it("has no self-computed 'Nummer X af Y' rank sentence", () => {
    expect(read("src/app/speciale/[slug]/[region]/page.tsx")).not.toMatch(/Nummer|regnet fra kortest/);
  });
});

describe("WaitList region links look like links", () => {
  it("use the base link style (spruce, underlined), not ink without underline", () => {
    const rec = (region: string, waitDays: number): WaitRecord => ({
      id: `g|${region}|2K26`, group: "g", region, regionName: `Region ${region}`, placeName: "x", placeType: "bopaelsregion",
      quarter: "2K26", periodLabel: "2. kvartal 2026", periodEnd: "2026-06-30", waitDays, courses: 1, within30: null, unit: "dage",
      published: "2026-09-11", url: "https://sundhedsdatabank.dk/x",
    });
    const out = renderToStaticMarkup(
      <WaitList ranked={rankRecords([rec("a", 3), rec("b", 5)])} national={rec("hele-landet", 4)} sourcePublished="2026-09-11" regionHref={(r) => `/r/${r.region}`} label="x" />,
    );
    const links = [...out.matchAll(/<a [^>]*href="\/r\/\w+"[^>]*>/g)].map((m) => m[0]);
    expect(links).toHaveLength(2);
    for (const a of links) expect(a).not.toMatch(/no-underline|text-ink/);
  });
});

describe("data-refresh workflow", () => {
  const wf = read(".github/workflows/data-refresh.yml");
  const step = (name: string) => wf.slice(wf.indexOf(`- name: ${name}`)).split(/\n {6}- /)[0];
  it("the dry run pushes nothing and opens no PR", () => {
    const dry = step("Dry run result");
    expect(dry).toContain("inputs.simulate");
    expect(dry).not.toMatch(/git push|gh pr create/);
    expect(step("Open a pull request and run CI on it")).toContain("!inputs.simulate");
    expect(wf).not.toContain("[dry run, do not merge]");
  });
  it("dispatches CI on the new branch, which ci.yml accepts", () => {
    expect(step("Open a pull request and run CI on it")).toContain('gh workflow run ci.yml --ref "$branch"');
    expect(wf).toMatch(/actions: write/);
    expect(read(".github/workflows/ci.yml")).toMatch(/^\s+workflow_dispatch:/m);
  });
  it("the repo setting it needs is documented", () => {
    expect(read("README.md")).toContain("Allow GitHub Actions to create and approve pull requests");
  });
});

describe("docs", () => {
  it("do not point readers at gitignored files", () => {
    const ignored = read(".gitignore");
    expect(ignored).toContain("ORCHESTRA_BLOCKED.md");
    for (const f of ["docs/DATA.md", "docs/STATUS.md", "README.md"]) expect(read(f), f).not.toContain("ORCHESTRA_BLOCKED.md");
  });
  it("name the font the code loads", () => {
    expect(read("src/app/layout.tsx")).toContain("Atkinson_Hyperlegible_Next");
    expect(read("DESIGN.md")).toContain("Atkinson Hyperlegible Next");
    expect(read("CLAUDE.md")).toContain("Atkinson Hyperlegible Next");
  });
});
