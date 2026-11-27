# How we calculate

Every broadcast gets a score from 0 to 100 at each moment it is on air. The score is a simple sum of rules of thumb, each with a reason you can read in the detail view.

::: warning The code is the source of truth
This page describes the model in plain English. The exact numbers live in `src/domain/propagation.ts`, whose header comment lists every constant. If the two ever disagree, trust the code and fix this page.
:::

## Score and levels

The score starts at **50**. Rules add or subtract points. The result is rounded, clamped to 0 to 100 and turned into a level:

| Score      | Level    |
| ---------- | -------- |
| 65 or more | Likely   |
| 40 to 64   | Possible |
| Below 40   | Unlikely |

## Step 1: the path

From the transmitter site and your location we compute:

- the **great-circle distance** and bearing,
- the sun's elevation at **7 points** along the path,
- the **darkness share**: the fraction of those points where the sun is below -6 degrees,
- the **daylight share**: each point counts 1 if the sun is above the horizon, 0.5 if it is between -6 and 0 degrees (twilight), and 0 below that, averaged over the 7 points.

A broadcast with an unknown transmitter site gets a flat score of 40 (plus the irregular and heard-recently adjustments below).

## Step 2: long and medium wave (below 1,710 kHz)

| Rule                                            | Points              |
| ----------------------------------------------- | ------------------- |
| Groundwave: distance under 150 km               | +40                 |
| Daylight share above 0.5 (sky wave absorbed)    | -35                 |
| Otherwise, dark enough: sky wave up to 1,500 km | +25                 |
| Sky wave from 1,500 to 3,000 km                 | fades from +25 to 0 |
| Sky wave beyond 3,000 km                        | -15                 |

The night bonus is scaled by the darkness share, but never below 30 percent of its value (a twilight floor), so a path that is only partly dark still gets credit. The -15 beyond 3,000 km is not scaled. Space weather does not apply to LW/MW in this model.

## Step 3: shortwave (1,710 to 30,000 kHz)

### The ionosphere estimate

The critical frequency **foF2** follows the sun's elevation with a smooth curve from a night value of **3.0 MHz** (sun at -12 degrees or lower) to a day value of **7.5 MHz** (sun at +15 degrees or higher). It is scaled by the solar flux (SFI, default 100 if unavailable):

`foF2 = blend x (1 + 0.006 x (SFI - 70))`

The maximum usable frequency on the path is:

`MUF = foF2 x M, with M = 1 + 2.4 x sqrt(min(d, 4000) / 4000)`

with d in km. A short path (NVIS) gives about foF2, a 4,000 km path about 3.4 times foF2. The control point is the middle of the path for paths up to 4,000 km. For longer paths there are two control points, 2,000 km from each end, and the lower foF2 counts.

### Frequency against MUF

| Condition                                 | Points |
| ----------------------------------------- | ------ |
| Frequency above the MUF                   | -45    |
| Between 85 percent of the MUF and the MUF | -5     |
| At or below 85 percent of the MUF         | +15    |

### Other shortwave rules

| Rule                                                                                                              | Points                         |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| D-layer absorption: daylight share times 30 (below 7 MHz), 18 (below 10), 8 (below 15), 3 (above)                 | minus that                     |
| Skip zone: distance between 150 km and 600 x sqrt((f / foF2 at the midpoint)^2 - 1) km, when f is above that foF2 | -20                            |
| Distance beyond 1,000 km                                                                                          | -2.5 per 1,000 km, at most -25 |
| Groundwave under 80 km                                                                                            | +20                            |
| Kp 5 or higher, path reaches above 55 degrees latitude                                                            | -15                            |
| Kp 5 or higher, lower-latitude path                                                                               | -6                             |
| Kp 4                                                                                                              | -5                             |

Space weather only affects shortwave, and only through Kp and path latitude.

## Step 4: for every band

### Target area

Every broadcast carries one or more **region tags** for the audience it is aimed at: EiBi target codes (`Eu`, `CEu`, `ME`, `NAm`, ...) and ITU country codes (`D`, `ROU`, `CHN`, ...). Each known tag is turned into a map box. The listener counts as "inside" when the position falls within the box plus a margin of 5 degrees (regions) or 2 degrees (country boxes). **Any** matching tag is enough.

