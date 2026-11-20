"use client";
import { useEffect, useState } from "react";
import { isStale } from "@/lib/stale";
import { STALE_AFTER_DAYS } from "@/lib/constants";

/** Computed in the browser against today's date, so a static page that is not rebuilt still flags old figures. */
export function StaleFlag({ periodEnd, className = "" }: { periodEnd: string; className?: string }) {
  const [stale, setStale] = useState(false);
  useEffect(() => setStale(isStale(periodEnd, new Date())), [periodEnd]);
  if (!stale) return null;
  return (
    <span data-testid="stale-flag" className={`rounded-sm border border-muted px-1.5 text-sm text-ink ${className}`.trim()}>
      Ældre tal: kvartalet sluttede for over {STALE_AFTER_DAYS.value} dage siden
    </span>
  );
}
