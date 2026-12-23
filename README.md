# Wellenplan

**What can I hear right now?** Wellenplan (German for "frequency plan") ranks shortwave, mediumwave and FM broadcasts for your place, the hour and today's space weather. The reference setup is **Germany/Bavaria** with an **ATS Mini V4** (H. J. Berndt's firmware), and it is built so you can fork it for your own region and radio.

**[Open the site](https://valentinvieriu.github.io/wellenplan/)** or go straight to the **[Planner](https://valentinvieriu.github.io/wellenplan/planner/)**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/planner/img/planner-tour-list-dark.png">
  <img src="docs/planner/img/planner-tour-list.png" alt="The Planner at 20:00: the bands on the left with their number of likely stations, the stations of one band with the best signal first, and what to try first on the right.">
</picture>

## The Planner

It opens on the current time and the next 12 hours, by day or by night:

- the bands on the left, by your radio's names or by meters, with how many stations are likely on each,
- a list with the best signal first, one row per frequency, a timeline of the same band, and a map where you can compare transmitters and trace a signal to see why it might reach you or miss you,
- a find box: type a station, a language or the number on your radio's display and see what should be there,
- details with what to set on the radio and why a station is likely, possible or unlikely,
- your own list, exported in your radio's file format,
- an AI assistant that tells you what to try first.

## Ask the AI assistant

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/planner/img/planner-assistant-dark.png">
  <img src="docs/planner/img/planner-assistant.png" alt="The Planner with the assistant open on the right: its answer shows stations as cards, and the list marks the same stations as picks.">
</picture>

"What can I hear now?" "And something in English?" "Is there anything good on mediumwave after dark?" The assistant checks your place, the weather, the solar conditions and the Planner's list, and answers with stations you can open, add to your list or show on their own.

- **Bring your own model.** Ollama or LM Studio on your own computer, or your key for OpenAI or Anthropic. On the local dev server you can also sign in with a ChatGPT plan.
- **Private with a local model.** There is no Wellenplan server: the browser talks to the model directly, and with a local one the chat stays on your computer.
- **Stations from the schedule.** The cards take station, time and score from the Planner's data. The text around them is written by the model and can be wrong.
- **You decide how much it reasons.** The model list loads by itself, and you can turn reasoning up, down or off.
- **Optional.** The Planner works without it and loads the AI code only when you open it.

How to set it up: [the assistant in the manual](https://valentinvieriu.github.io/wellenplan/planner/using-the-planner#assistant). How to add a provider: [Fork & adapt](docs/project/fork-and-adapt.md).

## What else is here

- **Learn** (`docs/learn/`): radio in six short lessons, from the dial to a station you can name, then guides to better reception and an antenna workshop.
- **ATS Mini handbook** (`docs/receivers/`): one radio, from installing the firmware to the files it reads and writes.
- **Radio Control** (`docs/radio-control/`): read, edit and write the radio's settings, memories and stations over USB, on a local copy of the site.
- **Project** (`docs/project/`): how to fork it and how to keep it current ([Maintenance](docs/project/maintenance.md): dependencies, new firmware builds, FM rescans).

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
- Shortwave transmitter power: the public schedule files of the [HFCC](https://new.hfcc.org/data/).
- Ionosphere: the CCIR maps of foF2 ([ITU-R P.1239](https://www.itu.int/rec/R-REC-P.1239/en)), condensed into a table.
- Coastlines and borders: [Natural Earth](https://www.naturalearthdata.com/), public domain.
- Space weather: [NOAA SWPC](https://www.swpc.noaa.gov/) solar flux and planetary K index.
- Weather: [Open-Meteo](https://open-meteo.com/) with the DWD ICON model (CC BY 4.0).
- Radio firmware: [H. J. Berndt's ATS Mini firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html).
- Hardware project: [ATS Mini](https://atsmini.github.io/).

## Status

In use and still changing. The propagation model is a simple rule of thumb: it ranks what is worth trying, and your radio is the final judge.
