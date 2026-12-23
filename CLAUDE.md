# Wellenplan: instructions for coding agents

Wellenplan (formerly "EiBi Explorer") is a VitePress 2 site with one tool, the Planner: which shortwave, mediumwave and FM broadcasts can a listener probably hear right now and over the next hours, by day or by night. Reference setup: Germany/Bavaria, ATS Mini V4 (Berndt firmware). It is a forkable ports and adapters scaffold. EiBi is the name of one schedule _source_.

## Stack

- VitePress 2 (alpha) + Vue 3.5, Vite+ (`vp`). **Never use npm, pnpm or yarn.**
- Import test APIs from `vite-plus/test`, not `vitest`.
- TypeScript throughout. Lint and format with `vp check`.

## Layout

```text
wellenplan.config.ts   runtime config (browser + Node): site, region, receiver, antennas, live adapters, assistant
wellenplan.ingest.ts   build-time config (Node only): schedule sources, output dirs
regions/<name>/        region data (place, bounds, band plan, FM, activities)
src/domain/            pure logic
src/ports/             interfaces (the contract)
src/adapters/          ingest/ live/ receivers/ llm/
src/app/               use cases (plan, conditions, My list, storage)
src/ui/                Vue components, composables
src/assistant/         AI assistant (lazy)
scripts/               ingest.ts, radio-backup.ts, firmware-info.ts, antenna-check.ts,
                       ionosphere-table.ts and world-map.ts (write generated files under src/, run by hand), lib/ (parsers, the antenna simulation and their tests)
docs/                  content: index.md, learn/ (a course of six lessons, then antenna guides), receivers/<id>/ (one radio's handbook),
                       planner/ (tool + manual), radio-control/ (tool + manual), project/ (fork, profiles, maintenance);
                       tools/evening.md forwards old links
```

## Rules

- `src/domain/` and `src/ports/` never import adapters.
- The UI never checks which receiver or weather adapter is configured; it renders what the receiver profile (exporters, importers, tuning hints, band presets) offers. The Planner's band list has two forms, `"receiver"` (the profile's `presets`, falling back to the region's bands) and `"bands"` (the region's broadcast bands). The listener chooses (`src/ui/composables/use-settings.ts`); `planner.groupBy` in `wellenplan.config.ts` is only the default.
- The Planner shows one selection of stations in three views: list, timeline and map (`src/ui/components/map-view.vue`, geometry in `src/ui/map.ts`). The band map takes the same rows as the list. Compare includes all transmitters on the chosen frequency at the selected time. The map and details globe share the route and forecast in `src/ui/signal-path.ts`, the trace clock in `src/ui/composables/use-signal-map.ts` and the SVG ray and trace components. It is centred on the listener (azimuthal equidistant: distances and directions from there are true) and uses no tiles, map library or map service, only `src/ui/map.json` from `scripts/world-map.ts`, loaded with the first look.
- The site has four sections: Learn (true for any radio, except the "At your radio" section that ends each lesson), the receiver's handbook (one radio), and the two tools, Planner and Radio Control, each with its manual. The menu and sidebars are built in `.vitepress/config.ts` from `.vitepress/sidebars.ts`; the receiver's menu label (`shortLabel`) and handbook path (`docsPath`) come from the profile, its sidebar from `receivers[id]`.
- Learn is a course: the six lessons and their order are `src/ui/lessons.ts`, read by the sidebar, the overview and the path at the top of each lesson. One real station (17490 kHz, 23 December 2026) is the example in all of them; its screenshots are `docs/public/receivers/ats-mini-berndt/screens/learn-*.png`. Every idea has one home; other pages link to it once. Lesson figures are in `src/ui/components/learn/` and are imported by the page that uses them; `src/ui/components/scene/` is the drawing kit shared with the home page (sky, mast, radio, switch). A figure's numbers come from `src/domain/` or are labelled as an example.
- Radio Control (`docs/radio-control/index.md`, `src/ui/components/radio-page.vue`, `src/ui/components/radio/`, `src/ui/composables/use-radio*.ts`, `src/app/radio-edit.ts`, `src/app/station-info.ts`) talks to the receiver over USB from the browser (Web Serial, `src/app/web-serial.ts`, `src/app/radio-link.ts`): no backend, no serial package. The listener chooses the baud rate and the page holds the port from Connect to Disconnect. It edits three lists (settings, memories, stations) with the same flow: read, change a draft, see the difference, sync, read back and compare. Drafts live in the browser (storage), never on a server; every sync is read back. It offers only the parts and operations in the receiver profile's `link`, and an adapter lists only commands that were verified on a device (say plainly what was not). The settings table in the adapter carries a `basis` per field and must match `docs/receivers/ats-mini-berndt/files.md#setting-values`. The live tool runs on local copies only (`import.meta.env.DEV`); on the published site the page explains itself.
- The Planner and Radio Control share one connection (`src/ui/composables/use-radio.ts`, one session for the whole site): it survives a change of page and ends with Disconnect, a reload or the cable. The lists of Radio Control (`use-radio-docs.ts`) are one set too, because a read or a sync goes on when the listener leaves the page. With a radio connected the Planner tunes it, names what it is on (`src/ui/on-radio.ts`) and checks a band (`src/app/radio-tune.ts`; components `radio-bar.vue`, `tune-button.vue`). Without one, or without `link.tune` in the profile, none of this may show or change: the Planner never needs a radio. The Planner only tunes; volume, memories and files are not its business, and the radio moves only on a click or key, or while "Follow my selection" is ticked.
- Adapters that run in the browser must not import `node:*`. Build-time code (ingest, scripts) gets `fetch` and the file cache from the runner.
- Code shared between Node and the browser uses explicit `.ts` import extensions and erasable syntax only (Node runs it with type stripping).
- `src/ports/index.ts` is the contract. Change it there first, then update the adapters and code that use it.

