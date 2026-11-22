import Link from "next/link";

/** `phoneLabel`: what the parent link says below 40rem, where it stands alone and must read as a way back. */
export type Crumb = { label: string; href?: string; phoneLabel?: string };

/**
 * Where am I, and one level up (REFERENCE.md rule 1, after NHS My Planned Care). The last crumb is the current page:
 * plain text with aria-current. Separators are decorative. Below 40rem only the parent link shows, so the trail never
 * wraps into lines that start with a slash.
 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  const parent = items.length - 2;
  return (
    <nav aria-label="Brødkrumme" data-testid="breadcrumb" className="print:hidden">
      <ol className="flex flex-wrap items-center gap-x-2 text-base">
        {items.map((c, i) => (
          <li key={c.label} className={`${i === parent ? "flex" : "hidden sm:flex"} items-center gap-x-2`}>
            {i > 0 && <span aria-hidden="true" className="hidden text-muted sm:inline">/</span>}
            {c.href ? (
              <Link href={c.href} className="inline-flex min-h-11 items-center">
                {c.phoneLabel ? (
                  <>
                    <span className="sm:hidden">{c.phoneLabel}</span>
                    <span className="hidden sm:inline">{c.label}</span>
                  </>
                ) : (
                  c.label
                )}
              </Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-11 items-center text-muted">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
