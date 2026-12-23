# Wellenplan

**What can I hear right now?** Wellenplan (German for "frequency plan") ranks shortwave, mediumwave and FM broadcasts for your place, the hour and today's space weather. The reference setup is **Germany/Bavaria** with an **ATS Mini V4** (H. J. Berndt's firmware), and it is built so you can fork it for your own region and radio.

The one tool is the **Planner**. It opens on the current time and the next 12 hours, by day or by night:

- the bands on the left, by your radio's names or by meters, with how many stations are likely on each,
- a list with the best signal first, one row per frequency, and a timeline of the same band,
- a find box: type a station, a language or the number on your radio's display and see what should be there,
- details with what to set on the radio and why a station is likely, possible or unlikely,
- your own list, exported in your radio's file format,
- an optional AI assistant (bring your own model, or sign in with a ChatGPT plan on the local dev server) that checks weather and sky and tells you what to try first.

The site has four sections: **Learn** (`docs/learn/`: how radio reaches you, antennas), the **ATS Mini** handbook (`docs/receivers/`), and two tools with their manuals, the **Planner** (`docs/planner/`: how to use it, the model, the sources) and **Radio Control** (`docs/radio-control/`: set up the radio over USB, on a local copy). `docs/project/` explains how to fork it and how to keep it current ([Maintenance](docs/project/maintenance.md): dependencies, new firmware builds, FM rescans).

## Quick start

Uses [Vite+](https://viteplus.dev/) (`vp`). Do not use npm, pnpm or yarn directly.

```sh
vp install                          # install dependencies
vp run ingest                       # fetch schedules, write docs/public/data/
vp run dev                          # start the dev server
vp run build                        # production build
vp check                            # lint, format, types
vp test                             # unit tests
vp run backup -- /Volumes/<RADIO>   # back up the radio's files
```

## Make it yours

A fork edits `wellenplan.config.ts` (region, receiver, live adapters, assistant), `wellenplan.ingest.ts` (schedule sources) and copies `regions/bavaria` to `regions/<yours>`. See [Fork & adapt](docs/project/fork-and-adapt.md).

## Structure

```text
wellenplan.config.ts      runtime config (browser + Node)
wellenplan.ingest.ts      build-time config (Node only)
regions/bavaria/          region data: place, bounds, band plan, FM, activities
src/domain/               pure logic: types, geo, sun, bands, propagation
src/ports/                interfaces: schedule source, weather, space weather,
                          ionosphere, receiver, LLM, region
src/adapters/
  ingest/                 schedule sources (EiBi), build time
  live/                   Open-Meteo, NOAA SWPC, heuristic ionosphere
  receivers/              ATS Mini V4 (Berndt)
  llm/                    assistant providers
src/app/                    use cases: plan, conditions, My list, storage
src/ui/                     Vue components and composables
src/assistant/              AI assistant (loaded lazily)
scripts/                    ingest.ts, radio-backup.ts
docs/                       VitePress content (learn/, receivers/, planner/, radio-control/, project/)
  public/data/              generated <source-id>.json and manifest.json
data/raw/                   raw schedule downloads (not committed)
radio-backups/              your radio snapshots (not committed)
.wellenplan/                dev-server sign-ins, e.g. the ChatGPT plan (not committed)
```

## Deployment and data refresh

The site is published to GitHub Pages by `.github/workflows/pages.yml`:

- **Push to `main`:** check, test, build, deploy.
- **Every Monday (and on manual run):** `vp run ingest`; if the data changed, the workflow commits `docs/public/data/` and redeploys.

One-time setup: **Settings, Pages, Source: GitHub Actions**. The base path (`/<repo>/`) is set through `BASE_PATH`; locally it is `/`.

## Sources and credit

- Schedules: [EiBi](http://www.eibispace.de/) by Eike Bierwirth, free to copy and distribute.
- Space weather: [NOAA SWPC](https://www.swpc.noaa.gov/) solar flux and planetary K index.
- Weather: [Open-Meteo](https://open-meteo.com/) with the DWD ICON model (CC BY 4.0).
- Radio firmware: [H. J. Berndt's ATS Mini firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html).
- Hardware project: [ATS Mini](https://atsmini.github.io/).

## Status

First iteration. The propagation model is a simple rule of thumb, and the design will be revisited.
