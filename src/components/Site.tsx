import Link from "next/link";
import { Mark } from "@/components/Mark";
import { NavLink } from "@/components/NavLink";

export function Wordmark() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-lg font-bold text-ink no-underline">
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
      <nav aria-label="Hovedmenu">
        <NavLink href="/metode">Metode og kilder</NavLink>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[72rem] px-3 py-8 text-sm text-muted xs:px-4 sm:px-6">
        <p className="max-w-[58ch]">
          Uafhængigt værktøj. Ikke en del af sundhedsvæsenet. Tallene er afsluttede ventetider offentliggjort af
          Sundhedsdatastyrelsen, ikke en forventning til din ventetid. Kontakt altid behandlingsstedet eller din læge.
        </p>
        <p className="mt-3 max-w-[58ch]">
          Ingen cookies, ingen sporing, ingen annoncer. Valgene på forsiden bliver i din browser.{" "}
          <Link href="/metode" className="whitespace-nowrap">Metode og kilder</Link>
        </p>
      </div>
    </footer>
  );
}
