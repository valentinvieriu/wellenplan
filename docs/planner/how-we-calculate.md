# How we calculate

The score ranks broadcasts to try on a scale from 0 to 100. A score of 80 does **not** mean an 80 percent chance of reception. Open **Details → Why this score** to see how the points add up for the time you chose.

The Planner samples each airing at the start of its visible interval, every half hour, at schedule and transmitter changes, and near the end. Each estimate applies until the next sample. Two consecutive entries for the same service can appear as one airing even when the beam changes.

::: warning The code is the source of truth
The numbers live in `src/domain/propagation.ts`. If this page and the code ever disagree, trust the code and fix the page.
:::

The model needs one schedule line, your place, the time, and three live values: [solar flux](/learn/day-night-and-the-sun#season-and-solar-cycle), [Kp](/learn/day-night-and-the-sun#geomagnetic-storms) and the local weather. A missing solar flux counts as 100. Without Kp or weather, their rules do not apply. The calculation has four steps:

1. **[The path](#step-1-the-path).** How far away is the transmitter, and where does the sun stand along the way?
2. **[Long and medium wave](#step-2-long-and-medium-wave-below-1-710-khz)**, below 1,710 kHz. Is the station close enough, or the path dark enough?
3. **[Shortwave](#step-3-shortwave-1-710-to-30-000-khz)**, 1,710 to 30,000 kHz. Can the ionosphere return this frequency, and how much gets lost?
4. **[Every band](#step-4-for-every-band).** Is the broadcast aimed at you, and does anything speak against it?

A broadcast uses step 2 or step 3, never both. FM is not scored: [that list](./sources.md#how-the-fm-lane-decides-what-to-show) goes by the distance and power of each mast.

## Score and levels {#score-and-levels}

| Score      | Level    |
| ---------- | -------- |
| 65 or more | Likely   |
| 40 to 64   | Possible |
| Below 40   | Unlikely |

With a known site the score starts at 50. Add the signed points, round the sum and keep it between 0 and 100.

![The same Romanian broadcast scored twice, starting at 50. At 20:00 UTC, plus 15 for being under the MUF and plus 15 for being aimed at Europe give 80, likely. At 12:00 UTC the D layer takes 21 away and leaves 59, possible.](./img/how-we-calculate-levels.svg)

_One broadcast, 6,000 kHz from Romania to Munich, in November. The MUF is the highest frequency the ionosphere still sends back; the D layer absorbs low frequencies by day. The numbers are worked out [below](#worked-example)._

A broadcast without a known transmitter site has no path to judge. It gets a flat **40**, changed only by the two flags in step 4: irregular, and heard recently.

## Step 1: the path {#step-1-the-path}

The model takes the shortest distance over the globe (the great circle) and the sun's elevation at **7 points** along the path, from the transmitter to you. The fourth point is the middle. Three averages over the 7 points go into the later steps:

| Value              | Each point counts                                                             |
| ------------------ | ----------------------------------------------------------------------------- |
| **Daylight share** | 1 with the sun above the horizon, 0.5 from −6 to 0 degrees (twilight), else 0 |
| **Darkness share** | 1 with the sun below −6 degrees, else 0                                       |
| **Sun height**     | `sin(elevation)^0.75` while the sun is up, else 0                             |

![Seven points from the transmitter to you with the sun at plus 20, 12, 6, 1, minus 4, 11 and 19 degrees. The averages are 0.64 for daylight, 0.29 for darkness and 0.14 for sun height.](./img/how-we-calculate-daynight.svg)

_An evening path: the transmitter still has sun, you are in the dark._

Sun height is 1 with the sun overhead and about 0.4 at a Bavarian winter noon. It drives the daytime absorption on shortwave.

## Step 2: long and medium wave (below 1,710 kHz) {#step-2-long-and-medium-wave-below-1-710-khz}

The [ground wave](/learn/day-night-and-the-sun#propagation) reaches nearby listeners day and night. Farther away only the sky wave is left, and the D layer absorbs it by day.

The ground wave has a reliable reach **R**:

- **Long wave**, below 300 kHz: 600 km.
- **Medium wave**: 300 km up to 531 kHz, then falling in a straight line to 150 km at 1,710 kHz. That gives 240 km at 1,000 kHz.

| Distance d                              | Points                                   |
| --------------------------------------- | ---------------------------------------- |
| Under R, day and night                  | +40                                      |
| From R, daylight share above 0.5        | 40 − 75 × (d − R) / R, but not below −35 |
| From R, otherwise: sky wave to 1,500 km | +25 × darkness share                     |
| Sky wave, 1,500 to 3,000 km             | falling from +25 to 0, × darkness share  |
| Sky wave beyond 3,000 km                | −15                                      |

Two details for the darker half of the day:

- The darkness share counts as at least 0.3, so a path in twilight still gets some credit. The −15 is not scaled.
- If the fading ground wave scores higher than the sky wave, it counts instead.

![Points against distance for a 1,000 kHz station. Both lines stay at plus 40 up to 240 km. The daylight path falls to minus 35 at 480 km. The dark path stays at plus 25 up to 1,500 km, reaches 0 at 3,000 km and is minus 15 beyond.](./img/how-we-calculate-lwmw.svg)

_1,000 kHz. By day the signal is gone at twice the reach R; in the dark it carries up to 3,000 km._

Examples: a longwave station on 225 kHz, 700 km away, gets 40 − 75 × 100 / 600 = **+28** at noon. A station on 1,000 kHz, 1,200 km away, gets **−35** at noon and **+25** on a November evening.

Kp and solar flux play no part on long and medium wave.

## Step 3: shortwave (1,710 to 30,000 kHz) {#step-3-shortwave-1-710-to-30-000-khz}

### The ionosphere estimate {#the-ionosphere-estimate}

**foF2** is the highest frequency the ionosphere returns straight down. It depends on the month, the hour, the latitude and the solar flux (SFI). The model reads it from the world maps of the ITU (Recommendation P.1239, the CCIR maps), the same ones that VOACAP uses. In Munich, in MHz, with an SFI of 100:

| Month    | 0 UTC | 6 UTC | 12 UTC | 18 UTC |
| -------- | ----: | ----: | -----: | -----: |
| January  |   3.0 |   3.5 |    7.5 |    3.9 |
| April    |   3.9 |   5.1 |    6.9 |    6.3 |
| July     |   4.3 |   5.0 |    5.7 |    5.7 |
| October  |   3.5 |   4.9 |    7.9 |    5.3 |
| December |   3.0 |   3.6 |    7.6 |    3.6 |

Winter days are high and winter nights low; in summer the evening stays open for hours. These are the usual values of a month, not today's. Wellenplan carries them as a [small table](./sources.md#ionosphere), and the solar flux moves them between a quiet and an active sun.

foF2 is taken at the middle of the path. Paths longer than 4,000 km use two points instead, 2,000 km from each end, and the lower value counts.

A signal that arrives at a flat angle is returned up to a higher frequency. This limit is the **MUF**, the maximum usable frequency:

`MUF = foF2 × hop × margin`

- **hop** describes one bounce off a layer 300 km up on a round Earth. It is 1 straight up, 1.3 at 500 km, 1.9 at 1,000 km, 2.4 at 1,500 km and 2.8 at 2,000 km. A ray leaving horizontally gives the largest factor, about 3.4 at 3,836 km. Longer paths use this maximum. The 4,000 km spacing above is still used for picking control points.
- **margin** is 1.15 by day, 1.25 at night and 1.2 in twilight, at the middle of the path. Signals get through somewhat above the plain MUF; these are the ITU's factors (Recommendation P.1240) between summer and winter.

### Frequency against MUF {#frequency-against-muf}

| Frequency                   | Points                            |
| --------------------------- | --------------------------------- |
| Up to 85 percent of the MUF | +15                               |
| From there to 120 percent   | falling in a line, −11 at the MUF |
| 120 percent and above       | −45                               |

![Two bars from 0 to 24 MHz. At 20:00 UTC the MUF is 7.9 MHz, at 12:00 UTC it is 18.5 MHz. A 6 MHz broadcast lies in the green part, plus 15, in both.](./img/how-we-calculate-muf.svg)

_6 MHz works day and night on this path of 1,171 km. 15 MHz only works by day._

It is a slope and not a step, because the MUF of a single day lies well above or below the usual one.

Above the MUF the same slope gives the points in both cases. There is no extra skip penalty.

- **Skip zone.** A longer hop could return the frequency. The model works backwards through the same hop geometry to estimate the first landing beyond you.
- **Above the limit for any hop.** Even a horizontal ray exceeds the estimated limit. The signal may pass through the ionosphere.

Example: a 6 MHz transmitter 500 km away, on a November night. The MUF of this short path is 5.0 MHz, so the broadcast loses **45**. The signal first comes down about 750 km from the transmitter.

::: details Checked against measurements, once
On 23 December 2026 the model was compared with two sources. The old model was a curve that followed only the height of the sun.

| Compared with                                            | Old model, typical error | This model |
| -------------------------------------------------------- | -----------------------: | ---------: |
| foF2 at 21 ionosondes around the world, from six months  |               41 percent | 24 percent |
| MUF on 8 paths to Central Europe for 24 hours, from KC2G |               33 percent | 16 percent |

The old model was 24 percent too high on these paths, and nearly double at 500 km. The second row leaves out the margin. KC2G's own maps were running on data several hours old that day.
:::

### Daytime absorption {#daytime-absorption}

By day the D layer absorbs low frequencies most, and more when the sun is high:

`absorption = k × min(1, sun height × slant)`

| Frequency        | k   |
| ---------------- | --- |
| Below 4 MHz      | 45  |
| 4 to below 7     | 30  |
| 7 to below 10    | 18  |
| 10 to below 15   | 8   |
| 15 MHz and above | 3   |

`slant = 1 + min(d, 2000) / 2000`, because a long hop crosses the layer at a flat angle: 1.2 at 400 km, 2 from 2,000 km. The result is rounded and subtracted. This is why a 49 m station from the region is often there on a winter day and hard to hear at a summer noon.

### Transmitter power {#transmitter-power}

An open path is not enough: the signal must also be strong enough to stand out of the noise. The power comes from the [HFCC register](./sources.md#hfcc).

| Registered power    | Points |
| ------------------- | ------ |
| 100 kW or more      | 0      |
| 20 to 99 kW         | −10    |
| Under 20 kW         | −25    |
| Not in the register | −25    |

These are classes, because small stations register their power loosely: a transmitter of 0.4 kW appears as 4. The step is large on purpose. 1 kW arrives 24 dB weaker than 250 kW, which can be the whole distance between a clear station and an empty channel. So a small station farther than 30 km away is **possible** at best.

The [register match](./sources.md#hfcc) can change during an airing. **Est.** means the model used the lowest power registered near the transmitter site. **Power unknown** means the model applied the small-station penalty. This can underrate a strong station such as the Voice of Korea. If no register was loaded at all, this rule is omitted.

::: details Checked on a radio, once
On 23 December 2026, shortly after 14:00 in Munich, an ATS Mini with a 1 m rod at a window measured 24 channels that the model without this rule called likely. Three had an SNR above 0: 9570 kHz from Romania, 15270 and 15350 kHz from Turkey, all with 100 kW or more. The 20 small stations among the rest read the same as empty channels. With the rule, four of the 24 stay likely: those three, and 11640 kHz from Kashgar, which was silent. The [skip zone](#frequency-against-muf) and the [beam](#beam) explain the silent strong stations: 15120, 15170 and 15460 kHz from Romania, 300 kW each, are now unlikely. The radio was connected to a laptop by USB, which adds noise, so on battery some small stations may come through.
:::

### Other shortwave rules {#other-shortwave-rules}

| Rule                     | Points                                              |
| ------------------------ | --------------------------------------------------- |
| Distance beyond 1,000 km | −2.5 per 1,000 km, at most −25                      |
| Ground wave, under 30 km | +20                                                 |
| Kp 5 or more             | −15 if the path passes 55 degrees latitude, else −6 |
| Kp from 4 to below 5     | −5                                                  |

The latitude rule looks at the 7 points. One beyond 55 degrees north or south is enough.

## Step 4: for every band {#step-4-for-every-band}

### Beam {#beam}

Shortwave broadcasters aim their antennas. Where the [HFCC register](./sources.md#hfcc) gives a direction, the angle between it and the direction to you counts:

| You are                                    | Points |
| ------------------------------------------ | ------ |
| Within 25 degrees of the beam's centre     | +15    |
| 25 to 60 degrees off: it passes beside you | −8     |
| Farther off: it points away from you       | −20    |

The limits stand for a common curtain antenna; the register does not say how wide a beam is. The beam replaces the target area below. The target area still counts for stations without a registered direction, for those that send in all directions, and on long and medium wave.

Example: the Voice of Turkey sends from Emirler with 250 kW. On 15350 kHz the beam goes to 300 degrees, 7 degrees off Munich: **+15**. On 15390 kHz it goes to 95 degrees, for South Asia: **−20**. On the radio the first read an SNR of 16 to 22, the second 5 to 8.

### Target area {#target-area}

The schedule says which region a broadcast is aimed at: EiBi target codes such as `Eu`, `ME` or `NAm`, and ITU country codes such as `D` or `ROU`. Each known code is a box on the map. You are inside with a margin of 5 degrees around a region and 2 degrees around a country. One matching code is enough.

| Situation                                          | Points |
| -------------------------------------------------- | ------ |
| You are inside                                     | +15    |
| `Glo`, `ALL` or no code                            | 0      |
| You are outside every known region and country     | −8     |
| The same, only countries named, path over 3,000 km | −10    |
| Only unknown codes, path over 3,000 km             | −10    |
| Only unknown codes, shorter path                   | 0      |

Example: the box of `Eu` spans 30 to 72 degrees north and 12 west to 50 east. Munich is inside. A broadcast for `ROU` only is domestic, so in Munich it loses 8.

Only the named audience counts. Grouping Romania under Europe for browsing does not make the entire continent a target.

The **Only beamed here** filter uses the beam or target verdict at the selected time. Outside the airing it uses the best sample. If the model has no verdict, the filter checks the region's `targetTags` in `regions/<name>/region.ts`.

### Local weather and flags {#local-weather-and-flags}

| Rule                                    | Points |
| --------------------------------------- | ------ |
| Thunderstorm near you, below 10 MHz     | −15    |
| Thunderstorm near you, 10 MHz and above | −5     |
| Storms possible, below 7 MHz            | −5     |
| Marked irregular, test or tentative     | −10    |
| Reported heard in the last 12 months    | +5     |

- Only one of the three thunderstorm rules applies at a time.
- **Thunderstorm**: weather code 95 to 99, or a lightning potential above 0 in the forecast.
- **Storms possible**: CAPE, the energy available for storms, above 1,000 J/kg.
- The weather comes from the nearest forecast hour, at most 3 hours away. It applies to long and medium wave too.
- **Reported heard** compares months: the month of the last report may lie 0 to 12 months back.

## Worked example {#worked-example}

Radio Romania International on 6,000 kHz from Tiganesti to Munich, aimed at `Eu`. The distance is 1,171 km, the date 27 November 2026, the solar flux 100 and Kp 2.

| Step       | 20:00 UTC, path dark              | 12:00 UTC, sun about 19 degrees high |
| ---------- | --------------------------------- | ------------------------------------ |
| Start      | 50                                | 50                                   |
| foF2       | 3.10 MHz                          | 7.87 MHz                             |
| MUF        | 3.10 × 2.05 × 1.25 = 7.9: **+15** | 7.87 × 2.05 × 1.15 = 18.5: **+15**   |
| Absorption | no sun on the path: **0**         | 30 × 0.44 × 1.59 = 20.7: **−21**     |
| Distance   | 0.4, rounds to **0**              | **0**                                |
| Power      | 300 kW: **0**                     | **0**                                |
| Target     | Munich is inside `Eu`: **+15**    | **+15**                              |
| Score      | **80, likely**                    | **59, possible**                     |

The factor 2.05 is the hop of 1,171 km, and 1.59 is the slant. The beam of this example is taken as unknown, so the target area counts. On 21 June at 12:00 UTC the sun height is 0.91. Times the slant that is more than 1, so the D layer takes the full 30 and the score is **50**. With a solar flux of 120 the MUF rises to 8.9 and 21.3 MHz, and the levels stay the same.

## Reason codes {#reason-codes}

Each reason has a fixed code for filters and tests.

| Code                | Meaning                                                                 |
| ------------------- | ----------------------------------------------------------------------- |
| `below-muf`         | Frequency at or below 85 percent of the MUF                             |
| `near-muf`          | Frequency between 85 percent and the MUF                                |
| `above-muf`         | Frequency above the MUF, and no longer hop returns it either            |
| `absorption`        | D-layer absorption, or 0 points when more than half of the path is dark |
| `skip-zone`         | Frequency above the MUF; a longer hop returns it beyond you             |
| `distance`          | Long shortwave path, or too far for a LW/MW sky or ground wave at night |
| `groundwave`        | The ground wave reaches you, in full or fading                          |
| `night-skywave`     | LW/MW sky wave in the dark                                              |
| `day-absorption-mw` | LW/MW by day, beyond the ground wave                                    |
| `space-weather`     | Kp of 4 or more                                                         |
| `target-match`      | The beam points at you, or you are inside the target area               |
| `target-elsewhere`  | The beam or the target area lies somewhere else                         |
| `thunderstorm`      | Thunderstorm, lightning potential or high CAPE                          |
| `irregular`         | Marked irregular, test or tentative                                     |
| `heard-recently`    | Reported heard in the last 12 months                                    |
| `power`             | Transmitter power on shortwave, or 0 points for 100 kW and more         |
| `site-unknown`      | No transmitter site, flat score of 40                                   |

## Activities: amateur bands and DWD weather RTTY {#activities-amateur-bands-and-dwd-weather-rtty}

Amateur radio has no schedule. The Planner scores a typical path instead, from your place towards the north-east (45 degrees), with no target and no flags:

| Band | Shown at             | Scored at  | Path     |
| ---- | -------------------- | ---------- | -------- |
| 80 m | 3,650 to 3,750 kHz   | 3,700 kHz  | 800 km   |
| 40 m | 7,100 to 7,200 kHz   | 7,150 kHz  | 800 km   |
| 20 m | 14,150 to 14,350 kHz | 14,250 kHz | 2,500 km |

The weather teletype of the German weather service (DWD) on 4583, 7646 and 10100.8 kHz is scored from its real site, Pinneberg.

## Stations that share a frequency {#stations-that-share-a-frequency}

Each broadcast gets its own score. The list and Details flag competing signals only when they are **possible** or **likely** at the selected time. They include signals hidden by filters, even digital noise, and group relays with the same station and language. When the two strongest are both possible or likely and at most **10 points** apart, the Planner says **close call** (`CLOSE_CALL` in `src/ui/dial.ts`). This warning leaves the scores unchanged.

## The antenna's size {#antenna-size}

The **Antenna** section in the [details of a station](./using-the-planner.md#antenna) says how long to make your antenna for one frequency. It does not change the score. The rules are in `src/domain/antenna.ts`.

Two lengths matter for each design:

| Design             | Tuned size                     | Probe limit                              |
| ------------------ | ------------------------------ | ---------------------------------------- |
| Rod or wire        | `71.5 / MHz` m, a quarter wave | `30 / MHz` m, a tenth of the wave        |
| Dipole, tip to tip | `143 / MHz` m, a half wave     | `60 / MHz` m, a tenth of the wave a side |

Below the probe limit the antenna only senses the field like a small capacitor ([short antennas](/learn/antennas/design-rules#short-antennas)). Examples:

| Frequency | Rod tuned | Rod probe limit | Dipole tuned |
| --------: | --------: | --------------: | -----------: |
|  87.5 MHz |     82 cm |           34 cm |       163 cm |
|    98 MHz |     73 cm |           31 cm |       146 cm |
|   108 MHz |     66 cm |           28 cm |       132 cm |
|  6100 kHz |    11.7 m |           4.9 m |       23.4 m |

The advice depends on the full size of your antenna and on the radio's socket. The receiver profile names the socket (`antennaInput`); the **Socket** setting tries the other kind.

| Antenna and socket                           | Full size                               | Advice                                                   |
| -------------------------------------------- | --------------------------------------- | -------------------------------------------------------- |
| Any                                          | below the probe limit                   | Full size. More length is more signal.                   |
| Rod or wire, high-impedance socket           | up to a fifth of the wave, `60 / MHz` m | Full size.                                               |
| Rod or wire, high-impedance socket           | longer                                  | Start at full size, then compare shorter lengths by SNR. |
| Rod or wire on a matched socket, or a dipole | below 97 percent of the tuned size      | Full size.                                               |
| Rod or wire on a matched socket, or a dipole | 97 percent or more                      | The tuned size.                                          |

A dipole keeps its tuned size on any socket, because it matches its cable at the antenna's end.

### Why a high-impedance socket has no best length {#high-impedance}

On such a socket the signal peaks where the antenna, the radio's input circuit and the ground side work together. The ground side is the radio's case, your hand and any cable plugged in. A simulated 5 mm rod at 94.5 MHz (`vp run antenna`) has its best length anywhere from 48 cm to more than 2 m:

| Ground side                     | Input                               |      Best length |
| ------------------------------- | ----------------------------------- | ---------------: |
| Ideal ground                    | 25, 10 or 5 pF                      | 85, 97 or 110 cm |
| Ideal ground                    | chip reference, 18 pF and 180 nH    |            65 cm |
| Ideal ground                    | ATS Mini V1 to V3, 18 pF and 150 nH |            71 cm |
| Ideal ground with 100 ohms loss | 25 pF                               |            90 cm |
| Ideal ground with 100 ohms loss | ATS Mini V1 to V3                   |         past 2 m |
| The radio alone, 10 cm          | 25 pF or ATS Mini V1 to V3          |           140 cm |
| A 1 m cable                     | 25 pF                               |            60 cm |
| A 1 m cable                     | ATS Mini V1 to V3                   |            48 cm |

Up to its best length, a longer rod is better. The one exception is the ATS Mini input on a lossy ground: there the signal rises to 78 cm, dips, and rises again past 2 m. The values of the V4 are not published.

The Planner's limit for "longer is better" is a fifth of the wave, 63 cm at 94.5 MHz. Without a cable on the radio it holds from 87.5 to 108 MHz, with one exception: 0.17 of the wave for the chip's reference input at 108 MHz. With a 1 m cable plugged in, cable and rod resonate together and a shorter rod can win, down to 0.10 of the wave, 28 cm, for the ATS Mini input at 108 MHz. From about 0.6 of the wave a rod or wire has gaps in some directions.

### The level curve {#level-curve}

Where the antenna has a tuned size, the section draws the calculated level against the length, in dB below the tuned size. It is the share of the power that reaches a matched receiver:

`level = 10 × log10(4 × R × R0 / ((R + R0)² + X²))`

With `G = (π / 2) × size / tuned size`:

- **R**, the antenna's resistance, is `20 × G²` below `π / 4`, `24.7 × G^2.5` up to `π / 2` and `11.14 × G^4.17` above. **R0** is R at the tuned size.
- **X**, its reactance, is `−120 × (ln(arm length / radius) − 1) / tan(G)`. The radius is 2.5 mm for a rod or dipole and 0.5 mm for a wire. The arm is taken at its tuned length.

Being 10 percent off costs 1 to 2 dB for a rod and up to 3 dB for a thin wire. A 50 cm rod at 98 MHz on a matched socket is about 11 dB down. The curve ends at 1.6 times the tuned size, where the formulas stop being valid, and the chart shows it down to −15 dB. The simulation agrees within 0.7 dB for a rod up to 121 cm at 94.5 MHz and within 1.2 dB for a wire.

All this describes a thin, straight antenna over a large ground. To find the best length on your radio, tune a weak, steady station and note the SNR every 5 cm, with the radio in your hand and alone on a table.

The constants are `QUARTER_WAVE_CM_KHZ`, `PROBE_CM_KHZ`, `LONGER_BETTER_CM_KHZ` and `TUNED_TOLERANCE`.

## Limits {#limits}

- The points are plausible rules of thumb. They were compared with a radio only [on one winter afternoon](#transmitter-power), never at night or in summer.
- Transmitter power counts in three classes, on shortwave only. There is no antenna gain and no noise in the score.
- foF2 is the usual value for the month, not today's ionosphere. A single day is often 15 percent higher or lower.
- Only the F2 layer returns shortwave here. The E layer, which carries short paths by day and suddenly opens the high bands in summer (sporadic E), is missing.
- Solar flares and polar-cap absorption are missing.
- Solar flux and Kp are today's values for every hour of the plan.
- A [guessed transmitter site](./sources.md#how-the-transmitter-site-is-found) can shift the distance by thousands of kilometres.

## How to calibrate it yourself {#how-to-calibrate-it-yourself}

1. Set the radio's clock, so that the scan carries the right time.
2. Run an [ETM scan](/receivers/ats-mini-berndt/scanning#etm) on the bands you care about, once around midday and once in the evening.
3. Note the date, time and place, and [export the scan](/receivers/ats-mini-berndt/quick-start#export).
4. Set the Planner to the same time and list what it calls likely, possible and unlikely.
5. Compare. A strong signal marked unlikely means a rule is too harsh. A silent channel marked likely means the opposite.
6. Repeat on several days before you change anything. Patterns count, single misses do not.

With a connected radio, the Planner's [band check](./using-the-planner.md#radio-check) does a quick version of this.

The constants are plain numbers in `src/domain/propagation.ts`. Change them there and update this page in the same change.

## Another ionosphere model {#the-ionosphere-port}

The rules above are the default adapter behind `IonospherePort`; `src/domain/ionosphere.ts` holds foF2 and the geometry of a hop. The app calls `prepare()` once per plan with the place, the window and the conditions. It returns a function that scores one path without touching the network. An adapter with measured foF2 values would fit there ([why it is not used yet](./sources.md#not-used-and-why)).

## Sources {#sources}

- ITU-R [P.1239](https://www.itu.int/rec/R-REC-P.1239/en): the maps of foF2. ITU-R [P.1240](https://www.itu.int/rec/R-REC-P.1240/en): the margin above the plain MUF.
- C. A. Balanis, _Antenna Theory_, chapter 4: the resistance and reactance of a thin dipole.
- Silicon Labs, [AN383](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf), figure 29: the reference input for a whip.
- ATS Mini project, [hardware discussion 73](https://github.com/esp32-si4732/ats-mini/discussions/73): the FM input of the V1 to V3.
- `scripts/antenna-check.ts` and `scripts/lib/antenna-sim.ts`: the thin-wire simulation (method of moments).
- [Day, night and the sun](/learn/day-night-and-the-sun): the radio background and its sources.
