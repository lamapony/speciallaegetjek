import { notFound } from "next/navigation";
import { ogCardImage } from "@/components/OgCardImage";
import { DATA } from "@/lib/data";
import { ogCard } from "@/lib/og-card";

export const dynamic = "force-static";
export const dynamicParams = false;

// /og/{treatment}.png: a treatment page's preview card (funnel pass 24.11.2026 h). Only pages with a national figure get
// one; the others keep /og.png (seo.ts `resultOgImages`).
export function generateStaticParams() {
  return DATA.groups.filter((g) => ogCard(g.slug)).map((g) => ({ slug: `${g.slug}.png` }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = slug.endsWith(".png") ? ogCard(slug.slice(0, -4)) : null;
  if (!card) notFound();
  return ogCardImage(card);
}
