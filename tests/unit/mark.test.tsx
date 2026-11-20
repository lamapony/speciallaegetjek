import { readFileSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MARK_PATHS, Mark } from "@/components/Mark";
import { Wordmark } from "@/components/Site";

const root = path.resolve(__dirname, "../..");
const paths = (svg: string) => [...svg.matchAll(/fill="(#[0-9a-f]{6})" d="([^"]+)"/g)].map((m) => ({ fill: m[1], d: m[2] }));

describe("brand mark", () => {
  it("uses the approved drawing unchanged (docs/brand/A-mark.svg)", () => {
    expect(MARK_PATHS).toEqual(paths(readFileSync(path.join(root, "docs/brand/A-mark.svg"), "utf8")));
  });

  it("the favicon SVG is the same drawing", () => {
    expect(paths(readFileSync(path.join(root, "public/icon.svg"), "utf8"))).toEqual(MARK_PATHS);
  });

  it("favicon.ico wraps the approved 32 px PNG byte for byte", () => {
    const ico = readFileSync(path.join(root, "public/favicon.ico"));
    const png = readFileSync(path.join(root, "public/icon-32.png"));
    expect(ico.subarray(0, 6)).toEqual(Buffer.from([0, 0, 1, 0, 1, 0]));
    expect(ico.subarray(22)).toEqual(png);
  });

  it("is decorative and only uses project tokens (spruce and its lighter tint), no medical cross", () => {
    const html = renderToStaticMarkup(<Mark height={18} />);
    expect(html).toContain('aria-hidden="true"');
    expect(new Set(MARK_PATHS.map((p) => p.fill))).toEqual(new Set(["#1e5b4f", "#5a9082"]));
    expect(html.match(/<path /g)).toHaveLength(3);
  });

  it("the header wordmark pairs the mark with live text and links home", () => {
    const html = renderToStaticMarkup(<Wordmark />);
    expect(html).toContain('data-testid="brand-mark"');
    expect(html).toMatch(/<\/svg>Speciallægetjek<\/a>/);
    expect(html).toContain('href="/"');
    expect(html).toContain("min-h-11");
  });
});
