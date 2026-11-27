# Sources

Everything the planner shows comes from a handful of public sources. This page lists them, what each one contributes and how the app gets it.

## Overview

| Source                | What it provides                                                            | URL                                                                                                | Terms                           | Changes                                           | How the app gets it                                                                            |
| --------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| EiBi schedule CSV     | All shortwave and mediumwave broadcasts of a season                         | [sked-b26.csv](http://www.eibispace.de/dx/sked-b26.csv)                                            | "Free to copy + distribute"     | Several times a month, new file each season (A/B) | Downloaded at build time by `scripts/fetch-eibi.ts`, converted to `docs/public/data/eibi.json` |
| EiBi README.TXT       | Language, country and target-area codes; transmitter sites with coordinates | [README.TXT](http://www.eibispace.de/dx/README.TXT)                                                | As above                        | With the schedule                                 | Same script, same JSON                                                                         |
| NOAA SWPC solar flux  | 10.7 cm solar flux (SFI)                                                    | [f107_cm_flux.json](https://services.swpc.noaa.gov/json/f107_cm_flux.json)                         | US government data, free to use | Daily                                             | Fetched in your browser when the planner opens                                                 |
| NOAA SWPC planetary K | Geomagnetic activity (Kp)                                                   | [noaa-planetary-k-index.json](https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json) | As above                        | Every 3 hours                                     | Fetched in your browser                                                                        |
| Open-Meteo            | Hourly weather code, CAPE and precipitation at your location                | [open-meteo.com](https://open-meteo.com/)                                                          | Free for non-commercial use     | Hourly                                            | Fetched in your browser                                                                        |
| Local FM list         | FM stations for Munich                                                      | Static file in the app                                                                             | The owner's own scan            | Rarely                                            | Bundled with the app                                                                           |

### Why the schedule is downloaded at build time

eibispace.de sends no CORS headers, so a browser cannot fetch it directly from another site. The build script downloads the files and publishes them as part of this site. Fresh schedule means a rebuild.

The NOAA and Open-Meteo services do allow browser access, so those are read live. If one is down, the planner still works and tells you what is missing.

## The EiBi CSV fields

The file is semicolon-separated and encoded in ISO-8859-1.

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

The full list of codes is in EiBi's README.TXT, and the app uses it to show readable names.

## How the transmitter site is found

The model needs the distance from transmitter to you, so each broadcast needs a site. In order:

1. **Explicit site code.** `t` in the remarks column, with country `ROU`, becomes `ROU-t`: Tiganesti.
2. **Host country.** A remark like `/RUS-s` means the broadcast is relayed from Russia, site `s`. A bare `/UZB` means a relay in that country.
3. **Country default.** If the station's country has only one or one main site, that one.
4. **Centroid fallback.** Otherwise a point near the middle of the country is used.

Steps 3 and 4 are guesses. They are marked as such in the data and in the detail view, and the model treats an unknown site cautiously (a neutral score of 40).

## Refreshing the data

```sh
vp run data
```

downloads the schedule and writes `docs/public/data/eibi.json`. The season is worked out from the date: **A** (summer) from the last Sunday of March, **B** (winter) from the last Sunday of October, so on 28 March 2027 the script switches from `sked-b26.csv` to `sked-a27.csv`. EiBi publishes the new file around the switch; until it appears, the script keeps using the previous season. `--season B26` forces one.

The JSON keeps a hash of the raw files, so when nothing changed on eibispace.de the script leaves `eibi.json` untouched (`--force` rebuilds anyway). `vp run data:offline` rebuilds from the copies in `data/raw/` without the network.

On GitHub, the `Pages` workflow runs this every Monday. It commits `eibi.json` only when EiBi changed, and only then rebuilds and redeploys the site. Weather and solar data need no refresh: the browser fetches them live.

## The owner's radio files

The local FM list comes from one ETM scan on an ATS Mini V4. Only 88.4 MHz (Bayern 2) was confirmed by RDS; the others are frequency matches, so treat names as hints. The radio tips on [your radio](./your-radio.md) come from the same notes and from [H. J. Berndt's development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html).

## Not used yet

- **HFCC** ([hfcc.org](https://new.hfcc.org/)): the broadcasters' own frequency coordination, with some power and antenna data. A good next step for filling in what EiBi lacks.
- **Real ionosonde data** such as GIRO or KC2G MUF maps. The model estimates the ionosphere; measurements would be better.
- **Reception logs**: your own logs, or community reports. See [calibration](./how-we-calculate.md#how-to-calibrate-it-yourself).
