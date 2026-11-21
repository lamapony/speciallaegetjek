"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Header link that says when you are on its page (aria-current, bold, no underline). */
export function NavLink({ href, children, className = "text-base" }: { href: string; children: React.ReactNode; className?: string }) {
  const here = usePathname() === href;
  return (
    <Link href={href} aria-current={here ? "page" : undefined} className={`inline-flex min-h-11 items-center whitespace-nowrap ${className} ${here ? "font-bold text-ink no-underline" : ""}`}>
      {children}
    </Link>
  );
}