| Situation                                                   | Points |
| ----------------------------------------------------------- | ------ |
| Receiver inside the box of any tag                          | +15    |
| Global (`Glo`, `ALL`) or no tags                            | 0      |
| Known regions or countries, none includes you               | -8     |
| Only countries named, none includes you, path over 3,000 km | -10    |
| Only unknown tags, path over 3,000 km                       | -10    |
| Only unknown tags, shorter path                             | 0      |

The same tags drive the **"Beamed to my region"** filter: your region's `targetTags` in `regions/<name>/region.ts` (for Bavaria, tags such as `Eu`, `CEu`, `WEu` and `D`) list the tags that count as aimed at you. Broadcasts whose prediction carries a `target-match` reason are the ones that filter keeps.

### Local weather and flags

| Rule                                                           | Points |
| -------------------------------------------------------------- | ------ |
| Thunderstorm weather code or lightning potential: below 10 MHz | -15    |
| Same, 10 MHz and above                                         | -5     |
| CAPE above 1,000 J/kg (storms possible) and below 7 MHz        | -5     |
| Marked irregular, test or tentative                            | -10    |
| Reported heard within the last 12 months                       | +5     |

Weather is taken from the nearest forecast hour, up to 3 hours away. **Lightning potential** is the lightning potential index (LPI, J/kg) from DWD's ICON model: any value above 0 means lightning is likely and counts like a thunderstorm code, even when the weather code itself says something milder.

## Reason codes

Every reason in the detail view has a stable code, so filters and tests do not depend on the English text.

| Code                | Meaning                                                         |
| ------------------- | --------------------------------------------------------------- |
| `target-match`      | You are inside a region the broadcast is aimed at               |
| `target-elsewhere`  | The broadcast is aimed somewhere else                           |
| `below-muf`         | Frequency comfortably below the MUF                             |
| `near-muf`          | Frequency close to the MUF                                      |
| `above-muf`         | Frequency above the MUF                                         |
| `absorption`        | D-layer absorption in daylight (or none, when the path is dark) |
| `skip-zone`         | You are inside the skip zone                                    |
| `distance`          | Long path (shortwave) or too far for a mediumwave sky wave      |
| `groundwave`        | Close enough for the ground wave                                |
| `night-skywave`     | Mediumwave sky wave on a dark path                              |
| `day-absorption-mw` | Mediumwave sky wave absorbed in daylight                        |
| `space-weather`     | Elevated Kp                                                     |
| `thunderstorm`      | Thunderstorm code, lightning potential or high CAPE near you    |
| `irregular`         | Marked irregular, test or tentative                             |
| `heard-recently`    | Reported heard within the last 12 months                        |
| `site-unknown`      | No transmitter site, so the path cannot be judged               |

## The ionosphere port

The model above is the default adapter behind the `IonospherePort`. The app calls `prepare()` once per plan (location, time window, current conditions) and gets back a synchronous function that scores one path: transmitter, receiver, frequency, time, target tags, status. Scoring thousands of samples for the calendar therefore never waits on the network.

A future adapter could replace the foF2 curve with **measured foF2 from ionosondes**, for example Juliusruh (JR055) in Germany or Prague-Pruhonice (PQ052), via a service such as KC2G's API. That is not used yet: such services send no CORS headers, so it would need the scheduled workflow or a small proxy to fetch the data.

## Worked example

Radio Romania International on 6,000 kHz from Tiganesti (44.75 N, 26.08 E), aimed at Europe (`Eu`). Listener in Munich (48.137 N, 11.576 E), about 1,171 km away. Date 27 November 2026, solar flux 100, Kp 2. The numbers below come from running `predictPath` itself.

**At 20:00 UTC** the whole path is in darkness.

| Step          | Calculation                                                                                                           | Points |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | ------ |
| Start         |                                                                                                                       | 50     |
| foF2 at night | 3.0 x (1 + 0.006 x 30) = 3.54 MHz                                                                                     |        |
| MUF           | M = 1 + 2.4 x sqrt(1,171 / 4,000) = 2.30, so 3.54 x 2.30 = 8.1 MHz. 6.0 MHz is below 85 percent of that (6.9 MHz)     | +15    |
| D layer       | no daylight on the path                                                                                               | 0      |
| Skip zone     | 6.0 MHz is above foF2, so the limit is 600 x sqrt((6.0 / 3.54)^2 - 1) = about 820 km. The path is 1,171 km, beyond it | 0      |
| Distance      | 171 km over 1,000 km: -0.4, rounds away                                                                               | 0      |
| Target        | Munich is inside the Europe box                                                                                       | +15    |

