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
| Shortwave power, beams   | [HFCC](#hfcc) register                                                   | weekly, into static files |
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

- `sked-<season>.csv`, for example `sked-b26.csv`: one line per broadcast ([how to read one](/learn/finding-a-station#schedule-line)).
- `README.TXT`: the codes for languages, countries and target areas, and the transmitter sites with coordinates.

The download happens before the site is built, because eibispace.de does not let other websites read its files from a browser (it sends no CORS headers). The season is the one in force today, UTC. If its file does not exist yet, the previous season is used.

The import turns day rules into weekdays and dates. It skips malformed intervals with identical non-midnight start and end times. It keeps all-day services listed as 0000–2400 and transmissions that cross midnight. It also removes harmonics and spurious signals, entries for the other half of the season, and time signals or carriers without a programme.

What is left is not all broadcasting. EiBi also lists aviation weather, coastal radio, navies, digital signals and jammers. The import marks them, from EiBi's own flag or, where a season leaves it out, from the station's name. The Planner hides them until you tick them under **Show**.

### How the transmitter site is found {#how-the-transmitter-site-is-found}

The score needs a distance, so every broadcast needs a site. The first rule that fits wins:

1. **Site code.** `t` with the country `ROU` is Tiganesti in Romania.
2. **Relay.** `/RUS-s` is site `s` in Russia. `/UZB` alone is that country's main site.
3. **The country's main site**, if the code is missing or unknown.
4. **The average position** of the country's known sites. The name then reads "(centroid of known sites)".
5. **No site.** The broadcast gets a flat score of 40.

Rules 3 and 4 are guesses, and the station's details say so.

## HFCC {#hfcc}

EiBi does not list how strong a transmitter is. Most broadcasters register their transmissions with the [HFCC](https://new.hfcc.org/), the coordination conference for shortwave, and it publishes the register as [public data files](https://new.hfcc.org/data/). Wellenplan downloads the file of the season, for example `b26allx2.zip`, and takes the frequency, hours, site, power and antenna direction from it. The first rule that fits gives a broadcast its power:

1. **Same frequency and time, site within 150 km.** If EiBi's site is a guess, the same country is enough. A registration only applies during its UTC hours, on the weekdays and dates it covers. The start day counts for an interval crossing midnight. The longest overlap in hours wins, then the nearer site.
2. **Estimate from the site.** For a known site the lowest power registered within 30 km counts, even if it is for another frequency or time.
3. **Not in the register.** The [score](./how-we-calculate.md#transmitter-power) then treats it like a small station.

Only the first rule supplies an antenna direction. When equally good registrations for the same hours and dates disagree, the lower power counts and a disputed direction is left out. A change in the register updates the [score](./how-we-calculate.md#beam) and [globe](./using-the-planner.md#transmitter) together. The match is an estimate based on location, frequency and timing. It cannot confirm which programme is actually on air.

About half of the shortwave broadcasts get a power. Most of the others are in East Asia. Medium wave is not in the register.

HFCC calls the files public and marks its site "All Rights Reserved". It states no licence for reuse. Wellenplan publishes the matched power, direction and any timing restrictions with the broadcasts. The original file stays in the build cache.

## Ionosphere {#ionosphere}

The usual state of the ionosphere comes from the CCIR maps of foF2, which the ITU publishes with [Recommendation P.1239](https://www.itu.int/rec/R-REC-P.1239/en). They do not change, so nothing is downloaded: `src/domain/fof2-table.ts` holds the average around the globe for every 10 degrees of latitude, every second hour, every month, and a quiet and an active sun. That is 4,320 numbers, typically within 10 percent of the full maps. `node scripts/ionosphere-table.ts` makes the table from a copy of the coefficients in the [source code of prop.kc2g.com](https://github.com/arodland/prop). We found no licence terms for the coefficients themselves; the table is our own average.

## Coastlines and borders {#borders}

The globe in a station's details and the [map](./using-the-planner.md#views) use the outlines of [Natural Earth](https://www.naturalearthdata.com/), which are in the public domain. `node scripts/world-map.ts` writes them into two files:

- `src/ui/world.json`, 1:110m, for the globe.
- `src/ui/map.json`, 1:10m, for the map. It is exact to about 1 km around the region's default place and coarser further away, which keeps it small. The browser loads it with the first look at the map.

Neither needs a map service or tiles. Borders follow Natural Earth, which shows who controls an area; disputed ones and lines of control are dashed on the map.

## Links to other services {#links}

**Check** in a station's details opens free services. Wellenplan takes no data from them, and nothing is sent until you click.

| Service                                      | Why this one                                                                                                                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [KC2G path page](https://prop.kc2g.com/ptp/) | Takes both ends from the link and draws the highest and lowest usable frequency for the next 24 hours, from measured ionosondes. Your place goes along as a grid square such as `JN58`, about 110 by 150 km. |
| Public receivers near you                    | Open on the frequency in the link: you hear whether the station is on the air and reaches your area. The region names them (`webReceivers` in `regions/<name>/region.ts`).                                   |

The receivers for Bavaria are run by radio amateurs. On 23 December 2026, before 16:00 in Munich, four were compared on five stations: [Landshut](http://sdr.dl1rf.de:8073/) gave the strongest signals but blocks some ranges between the broadcast bands, about 7.5 to 9.4 MHz for example, [Fürstenfeldbruck](http://21897.proxy.kiwisdr.com/) is nearest and had the most room, Donauwörth was in between with half the places, and Kufstein was very quiet but has no lasting address. The [fork guide](../project/fork-and-adapt.md#web-receivers) shows how to find one for another region.

Compared the same day and not linked:

- [VOACAP Online](https://www.voacap.com/hf/) says the most about signal strength, but it opens empty: it ignores a path in the link. To use it, type in the two grid squares that the KC2G page shows. It calculates with monthly averages.
- [Proppy](https://soundbytes.asia/proppy/) uses the ITU's method and knows shortwave broadcasting. We found no link format for a single path.
- [DR2W](https://dr2w.de/) shows maps for amateur bands and whole continents only.
- [short-wave.info](https://www.short-wave.info/) lists who is on a frequency, which the Planner already does.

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

| Source                                | Reason                                                                                                                                                                                                                     |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FMLIST, FMSCAN, fmdx.org, bandscan.de | Their terms ask for written permission before reuse.                                                                                                                                                                       |
| Bundesnetzagentur transmitter data    | Only for a closed user group, and passing it on is forbidden.                                                                                                                                                              |
| Wikidata                              | No reliable property for RDS PI codes.                                                                                                                                                                                     |
| Radio Data Center                     | Licensed data.                                                                                                                                                                                                             |
| GFZ Potsdam Kp                        | No CORS header, so a browser cannot read it. NOAA has the same index.                                                                                                                                                      |
| KC2G and GIRO ionosondes              | Measured foF2 and MUF, the next step for the model. KC2G's contour maps can be read from a browser, its station list and path data cannot. No terms of use found; GIRO's data is reported as non-commercial (CC BY-NC-SA). |
| Austria RTR                           | Open FM data, not imported yet. It would help near the Alps.                                                                                                                                                               |

## Refreshing the data {#refreshing-the-data}

The published site refreshes itself: every Monday at 05:17 UTC a GitHub workflow downloads the EiBi, HFCC and Wikipedia sources and redeploys if something changed. If a download fails, the site keeps its last data.

On a local copy, run:

```sh
vp run ingest
```

It reads `wellenplan.ingest.ts`, keeps the raw files in `data/raw/` and writes `docs/public/data/<source-id>.json` and `manifest.json`. Two options go after `--`, for example `vp run ingest -- --force`:

- `--offline` reads only the raw files already in `data/raw/`.
- `--force` rewrites every output even if nothing changed.

Otherwise a file is rewritten only when the raw data, the adapter's `version` or the resulting JSON has changed. If a source is unreachable, the run stops with an error and leaves `manifest.json` as it was. Sources before the failing one may already be written.

[Maintenance](../project/maintenance.md) has the recurring jobs, and [Fork and adapt](../project/fork-and-adapt.md) shows how to add a source.
