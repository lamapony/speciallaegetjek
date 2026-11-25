import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { DATA, placeRegions } from "@/lib/data";
import { groupPath, regionPath } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = DATA.source.published;
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/metode`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    ...DATA.groups.map((g) => ({ url: `${SITE_URL}${groupPath(g)}`, lastModified, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...DATA.groups.flatMap((g) =>
      placeRegions().map((r) => ({ url: `${SITE_URL}${regionPath(g, r)}`, lastModified, changeFrequency: "monthly" as const, priority: 0.6 })),
    ),
  ];
}
