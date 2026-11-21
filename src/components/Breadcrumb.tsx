import Link from "next/link";

export type Crumb = { label: string; href?: string };

/**
 * Where am I, and one level up (REFERENCE.md rule 1, after NHS My Planned Care). The last crumb is the current page:
 * plain text with aria-current. Separators are decorative.
 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Brødkrumme" data-testid="breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-base">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-x-2">
            {i > 0 && <span aria-hidden="true" className="text-muted">/</span>}
            {c.href ? (
              <Link href={c.href} className="inline-flex min-h-11 items-center">{c.label}</Link>
            ) : (
              <span aria-current="page" className="inline-flex min-h-11 items-center text-muted">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
