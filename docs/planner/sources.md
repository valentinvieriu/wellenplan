---
title: Sources
---

<script setup>
import { data } from "./sources.data.ts";
</script>

# Sources {#page}

Where the Planner's data comes from, under which terms, and how it stays fresh.

| Data                     | Source                                                                   | Fetched                   |
| ------------------------ | ------------------------------------------------------------------------ | ------------------------- |
| Shortwave and mediumwave | [EiBi](#eibi) schedule                                                   | weekly, into static files |
| FM transmitters          | [German Wikipedia](#fm-transmitters-in-germany) and Bayerischer Rundfunk | weekly, BR by hand        |
| Weather, thunderstorms   | [Open-Meteo](#live-sources)                                              | live, in your browser     |
| Solar flux, Kp           | [NOAA](#live-sources)                                                    | live, in your browser     |
| What your radio received | your own [scans](#how-the-fm-lane-decides-what-to-show)                  | when you import them      |

## What is loaded now {#ingested-schedules}

<p v-if="!data.sources.length"><em>No ingested data yet. Run <code>vp run ingest</code> to create the manifest.</em></p>

<table v-if="data.sources.length">
  <thead>
    <tr><th>Source</th><th>Label or season</th><th>Last change</th><th>Entries</th><th>Licence</th></tr>
  </thead>
  <tbody>
    <tr v-for="s in data.sources" :key="s.id">
      <td><a v-if="s.url" :href="s.url">{{ s.name }}</a><span v-else>{{ s.name }}</span></td>
      <td>{{ s.label || "-" }}</td>
      <td>{{ s.fetched.slice(0, 10) }}</td>
      <td>{{ s.count.toLocaleString("en") }}</td>
      <td>{{ s.licence }}</td>
    </tr>
  </tbody>
</table>

The table is made from `docs/public/data/manifest.json`. The date moves only when the content changes, not at every weekly check.

## EiBi {#eibi}

[EiBi](http://www.eibispace.de/) by Eike Bierwirth lists the shortwave and mediumwave broadcasts of a season and is free to copy and distribute. Summer (A) starts on the last Sunday of March, winter (B) on the last Sunday of October. Wellenplan downloads two files from `http://www.eibispace.de/dx/`:

- `sked-<season>.csv`, for example `sked-b26.csv`: one line per broadcast ([how to read one](/learn/reading-a-schedule#schedule-line)).
- `README.TXT`: the codes for languages, countries and target areas, and the transmitter sites with coordinates.

The download happens before the site is built, because eibispace.de does not let other websites read its files from a browser (it sends no CORS headers). The season is the one in force today, UTC. If its file does not exist yet, the previous season is used.

The import turns day rules into weekdays and dates, and drops lines that nobody can hear as a broadcast: harmonics and spurious signals, entries for the other half of the season, and time signals or carriers without a programme. The log of the import prints how many lines were kept and dropped.

What is left is not all broadcasting. EiBi also lists aviation weather, coastal radio, navies, digital signals and jammers. The import marks them, from EiBi's own flag or, where a season leaves it out, from the station's name. The Planner hides them until you tick them under **Show**.

### How the transmitter site is found {#how-the-transmitter-site-is-found}

The score needs a distance, so every broadcast needs a site. The first rule that fits wins:

1. **Site code.** `t` with the country `ROU` is Tiganesti in Romania.
2. **Relay.** `/RUS-s` is site `s` in Russia. `/UZB` alone is that country's main site.
3. **The country's main site**, if the code is missing or unknown.
4. **The average position** of the country's known sites. The name then reads "(centroid of known sites)".
5. **No site.** The broadcast gets a flat score of 40.

Rules 3 and 4 are guesses, and the station's details say so.

## Weather and space weather {#live-sources}

Your browser fetches these when the Planner opens and when the place or the hours change.

| Source                                                | Provides                                                          | Terms                                                   |
| ----------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------- |
| [Open-Meteo](https://open-meteo.com/), DWD ICON model | hourly weather code, CAPE, lightning potential, rain, temperature | CC BY 4.0 with attribution, free for non-commercial use |
| [NOAA SWPC](https://www.swpc.noaa.gov/)               | solar flux (SFI) about daily, Kp every 3 hours                    | public domain                                           |

Rain and temperature do not affect the score. A request gives up after 8 seconds. If a source is down, the Planner works without it and says what is missing. To use other services, see [Swap the live adapters](../project/fork-and-adapt.md#swap-the-live-adapters).

The ionosphere is not measured but [estimated](./how-we-calculate.md#the-ionosphere-estimate).

## FM transmitters in Germany {#fm-transmitters-in-germany}

FM stations send around the clock, so there is a list of transmitters instead of a schedule. It has three parts:

- **Listed**: the German Wikipedia's [list of FM transmitters](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland), about 3,060 rows with frequency, programme, site, coordinates, power and polarisation. Wellenplan keeps the rows for Bavaria and those within 80 km of its bounding box.
- **Official**: the frequencies of Bayerischer Rundfunk from [its own tables](https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html), entered by hand in `regions/bavaria/fm.ts`.
- **Measured**: the scans you import. They stay in your browser.

::: info Licence of the FM file
`wikipedia-fm-de.json` is derived from Wikipedia and is licensed **CC BY-SA 4.0**. If you reuse it, keep the attribution in its `meta` and share it under the same terms. The code has its own licence.
:::

### Which FM stations are shown {#how-the-fm-lane-decides-what-to-show}

A transmitter is shown when your place is within its estimated reach:

| Power (ERP)             | Reach  |
| ----------------------- | ------ |
| 50 kW or more           | 180 km |
| 10 kW or more           | 140 km |
| 1 kW or more            | 80 km  |
| 0.1 kW or more          | 40 km  |
| less                    | 30 km  |
| unknown, official entry | 120 km |
| unknown, listed entry   | 30 km  |

The reach ignores hills and antenna directions, so some stations in the list will not be receivable, and a strong one from farther away may be.

- **A scan** counts within 30 km of the place where you made it. It joins the transmitter with the same name on that frequency, or else the strongest one there. If no transmitter is known, the station says so.
- **The name** comes from RDS first, then the official entry, then the list.
- **Two records less than 10 km apart** on one frequency (within 0.05 MHz) are the same transmitter. Programmes that share it are named together.
- **A weak transmitter** disappears when it would be drowned out: when its power divided by the distance squared is under a tenth of the strongest one on that frequency.
- **Nearby** means up to 30 km, **Regional** up to 80 km, **Distant** beyond. Power does not change that.

## Curated region data {#region-data}

`regions/bavaria/` also holds the amateur voice bands (80, 40 and 20 m), the weather teletype of the German weather service from Pinneberg, and the European band plan with 9 kHz mediumwave channels.

## Not used, and why {#not-used-and-why}

| Source                                | Reason                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| FMLIST, FMSCAN, fmdx.org, bandscan.de | Their terms ask for written permission before reuse.                            |
| Bundesnetzagentur transmitter data    | Only for a closed user group, and passing it on is forbidden.                   |
| Wikidata                              | No reliable property for RDS PI codes.                                          |
| Radio Data Center                     | Licensed data.                                                                  |
| GFZ Potsdam Kp                        | No CORS header, so a browser cannot read it. NOAA has the same index.           |
| KC2G and GIRO ionosondes              | Measured foF2 and MUF. No CORS header, so they need a download step or a proxy. |
| Austria RTR                           | Open FM data, not imported yet. It would help near the Alps.                    |
| [HFCC](https://new.hfcc.org/)         | Shortwave coordination data with power and antennas, not imported yet.          |

## Refreshing the data {#refreshing-the-data}

The published site refreshes itself: every Monday at 05:17 UTC a GitHub workflow downloads the EiBi and Wikipedia sources and redeploys if something changed. If a download fails, the site keeps its last data.

On a local copy, run:

```sh
vp run ingest
```

It reads `wellenplan.ingest.ts`, keeps the raw files in `data/raw/` and writes `docs/public/data/<source-id>.json` and `manifest.json`. Two options go after `--`, for example `vp run ingest -- --force`:

- `--offline` reads only the raw files already in `data/raw/`.
- `--force` rewrites every output even if nothing changed.

Otherwise a file is rewritten only when the raw data, the adapter's `version` or the resulting JSON has changed. If a source is unreachable, the run stops with an error and leaves `manifest.json` as it was. Sources before the failing one may already be written.

[Maintenance](../project/maintenance.md) has the recurring jobs, and [Fork and adapt](../project/fork-and-adapt.md) shows how to add a source.
