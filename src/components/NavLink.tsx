"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { methodScroll, useMethodHref } from "@/components/MethodLink";

/** Header link that says when you are on its page (aria-current, bold, no underline). */
/** `inline`: a link in running text (the footer), which keeps the line's rhythm; WCAG 2.5.8 exempts inline links. */
/** A link to `/metode` carries the reader's choice in its hash, so its way home gives it back (funnel pass 25.11.2026 m). */
export function NavLink({ href: base, children, inline = false }: { href: string; children: React.ReactNode; inline?: boolean }) {
  const here = usePathname() === base;
  const method = useMethodHref();
  const href = base === "/metode" ? method : base;
  if (inline)
    return (
      <Link href={href} scroll={methodScroll(href)} aria-current={here ? "page" : undefined} className={`keep ${here ? "font-bold text-ink no-underline" : ""}`}>
        {children}
      </Link>
    );
  return (
    <Link href={href} scroll={methodScroll(href)} aria-current={here ? "page" : undefined} className={`inline-flex min-h-11 items-center keep text-base ${here ? "font-bold text-ink no-underline" : ""}`}>
      {children}
    </Link>
  );
}
