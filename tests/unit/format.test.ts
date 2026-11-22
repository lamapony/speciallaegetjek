import { describe, expect, it } from "vitest";
import { formatDate, formatDateShort, formatDays, formatNumber, formatTimestamp, formatWeeks, NOT_PUBLISHED, printableUrl } from "@/lib/format";

describe("format", () => {
  it("printed addresses drop the scheme and www., keep the path", () => {
    expect(printableUrl("https://www.borger.dk/a/B-c")).toBe("borger.dk/a/B-c");
    expect(printableUrl("https://sundhedsdatabank.dk/x")).toBe("sundhedsdatabank.dk/x");
    expect(printableUrl("http://minlaegeapp.dk/")).toBe("minlaegeapp.dk/");
  });
  it("days as published, singular and plural", () => {
    expect(formatDays(1)).toBe("1 dag");
    expect(formatDays(29)).toBe("29 dage");
    expect(formatDays(0)).toBe("0 dage");
    expect(formatDays(1234)).toBe("1.234 dage");
  });
  it("missing is words, never 0", () => {
    expect(formatDays(null)).toBe(NOT_PUBLISHED);
    expect(formatWeeks(null)).toBe("Ikke offentliggjort");
    expect(formatDays(Number.NaN)).toBe(NOT_PUBLISHED);
  });
  it("weeks", () => {
    expect(formatWeeks(1)).toBe("1 uge");
    expect(formatWeeks(7)).toBe("7 uger");
    expect(formatWeeks(2.5)).toBe("2,5 uger");
  });
  it("Danish dates", () => {
    expect(formatDate("2026-09-11")).toBe("11. september 2026");
    expect(formatDate("2026-01-01")).toBe("1. januar 2026");
    expect(formatDateShort("2026-09-11")).toBe("11. sep. 2026");
    expect(formatDateShort("2026-05-03")).toBe("3. maj 2026");
    expect(() => formatDate("11-09-2026")).toThrow();
    expect(() => formatDate("2026-13-01")).toThrow();
    expect(formatTimestamp("2026-11-18T14:03:33.931Z")).toBe("18. november 2026 kl. 15.03");
    // Summer time, and a UTC evening that is already the next day in Denmark.
    expect(formatTimestamp("2026-07-01T09:30:00Z")).toBe("1. juli 2026 kl. 11.30");
    expect(formatTimestamp("2026-12-31T23:15:00Z")).toBe("1. januar 2027 kl. 00.15");
  });
  it("numbers", () => {
    expect(formatNumber(154417)).toBe("154.417");
    expect(formatNumber(999)).toBe("999");
  });
});
