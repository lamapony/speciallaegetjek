import type { Metadata } from "next";
import Link from "next/link";
import { DATA } from "@/lib/data";
import { groupPath } from "@/lib/seo";
import { NearMissLink } from "@/components/NearMissLink";

// Its own title, no canonical, never indexed (v2 r2: it carried the front page's title and canonical).
export const metadata: Metadata = { title: "Siden findes ikke", robots: { index: false, follow: true } };

/**
 * Before the first paint, on a `/speciale/...` path only: hide the links under the "Mente du" slot until NearMissLink
 * has read the path, so a suggestion that appears does not push them down (layout shift 0.12 at 375 without it). The
 * same flag and rule as home's shared-link guard (layout.tsx, globals.css); gives up after 3 s, never runs without JS.
 */
const NEAR_MISS_PENDING = `(function(){try{if(/^\\/speciale\\//i.test(location.pathname)){var d=document.documentElement;d.setAttribute("data-pending","");setTimeout(function(){d.removeAttribute("data-pending")},3000)}}catch(e){}})();`;

/** Not a dead end: the front page, every treatment page and the method page are one tap away. */
export default function NotFound() {
  return (
    <div className="max-w-[44rem] pt-6">
      <h1 className="text-2xl font-bold">Siden findes ikke</h1>
      <p className="mt-3 text-lg text-muted">Adressen er forkert, eller siden er flyttet.</p>
      {/* An almost-right result-page address names the page it meant (funnel pass 23.11.2026 e). */}
      <script dangerouslySetInnerHTML={{ __html: NEAR_MISS_PENDING }} />
      <NearMissLink />
      <div data-pending-hide="">
        {/* One way out above the list; "Metode og kilder" stays in the header and the footer (round 3). */}
        <p className="mt-6"><Link href="/" className="inline-flex min-h-11 items-center">Gå til forsiden</Link></p>
        {/* A plain sentence, not a bold heading over ten identical links (round 2). Two columns from 48rem, read top to bottom. */}
        <h2 className="mt-8 text-base font-normal">Måske ledte du efter ventetiden for en af disse behandlinger:</h2>
        <ul className="mt-1 md:columns-2 md:gap-x-6" data-testid="notfound-groups">
          {DATA.groups.map((g) => (
            <li key={g.slug}><Link prefetch={false} href={groupPath(g)} className="inline-flex min-h-11 items-center">{g.label}</Link></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
