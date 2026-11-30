// Pins polish pass 30.11.2026 a: home's "Hvis din behandling ikke står på listen" links keep the chosen region
// (`HomeNotListedBox`), so they must disable Next.js prefetching just like `GroupMix` and `HomeTool`'s other links.
// Without `prefetch={false}`, scrolling down or tapping "Mangler din behandling?" sent GET /speciale/.../{region}.txt
// to the server, breaking home's privacy contract ("Valgene på forsiden bliver i din browser").
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";

const seenLinks: { href: string; prefetch: boolean | undefined }[] = [];

vi.mock("next/link", () => ({
  default: ({ href, prefetch, children }: { href: string; prefetch?: boolean; children: ReactNode }) => {
    seenLinks.push({ href, prefetch });
    return <a href={href}>{children}</a>;
  },
}));

import { HomeNotListedBox } from "@/components/HomeNotListedBox";
import { NotListedBox, NotListedHelp } from "@/components/InfoBlocks";

const CLOSEST = ["knogler-muskler-led", "alle-operationer", "somatik"];

describe("HomeNotListedBox disables prefetching of home choices", () => {
  afterEach(() => {
    seenLinks.length = 0;
  });

  it("HomeNotListedBox passes prefetch={false} on all three closest-group links in static HTML", () => {
    renderToStaticMarkup(<HomeNotListedBox />);
    expect(seenLinks).toEqual(CLOSEST.map((slug) => ({ href: `/speciale/${slug}`, prefetch: false })));
  });

  it("NotListedBox sets prefetch={false} on all three links for every region when noPrefetch is set", () => {
    for (const region of ["hele-landet", "hovedstaden", "midtjylland", "nordjylland", "sjaelland", "syddanmark"]) {
      seenLinks.length = 0;
      renderToStaticMarkup(<NotListedBox region={region} noPrefetch />);
      const suffix = region === "hele-landet" ? "" : `/${region}`;
      expect(seenLinks, region).toEqual(CLOSEST.map((slug) => ({ href: `/speciale/${slug}${suffix}`, prefetch: false })));
    }
  });

  it("NotListedHelp on result pages keeps default prefetch", () => {
    renderToStaticMarkup(<NotListedHelp group="kunstig-hofte" region="nordjylland" />);
    expect(seenLinks).toEqual(CLOSEST.map((slug) => ({ href: `/speciale/${slug}/nordjylland`, prefetch: undefined })));
  });
});
