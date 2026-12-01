"use client";
import { useEffect, useRef, useState } from "react";
import type { PageMeta } from "@/lib/share";

export const SHARE_LABEL = "Send tallene til en anden";
export const COPIED_LABEL = "Linket er kopieret";

/**
 * One action after the list: send this answer to someone else (funnel pass 23.11.2026 g). The tool's readers often look
 * for a parent or a partner (TASKS.md T1: "her daughter sent her the link"), and before this the only way was the
 * browser's own menu, which on home sent `/#behandling=...`: a generic front-page preview with no figure, and nothing
 * at all without JavaScript. The button sends the result page's own address, so the preview names the figure and the
 * quarter (the description `pageMeta` shares with the page's metadata), and the same sentence goes with it as text.
 *
 * Phones (and browsers with a share sheet) open the system share sheet: SMS, mail, Messenger, the reader picks. Others
 * copy the address and say so in the button's own words for 4 s, so nothing below moves; a browser that refuses both
 * gets the address in a prompt to copy by hand. Nothing is sent by the site, nothing is counted or stored: the reader
 * shares, the page only hands the address to her browser. Hidden without JavaScript (`data-js-only`, set before the
 * first paint in layout.tsx), where it could do nothing.
 */
export function ShareButton({ meta, className = "" }: { meta: PageMeta; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  // A new choice on home is a new address: the "copied" note belongs to the old one.
  useEffect(() => setCopied(false), [meta.path]);

  const share = async () => {
    const url = new URL(meta.path, window.location.origin).href;
    const data = { title: meta.title, text: meta.description, url };
    if (typeof navigator.share === "function" && (navigator.canShare?.(data) ?? true)) {
      try {
        await navigator.share(data);
        return;
      } catch (e) {
        // The reader closed the sheet: that is her answer, not a failure to work around.
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 4000);
    } catch {
      window.prompt("Kopiér linket:", url);
    }
  };

  return (
    <p className={`${className} print:hidden`.trim()} data-js-only="">
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-11 cursor-pointer items-center text-left text-spruce underline underline-offset-[0.18em] hover:decoration-2"
        data-testid="share"
        data-share-path={meta.path}
      >
        {copied ? COPIED_LABEL : SHARE_LABEL}
      </button>
      {/* The label change is visual; screen readers hear it here, once. */}
      <span className="sr-only" role="status">{copied ? COPIED_LABEL : ""}</span>
    </p>
  );
}
