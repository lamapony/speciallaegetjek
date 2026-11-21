import Link from "next/link";
import { DATA } from "@/lib/data";
import { groupPath } from "@/lib/seo";

/** Not a dead end: the front page, every treatment page and the method page are one tap away. */
export default function NotFound() {
  return (
    <div className="max-w-[44rem] pt-6">
      <h1 className="text-2xl font-bold">Siden findes ikke</h1>
      <p className="mt-3 text-lg text-muted">Adressen er forkert, eller siden er flyttet.</p>
      <ul className="mt-6">
        <li><Link href="/" className="inline-flex min-h-11 items-center">Gå til forsiden</Link></li>
        <li><Link href="/metode" className="inline-flex min-h-11 items-center">Metode og kilder</Link></li>
      </ul>
      {/* A plain sentence, not a bold heading over ten identical links (round 2). Two columns from 48rem, read top to bottom. */}
      <h2 className="mt-8 text-base font-normal">Måske ledte du efter ventetiden for en af disse behandlinger:</h2>
      <ul className="mt-1 md:columns-2 md:gap-x-6" data-testid="notfound-groups">
        {DATA.groups.map((g) => (
          <li key={g.slug}><Link prefetch={false} href={groupPath(g)} className="inline-flex min-h-11 items-center">{g.label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
