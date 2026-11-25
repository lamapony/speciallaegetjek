"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Header link that says when you are on its page (aria-current, bold, no underline). */
/** `inline`: a link in running text (the footer), which keeps the line's rhythm; WCAG 2.5.8 exempts inline links. */
export function NavLink({ href, children, inline = false }: { href: string; children: React.ReactNode; inline?: boolean }) {
  const here = usePathname() === href;
  if (inline)
    return (
      <Link href={href} aria-current={here ? "page" : undefined} className={`keep ${here ? "font-bold text-ink no-underline" : ""}`}>
        {children}
      </Link>
    );
  return (
    <Link href={href} aria-current={here ? "page" : undefined} className={`inline-flex min-h-11 items-center keep text-base ${here ? "font-bold text-ink no-underline" : ""}`}>
      {children}
    </Link>
  );
}
