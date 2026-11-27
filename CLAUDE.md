# EiBi Explorer: instructions for coding agents

A VitePress 2 site with one tool, the Evening Planner: which shortwave/mediumwave broadcasts can a listener probably hear this evening, on a small portable receiver (ATS Mini V4, Berndt firmware).

## Stack

- VitePress 2 (alpha) + Vue 3.5, Vite+ (`vp`). **Never use npm, pnpm or yarn.**
- Import test APIs from `vite-plus/test`, not `vitest`.
- TypeScript throughout. Lint and format with `vp check`.

## Layout

- `docs/` content: `index.md`, `guide/*.md`, `tools/evening.md` (mounts `<EveningPlanner />`).
- `.vitepress/theme/tools/evening/core/` pure logic (types, geo, sun, propagation, bands, data loading).
- `.vitepress/theme/tools/evening/ui/` Vue components.
- `.vitepress/theme/tools/evening/assistant/` the AI assistant.
- `scripts/fetch-eibi.ts` downloads EiBi CSV and README.TXT to `data/raw/` and writes `docs/public/data/eibi.json`.

## Shared contract

`core/types.ts` is the contract between data, propagation, UI and assistant. Change it there first, then update the code that uses it.

## Data

Refresh with `vp run data` (`vp run data:offline` reuses `data/raw/`, `--force` rebuilds, `--season A27` pins a season). The season follows the date (`scripts/season.ts`) with a fallback to the previous one, and the JSON is rewritten only when the raw files' hash changes. `.github/workflows/pages.yml` runs it weekly and redeploys only on change; a push to `main` deploys. `.vitepress/config.ts` reads `BASE_PATH` (the workflow sets `/<repo>/`); use `withBase()` for any absolute URL in components. eibispace.de has no CORS headers, so data is fetched at build time, never in the browser. NOAA SWPC and Open-Meteo are fetched live in the browser; every field of `Conditions` can be missing.

## The model

The model lives in `core/propagation.ts`. **`docs/guide/how-we-calculate.md` must stay in sync with it**: when you change a constant or rule, update the page in the same change.

## AI assistant rules

- Runs in the browser, straight to the provider (Ollama/LM Studio locally, OpenAI or Anthropic with the user's key). No backend.
- Bring your own key. Keep it in memory unless the user chooses to remember it.
- Load the AI code lazily; the planner must work without it.
- AI output is marked with the `--ex-ai` colour.
- The assistant never invents stations. It reports only what tools return (location, weather, space weather, candidate list).

## Testing

Keep it minimal: a few unit tests in `core/` (`*.test.ts`). No evals, no UI snapshot suites.

## Privacy

Do not commit `backup-radio/`. It holds the owner's radio files. `data/raw/` is generated and ignored too.

## Commands

| Command          | Purpose                                |
| ---------------- | -------------------------------------- |
| `vp install`     | Install dependencies                   |
| `vp run data`    | Fetch EiBi data and write `eibi.json`  |
| `vp run dev`     | Dev server                             |
| `vp run build`   | Production build (fails on dead links) |
| `vp run preview` | Preview the build                      |
| `vp check`       | Lint, format check, types              |
| `vp check --fix` | Apply fixes                            |
| `vp test`        | Run unit tests                         |

## Before you finish

1. `vp check` passes.
2. `vp run build` passes.
3. Docs match the code, especially the model page.
