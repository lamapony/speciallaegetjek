const MONTHS = "januar|februar|marts|april|maj|juni|juli|august|september|oktober|november|december";
const PATTERN = new RegExp(`(\\d{1,2}\\. (?:kvartal|${MONTHS}) \\d{4}|\\d+ dage|»[^«]{1,40}«)`, "g");

/**
 * Dates, quarters, "N dage" and short quoted terms inside a longer string never split across lines (taste rule, round
 * 3); used where the string comes from data or constants, so the markup cannot wrap the parts by hand (v2 r2).
 */
export function KeepTogether({ text }: { text: string }) {
  return (
    <>
      {text.split(PATTERN).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
