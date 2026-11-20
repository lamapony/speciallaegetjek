import { describe, expect, it } from "vitest";
import { STALE_AFTER_DAYS } from "@/lib/constants";
import { isStale } from "@/lib/stale";

describe("stale flag", () => {
  it("threshold is documented with a source and a verified date", () => {
    expect(STALE_AFTER_DAYS.value).toBe(200);
    expect(STALE_AFTER_DAYS.sourceUrl).toMatch(/^https:\/\//);
    expect(STALE_AFTER_DAYS.verifiedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("Q2 2026 is fresh in November 2026 and stale after 200 days", () => {
    expect(isStale("2026-06-30", new Date("2026-11-18T12:00:00Z"))).toBe(false);
    expect(isStale("2026-06-30", new Date("2027-01-16T00:00:00Z"))).toBe(false); // day 200
    expect(isStale("2026-06-30", new Date("2027-01-17T12:00:00Z"))).toBe(true);
  });
  it("custom threshold and bad input", () => {
    expect(isStale("2026-06-30", new Date("2026-07-10T00:00:00Z"), 5)).toBe(true);
    expect(() => isStale("juni", new Date())).toThrow();
  });
});
