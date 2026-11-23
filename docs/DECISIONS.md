# Decisions

Product, content and data decisions made on the owner's behalf. Dima delegated these on 20.11.2026 ("let Claude
decide"). Money, domains, DNS, production deploys, secrets, sending messages and legal or privacy sign-off are **not**
decided here; they are listed at the end.

## 20.11.2026: open items from the MVP track (PR #1)

| # | Question | Decision | Reason |
|---|---|---|---|
| 1 | Use Mit Sygehusvalg's expected waits per hospital? | No. Keep linking to Mit Sygehusvalg; do not fetch it. | Re-checked live on 20.11.2026: the page still has no CSV, Excel or JSON link, and the Sundhedsdatabanken sitemap still has no expected-wait publication. The only route is an internal endpoint, which `docs/DATA.md` forbids. |
| 2 | Use practising specialists' waits from sundhed.dk Find behandler? | No. Keep the explained block with links to sundhed.dk and Min Læge. | Re-checked live on 20.11.2026: `https://www.sundhed.dk/robots.txt` still has `Disallow: /api/`, and no reuse terms or export exist. |
| 3 | Send the two data requests (Sundhedsdatastyrelsen, sundhed.dk)? | Not sent. The drafts stay as they are, for Dima. | Sending a message to an outside party is not delegated, and the drafts need his name and contact details. |
| 4 | Heading "Praktiserende speciallæger: kommer senere" | Now "Ventetid hos praktiserende speciallæger". The body is unchanged. | "Kommer senere" promises a feature that depends on a request nobody has sent yet. The body already says why there are no figures, and `/metode` says when they would appear ("først ... hvis der kommer en åben datafil eller en skriftlig tilladelse"). |
| 5 | Analytics | None. No change: CSP stays `'self'`, and the privacy test still fails on any third-party request. | `PRODUCT.md` already rules it out, the tool stores nothing, and without analytics there is no consent banner and no data processor. The smallest and safest choice. |
| 6 | Read the Danish copy | Read all of `src/components/*` and `src/app/*` on 20.11.2026. The only change is #4. | The copy is plain, in sentence case and matches the source. "offentlige sygehuse" (not backed by the source) is already fixed in PR #4, so it is not touched here to avoid a conflict. |
| 7 | Crawl policy before launch | Keep `noindex` by default. It switches off only when `NEXT_PUBLIC_SITE_URL` is set. | Search engines should not index a preview host. The switch is tied to the domain, which is Dima's to choose. |
| 8 | Weekly data-refresh PR | No code change. | The orchestrator confirmed on 20.11.2026 that "Allow GitHub Actions to create and approve pull requests" is now on for this repo, so the blocker listed in PR #4 is gone. |
| 9 | Sources after 1 Dec 2026 (Sundhedsdatastyrelsen moves into Digital Sundhed Danmark) | Re-check every URL in `config/sources.json` after 1 Dec 2026. The fetcher already fails loudly if the page or file host changes. | It cannot be checked before the move. The host allow-list means a moved file stops the refresh rather than fetching from an unknown host. |

## 23.11.2026: external links after the move (funnel pass j)

| # | Question | Decision | Reason |
|---|---|---|---|
| 10 | How to re-check the URLs after 1 Dec 2026 (#9) | Automatically: `npm run links` GETs every external `<a href>` in the built site plus every address in `config/sources.json`, and fails on 4xx/5xx, no answer, or a redirect to another address. `.github/workflows/links.yml` runs it on Mondays and on 2 December. #9 stands; this is how it is done. | The dataset link is on 62 of 63 pages and Mit Sygehusvalg on 62; both are Sundhedsdatastyrelsen addresses. The fetcher only notices a move of the source page, not of the links readers click, and a manual re-check depends on someone remembering. A redirect counts as a failure because a moved site often sends old addresses to its new front page, which a status check alone calls fine. Not in PR CI: a site being down is not the code's fault. |
| 11 | Use the interval sheets of the same Excel (funnel pass 23.11.2026 k) | Store the publisher's "0-30 dage" count per record (`within30`), only where the row's interval counts add up to its »Antal«, and print the share next to every answer as "Højst 30 dages ventetid: N % af forløbene", with the source line saying "Egne beregninger". The 31-60, 61-90 and 90+ counts are not stored. | Same file, same terms, no new request: the source is already approved. The mean alone hides how many waited long; the share answers "will it likely be more than a month?" and sits next to the 30-day right the next step states. A share is a processed figure, so it is marked as such. One interval, not four: a stacked bar per region would crowd the list and repeat the mean's ranking. |

## Left for Dima

- Send (or not) the two data requests, signed with his name and contact details.
- Choose and buy a domain, then set `NEXT_PUBLIC_SITE_URL` (this also switches off `noindex`).
- Create the Cloudflare Pages project (build `npm run build`, output `out/`, Node 22), set up DNS and the production deploy.
- Sign off on the privacy wording (footer and `/metode`, section "Privatliv") and the disclaimer in the footer.
- Merge PR #1 and the fix PRs on top of it.
