import { notFound } from "next/navigation";
import { ogCardImage } from "@/components/OgCardImage";
import { DATA, placeRegions } from "@/lib/data";
import { ogCard } from "@/lib/og-card";

export const dynamic = "force-static";
export const dynamicParams = false;

// /og/{treatment}/{region}.png: a region page's preview card (funnel pass 24.11.2026 h). Only pages with a figure get
// one; the others keep /og.png (seo.ts `resultOgImages`).
export function generateStaticParams() {
  return DATA.groups.flatMap((g) =>
    placeRegions()
      .filter((r) => ogCard(g.slug, r.slug))
      .map((r) => ({ slug: g.slug, region: `${r.slug}.png` })),
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; region: string }> }) {
  const { slug, region } = await params;
  const card = region.endsWith(".png") ? ogCard(slug, region.slice(0, -4)) : null;
  if (!card) notFound();
  return ogCardImage(card);
}
