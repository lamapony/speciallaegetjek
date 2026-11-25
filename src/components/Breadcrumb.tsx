import Link from "next/link";
import { CarriedHomeLink } from "@/components/MethodLink";
import { SITE_URL } from "@/lib/constants";
import { breadcrumbLd, ldJson } from "@/lib/seo";

/**
 * `phoneLabel`: what the parent link says below 40rem, where it stands alone and must read as a way back.
 * `carried`: the way home gives back the choice the page's address arrived with (`/metode`, funnel pass 25.11.2026 m);
 * `href` stays the bare `/` in the static HTML and in the search markup.
 */
export type Crumb = { label: string; href?: string; phoneLabel?: string; carried?: boolean };

/**
 * Where am I, and one level up (REFERENCE.md rule 1, after NHS My Planned Care). The last crumb is the current page:
 * plain text with aria-current. Separators are decorative. Below 40rem only the parent link shows, so the trail never
 * wraps into lines that start with a slash.
 */
export function Breadcrumb({ items, path }: { items: Crumb[]; path?: string }) {
  const parent = items.length - 2;
  return (
    <nav aria-label="Brødkrumme" data-testid="breadcrumb" className="print:hidden">
      {path && <BreadcrumbLd items={items} path={path} />}
      <ol className="flex flex-wrap items-center gap-x-2 text-base">
        {items.map((c, i) => (
          <li key={c.label} className={`${i === parent ? "flex" : "hidden sm:flex"} items-center gap-x-2`}>
            {i > 0 && <span aria-hidden="true" className="hidden text-muted sm:inline">/</span>}
            {c.href ? (
              <CrumbLink crumb={c}>
                {c.phoneLabel ? (
                  <>
                    <span className="sm:hidden">{c.phoneLabel}</span>
                    <span className="hidden sm:inline">{c.label}</span>
                  </>
                ) : (
                  c.label
                )}
              </CrumbLink>
            ) : (
              <span aria-current="page" className="inline-flex min-h-11 items-center text-muted">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function CrumbLink({ crumb, children }: { crumb: Crumb; children: React.ReactNode }) {
  const className = "inline-flex min-h-11 items-center";
  if (crumb.carried) return <CarriedHomeLink className={className}>{children}</CarriedHomeLink>;
  return (
    <Link href={crumb.href!} className={className}>
      {children}
    </Link>
  );
}

/**
 * The same trail as schema.org markup, for search results (funnel pass 24.11.2026 j). `path` is the page's canonical
 * path, the last crumb's address; a linked crumb's address drops its hash, so the way home is the bare `/`.
 */
function BreadcrumbLd({ items, path }: { items: Crumb[]; path: string }) {
  const ld = breadcrumbLd(items.map((c) => ({ name: c.label, path: c.href ? c.href.split("#")[0] : path })), SITE_URL);
  return <script type="application/ld+json" data-testid="breadcrumb-ld" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />;
}
