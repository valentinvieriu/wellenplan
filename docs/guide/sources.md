---
title: Sources
---

<script setup>
import { data } from "./sources.data.ts";
</script>

# Sources

Everything Wellenplan shows comes from a few public sources, plus curated region data. This page lists them, what each contributes, under which terms, and what is deliberately **not** used.

## Ingested schedules

Remote schedules are downloaded and normalized at build time by `vp run ingest`. This table is generated from `docs/public/data/manifest.json`, so it always shows what the deployed data really is.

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

The date under "Fetched" changes only when the schedule's content changes, not on every weekly check.

### Why schedules are downloaded at build time

eibispace.de sends no CORS headers, so a browser cannot fetch it from another site. Ingest downloads the files, normalizes them (no EiBi knowledge is needed at runtime) and publishes the result as part of this site. A fresh schedule means a rebuild, which the weekly workflow does.

### EiBi

[EiBi](http://www.eibispace.de/) by Eike Bierwirth is the schedule source today: all shortwave and mediumwave broadcasts of a season (A summer from the last Sunday of March, B winter from the last Sunday of October), "free to copy and distribute". The README.TXT supplies language, country and target-area codes and the transmitter sites with coordinates.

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
| Start / Stop | Date range for entries valid only for part of the season (`MMDD`) |                      |
| [MMYY]       | Month and year when last reported heard                           | `[0526]`             |

The EiBi adapter turns day rules into explicit weekdays and dates over the season, resolves persistence into validity dates, and drops entries that never apply (such as `alt`, `harm`, `imod`, `spur`).

### How the transmitter site is found

The model needs the distance from transmitter to you, so each broadcast needs a site. In order:

1. **Explicit site code.** `t` in the remarks column, with country `ROU`, becomes `ROU-t`: Tiganesti.
2. **Host country.** A remark like `/RUS-s` means the broadcast is relayed from Russia, site `s`. A bare `/UZB` means a relay in that country.
3. **Country default.** If the station's country has only one or one main site, that one.
4. **Centroid fallback.** Otherwise a point near the middle of the country.

Steps 3 and 4 are guesses. They are marked as such in the data and in the detail view, and the model treats an unknown site cautiously (a neutral score of 40).

## Live sources

Fetched in your browser when the planner opens. These are the adapters configured in `wellenplan.config.ts`; a fork can swap them (see [Fork & adapt](./fork-and-adapt.md#swap-the-live-adapters)).

| Source                                                | Provides                                                                    | Terms                                                        | Notes                                                    |
| ----------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| [Open-Meteo](https://open-meteo.com/), DWD ICON model | Hourly weather code, CAPE, precipitation, lightning potential at your place | CC BY 4.0, attribution required; free for non-commercial use | Sends CORS headers. DWD ICON is Germany's weather model. |
| [NOAA SWPC](https://www.swpc.noaa.gov/)               | 10.7 cm solar flux (SFI), planetary K index (Kp)                            | US government data, public domain                            | Sends CORS headers. Updated daily / every 3 hours.       |
| Ionosphere                                            | Estimated, not measured                                                     | Heuristic in this repository                                 | See [How we calculate](./how-we-calculate.md).           |

If a live source is down, the planner still works and tells you what is missing.

## FM transmitters in Germany

FM is a different problem from shortwave: there is no schedule, only a list of transmitters (frequency, programme, site, power). This is what exists for Germany and Bavaria, checked on 27 November 2026.

| Source                                                                                                                                          | What it has                                                                                                                                                                                                                                                                                               | Licence / terms        | How we use it                                                                                                                                                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [German Wikipedia, "Liste der UKW-Hörfunksender in Deutschland"](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) | One table with about 3,060 transmitters: frequency, programme, federal state, site, coordinates (DMS text), ERP in kW, polarisation. About 590 are in Bavaria. Last edited 24 November 2026. Its only maintenance notice is about missing wikilinks in the programme column. No RDS PI, no on-air status. | CC BY-SA 4.0           | Fetched at build time through the MediaWiki parse API and bundled as a weekly snapshot, `wikipedia-fm-de.json`. Filtered to Bavaria plus transmitters within 80 km of its borders. Entries are `listed`, not official: the rows come from the Wikipedia community. |
| Bayerischer Rundfunk, [regional UKW tables](https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html) (one per Regierungsbezirk)     | Official frequencies for Bayern 1, 2, 3, BR Klassik and BR24.                                                                                                                                                                                                                                             | No bulk licence stated | Read by hand for the `verified: "official"` entries in `regions/bavaria/fm.ts`. Not scraped.                                                                                                                                                                       |
| BLM (Bayerische Landeszentrale für neue Medien)                                                                                                 | Reference for private and local Bavarian stations (web directory, PDFs).                                                                                                                                                                                                                                  | Not stated             | Manual verification only.                                                                                                                                                                                                                                          |
| Your own scans (`etm.txt` import)                                                                                                               | What your radio actually received.                                                                                                                                                                                                                                                                        | Yours                  | The strongest evidence for your place. Marked `scan`, or `rds` when the name was decoded.                                                                                                                                                                          |
| Austria RTR                                                                                                                                     | Open-data frequency book (csv, xml, json).                                                                                                                                                                                                                                                                | Open data              | Not used yet. A possible source for Alpine spillover (Gaisberg and similar).                                                                                                                                                                                       |

Not usable: Bundesnetzagentur transmitter data, Wikidata, FMLIST and relatives. See the table below.

### Licence of the derived file

`wikipedia-fm-de.json` is derived from Wikipedia, so it is **CC BY-SA 4.0** and carries attribution in its `meta`. The licence of the code is unaffected. If you reuse the file, keep the attribution and the share-alike terms.

### How the FM lane decides what to show

Measured beats curated beats listed:

1. **Measured and curated entries** (`official`, `rds`, `scan`) from your region file come first.
2. **Listed** transmitters from Wikipedia fill the gaps. They are shown with a lower confidence.

For a listed transmitter, reach is estimated from its ERP: 50 kW or more, 180 km; 10 kW or more, 140 km; 1 kW or more, 80 km; 0.1 kW or more, 40 km; below that, 30 km. These are rough line-of-sight assumptions. They ignore terrain and antenna patterns, so a transmitter inside its reach may still not be receivable, and a strong one may be heard farther away.

### What we checked and rejected

- **Bundesnetzagentur.** Only the format descriptions are public (Formatbeschreibung UKW, version of 3 July 2025; field 129 was widened to 10 characters). The data itself sits in a closed user group (GBG-Rundfunksenderdaten). Access needs a legitimate interest, such as a licence holder or a planner, and passing data to third parties is forbidden (information sheet, January 2015). Some AI summaries claim public BNetzA UKW dumps under "Datenlizenz Deutschland". We could not confirm this, and the German BNetzA page says closed group only.
- **Wikidata.** It could add links, but claims in AI answers were wrong. P2144 is "frequency" in hertz, not megahertz. P4331 is an Irish school roll number, not an RDS PI. No reliable RDS PI property was verified, so Wikidata is not used.
- **FMLIST, FMSCAN, maps.fmdx.org, bandscan.de.** Written permission is needed for public web pages and software. bandscan.de uses FMLIST data. Not used.
- **UK Ofcom** (Open Government Licence) and **Taiwan NCC** are open but irrelevant for Bavaria.

### RDS PI codes

No open list of RDS PI codes was verified. The only code observed on the owner's radio is Bayern 2 = `D312` on 88.4 MHz. BR programmes are reported to follow a `D31x` pattern (for example `D311` Bayern 1, `D313` Bayern 3), but that is **unverified**: only `D312` was actually decoded. Treat the others as hints until your own radio shows them.

## Region data

Bundled with the app from `regions/bavaria/`, curated by hand, never scraped.

- **FM stations.** Transmitters of Bayerischer Rundfunk from BR's own public frequency tables, one table per Regierungsbezirk, marked `verified: "official"`. Private and national stations come from the owner's scans on the radio, marked `scan` or `rds`. Only some names are confirmed by RDS; the rest are frequency matches, so treat them as hints. The Wikipedia list (see above) adds `listed` transmitters around them.
- **Activities.** Amateur voice windows (80, 40, 20 m) and the DWD weather RTTY from Pinneberg. These are activity, not a schedule.
- **Band plan.** European band plan with 9 kHz mediumwave channels.

## Not used, and why

| Source                                   | Why not                                                                                                                                                    |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FMLIST, FMSCAN, fmdx.org, bandscan.de    | Rich FM databases, but their terms require written permission for reuse (bandscan.de uses FMLIST data). No scraping.                                       |
| Bundesnetzagentur transmitter data       | Available only to a closed user group (legitimate interest required), with no right to pass data on. Only the format descriptions are public.              |
| Wikidata for FM                          | No verified RDS PI property. P2144 is frequency in Hz and P4331 is an Irish school number, so AI answers about them are wrong.                             |
| Radio Data Center                        | Licensed data.                                                                                                                                             |
| GFZ Potsdam Kp                           | The official geomagnetic index, but it sends no CORS header, so a browser cannot read it. NOAA's Kp is used instead.                                       |
| Open national FM data elsewhere          | UK Ofcom (Open Government Licence), Austria RTR and Taiwan NCC publish open data. Austria may help for Alpine spillover; the others are not relevant here. |
| HFCC ([hfcc.org](https://new.hfcc.org/)) | Broadcasters' coordination data with power and antenna details. A possible future schedule source.                                                         |

### Planned

- **Ionosonde data** (KC2G, GIRO): measured MUF instead of an estimate. The KC2G API sends no CORS header, so it needs an adapter with a proxy or build-time fetch. The ionosphere port exists; only the heuristic adapter is implemented.
- **Reception logs**: your own, or community reports. See [calibration](./how-we-calculate.md#how-to-calibrate-it-yourself).

## Refreshing the data

```sh
vp run ingest
```

reads `wellenplan.ingest.ts`, downloads each source (raw files are cached in `data/raw/`) and writes `docs/public/data/<source-id>.json` (for example `eibi.json`) and `manifest.json`. An output is rewritten only when its content hash changes (raw bytes plus adapter version), so a weekly run with nothing new leaves no diff.

On GitHub, the `Pages` workflow runs this every Monday and on manual runs, commits the changed data and redeploys. Weather and solar data need no refresh: the browser fetches them live.

## Radio files

The radio tips and file formats come from the owner's radio and [H. J. Berndt's development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). See [Your radio](./your-radio.md) and the [ATS Mini section](/receivers/ats-mini-berndt/).
