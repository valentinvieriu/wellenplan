# Fork & adapt

Wellenplan is a small **ports and adapters** (hexagonal) app. The reference setup is Germany/Bavaria with an ATS Mini V4 (Berndt firmware), but everything specific to that setup sits behind an interface. To make it yours you edit one config file, one region folder and, if needed, write a few small adapters. The app itself does not change.

## In short {#short}

- Everything specific to one place or one radio sits behind an interface (a **port**). The code that implements a port is an **adapter**.
- A fork edits `wellenplan.config.ts` (runtime), `wellenplan.ingest.ts` (build time) and a copy of `regions/bavaria/`. The app code stays as it is.
- Write a new adapter only where an existing one does not fit: weather, receiver, schedule source, station source or assistant provider.
- Locally you use `vp ...` commands. The GitHub workflow runs the same package scripts through pnpm; you never run pnpm yourself.
- Before you finish, run the [checklist](#checklist).

::: info Implemented and planned
**Implemented:**

- Schedule ingest: EiBi (`src/adapters/ingest/eibi/`).
- FM station ingest: the German Wikipedia transmitter list (`src/adapters/ingest/wikipedia-fm-de/`).
- Weather: Open-Meteo, with the DWD ICON model or worldwide best-match (`src/adapters/live/open-meteo-dwd.ts`).
- Space weather: NOAA SWPC (`noaa-swpc.ts`). Ionosphere: the heuristic model (`heuristic-ionosphere.ts`).
- Receiver profile: ATS Mini V4 with Berndt firmware (`src/adapters/receivers/ats-mini-berndt/`).
- Assistant providers (`src/adapters/llm/`): Ollama, LM Studio, OpenAI, ChatGPT plan (local dev server only), Anthropic and any OpenAI-compatible server.
- The Bavaria region (`regions/bavaria/`). Radio backups and firmware reading are scripts in `scripts/`, not adapters.

**Planned:** a measured ionosonde adapter (the port exists, only the heuristic is implemented), a second receiver profile, more schedule sources.
:::

## Where things live {#docs-folders}

- `docs/learn/`: what is true for any radio (radio basics, propagation, antennas).
- `docs/receivers/<id>/`: the handbook of one receiver, with its sidebar in `.vitepress/sidebars.ts` (`receivers[id]`).
- `docs/planner/`: the Planner and its manual.
- `docs/radio-control/`: Radio Control and its manual.
- `docs/project/`: running your own copy (this page, [Receiver profiles](/project/receiver-profiles), [Maintenance](/project/maintenance)).

## The architecture {#architecture}

```text
            wellenplan.config.ts          wellenplan.ingest.ts
            (browser + Node)              (Node only)
                   |                            |
   +---------------+--------------+             v
   |               ui             |        scripts/ingest.ts
   |  Vue components, composables |             |
   +---------------+--------------+             v
                   |                      adapters/ingest
   +---------------+--------------+        (schedule sources)
   |              app             |             |
   |  conditions, FM, storage     |             v
   +-------+---------------+------+      docs/public/data/
           |               |             <source>.json, manifest.json
           v               v
   +-------+-------+   +---+--------------------------+
   |    domain     |   |           ports              |
   | pure: sun,    |<--| ScheduleSource,              |
   | geo, bands,   |   | StationSource, WeatherPort,  |
   | propagation   |   | SpaceWeatherPort,            |
   |               |   | IonospherePort,              |
   |               |   | ReceiverProfile,             |
   +---------------+   | LlmProvider, RegionConfig    |
                       +---------------+--------------+
                                       ^
                                       | implemented by
                       +---------------+--------------+
                       |           adapters           |
                       | ingest / live / receivers /  |
                       | llm                          |
                       +------------------------------+
```

| Layer    | Folder            | Rule                                                                                                                                                                                                        |
| -------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain   | `src/domain/`     | Pure TypeScript: types, geometry, sun, band plan, the propagation model. No I/O.                                                                                                                            |
| Ports    | `src/ports/`      | Interfaces only. Domain and ports never import an adapter.                                                                                                                                                  |
| Adapters | `src/adapters/`   | `ingest/` (schedules, build time), `live/` (weather, space weather, ionosphere), `receivers/` (your radio), `llm/` (assistant providers).                                                                   |
| App      | `src/app/`        | Use cases: fetch conditions (one path for planner and assistant), choose FM stations for a place, browser storage.                                                                                          |
| UI       | `src/ui/`         | Vue components and composables (the plan and My list logic sit in `src/ui/composables/`). The UI renders what the receiver profile offers and never checks which receiver or weather adapter is configured. |
| Region   | `regions/<name>/` | Plain data: place, bounds, band plan, FM stations, activities.                                                                                                                                              |

### Two config files {#config-files}

|                        | Runs in              | Contains                                                                                                   |
| ---------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `wellenplan.config.ts` | Browser **and** Node | Site name, region, receiver, antennas, live adapters, assistant providers. No `node:*`, no DOM, no `.vue`. |
| `wellenplan.ingest.ts` | Node only            | Remote schedule and FM station sources, output folders. Run by `vp run ingest`.                            |

They are separate because a browser cannot read files or fetch most schedule sites (no CORS headers), while the live adapters must run in the browser. Remote sources go through ingest at build time; region data is a typed TS file bundled directly.

This is the live `wellenplan.config.ts` of this site, included from the repository:

<<< @/../wellenplan.config.ts{ts}

## Make it yours {#make-it-yours}

### 1. Copy the region {#copy-the-region}

```sh
cp -r regions/bavaria regions/<yours>
```

Edit `regions/<yours>/region.ts`:

| Field          | What to set                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`, `label`  | Name of the region.                                                                                                                             |
| `defaultPlace` | Where the planner starts (`lat`, `lon`, `label`, and `source: "default"`).                                                                      |
| `bounds`       | A box (`south`, `west`, `north`, `east`). Station entries without coordinates show anywhere inside it.                                          |
| `targetTags`   | Schedule target codes that count as "beamed at me", for Bavaria `Eu`, `CEu`, `WEu`, `D`.                                                        |
| `bandPlan`     | The bands on the dial. Check the mediumwave step (9 kHz in Europe, 10 kHz in the Americas): it also sets the channels the frequency view draws. |
| `activities`   | Unscheduled activity: ham windows, utility or weather broadcasts (`activities.ts`).                                                             |
| `fm`           | FM stations (`fm.ts`) from the broadcasters' own tables, curated by hand. No scans: listeners import their own.                                 |

Each FM entry (`FmEntry` in `src/domain/types.ts`) has these fields:

| Field          | Required | Meaning                                                                                                                            |
| -------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `mhz`          | yes      | Frequency in MHz, for example `88.4`.                                                                                              |
| `name`         | yes      | Station name.                                                                                                                      |
| `verified`     | yes      | Evidence level, see the table below.                                                                                               |
| `site`         | no       | Name of the transmitter site (a string).                                                                                           |
| `lat`, `lon`   | no       | Position of the transmitter mast in decimal degrees. Both are needed for the distance test. Never the place where a scan was made. |
| `erpKw`        | no       | Effective radiated power in kilowatts.                                                                                             |
| `polarization` | no       | `"h"` (horizontal), `"v"` (vertical) or `"m"` (mixed or circular).                                                                 |
| `region`       | no       | State or similar administrative region of the site.                                                                                |
| `heardAt`      | no       | `{ lat, lon, label? }`: where a scan or RDS record was received. Set by "Import from radio" for records that do not know the mast. |
| `links`        | no       | `{ programme?, site? }`: absolute URLs of pages about the programme and the site, such as Wikipedia articles.                      |
| `source`       | no       | Short source label, for example `"br.de"`.                                                                                         |
| `note`         | no       | Free text, for example the PI code.                                                                                                |

An entry with `lat` and `lon` is shown when the place is within the reach of its transmitter (`src/app/fm.ts`): 180 km from 50 kW, 140 km from 10 kW, 80 km from 1 kW, 40 km from 0.1 kW, 30 km below that or with unknown power. Curated entries (`regions/<name>/fm.ts`) and entries imported from your radio use 120 km when `erpKw` is missing. An entry without coordinates is shown anywhere inside `bounds`, unless it has `heardAt`: then it is shown within 30 km of that point. Scan and RDS records come from "Import from radio" and stay in the listener's browser; keep them out of the region file, which every visitor gets. An entry is a record, not a station. `fmFor` merges the records about one transmitter into one station: a record with `heardAt` joins the transmitter on the same channel that has the same programme name, else the strongest one there, and the station takes its site, power and polarization from that transmitter. A scan alone makes a station whose transmitter is not known. The name comes from RDS first, then the curated entry, then the list. The `verified` levels:

| `verified`   | Meaning                                                                             |
| ------------ | ----------------------------------------------------------------------------------- |
| `official`   | From the broadcaster's own public frequency table.                                  |
| `rds`        | Your radio decoded the station name on that frequency. Set by the import.           |
| `scan`       | Your scan found a carrier; a scan knows no name. Set by the import.                 |
| `listed`     | From a public reference list, not the broadcaster. Set by station sources (step 5). |
| `unverified` | Heard about, not confirmed.                                                         |

Then point the config at it:

```ts
import { yours } from "./regions/<yours>/region.ts";
export default defineConfig({ /* ... */ region: yours });
```

Check the terms before adding data. See [Sources](../planner/sources.md#not-used-and-why) for databases that need written permission.

### 2. Swap the live adapters {#swap-the-live-adapters}

In `wellenplan.config.ts`, `live` holds three adapters:

```ts
live: {
  weather: openMeteo({ model: "dwd-icon" }), // or { model: "forecast" } for worldwide best-match
  spaceWeather: noaaSwpc(),
  ionosphere: heuristicIonosphere(),
},
```

- **Weather.** `openMeteo({ model: "dwd-icon" })` uses Germany's ICON model and adds lightning potential. Outside Central Europe use `model: "forecast"`. [Bright Sky](https://brightsky.dev/) is a German alternative that this project does not implement: write a `WeatherPort` for it, and check first that it sends CORS headers, because the adapter runs in the browser.
- **Space weather.** NOAA SWPC (solar flux and Kp) is the default. GFZ Potsdam's Kp is the official index but sends no CORS header, so a browser cannot use it.
- **Ionosphere.** The heuristic adapter implements the model in [How we calculate](../planner/how-we-calculate.md). A measured adapter (KC2G ionosonde) is planned.

A weather adapter implements:

```ts
import type { WeatherPort } from "../../ports/index.ts";

export function myWeather(): WeatherPort {
  return {
    id: "my-weather",
    meta: {
      name: "My service",
      url: "https://example.org",
      licence: "CC BY 4.0",
      attribution: "Weather by My service",
    },
    async hourly(place, window, signal) {
      const r = await fetch(`https://example.org/api?lat=${place.lat}&lon=${place.lon}`, {
        signal,
      });
      // Map the response to WeatherHour[] (UTC times).
      return [];
    },
  };
}
```

Runtime adapters run in the browser and must not import `node:*`.

### 3. Write a receiver adapter {#write-a-receiver-adapter}

A `ReceiverProfile` tells the app what your radio can do. Copy `src/adapters/receivers/ats-mini-berndt/` as a starting point.

```ts
import type { ReceiverProfile } from "../../../ports/index.ts";

export function myRadio(): ReceiverProfile {
  return {
    id: "my-radio",
    label: "My Radio",
    capabilities: {
      ranges: [{ fromKhz: 150, toKhz: 30000, modes: ["AM", "USB", "LSB"] }],
      memorySlots: 100,
    },
    // Shown in the detail drawer of a broadcast.
    tuningHint: ({ mode, band }) => ({
      stepKhz: band.kind === "mw" ? 9 : 5,
      mode,
      bandwidth: "about 4 kHz",
      notes: ["AGC on"],
    }),
    // Optional: the radio's band menu. The UI tags each frequency with its preset.
    presets: [
      { label: "SW1", fromKhz: 3000, toKhz: 6000 },
      { label: "ALL", fromKhz: 150, toKhz: 30000, catchAll: true },
    ],
    // One button per exporter on "My list".
    exporters: [
      {
        id: "memories",
        label: "Memory file",
        filename: "memories.csv",
        build: (items) => ({
          text: items.map((i) => `${i.khz},${i.mode},${i.label}`).join("\n"),
          warnings: [],
        }),
      },
    ],
    // One button per importer: read what the radio measured.
    importers: [{ id: "scan", label: "Scan file", accept: ".txt", parse: (text) => [] }],
    assistantTips: { AM: "Narrow the filter when neighbours are strong." },
    // Optional: "high-impedance" or "matched" (50 or 75 ohms), for the antenna advice.
    antennaInput: "matched",
    shortLabel: "MyRadio", // optional: the name in the site menu
    docsPath: "/receivers/my-radio/", // optional: the folder of the handbook
    // Files `vp run backup` copies from the radio's drive.
    backup: { files: ["*.txt"], note: "Back up before copying new files." },
    // Optional: `link`, the commands the radio takes over USB serial (see below).
  };
}
```

A radio that takes commands over a USB serial port can describe them in `link` (`ReceiverLink` in `src/ports/index.ts`, section "radio link"): the USB ids of its port, its usual port speed (`baudRate`; the page starts with it and lets the listener choose another), the pause it needs between commands, and one function per operation (`status`, `tune`, `scan` and so on). Each function returns what to send, how to tell that the reply is complete, and how to read it. A command can also set `lineMs`, the pause after each line when it sends a file, `firstLineMs` for the first line, and `maxGapMs`, the pause after which the radio closes the block by itself. `tuneModes` lists the modes `tune` can use (absent: all of the radio's modes; the ATS Mini lists FM and AM), and `notes` holds side effects the listener should know, shown next to the volume, clock and scan controls.

Radio Control edits three lists, and each is an optional part of `link`. It shows a tab only when the profile has it:

- `memories` (`LinkMemories`): a bank of numbered slots. It has `read`, `write(to, from)` that returns only the commands for what differs, `problem` and an optional `startFile`.
- `stations` (`LinkStationList`): the listener's station directory, with its limits, a `label`, `read`, `readActive` and `write`.
- `settings` (`LinkSettings`): a table of `SettingField`s, each with an explanation and a `basis` (where the knowledge comes from), plus `read`, an optional `current`, `write` and `problem`.
- `drive()` (`LinkDrive`): the files (names as paths from the root, such as `user.txt` or `folder/user.txt`) and the free space. The page passes it to the file reads (`read(drive)`, `readFile(name, drive)`), so a read can check that the file arrived whole.

A reply that ends with `idle` has a `starts` function: the reply begins at the first line it accepts, and what came before is dropped. A reply that never starts is an error, or an empty text if `optional` is set. The ATS Mini uses this for `4` and `5`, whose replies start with a header.

A write returns a `LinkWrite`: the text as a file, warnings, problems that stop it, and the commands to send. The page keeps a draft in the browser, shows the difference, runs the commands, reads the list back and compares it with what it sent. It keeps the list from before the last sync so the listener can restore it, and it does not close the port when the radio refuses a record. The old `readMemories`, `writeMemories` and `readStations` are gone.

Radio Control (`docs/radio-control/index.md`, manual in `docs/radio-control/using.md`) runs all of this from the browser over Web Serial; there is no backend. List an operation only after you have tried it on a device, or say clearly what was not tried. The ATS Mini's set is `src/adapters/receivers/ats-mini-berndt/serial.ts` and `settings.ts` (the settings table; keep its `basis` entries in line with [Files on the radio](/receivers/ats-mini-berndt/files#setting-values)). The page runs on local copies only (`local` in `src/ui/components/radio-page.vue`).

**Menu and handbook.** The menu shows the receiver under `shortLabel` (falling back to `label`), and its handbook lives under `docsPath`. The handbook's sidebar is an entry in `receivers` in `.vitepress/sidebars.ts`, keyed by the profile's `id`; add one for your radio and put its pages in `docs/receivers/<id>/`. What a profile provides, part by part: [Receiver profiles](/project/receiver-profiles).

Register it in `wellenplan.config.ts` (`receiver: myRadio()`). The UI picks up exporters and importers automatically. If the profile has `presets`, the planner's chips and sections are those presets, in menu order. A chip lists every frequency inside its preset's range, like the radio's own band menu (overlapping presets list the same frequency, and a `catchAll` entry lists everything in its range). The tune dock, the tuning hint and the `mem.txt` band code use the narrowest preset that contains the frequency, with the `catchAll` entry only as a fallback. The broadcast band becomes the secondary label. Set `planner: { groupBy: "bands" }` in `wellenplan.config.ts` to group by the broadcast bands instead (the default is `"receiver"`). A profile without `presets` always groups by bands.

The ATS Mini adapter takes options: `atsMiniBerndt({ presets, memBand })`. `presets` is the band table; `memBand: "all"` makes the `mem.txt` export write the all-band code for every non-FM memory instead of the preset index. The default is `atsMiniBerndtPresets` in `src/adapters/receivers/ats-mini-berndt/presets.ts`, which a fork can copy and edit. After a firmware update, compare the new build's table (`vp run firmware -- <image>` prints it) with that file and edit the entries. Receiver adapters run in the browser: no `node:*`. Add a unit test with a **synthetic** fixture, never your real radio files.

**Antennas.** `antennas` in `wellenplan.config.ts` lists what the listener owns, each with its full size in cm: `rod({ id, label, maxCm })`, `wire({ id, label, maxCm })` and `dipole({ id, label, maxCm })` from `src/domain/antenna.ts`. List one entry per kind, not per size: the detail view lets the listener pick the kind and enter an own size. The first is the default. Leave the list out and the planner shows no antenna advice. A new kind of antenna is an `AntennaDesign` in that file: its tuned size, its probe limit, whether a socket leaves it a sweet spot, and its calculated level against the size where it has one. `resonantDesign()` builds one from straight quarter-wave arms. When you add a design or change a constant, update [How we calculate](../planner/how-we-calculate.md#antenna-size) in the same change.

### 4. Add a schedule source {#add-a-schedule-source}

A `ScheduleSource` fetches and normalizes a schedule at build time. It never touches the disk itself; the runner gives it an `IngestIO`:

```ts
import type { ScheduleSource } from "../../../ports/index.ts";

export function mySchedule(): ScheduleSource {
  return {
    id: "my-schedule",
    meta: { name: "My Schedule", url: "https://example.org/sked", licence: "CC BY 4.0" },
    version: 1, // bump when the parser changes, so outputs rebuild
    async ingest(io) {
      const res = await io.fetch("https://example.org/sked.csv");
      const bytes = new Uint8Array(await res.arrayBuffer());
      await io.store("sked.csv", bytes); // cached in data/raw/
      // io.cached("sked.csv") and io.offline support `--offline` runs.
      return {
        schedule: { broadcasts: [], sites: {}, labels: { lang: {}, country: {}, target: {} } },
        rawHash: "...",
      };
    },
  };
}
```

Every broadcast is normalized: `khz`, `startUtc`, `endUtc`, `utcWeekdays` (bitmask, Mon=1 to Sun=64) or explicit `dates`, optional `valid` range and `status`, `station`, `lang`, `country`, `target` (`key` and `tags`), and optionally `siteKey` (into `schedule.sites`), `siteGuessed` and `lastHeard` (`YYYY-MM`). The full type is `NormalizedBroadcast` in `src/domain/types.ts`. The app has no knowledge of the original format. Add the source to `wellenplan.ingest.ts`:

```ts
export default defineIngest({
  sources: [eibi({ season: "auto" }), mySchedule()],
  stations: [/* StationSource list, see step 5 */],
  outDir: "docs/public/data",
  rawDir: "data/raw",
});
```

### 5. Add a station source {#add-a-station-source}

A `StationSource` builds FM station entries at build time, the same way a schedule source builds broadcasts. It returns `FmEntry[]` instead of a schedule:

```ts
import type { StationSource } from "../../../ports/index.ts";

export function myStations(): StationSource {
  return {
    id: "my-stations",
    meta: {
      name: "My transmitter list",
      url: "https://example.org/fm",
      licence: "CC BY-SA 4.0",
      attribution: "Transmitter data by My list, CC BY-SA 4.0",
    },
    version: 1, // bump when the parser or the filter changes
    async ingest(io) {
      const res = await io.fetch("https://example.org/fm.csv");
      // Parse rows, then keep only your region (bounds plus a margin).
      return { stations: [] /* FmEntry[], verified: "listed" */, rawHash: "..." };
    },
  };
}
```

- Filter by region inside the adapter, so the published file stays small.
- Fill `links` when the source links an article about the programme or the site; the detail drawer shows them.
- Mark entries `verified: "listed"` unless the source is the broadcaster itself (`official`).
- Bump `version` whenever the parser or filter changes, so the output rebuilds.
- Put the licence and attribution in `meta`. The output is listed in `manifest.json` with kind `stations`, and the [Sources](../planner/sources.md#fm-transmitters-in-germany) page shows it.

The reference implementation is `src/adapters/ingest/wikipedia-fm-de/`; `wellenplan.ingest.ts` lists station sources under `stations`. Check the source's terms first.

### 6. Choose the assistant's providers {#assistant-providers}

`assistant.providers` in `wellenplan.config.ts` lists the models the assistant settings offer. `defaultProviders()` (`src/adapters/llm/`) gives Ollama, LM Studio, OpenAI, a ChatGPT plan, Anthropic and any OpenAI-compatible server; pass a subset or add your own `LlmProvider`. The browser calls the provider directly with the user's key, which stays in memory unless the user ticks "Remember key on this device".

A provider with `signIn` replaces the base URL and key with an account sign-in, and the settings form shows its sign-in button instead of those fields. The one that ships, `chatgptPlan()`, uses a ChatGPT subscription and works only on the local `vp run dev` server:

- The dev server (`.vitepress/chatgpt/`, a Vite plugin that never reaches the build) signs in to OpenAI with PKCE, keeps the tokens in `.wellenplan/chatgpt/` (git-ignored, mode 700, blocked from the browser) and forwards `/__chatgpt/v1/models` and `/__chatgpt/v1/responses` with the plan's token. The page never sees a token.
- It answers only `localhost` requests from the same origin that carry the `x-wellenplan: chatgpt` header.
- **Sign out** revokes the token and keeps the app's registration, so the next sign-in is shorter. Delete `.wellenplan/chatgpt/` to forget it too.
- On the published site, the provider says it needs the dev server. Hosting it would need a backend that holds each user's tokens, which this project avoids.

## The weekly workflow {#weekly-workflow}

`.github/workflows/pages.yml` (CI installs with pnpm and a frozen lockfile and runs the package scripts `lint`, `ingest` and `build` plus `vp test` through it; locally you use the `vp` commands):

- **Push to `main`:** check, test, build, deploy.
- **Every Monday at 05:17 UTC and on manual run:** the package script `ingest` (`node scripts/ingest.ts`, the script behind `vp run ingest`). If anything under `docs/public/data/` changed, the workflow commits it and redeploys. Otherwise nothing happens, unless you start it by hand with "Deploy even if the data did not change".

`vp run ingest` rewrites an output only when the source's raw hash, the adapter's `version` or the normalized JSON changed (`--force` rewrites everything, `--offline` reads only `data/raw/`).

One-time setup: **Settings, Pages, Source: GitHub Actions**. The workflow sets `BASE_PATH` to `/<repo>/`; locally it is `/`.

## Radio backups {#radio-backups}

The full procedure is in [Maintenance](/project/maintenance#backups).

```sh
vp run backup -- /Volumes/<RADIO>
```

copies the files named by your receiver profile (`backup.files`) into `radio-backups/<receiver>/<YYYY-MM-DD>/` (with `-HHMM` added when that day already has a snapshot) and writes a `manifest.json`. `--label <note>` stores a note in the manifest. Without a path the command lists existing snapshots. A snapshot identical to the previous one is skipped. `radio-backups/` is git-ignored: it is your personal data and never committed.

## Checklist {#checklist}

1. `vp check` passes (lint, format, types).
2. `vp test` passes.
3. `vp run build` passes (dead links fail the build). Try `BASE_PATH=/<repo>/ vp run build` too.
4. Docs match the code, especially [How we calculate](../planner/how-we-calculate.md) if you changed the model.
5. No personal radio files, keys, backups or `.wellenplan/` sign-ins in the repository.

Once your fork runs, [Maintenance](./maintenance.md) lists what to do when dependencies, the firmware or the FM stations around you change.

## Sources {#sources}

This page relies on these files:

- `wellenplan.config.ts` and `wellenplan.ingest.ts`: the two config files.
- `src/ports/index.ts`: every port, `defineConfig` and `defineIngest`.
- `src/domain/types.ts`: `FmEntry`, `NormalizedBroadcast`, `ReceiverPreset`.
- `src/app/fm.ts`: FM reach, merging records into stations, and the proximity tiers.
- `src/adapters/` (`ingest/`, `live/`, `receivers/ats-mini-berndt/`, `llm/`) and `.vitepress/chatgpt/`.
- `regions/bavaria/` (`region.ts`, `fm.ts`, `activities.ts`, `notes.md`).
- `scripts/ingest.ts`, `scripts/radio-backup.ts`, `.github/workflows/pages.yml`, `package.json`.
