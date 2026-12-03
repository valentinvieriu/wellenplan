---
title: Sources
---

<script setup>
import { data } from "./sources.data.ts";
</script>

# Sources {#page}

Everything Wellenplan shows comes from a few public sources, plus curated region data. This page lists them, what each contributes, under which terms, and what is deliberately **not** used.

## In short {#short}

- **Schedules and FM lists are downloaded ahead of time, not in your browser.** The command `vp run ingest` fetches them, normalizes them and writes static JSON files to `docs/public/data/`. A GitHub workflow repeats this every Monday and redeploys only when a source changed.
- **Two sources are ingested today:** the EiBi shortwave and mediumwave schedule, and a German Wikipedia list of FM transmitters (Bavaria and a margin around it).
- **Weather and space weather are fetched live in your browser** (Open-Meteo, NOAA SWPC). If one is down, the planner still works and says what is missing.
- **Region data is curated by hand** (`regions/bavaria/`): official BR frequencies, amateur and weather activities, the band plan.
- **Some sources are deliberately not used**, mostly because their terms forbid it. See [Not used, and why](#not-used-and-why).

## Ingested schedules {#ingested-schedules}

Remote sources are downloaded and normalized ahead of time by `vp run ingest`, a step separate from `vp run build`. The results are static files in `docs/public/data/` that the deployed site serves. This table is generated from `docs/public/data/manifest.json`, so it always shows what the deployed data really is. It lists the schedule source and the FM list.

<p v-if="!data.sources.length"><em>No ingested data yet. Run <code>vp run ingest</code> to create the manifest.</em></p>

<table v-if="data.sources.length">
  <thead>
    <tr><th>Source</th><th>Label / season</th><th>Fetched</th><th>Entries</th><th>Licence</th></tr>
  </thead>
  <tbody>
    <tr v-for="s in data.sources" :key="s.id">
      <td><a v-if="s.url" :href="s.url">{{ s.name }}</a><span v-else>{{ s.name }}</span></td>
      <td>{{ s.label || "-" }}</td>
      <td>{{ s.fetched }}</td>
      <td>{{ s.count.toLocaleString("en") }}</td>
      <td>{{ s.licence }}</td>
    </tr>
  </tbody>
</table>

The date under "Fetched" changes only when the content changes, not on every weekly check (see [Refreshing the data](#refreshing-the-data)).

### Why schedules are downloaded at build time {#why-schedules-are-downloaded-at-build-time}

eibispace.de sends no CORS headers, so a browser cannot fetch it from another site. Ingest downloads the files, normalizes them (no EiBi knowledge is needed at runtime) and publishes the result as part of this site. A fresh schedule means a new run of ingest and a redeploy, which the weekly workflow does.

### EiBi {#eibi}

[EiBi](http://www.eibispace.de/) by Eike Bierwirth is the schedule source today: all shortwave and mediumwave broadcasts of a season (A summer from the last Sunday of March, B winter from the last Sunday of October), "free to copy and distribute". Ingest downloads two files from `http://www.eibispace.de/dx/`: `sked-<season>.csv` (for example `sked-b26.csv`) and `README.TXT`. The README supplies the language, country and target-area codes and the transmitter sites with coordinates.

The season is chosen when ingest runs (`season: "auto"` in `wellenplan.ingest.ts`): the season in force today, UTC. If EiBi has not published that file yet (a 404), ingest uses the previous season, so the data never has a gap around the switch in March and October. Any other download error stops the run.

The CSV is semicolon-separated, ISO-8859-1:

| Field        | Content                                                           | Example              |
| ------------ | ----------------------------------------------------------------- | -------------------- |
| kHz          | Frequency                                                         | `6150`               |
| Time(UTC)    | Start and end, `HHMM-HHMM`                                        | `1900-2000`          |
| Days         | Weekdays or special value (`1245`, `Mo-Fr`, `irr`, `test`)        | empty means daily    |
| ITU          | Station's home country code                                       | `ROU`                |
| Station      | Name                                                              | `Radio Romania Int.` |
| Lng          | Language code                                                     | `E`                  |
| Target       | Target area code                                                  | `WEu`                |
| Remarks      | Transmitter site code, or a note                                  | `t`                  |
| P            | Persistence: how long the entry is expected to hold               | `1`                  |
| Start / Stop | Date range for entries valid only for part of the season (`DDMM`) |                      |
| [MMYY]       | Month and year when last reported heard                           | `[0526]`             |

The EiBi adapter turns day rules into explicit weekdays and dates over the season and resolves persistence into validity dates: 4 is winter only, 5 is summer only, 6 uses Start and Stop (EiBi writes them as day then month, `2810` is 28 October; the adapter converts them to month then day). It drops entries that can never be heard in the season: day rules such as `alt`, `harm`, `imod` and `spur`, persistence 8, entries for the other season half, rules with no matching day, validity ranges outside the season, and non-broadcast "languages" such as time signals and carriers (music, `-MX`, stays). The ingest log prints how many rows were kept and dropped.

### How the transmitter site is found {#how-the-transmitter-site-is-found}

The model needs the distance from transmitter to you, so each broadcast needs a site. In order:

1. **Explicit site code.** `t` in the remarks column, with country `ROU`, becomes `ROU-t`: Tiganesti.
2. **Host country.** A remark like `/RUS-s` means the broadcast is relayed from Russia, site `s`. A bare `/UZB` means a relay in that country, and uses that country's own entry in the README's site table (Tashkent).
3. **Country default.** If the code is missing, or the README does not list it, the country's own entry in the site table is used, when it has one.
4. **Average fallback.** Otherwise the average position of that country's known sites (not the middle of the country). It is stored as a synthetic site named "(centroid of known sites)", with a key ending in `*`, for example `ROU*`.
5. **No site.** If the country has no known site at all, the broadcast has none.

Steps 3 and 4 are guesses. They are marked as such in the data (`siteGuessed`) and in the detail view, and the model treats an unknown site cautiously (a neutral score of 40, step 5).

## Live sources {#live-sources}

Fetched in your browser when the planner opens, and again (after a 0.4 second pause) whenever the place or the time window changes. Each request gives up after 8 seconds. These are the adapters configured in `wellenplan.config.ts`; a fork can swap them (see [Fork & adapt](../project/fork-and-adapt.md#swap-the-live-adapters)).

| Source                                                | Provides                                                                                    | Terms                                                        | Notes                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [Open-Meteo](https://open-meteo.com/), DWD ICON model | Hourly weather code, CAPE, precipitation, lightning potential and temperature at your place | CC BY 4.0, attribution required; free for non-commercial use | Sends CORS headers. DWD ICON is Germany's weather model.                    |
| [NOAA SWPC](https://www.swpc.noaa.gov/)               | 10.7 cm solar flux (SFI), planetary K index (Kp)                                            | US government data, public domain                            | Sends CORS headers. NOAA updates the flux about daily and Kp every 3 hours. |
| Ionosphere                                            | Estimated, not measured                                                                     | Heuristic in this repository                                 | See [How we calculate](./how-we-calculate.md).                              |

The model itself uses the thunderstorm weather code, the lightning potential, CAPE, SFI and Kp. CAPE (a measure of how much energy the air holds for storms) above 1000 takes 5 points off below 7 MHz when no thunderstorm is forecast, and drives the "Thunderstorms possible" note. Precipitation and temperature are fetched but not used for scoring. SFI is the newest value in NOAA's flux file and Kp the latest entry in its Kp file.

If a live source is down, the planner still works and tells you what is missing: every field of the conditions can be absent, and each failure becomes a line in the planner's error list. Weather and space weather are fetched separately, so one can fail without the other.

## FM transmitters in Germany {#fm-transmitters-in-germany}

FM is a different problem from shortwave: there is no schedule, only a list of transmitters (frequency, programme, site, power). This is what exists for Germany and Bavaria, checked on 27 November 2026.

| Source                                                                                                                                          | What it has                                                                                                                                                                                                                                                                                               | Licence / terms        | How we use it                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [German Wikipedia, "Liste der UKW-Hörfunksender in Deutschland"](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) | One table with about 3,060 transmitters: frequency, programme, federal state, site, coordinates (DMS text), ERP in kW, polarisation. About 590 are in Bavaria. Last edited 24 November 2026. Its only maintenance notice is about missing wikilinks in the programme column. No RDS PI, no on-air status. | CC BY-SA 4.0           | Fetched by ingest through the MediaWiki parse API and published as `wikipedia-fm-de.json`, refreshed by the weekly workflow. Kept: rows whose federal state is Bayern, plus transmitters within 80 km of the region's bounding box (`regions/bavaria/region.ts`). The links to the Wikipedia articles of the programme and the site are kept too. The table above shows how many rows are kept. Entries are `listed`, not official: the rows come from the Wikipedia community. |
| Bayerischer Rundfunk, [regional UKW tables](https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html) (one per Regierungsbezirk)     | Official frequencies for Bayern 1, 2, 3, BR Klassik and BR24.                                                                                                                                                                                                                                             | No bulk licence stated | Read by hand for the `verified: "official"` entries in `regions/bavaria/fm.ts`. Not scraped.                                                                                                                                                                                                                                                                                                                                                                                    |
| BLM (Bayerische Landeszentrale für neue Medien)                                                                                                 | Reference for private and local Bavarian stations (web directory, PDFs).                                                                                                                                                                                                                                  | Not stated             | Manual verification only.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Your own scans (`etm.txt` import)                                                                                                               | What your radio actually received.                                                                                                                                                                                                                                                                        | Yours                  | The strongest evidence for your place. Marked `scan`, or `rds` when the name was decoded.                                                                                                                                                                                                                                                                                                                                                                                       |
| Austria RTR                                                                                                                                     | Open-data frequency book (csv, xml, json).                                                                                                                                                                                                                                                                | Open data              | Not used yet. A possible source for Alpine spillover (Gaisberg and similar).                                                                                                                                                                                                                                                                                                                                                                                                    |

Not usable: Bundesnetzagentur transmitter data, Wikidata, FMLIST and relatives. See the table below.

### Licence of the derived file {#licence-of-the-derived-file}

`wikipedia-fm-de.json` is derived from Wikipedia, so it is **CC BY-SA 4.0** and carries attribution in its `meta`. The licence of the code is unaffected. If you reuse the file, keep the attribution and the share-alike terms.

### How the FM lane decides what to show {#how-the-fm-lane-decides-what-to-show}

Every source delivers **records**: a row of the Wikipedia list, a row of a broadcaster's table, a scan. The planner merges the records about one transmitter into one **station** and keeps them as its evidence. Measured beats curated beats listed:

1. **Measured** entries come from your own scans, imported per place.
2. **Curated** entries (`official`) come from the region file `regions/bavaria/fm.ts`: the broadcaster's own frequency table. Scans are not kept there, because what a radio receives depends on where it stands.
3. **Listed** transmitters from Wikipedia fill the gaps. They are shown with a lower confidence.

A record that knows its mast is shown when your place is within the reach of that transmitter. Reach is estimated from its ERP, for every entry that has one: 50 kW or more, 180 km; 10 kW or more, 140 km; 1 kW or more, 80 km; 0.1 kW or more, 40 km; below that, 30 km. Entries without an ERP get 120 km if they are curated (their power is simply not recorded) and 30 km if they are listed. These are rough line-of-sight assumptions. They ignore terrain and antenna patterns, so a transmitter inside its reach may still not be receivable, and a strong one may be heard farther away.

A scan or RDS record does not know the mast. It carries the place where it was heard (`heardAt`) instead, and counts within 30 km of that place. It joins the transmitter on the same channel: the one with the same programme name, else the strongest one there (power divided by distance squared). That way the station keeps the site, power and polarization from the list. If no transmitter is known on the channel, the station stays a scan: it says that the transmitter is not known. Records imported from your radio always count as heard here, and any coordinates in the file are ignored. A record with neither mast nor `heardAt` is shown anywhere inside the region's bounds.

The name of a station comes from RDS decoded on your radio first, then the curated region entry, then the list. A scan without RDS never names a station when another record does.

Two clean-ups follow. On one channel (within 0.05 MHz), a record less than 10 km from a transmitter already kept is merged into it: it is the same transmitter, either another source's record of it or another programme that shares the frequency by the hour. Programmes that share a transmitter name the station together ("A / B", or "A and 5 more"), and the drawer lists them all. A transmitter at a different site is dropped when its power divided by distance squared is under a tenth of the strongest one on that channel, because it would be drowned out.

**Proximity.** The planner tells how close the mast is, by distance only: **Nearby** up to 30 km, **Regional** up to 80 km, **Distant** beyond. The power is shown next to it and does not change the tier. A station only a scan knows has no tier.

### What we checked and rejected {#what-we-checked-and-rejected}

- **Bundesnetzagentur.** Only the format descriptions are public (Formatbeschreibung UKW, version of 3 July 2025; field 129 was widened to 10 characters). The data itself sits in a closed user group (GBG-Rundfunksenderdaten). Access needs a legitimate interest, such as a licence holder or a planner, and passing data to third parties is forbidden (information sheet, January 2015). Some AI summaries claim public BNetzA UKW dumps under "Datenlizenz Deutschland". We could not confirm this, and the German BNetzA page says closed group only.
- **Wikidata.** It could add links, but claims in AI answers were wrong. P2144 is "frequency" in hertz, not megahertz. P4331 is an Irish school roll number, not an RDS PI. No reliable RDS PI property was verified, so Wikidata is not used.
- **FMLIST, FMSCAN, maps.fmdx.org, bandscan.de.** Written permission is needed for public web pages and software. bandscan.de uses FMLIST data. Not used.
- **UK Ofcom** (Open Government Licence) and **Taiwan NCC** are open but irrelevant for Bavaria.

### RDS PI codes {#rds-pi-codes}

No open list of RDS PI codes was verified. The only code observed on the owner's radio is Bayern 2 = `D312` on 88.4 MHz. BR programmes are reported to follow a `D31x` pattern (for example `D311` Bayern 1, `D313` Bayern 3), but that is **unverified**: only `D312` was actually decoded. Treat the others as hints until your own radio shows them.

## Region data {#region-data}

Bundled with the app from `regions/bavaria/`, curated by hand, never scraped.

- **FM stations.** Transmitters of Bayerischer Rundfunk from BR's own public frequency tables, one table per Regierungsbezirk, marked `verified: "official"`. Everything else on the band comes from the Wikipedia list (see above) as `listed` transmitters. Scans are not part of the region data: each listener imports their own, and they stay in that browser.
- **Activities.** Amateur voice windows (80, 40, 20 m) and the DWD weather RTTY from Pinneberg. These are activity, not a schedule.
- **Band plan.** European band plan with 9 kHz mediumwave channels.

## Not used, and why {#not-used-and-why}

| Source                                   | Why not                                                                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FMLIST, FMSCAN, fmdx.org, bandscan.de    | Rich FM databases, but their terms require written permission for reuse (bandscan.de uses FMLIST data). No scraping.                                       |
| Bundesnetzagentur transmitter data       | Available only to a closed user group (legitimate interest required), with no right to pass data on. Only the format descriptions are public.              |
| Wikidata for FM                          | No verified RDS PI property. P2144 is frequency in Hz and P4331 is an Irish school number, so AI answers about them are wrong.                             |
| Radio Data Center                        | Licensed data.                                                                                                                                             |
| GFZ Potsdam Kp                           | The official geomagnetic index, but it sends no CORS header, so a browser cannot read it. NOAA's Kp is used instead.                                       |
| Open national FM data elsewhere          | UK Ofcom (Open Government Licence), Austria RTR and Taiwan NCC publish open data. Austria may help for Alpine spillover; the others are not relevant here. |
| HFCC ([hfcc.org](https://new.hfcc.org/)) | Broadcasters' coordination data with power and antenna details. A possible future schedule source.                                                         |

### Planned {#planned}

- **Ionosonde data** (KC2G, GIRO): measured MUF instead of an estimate. The KC2G API sends no CORS header, so it needs an adapter with a proxy or build-time fetch. The ionosphere port exists; only the heuristic adapter is implemented.
- **Reception logs**: your own, or community reports. See [calibration](./how-we-calculate.md#how-to-calibrate-it-yourself).

## Refreshing the data {#refreshing-the-data}

```sh
vp run ingest
```

runs `node scripts/ingest.ts`. It reads `wellenplan.ingest.ts`, downloads each source (the raw files are cached in `data/raw/`, which is git-ignored) and writes `docs/public/data/<source-id>.json` (for example `eibi.json`) and `manifest.json`. Two options go after `--`, for example `vp run ingest -- --force`:

- `--offline` makes no network request and reads the raw files from the `data/raw/` cache only.
- `--force` rewrites every output even when nothing changed.

An output is rewritten only when something changed: the hash of the raw bytes (for EiBi the CSV and the README together; for Wikipedia the whole API response), the adapter's `version` number (bump it when a parser changes), or the normalized JSON on disk. The `fetched` date and `generated` time in `manifest.json` move only then, so a weekly run with nothing new leaves no diff.

On GitHub, the `Pages` workflow (`.github/workflows/pages.yml`) runs the same package script as `pnpm run ingest`. It does so every Monday at 05:17 UTC and on a manual run. If `docs/public/data/` changed it commits the files as `github-actions[bot]`, then checks, tests, builds and redeploys; if not, nothing is committed or deployed. A push to `main` also deploys, without a refresh. The runner starts with an empty `data/raw/` cache, so each weekly run downloads everything again.

If a source is unreachable, ingest stops with an error and does not rewrite `manifest.json`. In the workflow nothing is committed or deployed, and the site keeps the last data it deployed. When you run it locally, sources before the failing one may already have been written. Weather and space weather need no refresh: the browser fetches them live.

## Radio files {#radio-files}

The radio tips and file formats come from the owner's radio and [H. J. Berndt's development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). See [Your radio](/planner/from-plan-to-radio) and the [ATS Mini section](/receivers/ats-mini-berndt/).

## Sources {#sources}

This page rests on the code and on the services below. The code is the authority; where a statement here is about an outside service (terms, update rates, what a list contains), it is the date-stamped result of a manual check, not something the code proves.

- **Code:** `wellenplan.ingest.ts`, `scripts/ingest.ts`, `src/adapters/ingest/eibi/` (`index.ts`, `parse.ts`, `days.ts`, `season.ts`, `targets.ts`), `src/adapters/ingest/wikipedia-fm-de/`, `src/app/fm.ts`, `src/app/conditions.ts`, `src/adapters/live/` (`open-meteo-dwd.ts`, `noaa-swpc.ts`, `heuristic-ionosphere.ts`), `src/ports/index.ts`, `regions/bavaria/` (including `notes.md`), `.github/workflows/pages.yml`, `docs/public/data/manifest.json`.
- **Services:** [EiBi](http://www.eibispace.de/), the [German Wikipedia FM list](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) through the MediaWiki API, [Open-Meteo](https://open-meteo.com/) and [NOAA SWPC](https://www.swpc.noaa.gov/).
- **Related pages:** [How we calculate](./how-we-calculate.md) for the model, [Maintenance](../project/maintenance.md) for the recurring jobs, [Fork & adapt](../project/fork-and-adapt.md) for swapping sources.
