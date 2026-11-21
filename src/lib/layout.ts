/**
 * Redesign v2 round 1: two composition variants compared on docs/redesign/TASKS.md. Temporary; the loser is removed
 * before the PR is ready. "a": reading column, next steps in a side rail. "b": answer and list side by side in one band.
 */
export const LAYOUT: "a" | "b" = process.env.NEXT_PUBLIC_V2_LAYOUT === "b" ? "b" : "a";
