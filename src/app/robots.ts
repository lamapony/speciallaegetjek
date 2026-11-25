import type { MetadataRoute } from "next";
import { INDEXABLE, SITE_URL } from "@/lib/constants";

export const dynamic = "force-static";

// Until NEXT_PUBLIC_SITE_URL is a real domain, pages carry <meta name="robots" content="noindex"> and crawlers are
// allowed to fetch them so they can see it. The sitemap is only announced for a real domain.
export default function robots(): MetadataRoute.Robots {
  return INDEXABLE
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` }
    : { rules: { userAgent: "*", allow: "/" } };
}