Score **80**, **likely**.

**At 12:00 UTC** (a hypothetical, since this broadcast is not on air then) the path is in full daylight.

| Step      | Calculation                                                            | Points |
| --------- | ---------------------------------------------------------------------- | ------ |
| Start     |                                                                        | 50     |
| MUF       | foF2 = 7.5 x 1.18 = 8.85 MHz, so MUF = 20.3 MHz. 6 MHz is far below it | +15    |
| D layer   | full daylight, below 7 MHz                                             | -30    |
| Skip zone | 6 MHz is below foF2: does not apply                                    | 0      |
| Distance  | rounds to 0                                                            | 0      |
| Target    | Europe                                                                 | +15    |

Score **50**, **possible**. The absorption by the D layer pulls it down by 30 points, and nothing at 6 MHz can make up for it.

With a solar flux of 120 the MUF rises (9.0 MHz at night, 22.4 MHz at noon) but the scores stay 80 and 50: both are already on the same side of the thresholds.

## Activities: amateur bands and DWD weather RTTY

Amateur and utility signals have no schedule, so they are scored with the same rules but along a **typical path** instead of a real transmitter. The assumed paths from your location are about 800 km on 80 m (3,650 to 3,750 kHz) and on 40 m (7,100 to 7,200 kHz), and about 2,500 km on 20 m (14,150 to 14,350 kHz). They show activity, not a schedule.

DWD weather RTTY (Deutscher Wetterdienst, Pinneberg) on 4583, 7646 and 10100.8 kHz appears between the broadcast bands on the dial. It is scored using the real position of the transmitter.

## Stations that share a frequency

The model scores every broadcast on its own. It does not know that two stations are on the same channel at the same time. The planner only orders them:

- **By frequency** puts them side by side in one column, the one with the highest best score on the left.
- **On air now** and **Tune to** rank them by their score at the selected time.
- **Close call:** when the two strongest are both possible or likely and within **10 points** of each other, the planner says so instead of naming a winner. The language you hear settles it.

This is a display rule (`CLOSE_CALL` in `src/ui/dial.ts`), not part of the score.

## Limits

- **A rule of thumb**, not a propagation simulation. The constants are plausible, not fitted to data.
- **No transmitter power**, no antenna gain and no noise model. A strong and a weak transmitter at the same distance look the same.
- **Day and night dominate.** The model reacts mostly to where the sun is.
- **Absorption uses solar elevation only.** There is no solar X-ray flare or polar-cap absorption.
- **foF2 is a smooth curve** scaled by solar flux. It is not today's measured ionosphere (see [sources](./sources.md#not-used-yet)).
- **Kp acts only through a latitude penalty**, on shortwave paths.
- **Indoor noise** often decides, and the model cannot see it.
- **A whip antenna** hears less than a long wire.
- **Schedules change** during the season; broadcasters switch frequencies without notice.
- **Shared frequencies:** another station on the same channel may cover the one you want.
- A **guessed site** (see [sources](./sources.md#how-the-transmitter-site-is-found)) shifts the distance, sometimes by thousands of kilometres.

## How to calibrate it yourself

The model is a guess until you compare it with what you hear.

1. Sync the clock of your radio first (see [your radio](./your-radio.md)), then run an **ETM scan** in the evening on the bands you care about. Export `etm.txt` (Backlight 53 plus Freeze).
2. Note the date, time and location with each scan.
3. Open the planner for the same evening and time. List what it marked likely, possible and unlikely.
4. Compare. Strong signals that the tool called unlikely tell you a rule is too harsh. Silent channels marked likely tell you the opposite.
5. Repeat on a few evenings, ideally with different solar flux and Kp.

Patterns matter more than single misses. If you find constants that fit your place better, they are plain numbers in `propagation.ts`.
