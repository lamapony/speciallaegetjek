"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { subscribeHomeGroup, subscribeHomeRegion } from "@/lib/home-choice";
import { carriedHomeHref, choiceToCarry, isToolHash } from "@/lib/url-state";

// Home rewrites its hash with replaceState, which fires no event; it publishes every choice to `home-choice` right
// after, so that is the signal. A hash typed or pasted by hand fires `hashchange`; it is read a task later, after home
// has put its choice back over an in-page anchor such as "#speciallaeger".
function subscribe(listener: () => void): () => void {
  const offGroup = subscribeHomeGroup(listener);
  const offRegion = subscribeHomeRegion(listener);
  const later = () => window.setTimeout(listener, 0);
  window.addEventListener("hashchange", later);
  return () => {
    offGroup();
    offRegion();
    window.removeEventListener("hashchange", later);
  };
}

const hashNow = () => window.location.hash;
const noHash = () => "";

/**
 * The address of `/metode` with the reader's choice in its hash (funnel pass 25.11.2026 m, `choiceToCarry`). Result pages
 * carry their own choice from the path, already in the static HTML. Home's static HTML and first render link a bare
 * `/metode`, and the hash is added once the tool has read its choice; only the `href` changes, so nothing moves.
 */
export function useMethodHref(): string {
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribe, hashNow, noHash);
  const carry = choiceToCarry(pathname, pathname === "/" ? hash : "");
  return carry ? `/metode${carry}` : "/metode";
}

/**
 * Whether Next.js should scroll on the way to `href`. With a hash that names no element it scrolled `<main>` to the top
 * and hid the header (44 px at 375); `CarriedHomeLink` puts `/metode` at its top instead.
 */
export function methodScroll(href: string): false | undefined {
  return href.includes("#") ? false : undefined;
}

/** A link to `/metode` in running text that carries the reader's choice (the result note's "Sådan er tallene opgjort"). */
export function MethodLink({ children }: { children: React.ReactNode }) {
  const href = useMethodHref();
  return (
    <Link href={href} scroll={methodScroll(href)}>
      {children}
    </Link>
  );
}

/**
 * `/metode`'s way home. It reads the choice its own address arrived with once, and keeps it when an in-page anchor
 * ("Kilde", "Privatliv") replaces the hash; a new choice in the hash replaces it. Without one it links a bare `/`.
 */
export function CarriedHomeLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const [href, setHref] = useState("/");
  // Before paint: arriving with a carried choice, the page starts at its top (the link did not scroll, see
  // `methodScroll`), so the reader never sees it at the previous page's scroll position.
  useLayoutEffect(() => {
    const read = () => {
      if (isToolHash(window.location.hash)) setHref(carriedHomeHref(window.location.hash));
    };
    if (isToolHash(window.location.hash)) window.scrollTo(0, 0);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