## Data

`vp run ingest` runs `wellenplan.ingest.ts`: it fetches each schedule source (raw files cached in `data/raw/`) and writes `docs/public/data/<source-id>.json` (e.g. `eibi.json`) and `manifest.json`. Transmitter registers (`transmitters`, today HFCC) have no output of their own: `src/domain/transmitters.ts` joins their power and beam direction to the broadcasts. An output is rewritten only when its content hash changes (raw bytes plus the adapter's `version`; bump `version` when a parser changes). `.github/workflows/pages.yml` runs it weekly and redeploys only on change; a push to `main` deploys. `.vitepress/config.ts` reads `BASE_PATH` (the workflow sets `/<repo>/`); use `withBase()` for any absolute URL in components. eibispace.de has no CORS headers, so schedules are fetched at build time, never in the browser. Weather and space weather are fetched live through the configured ports (`config.live`; today Open-Meteo DWD ICON and NOAA SWPC); every field of `Conditions` can be missing. LLM providers are adapters in `src/adapters/llm/` listed in `config.assistant.providers`. The ChatGPT plan provider (`chatgpt-plan.ts`) is the one exception to "no backend": it works only on `vp run dev`, whose Vite plugin (`.vitepress/chatgpt/`, Node only, never in the build) signs in to OpenAI and forwards the calls.

## The model

The model lives in `src/domain/propagation.ts`, with the F2 layer in `src/domain/ionosphere.ts` (monthly foF2 from `fof2-table.ts`, generated by `scripts/ionosphere-table.ts`, and the geometry of a hop) and the beam in `src/domain/beam.ts`. **`docs/planner/how-we-calculate.md` must stay in sync with it**: when you change a constant or rule, update the page in the same change. The same holds for the antenna sizes in `src/domain/antenna.ts` and the page's "The antenna's size" section; `vp run antenna` prints the simulated numbers that section quotes.

## AI assistant rules

- Runs in the browser, straight to the provider (Ollama/LM Studio locally, OpenAI or Anthropic with the user's key). No backend. Exception: the ChatGPT plan goes through the local dev server, never the published site.
- Bring your own key. Keep it in memory unless the user chooses to remember it. The ChatGPT plan's tokens stay on the dev server; the page never sees them.
- Load the AI code lazily; the planner must work without it.
- AI output is marked with the `--ex-ai` colour.
- The assistant never invents stations. It reports only what tools return (location, weather, space weather, candidate list, broadcast detail). Its own knowledge goes only into the labelled "Background" part of the broadcast profile (`src/assistant/prompt.ts`), never as power, antenna, programme titles or URLs (`NOT_IN_DATA` in `tools.ts`).

## Testing

Keep it minimal: a few unit tests next to the code (`*.test.ts`, under `src/`, `regions/`, `scripts/lib/` or `.vitepress/chatgpt/`). No evals, no UI snapshot suites. Fixtures are synthetic.

## Privacy

`.wellenplan/` holds the dev server's ChatGPT plan sign-in (OAuth tokens) and is git-ignored; never commit it, read it into fixtures or print its contents. `radio-backups/` holds snapshots of the owner's radio and is git-ignored personal data. Never commit the owner's radio files, never copy them into fixtures or docs verbatim; fixtures are synthetic. `data/raw/` is generated and ignored too. Firmware images are third-party binaries: never commit them or paste their contents wholesale into docs; `vp run firmware` reads a local file and writes only to stdout or the git-ignored `data/raw/`.

## Commands

| Command                                  | Purpose                                                                                                     |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `vp install`                             | Install dependencies                                                                                        |
| `vp run ingest`                          | Fetch schedules, write `docs/public/data/`                                                                  |
| `vp run dev`                             | Dev server                                                                                                  |
| `vp run build`                           | Production build (fails on dead links)                                                                      |
| `vp run preview`                         | Preview the build                                                                                           |
| `vp run backup -- /Volumes/<R>`          | Back up the radio's files to `radio-backups/`                                                               |
| `vp run firmware -- <image.bin or .zip>` | Read tables and strings from a receiver firmware image (research; output to stdout or `data/raw/firmware/`) |
| `vp run antenna`                         | Check the antenna rules in `src/domain/antenna.ts` against a thin-wire simulation (research; stdout)        |
| `vp run receivers`                       | List public shortwave receivers near the region, for `webReceivers` in `region.ts` (stdout)                 |
| `vp check`                               | Lint, format check, types                                                                                   |
| `vp test`                                | Run unit tests                                                                                              |

## Before you finish

1. `vp check` passes.
2. `vp test` passes.
3. `vp run build` passes.
4. Docs match the code, especially the model page and `docs/project/fork-and-adapt.md`.

## Maintenance

`docs/project/maintenance.md` is the playbook for recurring updates: dependencies, a new firmware build, an FM rescan, the radio's `eibi.txt`. Follow it for those jobs, and update it in the same change when a procedure changes.
