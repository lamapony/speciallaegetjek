// Pure helpers for scripts/check-links.mjs (no network, no file system), so the rules are unit tested.
//
// Why: every figure's source line links Sundhedsdatabanken, and the next step links Mit Sygehusvalg (esundhed.dk).
// Sundhedsdatastyrelsen moves into Digital Sundhed Danmark on 1 December 2026 with a new website (config/sources.json,
// docs/DECISIONS.md #9), so those addresses may stop answering or start landing on a front page.

/** Every external http(s) address in an `<a href>` of one HTML page, deduplicated, `&amp;` decoded. */
export function extractLinks(html) {
  const out = new Set();
  for (const m of html.matchAll(/<a\b[^>]*?\shref="(https?:\/\/[^"]+)"/gi)) out.add(m[1].replaceAll("&amp;", "&"));
  return [...out];
}

/** Every address in config/sources.json a reader or the docs point at: `links`, `terms` and the source page. */
export function configLinks(config) {
  const urls = [...Object.values(config.links ?? {}), ...Object.values(config.terms ?? {})];
  for (const src of Object.values(config.fetch ?? {})) if (src.pageUrl) urls.push(src.pageUrl);
  return [...new Set(urls)];
}

/** Host and path compared the way a reader would: case-insensitive host, http/https alike, one trailing slash ignored. */
export function sameAddress(a, b) {
  const norm = (u) => {
    const x = new URL(u);
    const path = x.pathname.length > 1 ? x.pathname.replace(/\/$/, "") : x.pathname;
    return `${x.host.toLowerCase()}${path}${x.search}`;
  };
  return norm(a) === norm(b);
}

/**
 * The verdict for one address after a GET that followed redirects.
 * - `ok`: 2xx at the same address.
 * - `moved`: 2xx, but at another address. Fails too: when a site moves, the old address often answers by sending the
 *   reader to the new site's front page, which looks fine to a status check and is useless to the reader.
 * - `broken`: 4xx or 5xx at the end of the chain.
 * - `unreachable`: no answer (DNS, TLS, timeout).
 * HEAD is not used: www.dst.dk answers HEAD with a 302 loop and GET with 200 (checked 23.11.2026).
 */
export function judge(url, result) {
  if (result.error) return { verdict: "unreachable", detail: result.error };
  const { status, finalUrl } = result;
  if (status >= 400) return { verdict: "broken", detail: `HTTP ${status}` };
  if (status >= 200 && status < 300) {
    if (finalUrl && !sameAddress(url, finalUrl)) return { verdict: "moved", detail: `lands on ${finalUrl}` };
    return { verdict: "ok", detail: `HTTP ${status}` };
  }
  return { verdict: "broken", detail: `HTTP ${status}` };
}

/** Worth one more try after a pause: no answer, rate limited or a server error. */
export const retryable = (result) => Boolean(result.error) || result.status === 429 || result.status >= 500;

/** Markdown summary, failures first, with how many built pages carry each address. */
export function summary(rows, pageCount) {
  const bad = rows.filter((r) => r.verdict !== "ok");
  const order = (r) => (r.verdict === "ok" ? 1 : 0);
  const sorted = [...rows].sort((a, b) => order(a) - order(b) || b.pages - a.pages || a.url.localeCompare(b.url));
  const lines = [
    `## External links: ${bad.length === 0 ? "all answer" : `${bad.length} of ${rows.length} fail`}`,
    "",
    `${rows.length} addresses from ${pageCount} built pages and config/sources.json.`,
    "",
    "| Verdict | Pages | Address | Detail |",
    "|---|---|---|---|",
    ...sorted.map((r) => `| ${r.verdict} | ${r.pages} | ${r.url} | ${r.detail} |`),
  ];
  return lines.join("\n") + "\n";
}
