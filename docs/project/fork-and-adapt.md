# Fork and adapt

Run your own Wellenplan for your region and your radio. Everything that is specific to one place or one radio sits in two config files, a region folder and small adapters. The app itself does not change.

1. Fork the repository and run `vp install`, then `vp run dev`.
2. [Copy the region](#copy-the-region) and enter your place, bands and FM stations.
3. [Choose the live services](#swap-the-live-adapters) for weather and space weather.
4. [Describe your receiver](#write-a-receiver-adapter), if it is not an ATS Mini with Berndt firmware.
5. [Add a schedule](#add-a-schedule-source) or [a station list](#add-a-station-source) for your country, if you have one.
6. Run the [checklist](#checklist) and [publish](#weekly-workflow).

## How it fits together {#architecture}

An interface is called a **port**, and the code behind it an **adapter**. All ports are in `src/ports/index.ts`.

![Two rows. Once a week in Node, wellenplan.ingest.ts runs the ingest adapters, which write static JSON to docs/public/data. In the browser, wellenplan.config.ts chooses the live, receiver and llm adapters, which the ui and app use. All rest on the ports and the domain.](./img/fork-and-adapt-architecture.svg)

| Folder            | Holds                                                                        |
| ----------------- | ---------------------------------------------------------------------------- |
| `src/domain/`     | Pure logic: geometry, sun, bands, the propagation model. No input or output. |
| `src/ports/`      | Interfaces only.                                                             |
| `src/adapters/`   | `ingest/`, `live/`, `receivers/`, `llm/`                                     |
| `src/app/`        | Use cases: the plan, conditions, FM stations, browser storage                |
| `src/ui/`         | Vue components. They never check which receiver or weather service is set.   |
| `regions/<name>/` | Plain data about one region                                                  |

`src/domain/` and `src/ports/` never import an adapter.

### Two config files {#config-files}

- `wellenplan.config.ts` is used in the browser and in Node: site name, region, receiver, antennas, live services, assistant. It must not import `node:*`, the DOM or `.vue` files.
- `wellenplan.ingest.ts` is used in Node only: the schedules and station lists that are downloaded before the build, because most schedule sites cannot be read from a browser.

This is the runtime config of this site:

<<< @/../wellenplan.config.ts{ts}

`planner.groupBy` sets the band list that new visitors see: `"receiver"` for the radio's own bands or `"bands"` for the meter bands. Listeners can switch, and their choice wins. `storagePrefix` starts the names of everything the site stores in the browser.

## 1. Copy the region {#copy-the-region}

```sh
cp -r regions/bavaria regions/<yours>
```

Edit `region.ts` in the copy:

| Field          | What to set                                                                   |
| -------------- | ----------------------------------------------------------------------------- |
| `id`, `label`  | Name of the region                                                            |
| `defaultPlace` | Where the Planner starts: `lat`, `lon`, `label` and `source: "default"`       |
| `bounds`       | A box: `south`, `west`, `north`, `east`                                       |
| `targetTags`   | Target codes that count as aimed at you, for Bavaria `Eu`, `CEu`, `WEu`, `D`  |
| `bandPlan`     | The bands. The mediumwave step is 9 kHz in Europe and 10 kHz in the Americas. |
| `activities`   | Amateur and utility signals without a schedule (`activities.ts`)              |
| `fm`           | FM stations (`fm.ts`)                                                         |
| `webReceivers` | Optional: [public receivers near you](#web-receivers)                         |

Then use it in `wellenplan.config.ts`:

```ts
import { yours } from "./regions/<yours>/region.ts";
export default defineConfig({ /* ... */ region: yours });
```

Last, run `node scripts/world-map.ts` once. It writes the coastlines and borders for the Planner's map, with the most detail around your `defaultPlace`.

### Public receivers near you {#web-receivers}

Under **Check**, the details of a station link to public receivers in the area, tuned to its frequency. Someone nearby has the same sky above them, so the listener learns at once whether the station is on the air. Choose one or two for your region:

1. **List them.** `vp run receivers` prints the nearest public shortwave receivers around your `defaultPlace`, with distance, signal quality and free places. For another place, add latitude and longitude: `vp run receivers -- 52.5 13.4`. They come from the public [KiwiSDR](http://kiwisdr.com/) list.
2. **Compare.** Open two or three with a station that is on now, for example `/?f=9570am` after the address. Prefer an SNR of 20 or more, within about 150 km, with a name in its address: a bare IP number often changes.
3. **Enter them** in `region.ts`, the best first. The command prints an entry to copy:

```ts
webReceivers: [
  {
    label: "Landshut", // shown as "Listen in Landshut, 60 km"
    lat: 48.41,
    lon: 12.28,
    url: (khz) => `http://sdr.dl1rf.de:8073/?f=${khz}am`,
  },
],
```

Other kinds of receivers work too, if a link can set the frequency. A [WebSDR](http://www.websdr.org/) takes `/?tune=9570am`; the one in [Twente](http://websdr.ewi.utwente.nl:8901/) in the Netherlands takes hundreds of listeners and suits most of Western Europe. Check that the receiver covers shortwave: many cover only the VHF and UHF amateur bands. Without `webReceivers` the links do not appear.

### FM stations {#fm-entries}

Enter only what the broadcasters publish, and [check the terms](../planner/sources.md#not-used-and-why) first. Keep your own scans out of the file: every visitor gets it, and a scan is true for one place only.

| Field          | Meaning                                                    |
| -------------- | ---------------------------------------------------------- |
| `mhz`, `name`  | Frequency in MHz and station name, required                |
| `verified`     | The evidence, required, see below                          |
| `site`         | Name of the transmitter site                               |
| `lat`, `lon`   | Position of the mast in degrees, never the place of a scan |
| `erpKw`        | Effective radiated power in kW                             |
| `polarization` | `"h"`, `"v"` or `"m"` (mixed or circular)                  |
| `region`       | State or similar                                           |
| `links`        | `{ programme?, site? }`, absolute URLs                     |
| `source`       | Short label such as `"br.de"`                              |
| `note`         | Free text                                                  |
| `heardAt`      | Where a scan was made. The import sets it, not you.        |

`verified` is one of:

- `official`: from the broadcaster's own table. Use this in `fm.ts`.
- `listed`: from a public reference list. Station sources use this.
- `rds` and `scan`: received by the listener's radio, with and without a decoded name. The import sets them.
- `unverified`: heard about, not confirmed.

An entry without `lat` and `lon` is shown anywhere inside `bounds`. How reach and merging work is in [Which FM stations are shown](../planner/sources.md#how-the-fm-lane-decides-what-to-show).

## 2. Swap the live adapters {#swap-the-live-adapters}

```ts
live: {
  weather: openMeteo({ model: "dwd-icon" }), // "forecast" outside Central Europe
  spaceWeather: noaaSwpc(),
  ionosphere: heuristicIonosphere(),
},
```

- **`weather`**: `"dwd-icon"` is Germany's ICON model with lightning potential. `"forecast"` picks the best model worldwide.
- **`spaceWeather`** supplies solar flux and Kp worldwide. An adapter can also return `kpHistory`, an array of three-hour readings `{ time, kp }` with ISO UTC times, oldest first. The Planner uses these for the chart and the latest `kp` for scoring.
- **`ionosphere`**: the [model](../planner/how-we-calculate.md) of the Planner.

Another weather service needs a `WeatherPort`:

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
      const url = `https://example.org/api?lat=${place.lat}&lon=${place.lon}`;
      const r = await fetch(url, { signal });
      return []; // map the response to WeatherHour[], times in UTC
    },
  };
}
```

Live adapters run in the browser. The service must send CORS headers, and the code must not import `node:*`. Any value may be missing: the Planner works without it.

## 3. Write a receiver adapter {#write-a-receiver-adapter}

Copy `src/adapters/receivers/ats-mini-berndt/` or start with this:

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
    tuningHint: ({ mode, band }) => ({
      stepKhz: band.kind === "mw" ? 9 : 5,
      mode,
      bandwidth: "about 4 kHz",
      notes: ["AGC on"],
    }),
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
    importers: [{ id: "scan", label: "Scan file", accept: ".txt", parse: (text) => [] }],
    assistantTips: { AM: "Narrow the filter when neighbours are strong." },
    // Everything below is optional.
    presets: [
      { label: "SW1", fromKhz: 3000, toKhz: 6000 },
      { label: "ALL", fromKhz: 150, toKhz: 30000, catchAll: true },
    ],
    antennaInput: "matched", // or "high-impedance"
    shortLabel: "MyRadio",
    docsPath: "/receivers/my-radio/",
    backup: { files: ["*.txt"], note: "Back up before copying new files." },
  };
}
```

1. Register it in `wellenplan.config.ts`: `receiver: myRadio()`.
2. Put its handbook in `docs/receivers/my-radio/` and add its sidebar to `receivers` in `.vitepress/sidebars.ts`, under the profile's `id`.
3. Rewrite the "At your radio" section at the end of each of the six lessons in `docs/learn/`: it holds the menus and screens of the ATS Mini. The rest of a lesson is true for any radio. Its example, a station heard in Munich, can stay.
4. Add a unit test with a **synthetic** fixture, never your real radio files.

[Receiver profiles](/project/receiver-profiles) lists every part and where it shows, including `link` for [Radio Control](/project/receiver-profiles#usb-link) and `showcase` for the home page. Receiver adapters run in the browser: no `node:*`.

**Options of the ATS Mini adapter.** `atsMiniBerndt({ presets, memBand })`: `presets` replaces the band table in `presets.ts`, and `memBand: "all"` makes the `mem.txt` export use the all-band code for every memory outside FM.

### Antennas {#antennas}

`antennas` in `wellenplan.config.ts` lists one entry per kind: `rod()`, `wire()` and `dipole()` from `src/domain/antenna.ts`, each with `id`, `label` and `maxCm`, its full size in cm. The first is the default, and listeners can enter their own size. Without the list the Planner gives no antenna advice.

For another kind, build an `AntennaDesign` with `resonantDesign()` in that file, and update [the model page](../planner/how-we-calculate.md#antenna-size) in the same change.

## 4. Add a schedule source {#add-a-schedule-source}

A `ScheduleSource` downloads a schedule before the build and normalises it. It gets `fetch` and the file cache from the runner:

```ts
import type { ScheduleSource } from "../../../ports/index.ts";

export function mySchedule(): ScheduleSource {
  return {
    id: "my-schedule",
    meta: { name: "My Schedule", url: "https://example.org/sked", licence: "CC BY 4.0" },
    version: 1, // raise it when the parser changes
    async ingest(io) {
      const res = await io.fetch("https://example.org/sked.csv");
      const bytes = new Uint8Array(await res.arrayBuffer());
      await io.store("sked.csv", bytes); // data/raw/, read back with io.cached() when io.offline
      return {
        schedule: { broadcasts: [], sites: {}, labels: { lang: {}, country: {}, target: {} } },
        rawHash: "...",
      };
    },
  };
}
```

Each broadcast has:

- `khz`, `startUtc`, `endUtc`, `station`, `lang`, `country`,
- `target` with `key` and `tags`, plus `target.areas` when grouping tags include parent regions beyond the intended audience,
- `utcWeekdays`, a bit mask from Monday = 1 to Sunday = 64, or explicit `dates`,
- optionally `valid`, `status`, `siteKey`, `siteGuessed`, `lastHeard` (`YYYY-MM`) and `service`: `"utility"`, `"digital"` or `"jammer"` for what is not an ordinary broadcast. The Planner hides those until the listener ticks them.

The full type is `NormalizedBroadcast` in `src/domain/types.ts`. Add the source to `wellenplan.ingest.ts`:

```ts
export default defineIngest({
  sources: [eibi({ season: "auto" }), mySchedule()],
  transmitters: [hfcc({ season: "auto" })], // power for the shortwave score
  stations: [/* see the next section */],
  outDir: "docs/public/data",
  rawDir: "data/raw",
});
```

Leave `powerKw` out unless your source knows it. `vp run ingest` joins schedules to the `transmitters` list. A `TransmitterSource` returns `{ transmitters, rawHash }`. See `src/adapters/ingest/hfcc/` for an example. Without a register or a power value the model skips the power rule.

Transmitter records use the same UTC hours, weekday mask and optional validity dates as broadcasts. A continuous match sets `powerKw` and, when available, `beam`. Partial matches are stored in `transmitterHours`. A fallback power inferred from a nearby mast has `powerFromSite` set. Read `sample.broadcast` for the settings in effect at a particular time. The slot keeps the first entry for identification.

## 5. Add a station source {#add-a-station-source}

A `StationSource` works the same way for FM lists. Its `ingest(io)` returns `{ stations, rawHash }`, where `stations` are the [entries above](#fm-entries). `src/adapters/ingest/wikipedia-fm-de/` is the example.

- Keep only your region plus a margin, so that the published file stays small.
- Set `verified: "listed"`, or `"official"` if the source is the broadcaster.
- Put licence and attribution in `meta`. [Sources](../planner/sources.md#ingested-schedules) then lists it by itself.
- Raise `version` when the parser or the filter changes.

## 6. Choose the assistant's providers {#assistant-providers}

`defaultProviders()` offers Ollama, LM Studio, OpenAI, the ChatGPT plan, Anthropic and any OpenAI-compatible server. Pass a shorter list or add an `LlmProvider` from `src/adapters/llm/`. The browser calls the provider directly with the listener's own key. The key stays in memory unless they tick **Remember key on this device**.

Two optional parts of an `LlmProvider` make the setup easier:

- **`models()`** fills the model list and says which reasoning levels each model takes. Without it the list comes from `{baseURL}/models`.
- **`local: true`** lets the assistant look for the provider on the listener's computer when it is opened for the first time.

**The ChatGPT plan** uses a ChatGPT subscription and works only on `vp run dev`:

- The dev server signs in to OpenAI, keeps the tokens in `.wellenplan/chatgpt/` and forwards the calls. The page never sees a token. The code is in `.vitepress/chatgpt/` and never reaches the build.
- It answers only requests from the same origin on `localhost` with the header `x-wellenplan: chatgpt`.
- **Sign out** revokes the token. Delete `.wellenplan/chatgpt/` to forget the app's registration too. Never commit that folder.

## Publish with the weekly workflow {#weekly-workflow}

1. On GitHub open **Settings, Pages** and set **Source** to **GitHub Actions**.
2. Push to `main`. The workflow `.github/workflows/pages.yml` checks, tests, builds and deploys.

It also runs every Monday at 05:17 UTC, downloads the sources and redeploys if the data has changed. It sets `BASE_PATH` to `/<repo>/`; locally it is `/`. The workflow uses pnpm inside GitHub. On your computer use `vp` only.

## Checklist {#checklist}

1. `vp check` passes.
2. `vp test` passes.
3. `vp run build` passes. Try `BASE_PATH=/<repo>/ vp run build` too; dead links fail the build.
4. The docs match the code, above all [How we calculate](../planner/how-we-calculate.md) if you changed the model.
5. No radio files, keys, backups or `.wellenplan/` sign-ins are in the repository.

[Maintenance](./maintenance.md) lists what to do later, and [Backups](./maintenance.md#backups) how to save your radio's files.
