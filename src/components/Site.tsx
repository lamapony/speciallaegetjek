import Link from "next/link";

export function Wordmark() {
  return (
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-lg font-bold text-ink no-underline">
      {/* Three bars of different length: a queue, echoing the ranked list. */}
      <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true" focusable="false">
        <rect x="0" y="1" width="9" height="4" rx="1" fill="#1e5b4f" />
        <rect x="0" y="7" width="15" height="4" rx="1" fill="#1e5b4f" opacity="0.55" />
        <rect x="0" y="13" width="22" height="4" rx="1" fill="#1e5b4f" opacity="0.3" />
      </svg>
      Speciallægetjek
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-[66rem] items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <Wordmark />
      <nav aria-label="Hovedmenu">
        <Link href="/metode" className="inline-flex min-h-11 items-center px-1 text-base">
          Metode og kilder
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[66rem] px-4 py-8 text-sm text-muted sm:px-6">
        <p className="max-w-[58ch]">
          Uafhængigt værktøj. Ikke en del af sundhedsvæsenet. Tallene er afsluttede ventetider offentliggjort af
          Sundhedsdatastyrelsen, ikke en forventning til din ventetid. Kontakt altid behandlingsstedet eller din læge.
        </p>
        <p className="mt-3 max-w-[58ch]">
          Ingen cookies, ingen sporing, ingen annoncer. Valgene på forsiden bliver i din browser.{" "}
          <Link href="/metode">Metode og kilder</Link>
        </p>
      </div>
    </footer>
  );
}
