# Speciallægetjek

A static, Danish, phone-first tool: pick a treatment and your region and see how long patients waited on average for
hospital treatment, ranked by region, with the publication date and a link to the official source. Public-interest:
no ads, no tracking, no cookies, no medical advice.

**Data:** Sundhedsdatastyrelsen, Sundhedsdatabanken, "Ventetid til behandling på sygehus" (Excel, quarterly).
Why this source and not others (Mit Sygehusvalg, sundhed.dk Find behandler): [`docs/DATA.md`](docs/DATA.md).
Status and verification log: [`docs/STATUS.md`](docs/STATUS.md).

## Commands (Node 22, npm)

| Command | What it does |
|---|---|
| `npm run data` | Fetch the approved source (3 sequential requests) into `data/*.json` + `data/manifest.json` |
| `npm run data -- --offline` | Re-parse the last download in `data/raw/` without network |
| `npm run data:check` | Sanity asserts on the committed JSON |
| `npm run data:build` | Compact client JSON → `public/data/waits.json` (runs before `build` and `test`) |
| `npm run dev` | Next.js dev server |
| `npm run build` | Static export to `out/` (Cloudflare Pages compatible) |
| `npm start` | Serve `out/` locally on port 3000 with the `_headers` rules |
| `npm run lint` / `typecheck` / `test` | ESLint, `tsc --noEmit`, Vitest |
| `npm run e2e` | Playwright against `out/` (port 3100, override with `E2E_PORT`) |

## Configuration

- `NEXT_PUBLIC_SITE_URL`: canonical origin. Default `https://speciallaegetjek.pages.dev`; pages stay `noindex` until
  this is set to a real domain.
- All external URLs: `config/sources.json` (one place to change when Sundhedsdatastyrelsen moves into Digital Sundhed
  Danmark on 1 December 2026).
- Constants that are not in the data (stale threshold, next release, referral rule): `src/lib/constants.ts`.

## Rules for contributors

Only sources marked "used" in `docs/DATA.md` may be fetched. Never show a number that is not in `data/`; a missing
cell is "Ikke offentliggjort", never 0. See `CLAUDE.md`.
