import Link from "next/link";
import { Mark } from "@/components/Mark";
import { NavLink } from "@/components/NavLink";

export function Wordmark() {
  return (
    <Link href="/" className="inline-flex min-h-11 min-w-0 items-center gap-2 keep text-lg [overflow-wrap:anywhere] font-bold text-ink no-underline">
      {/* The approved mark: three bars of falling length, a queue that echoes the ranked list. */}
      <Mark height={18} />
      Speciallægetjek
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[72rem] flex-wrap items-center justify-between gap-x-4 px-3 py-3 xs:px-4 sm:px-6">
      <Wordmark />
      <nav aria-label="Hovedmenu" className="print:hidden">
        {/* Below 22.5rem the visible label is "Metode", so the header stays one line at 320 px; the name stays whole (v2 r2). */}
        <NavLink href="/metode">
          {/* A no-break space: inside the flex link an ordinary leading space collapses ("Metodeog", v2 r2 critic). */}
          Metode<span className="sr-only xs:not-sr-only">{"\u00a0"}og kilder</span>
        </NavLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    // Paper, not the white surface: white is for the result panel and inputs only (DESIGN.md tokens, v2 r2).
    <footer className="border-t border-line">
      <div className="mx-auto max-w-[72rem] px-3 py-8 text-sm text-muted xs:px-4 sm:px-6">
        <p className="max-w-[58ch]">
          Uafhængigt værktøj. Ikke en del af sundhedsvæsenet. Tallene er afsluttede ventetider offentliggjort af
          Sundhedsdatastyrelsen, ikke en forventning til din ventetid. Kontakt altid behandlingsstedet eller din læge.
        </p>
        <p className="mt-3 max-w-[58ch]">
          Ingen cookies, ingen sporing, ingen annoncer. Valgene på forsiden bliver i din browser.{" "}
          <NavLink href="/metode" inline>Metode og kilder</NavLink>
        </p>
      </div>
    </footer>
  );
}
