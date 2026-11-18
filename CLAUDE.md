# Speciallægetjek: notes for agents

- Static Next.js export (`out/`), no server code. Data: `npm run data` → `data/*.json` (committed) →
  `npm run data:build` → `public/data/waits.json` (imported at build time).
- Only sources marked "used" in `docs/DATA.md` may be fetched. All URLs live in `config/sources.json`.
- Never show a number that is not in `data/`. Missing = "Ikke offentliggjort", never 0. Every figure block has a
  `data-testid="source"` line; figures carry `data-figure`.
- Constants not in the data go in `src/lib/constants.ts` with source URL and verified date.

## taste

- Calm public-information tone, closer to borger.dk than to a consumer app. Plain Danish, sentence case, no exclamation marks.
- No alarm colours for long waits: all bars share one spruce tint; only the user's own region is solid.
- Accent spruce `#1e5b4f` on cool mineral paper `#f2f5f4` (deliberately not Lønspænd's blue, not cream + terracotta).
- One typeface, Atkinson Hyperlegible: legibility over fashion for a health audience.
- Wordmark: "Speciallægetjek" in bold plus a three-bar mark (a queue), echoing the ranked bars.
- Native `<select>` over custom dropdowns: phone pickers, accessibility, 48 px targets.
- Lead with the answer: a treatment and "hele landet" are preselected so the page is never empty.
- Say what the number is in one sentence next to it ("patienter bosat i ..."), and link to the publisher rather than paraphrasing rules.
- No numbered markers, no eyebrows, no middle-dot meta strings, no arrows appended to links, no shadows.
- Desktop: controls in a sticky left rail; reading column max 44rem.
