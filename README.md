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
| `npm run data` | Fetch the approved source (4 sequential requests, the last is the release calendar) into `data/*.json` + `data/manifest.json` |
| `npm run data -- --offline` | Re-parse the last download in `data/raw/` without network |
| `npm run data:check` | Sanity asserts on the committed JSON |
| `npm run data:build` | Compact client JSON → `public/data/waits.json` (runs before `build` and `test`) |
| `npm run dev` | Next.js dev server |
| `npm run build` | Static export to `out/` (Cloudflare Pages compatible) |
| `npm start` | Serve `out/` locally on port 3000 with the `_headers` rules |
| `npm run lint` / `typecheck` / `test` | ESLint, `tsc --noEmit`, Vitest |
| `npm run e2e` | Playwright against `out/` (port 3100, override with `E2E_PORT`) |
| `npm run links` | Check every external link in `out/` and `config/sources.json` (network; weekly in CI) |
| `node scripts/round-shots.mjs r2 before 3000` | Redesign screenshots of every key page at 375/768/1440 into `.orchestra/shots/` (serve `out/` first) |

## Configuration

- `NEXT_PUBLIC_SITE_URL`: canonical origin. Default `https://speciallaegetjek.pages.dev`; pages stay `noindex` until
  this is set to a real domain.
- All external URLs: `config/sources.json` (one place to change when Sundhedsdatastyrelsen moves into Digital Sundhed
  Danmark on 1 December 2026).
- Constants that are not in the data (stale threshold, referral rule): `src/lib/constants.ts`. The next planned edition
  is read from the publisher's release calendar by `npm run data` (`nextRelease` in `data/manifest.json`).

## Weekly data refresh

`.github/workflows/data-refresh.yml` runs on Mondays (and by hand). When the source changed, it runs every check on the
new data, pushes a `data-refresh/...` branch, opens a PR against `main` and dispatches CI on that branch. Two repo
settings matter:

- **Settings > Actions > General > "Allow GitHub Actions to create and approve pull requests"** must be on. It is off
  today, so `gh pr create` fails; the run then fails with a ready compare link in its summary, and the branch is there.
- A PR opened with `GITHUB_TOKEN` does not trigger `pull_request` workflows. The job therefore starts `ci.yml` with
  `workflow_dispatch` on the branch (the documented exception), and that run reports the `check` status on the PR's
  head commit. If `main` gets a required status check later, confirm on the first real refresh PR that this run
  satisfies it; otherwise switch the job to a GitHub App or fine-grained token.

The manual "simulate" option is a dry run: it fakes a changed file hash, runs every check and prints the PR body in the
run summary. It pushes nothing and opens no PR.

## Weekly link check

`npm run links` (after `npm run build`) requests every external link in `out/` and every address in
`config/sources.json` once, and fails if one is broken, unreachable or now lands on another address. It prints a table
with how many pages carry each address. `.github/workflows/links.yml` runs it on Mondays, on 2 December (the day after
Sundhedsdatastyrelsen moves into Digital Sundhed Danmark) and by hand. Scheduled runs start once the workflow is on
`main`. A failure changes nothing on the site: fix the address in `config/sources.json`.

## Rules for contributors

Only sources marked "used" in `docs/DATA.md` may be fetched. Never show a number that is not in `data/`; a missing
cell is "Ikke offentliggjort", never 0. See `CLAUDE.md`.
