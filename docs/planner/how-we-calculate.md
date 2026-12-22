# How we calculate

Every broadcast gets a score from 0 to 100 at each moment it is on air (the Planner scores it every 30 minutes). The score is a simple sum of rules of thumb, each with a reason you can read in the detail view.

::: warning The code is the source of truth
This page describes the model in plain English. The exact numbers live in `src/domain/propagation.ts`, whose header comment lists every constant. If the two ever disagree, trust the code and fix this page.
:::

## In short {#short}

**What goes in.** One line of a schedule (frequency, time on air, transmitter site, the region it is aimed at, a flag if it is irregular), your place, the time, and three live values: the solar flux, the Kp index and the local weather. Any of them can be missing: a missing solar flux counts as 100, and without Kp or weather those rules do not apply. For the radio terms, see [Radio basics](../learn/radio-basics.md).

**What comes out.** A score from 0 to 100, a level (likely, possible or unlikely) and a list of reasons. Each reason has a stable code, the points it added or took away, and a sentence.

**The four steps.**

1. **The path.** Measure the distance from the transmitter to you and where the sun is along the way.
2. **Long and medium wave** (below 1,710 kHz). Close stations arrive over the ground, day and night. Far ones arrive only after dark, when the ionosphere bounces them back.
3. **Shortwave** (1,710 to 30,000 kHz). Estimate the highest frequency the ionosphere can bounce back on this path (the MUF), then subtract for daytime absorption, the skip zone, a long distance and a geomagnetic storm.
4. **Every band.** Add or subtract for the target area, thunderstorms near you, irregular broadcasts and recent reports of reception.

![Four columns. Left: four inputs, the schedule line, your place, the time and live data (solar flux, Kp, weather). Middle: the four steps, with steps 2 and 3 grouped as one of the two depending on the frequency. Right: the score from 0 to 100, the level with its limits 65 and 40, and the reason codes with their points.](./img/how-we-calculate-pipeline.svg)

_Everything on the left goes through the steps in the middle and comes out as the three things on the right. Illustration._

The rest of this page goes through the steps in order. Each one starts with why it exists, gives the rule, and ends with an example.

## Score and levels {#score-and-levels}

A single number can be sorted and filtered, while the list of reasons says what moved it. The score starts at **50**. Rules add or subtract points. The result is rounded, clamped to 0 to 100 and turned into a level:

| Score      | Level    |
| ---------- | -------- |
| 65 or more | Likely   |
| 40 to 64   | Possible |
| Below 40   | Unlikely |

![A bar from 0 to 100 split at 40 and 65 into unlikely in red, possible in yellow and likely in green. Marks above the bar: site unknown scores 40, every other score starts at 50. Blue arrows below the bar: 50 for a June noon, 59 for a November noon and 80 for a November evening, all for the same Romanian broadcast.](./img/how-we-calculate-levels.svg)

_Three scores for one broadcast, and where the levels begin. A broadcast with an unknown site starts at 40, which is "possible". Illustration._

Example: the worked example at the end of this page scores 80 at 20:00 UTC (likely), 59 at noon (possible) and 50 at noon in June (possible, at the low end).

## Step 1: the path {#step-1-the-path}

The sun decides almost everything later on: it controls the ionosphere, and it tells us whether the signal travels by day or by night. So the model first looks at the whole path, not only at the two ends. From the transmitter site and your location we compute:

- the **great-circle distance** and bearing,
- the sun's elevation at **7 points** along the path (the first is the transmitter, the fourth the midpoint, the last is you),
- the **darkness share**: the fraction of those points where the sun is below -6 degrees,
- the **daylight share**: each point counts 1 if the sun is above the horizon, 0.5 if it is between -6 and 0 degrees (twilight), and 0 below that, averaged over the 7 points,
- the **sun height**: each point counts `sin(elevation)^0.75` while the sun is up (1 with the sun overhead, about 0.4 at a Bavarian winter noon, 0 at sunrise and below the horizon), averaged over the 7 points. It drives shortwave absorption (step 3).

![Two rows of seven dots from a transmitter at the left to you at the right, labelled with the sun's elevation. Path A: plus 20, 12, 6 and 1 degrees (yellow, sun up), minus 4 (ring, twilight), minus 11 and minus 19 (blue, dark). Its daylight share is 0.64, its darkness share 0.29 and its sun height 0.14. Path B: minus 2 (ring) and then minus 9 to minus 40 (blue). Its daylight share is 0.07, its darkness share 0.86 and its sun height 0.](./img/how-we-calculate-daynight.svg)

_Seven points along each path give three shares: daylight, darkness and sun height. The elevations are made up; the shares are computed with the rules above. Illustration._

A broadcast with an unknown transmitter site gets a flat score of 40 (plus the irregular and heard-recently adjustments in step 4). Nothing else is judged, because without a site there is no path.

Example: Radio Romania International from Tiganesti to Munich is 1,171 km. On 27 November at 20:00 UTC the sun is between -55 and -45 degrees at all 7 points: darkness share 1, daylight share 0, sun height 0. At 12:00 UTC it is about 19 degrees high everywhere: darkness share 0, daylight share 1, sun height 0.44.

## Step 2: long and medium wave (below 1,710 kHz) {#step-2-long-and-medium-wave-below-1-710-khz}

Long and medium waves follow the ground for a while and are not absorbed there, so a close station is heard day and night. Far away, only the sky wave is left. It is absorbed by day and reflected after dark. So the question is: is it close enough, or dark enough? (See [propagation](/learn/day-night-and-the-sun#propagation) for the ground wave and the sky wave.)

The ground wave carries further at lower frequencies. Its reliable reach **R** is **600 km on LW** (below 300 kHz). On MW it is **300 km at 531 kHz** (and lower frequencies down to 300 kHz), falling in a straight line to **150 km at 1,710 kHz** (about 240 km at 1,000 kHz).

| Rule                                                            | Points                                 |
| --------------------------------------------------------------- | -------------------------------------- |
| Ground wave: distance under R                                   | +40                                    |
| Ground wave fading: distance from R to 2R                       | 40 - 75 x (d - R) / R, +40 down to -35 |
| Daylight share above 0.5, beyond R: the fading ground wave      | as above, at least -35                 |
| Otherwise (daylight share 0.5 or less): sky wave up to 1,500 km | +25                                    |
| Sky wave from 1,500 to 3,000 km                                 | fades from +25 to 0                    |
| Sky wave beyond 3,000 km                                        | -15                                    |

By day, beyond R only the fading ground wave is left; at 2R and beyond that is -35 (the sky wave is absorbed). When the daylight share is 0.5 or less, the planner takes the sky wave, unless the fading ground wave scores higher. The sky wave bonus is scaled by the darkness share, but never below 30 percent of its value (a twilight floor), so a path that is only partly dark still gets credit. The -15 beyond 3,000 km is not scaled. Space weather does not apply to LW/MW in this model.

![A chart of score points against distance on a logarithmic axis for a 1,000 kHz station. A yellow line for a daylit path stays at plus 40 until 240 km, falls to minus 35 at 480 km and stays there. A blue line for a fully dark path follows it down to plus 25, stays at plus 25 until 1,500 km, falls to 0 at 3,000 km and drops to minus 15 beyond.](./img/how-we-calculate-lwmw.svg)

_By day the signal is gone beyond twice the ground-wave reach. In the dark the sky wave takes over and carries up to 3,000 km. Illustration, drawn from the rule table above._

Example: a longwave station on 225 kHz 700 km away at noon gets 40 - 75 x 100 / 600 = **+28** from the ground wave. A mediumwave station on 1,000 kHz at the same distance is past 2R (480 km) and gets **-35**. The same 1,000 kHz station 1,200 km away gets -35 at noon and **+25** at 20:00 UTC in late November, because the whole path is dark.

## Step 3: shortwave (1,710 to 30,000 kHz) {#step-3-shortwave-1-710-to-30-000-khz}

Shortwave goes far only when the ionosphere bounces it back, and what it can bounce depends on the sun. So the model first estimates how high a frequency the layer can bounce on this path, then charges for the ways the signal gets weaker on the way.

### The ionosphere estimate {#the-ionosphere-estimate}

The critical frequency **foF2** (the highest frequency the F2 layer can reflect straight up, in MHz) follows the sun's elevation with a smooth S-shaped curve from a night value of **3.0 MHz** (sun at -12 degrees or lower) to a day value of **7.5 MHz** (sun at +15 degrees or higher). It is scaled by the solar flux (SFI, default 100 if unavailable). The SFI is today's value, used for every hour of the plan:

`foF2 = blend x (1 + 0.006 x (SFI - 70))`

The maximum usable frequency on the path is:

`MUF = foF2 x M, with M = 1 + 2.4 x sqrt(min(d, 4000) / 4000)`

with d in km. A short path (NVIS) gives about foF2, a 4,000 km path about 3.4 times foF2. The control point is the middle of the path for paths up to 4,000 km. For longer paths there are two control points, 2,000 km from each end, and the lower foF2 counts. The skip zone rule below always reads foF2 at the midpoint.

Example: at 20:00 UTC the midpoint of the Tiganesti to Munich path is in deep night, so foF2 = 3.0 x (1 + 0.006 x 30) = 3.54 MHz. The path is 1,171 km, so M = 1 + 2.4 x sqrt(1,171 / 4,000) = 2.30 and the MUF is 3.54 x 2.30 = 8.1 MHz.

### Frequency against MUF {#frequency-against-muf}

A signal above the MUF goes through the layer and out into space. The MUF is only an estimate, so frequencies within 15 percent below it count as marginal.

| Condition                                 | Points |
| ----------------------------------------- | ------ |
| Frequency above the MUF                   | -45    |
| Between 85 percent of the MUF and the MUF | -5     |
| At or below 85 percent of the MUF         | +15    |

![Two horizontal bars on a frequency axis from 0 to 24 MHz. Night at 20:00 UTC: green plus 15 up to 6.9 MHz, a short yellow minus 5 up to the MUF of 8.1 MHz, red minus 45 above. Noon: green up to 17.3 MHz, yellow up to the MUF of 20.3 MHz, red above. A white triangle marks 6.0 MHz on both bars, inside the green part each time.](./img/how-we-calculate-muf.svg)

_The same 6 MHz broadcast on the same path. At night the MUF is low, so 6 MHz is only 74 percent of it. At noon the MUF is far above. Both are in the green zone. Illustration, with the MUFs computed by the model._

Example: 6.0 MHz at night against a MUF of 8.1 MHz. 85 percent of the MUF is 6.9 MHz, so 6.0 MHz is comfortably below: **+15**. A 21,500 kHz broadcast on the same path is far above the night MUF: **-45**.

### Other shortwave rules {#other-shortwave-rules}

| Rule                                                                                                              | Points                         |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| D-layer absorption: k x min(1, sun height x slant), see below                                                     | minus that                     |
| Skip zone: distance between 150 km and 600 x sqrt((f / foF2 at the midpoint)^2 - 1) km, when f is above that foF2 | -20                            |
| Distance beyond 1,000 km                                                                                          | -2.5 per 1,000 km, at most -25 |
| Groundwave under 80 km                                                                                            | +20                            |
| Kp 5 or higher, path reaches above 55 degrees latitude                                                            | -15                            |
| Kp 5 or higher, lower-latitude path                                                                               | -6                             |
| Kp 4 (4 up to, not including, 5)                                                                                  | -5                             |

Why these exist: a longer path needs more hops and loses a little at each (distance). The skip zone is the ring where the ground wave has died out and the sky wave has not come down yet (see [propagation](/learn/day-night-and-the-sun#propagation)); the rule starts at 150 km, and under 80 km the ground wave helps instead. A geomagnetic storm (high Kp) disturbs the ionosphere most near the poles. The latitude test looks at the 7 path points: any one above 55 degrees north or south counts.

If the Kp value is missing, no Kp rule applies. Space weather touches shortwave only: the solar flux scales foF2, and Kp subtracts points.

Example: a broadcast 1,171 km away loses 2.5 x 171 / 1,000 = 0.4 points for distance, which rounds to 0. One 3,000 km away loses 5. A 6 MHz transmitter only 500 km from you, at night, is inside the skip zone (the limit is about 820 km, as in the worked example below): **-20**, and its frequency is within 15 percent of the lower MUF of this shorter path (6.5 MHz), so **-5** as well.

### Daytime absorption {#daytime-absorption}

The D layer (60 to 90 km up) forms when the sun is up and absorbs low frequencies hardest. How much it absorbs depends on how high the sun is, roughly `cos(zenith)^0.75`, so a low winter sun absorbs about half as much as a high summer one. That is why the regional 49 m stations are often audible on a winter day and hard to hear at a summer noon.

`absorption = k x min(1, sun height x slant)`

- **k** by frequency: **45** below 4 MHz, **30** below 7 MHz, **18** below 10 MHz, **8** below 15 MHz, **3** from 15 MHz up.
- **sun height** from step 1: 0 when the sun is down on the whole path, so a path that is dark from end to end carries no absorption. (At dusk and dawn the sun is often still up at one end of the path, and that end counts.)
- **slant** = `1 + min(d, 2000) / 2000`: a long hop crosses the D layer at a flatter angle, so it loses more (1.2 at 400 km, 2 at 2,000 km and beyond).

The cap at 1 means a high sun on a long path costs the full k. The result is rounded; below 1 point nothing is subtracted.

Example: 6 MHz (k = 30) on the 1,171 km path at noon on 27 November: sun height 0.44, slant 1.59, so 30 x 0.69 = 20.7, **-21**. On 21 June at the same hour the sun height is 0.91 and the product 1.45 is capped at 1, so the D layer takes the full **-30**.

## Step 4: for every band {#step-4-for-every-band}

### Target area {#target-area}

A broadcaster aims its antennas at a region. If that region is yours, the signal is built to arrive; if not, you hear the leftovers. The schedule names the region, so the model uses it. Every broadcast carries one or more **region tags** for the audience it is aimed at: EiBi target codes (`Eu`, `CEu`, `ME`, `NAm`, ...) and ITU country codes (`D`, `ROU`, `CHN`, ...). Each known tag is turned into a map box. The listener counts as "inside" when the position falls within the box plus a margin of 5 degrees (regions) or 2 degrees (country boxes). **Any** matching tag is enough.

| Situation                                                   | Points |
| ----------------------------------------------------------- | ------ |
| Receiver inside the box of any tag                          | +15    |
| Global (`Glo`, `ALL`) or no tags                            | 0      |
| Known regions or countries, none includes you               | -8     |
| Only countries named, none includes you, path over 3,000 km | -10    |
| Only unknown tags, path over 3,000 km                       | -10    |
| Only unknown tags, shorter path                             | 0      |

The same tags drive the **"Beamed to ..."** filter in the Planner (the checkbox carries the name of your region, for example "Beamed to Bavaria"): your region's `targetTags` in `regions/<name>/region.ts` (for Bavaria, `Eu`, `CEu`, `WEu` and `D`) list the tags that count as aimed at you. The filter keeps a broadcast when one of its tags is in that list, or when its best score in the window carries a `target-match` reason.

Example: the Romanian broadcast is tagged `Eu`. The `Eu` box spans 30 to 72 degrees north and 12 west to 50 east (plus the 5 degree margin), and Munich is inside: **+15**. A broadcast tagged only `SAm` (South America) gets **-8**. A broadcast tagged only `ROU` is a domestic broadcast: Munich lies outside the Romanian box, so it gets -8 from Munich and would get -10 from a listener more than 3,000 km away.

### Local weather and flags {#local-weather-and-flags}

Lightning is a loud source of static at the frequencies below about 10 MHz. The other flags change how much the schedule line can be trusted.

| Rule                                                           | Points |
| -------------------------------------------------------------- | ------ |
| Thunderstorm weather code or lightning potential: below 10 MHz | -15    |
| Same, 10 MHz and above                                         | -5     |
| CAPE above 1,000 J/kg (storms possible) and below 7 MHz        | -5     |
| Marked irregular, test or tentative                            | -10    |
| Reported heard within the last 12 months                       | +5     |

Weather is taken from the nearest forecast hour, up to 3 hours away. **Lightning potential** is the lightning potential index (LPI, J/kg) from DWD's ICON model: any value above 0 means lightning is likely and counts like a thunderstorm code (WMO codes 95 to 99), even when the weather code itself says something milder. The weather rules apply to every band, long and medium wave included. "Reported heard" compares the year and month of the schedule's last report with the month of the moment scored: the same month, or up to 12 months before it.

Example: with a thunderstorm forecast near you, a 6 MHz broadcast loses 15 points and a 15 MHz broadcast loses 5. A broadcast marked irregular loses 10, whatever its frequency.

## Reason codes {#reason-codes}

Every reason in the detail view has a stable code, so filters and tests do not depend on the English text.

| Code                | Meaning                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `target-match`      | You are inside a region the broadcast is aimed at                                                           |
| `target-elsewhere`  | The broadcast is aimed somewhere else                                                                       |
| `below-muf`         | Frequency comfortably below the MUF                                                                         |
| `near-muf`          | Frequency close to the MUF                                                                                  |
| `above-muf`         | Frequency above the MUF                                                                                     |
| `absorption`        | D-layer absorption in daylight, by sun height (or a note with 0 points, when most of the path is dark)      |
| `skip-zone`         | You are inside the skip zone                                                                                |
| `distance`          | Long path (shortwave), or too far for a LW/MW sky wave, or a ground wave that has faded to nothing at night |
| `groundwave`        | Close enough for the ground wave (full, or fading on LW/MW; also shortwave under 80 km)                     |
| `night-skywave`     | Mediumwave sky wave on a dark path                                                                          |
| `day-absorption-mw` | LW/MW sky wave absorbed in daylight, beyond the ground wave                                                 |
| `space-weather`     | Elevated Kp                                                                                                 |
| `thunderstorm`      | Thunderstorm code, lightning potential or high CAPE near you                                                |
| `irregular`         | Marked irregular, test or tentative                                                                         |
| `heard-recently`    | Reported heard within the last 12 months                                                                    |
| `site-unknown`      | No transmitter site, so the path cannot be judged                                                           |

## The ionosphere port {#the-ionosphere-port}

The model above is the default adapter behind the `IonospherePort`. The app calls `prepare()` once per plan (location, time window, current conditions) and gets back a synchronous function that scores one path: transmitter, receiver, frequency, time, target tags, status. Scoring thousands of samples for the calendar therefore never waits on the network.

A future adapter could replace the foF2 curve with **measured foF2 from ionosondes**, for example Juliusruh (JR055) in Germany or Prague-Pruhonice (PQ052), via a service such as KC2G's API. That is not used yet: such services send no CORS headers, so it would need the scheduled workflow or a small proxy to fetch the data.

## Worked example {#worked-example}

Radio Romania International on 6,000 kHz from Tiganesti (44.75 N, 26.08 E), aimed at Europe (`Eu`). Listener in Munich (48.137 N, 11.576 E), about 1,171 km away. Date 27 November 2026, solar flux 100 (the default), no Kp penalty (Kp 2 is below the threshold of 4). The numbers below come from running `predictPath` itself.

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

**At 12:00 UTC** (a hypothetical, since this broadcast is not on air then) the path is in daylight, with the November sun about 19 degrees high.

| Step      | Calculation                                                                                            | Points |
| --------- | ------------------------------------------------------------------------------------------------------ | ------ |
| Start     |                                                                                                        | 50     |
| MUF       | foF2 = 7.5 x 1.18 = 8.85 MHz, so MUF = 20.3 MHz. 6 MHz is far below it                                 | +15    |
| D layer   | sun height 0.44 (mean over the path), slant 1 + 1,171 / 2,000 = 1.59, so 30 x min(1, 0.69) = 20.7, -21 | -21    |
| Skip zone | 6 MHz is below foF2: does not apply                                                                    | 0      |
| Distance  | rounds to 0                                                                                            | 0      |
| Target    | Europe                                                                                                 | +15    |

Score **59**, **possible**. On 21 June at the same hour the sun is about 62 degrees high, the sun height is 0.91, the cap applies and the D layer takes the full 30: score **50**.

With a solar flux of 120 the MUF rises (9.0 MHz at night, 22.4 MHz at noon) but the levels stay the same.

## Activities: amateur bands and DWD weather RTTY {#activities-amateur-bands-and-dwd-weather-rtty}

Amateur and utility signals have no schedule, so they are scored with the same rules but along a **typical path** instead of a real transmitter, every 30 minutes, with no target tags and no flags. The assumed paths run from your location towards the north-east (bearing 45 degrees) for about 800 km on 80 m (scored at 3,700 kHz, band 3,650 to 3,750 kHz) and on 40 m (scored at 7,150 kHz, band 7,100 to 7,200 kHz), and for about 2,500 km on 20 m (scored at 14,250 kHz, band 14,150 to 14,350 kHz). They show activity, not a schedule.

DWD weather RTTY (Deutscher Wetterdienst, Pinneberg) on 4583, 7646 and 10100.8 kHz appears between the broadcast bands on the dial. It is scored at its own frequency, using the real position of the transmitter.

## Stations that share a frequency {#stations-that-share-a-frequency}

The model scores every broadcast on its own. It does not know that two stations are on the same channel at the same time. The planner only orders them:

- **By frequency** puts them side by side in one column, the one with the highest best score on the left.
- **On air now** and **Tune to** rank them by their score at the selected time.
- **Close call:** when the two strongest are both possible or likely and within **10 points** of each other, the planner says so instead of naming a winner. The language you hear settles it.

This is a display rule (`CLOSE_CALL` in `src/ui/dial.ts`), not part of the score.

## The antenna's size {#antenna-size}

This calculation is separate from the score and changes no score. The detail view's **Antenna** section says how far to pull out the antenna you use, for the frequency you opened ([Using the Planner](./using-the-planner.md#drawer)).

Each antenna design has two sizes for a frequency:

| Design               | Tuned size                          | Probe limit: below it, only a capacitive probe |
| -------------------- | ----------------------------------- | ---------------------------------------------- |
| Telescopic rod, wire | `71.5 / MHz` metres, a quarter wave | `30 / MHz` metres, a tenth of the wavelength   |
| Dipole, tip to tip   | `143 / MHz` metres, a half wave     | `60 / MHz` metres, a tenth on each side        |

A wire on the radio's socket, or clipped to its rod, is the same design as the rod: one arm, with the radio as the other side. It is only thinner (about 1 mm against 5 mm), so on a matched socket it tunes more sharply. Every design has its tuned size at a quarter wave per arm; none is tuned at a full wavelength.

| Frequency | Rod: tuned | Rod: probe limit | Dipole: tuned |
| --------: | ---------: | ---------------: | ------------: |
|  87.5 MHz |      82 cm |            34 cm |        163 cm |
|    98 MHz |      73 cm |            31 cm |        146 cm |
|   108 MHz |      66 cm |            28 cm |        132 cm |
|  6100 kHz |     11.7 m |            4.9 m |        23.4 m |

The tuned sizes are the two formulas on [Design rules](/learn/antennas/design-rules#lengths). The probe limit is the usual rule of thumb for an electrically short antenna, not a sharp edge: below it the antenna is a small capacitor with almost no resistance of its own ([short antennas](/learn/antennas/design-rules#short-antennas)).

The advice depends on the antenna's full size and on the receiver's antenna socket:

| Case             | When                                                                                                                           | Advice                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Probe            | The full size is below the probe limit. A rod on every band below FM.                                                          | Full size. There is no sweet spot within reach; more length is more signal.          |
| Longer is better | A rod or wire directly on a **high-impedance** socket, past the probe limit and up to a fifth of the wave (`60 / MHz` metres). | Full size.                                                                           |
| Not known        | As above, but longer than a fifth of the wave.                                                                                 | Full size to start, then compare shorter lengths down to a fifth of the wave by SNR. |
| Short            | A **matched** socket, or a dipole, and the full size is below 97 % of the tuned size.                                          | Full size.                                                                           |
| Tuned            | A **matched** socket, or a dipole, and the tuned size is within reach.                                                         | The tuned size.                                                                      |

The socket comes from the receiver profile (`antennaInput`); the **Socket** setting in the Antenna section calculates for the other kind. Your choice, the antenna in use and your own sizes are stored in the browser.

**Why a high-impedance socket has no calculated best length.** Such an input takes the antenna's voltage through its own capacitance and input circuit, and the radio's ground side (its case, your hand, a cable plugged into it) is the antenna's other half. Where the signal peaks depends on all of them. A thin-wire simulation of a 5 mm rod at 94.5 MHz (`vp run antenna`, see [Sources](#sources)) gives:

| Ground side                                   | Input                                  |      Best length | Longer is better up to |
| --------------------------------------------- | -------------------------------------- | ---------------: | ---------------------: |
| Ideal ground                                  | 25 / 10 / 5 pF                         | 85 / 97 / 110 cm |       85 / 97 / 110 cm |
| Ideal ground                                  | Chip maker's reference (18 pF, 180 nH) |            65 cm |                  65 cm |
| Ideal ground                                  | ATS Mini V1 to V3 (18 pF, 150 nH)      |            71 cm |                  71 cm |
| Ideal ground, 100 ohms of loss in it (a hand) | 25 pF                                  |            90 cm |                  90 cm |
| Ideal ground, 100 ohms of loss in it          | ATS Mini V1 to V3                      |         past 2 m |                  78 cm |
| The radio alone (10 cm ground side)           | 25 pF, or ATS Mini V1 to V3            |           140 cm |                 140 cm |
| A 1 m cable on the ground side                | 25 pF                                  |            60 cm |                  60 cm |
| A 1 m cable on the ground side                | ATS Mini V1 to V3                      |            48 cm |                  48 cm |

The inputs: a plain capacitor; Silicon Labs' reference circuit for a whip ([AN383](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf), figure 29: 18 pF in series to the chip's FM pin, a 180 nH coil from the pin to ground); and the ATS Mini V1 to V3 as described in [a hardware discussion](https://github.com/esp32-si4732/ats-mini/discussions/73) (18 pF, C28, and "a 150nH inductor on the FMI input"). The V4's values are not published. The best length moved from 48 to 140 cm with the set-up, and which of these a pocket radio in a hand resembles is not known. So past a fifth of the wave (63 cm here) the advice is to try, not a number.

The limit of a fifth of the wave is a rule of thumb, not a guarantee. Across 87.5 to 108 MHz it holds in nearly every set-up above. The exceptions: the reference input at 108 MHz, where longer is better only up to 0.17 wavelengths, and a 1 m cable with the ATS Mini's input, where rod and cable resonate together and a rod of 0.10 wavelengths (28 cm) is best at 108 MHz. With a cable plugged in, the cable is part of the antenna. From about 0.6 wavelengths a rod or wire also hears in several directions with gaps between them.

**A dipole** keeps its tuned size on any socket: tuned, it matches its cable at the antenna's end. Off tune, what arrives also depends on the cable's length, which the calculation leaves out.

Where the antenna has a tuned size, past the probe limit, the section draws the calculated level against the size, in dB against the tuned size: the share of the power a load receives when it is matched to the tuned antenna, `4 × R × R0 / ((R + R0)² + X²)`. `R` and `X` are the resistance and the reactance of a thin antenna of that size and `R0` is its resistance at the tuned size. With `G = (π / 2) × size / tuned size`, `R` is `20 × G²` below `π / 4`, `24.7 × G^2.5` up to `π / 2` and `11.14 × G^4.17` above, and `X` is `−120 × (ln(arm length / radius) − 1) / tan(G)`, with the arm's radius 2.5 mm for a rod or a dipole and 0.5 mm for a wire. The curve peaks at the tuned size: 10 % off costs 1 to 2 dB, a 50 cm rod at 98 MHz about 11 dB. It ends at 1.6 times the tuned size, where the approximations stop, and the chart shows it down to -15 dB. The same simulation found it within 0.7 dB for a rod up to 121 cm at 94.5 MHz, and within 1.2 dB for a wire.

What it is worth:

- **A calculation, not a measurement.** The curve describes an ideal thin rod or wire over a large ground. A pocket radio's ground is its case and your hand, which damps and shifts everything.
- **To find the best length on your radio,** tune a steady, weak station and note the signal and SNR at several lengths, 5 cm apart, with the radio held and with it alone on a table.
- **Constants:** `QUARTER_WAVE_CM_KHZ`, `PROBE_CM_KHZ`, `LONGER_BETTER_CM_KHZ` and `TUNED_TOLERANCE` in `src/domain/antenna.ts`.

## Limits {#limits}

- **A rule of thumb**, not a propagation simulation. The constants are plausible, not fitted to data.
- **No transmitter power**, no antenna gain and no noise model. A strong and a weak transmitter at the same distance look the same.
- **Day and night dominate.** The model reacts mostly to where the sun is.
- **Absorption uses solar elevation only.** There is no solar X-ray flare or polar-cap absorption.
- **foF2 has no season and no evening lag.** It is symmetric about noon, so summer evenings close the high bands too early.
- **foF2 is a smooth curve** scaled by solar flux. It is not today's measured ionosphere (see [sources](./sources.md#not-used-and-why)).
- **Solar flux and Kp are today's values**, used for every hour of the plan. The model has no forecast of either.
- **Kp acts as a flat penalty**: -5 at Kp 4, and from Kp 5 more on paths that reach high latitudes. Only shortwave is affected.
- **Indoor noise** often decides, and the model cannot see it ([why](/learn/antennas/#noise)).
- **A whip antenna** hears less than a long wire ([Antenna basics](/learn/antennas/)).
- **Schedules change** during the season; broadcasters switch frequencies without notice.
- **Shared frequencies:** another station on the same channel may cover the one you want.
- A **guessed site** (see [sources](./sources.md#how-the-transmitter-site-is-found)) shifts the distance, sometimes by thousands of kilometres.

For why the problem is hard at all, see [The challenge](/learn/what-decides-what-you-hear).

## How to calibrate it yourself {#how-to-calibrate-it-yourself}

The model is a guess until you compare it with what you hear.

1. Set the clock of your radio first (the ATS Mini can take the time from RDS, see [everyday sessions](/receivers/ats-mini-berndt/everyday-use) and [manual time and date](/receivers/ats-mini-berndt/controls#time-date)), then run an **ETM scan** on the bands you care about, in the evening and also around midday. Export `etm.txt` (Backlight 53 plus Freeze).
2. Note the date, time and location with each scan.
3. Open the planner at the same time (click the clock above the schedule, then Other time). List what it marked likely, possible and unlikely.
4. Compare. Strong signals that the tool called unlikely tell you a rule is too harsh. Silent channels marked likely tell you the opposite.
5. Repeat on a few days, by day and after dark, ideally with different solar flux and Kp.

Patterns matter more than single misses. If you find constants that fit your place better, they are plain numbers in `propagation.ts`.

What the model leaves out is listed in [What it can and cannot do](/planner/limits). To run it for another region or radio, see [Fork and adapt](/project/fork-and-adapt).

## Sources {#sources}

- The model: `src/domain/propagation.ts` (header comment and constants), with the sun position in `src/domain/sun.ts` and the path points in `src/domain/geo.ts`. The close-call rule is `CLOSE_CALL` in `src/ui/dial.ts`.
- The antenna's size: `src/domain/antenna.ts`. The tuned sizes are those of [Design rules](/learn/antennas/design-rules#lengths). The resistance and reactance approximations for a thin antenna are the ones given in C. A. Balanis, _Antenna Theory_ (chapter 4, the linear dipole). The limit of a fifth of the wave, the set-ups behind it and the check of the curve come from a thin-wire simulation (method of moments: Hallén's equation over an ideal ground, the electric-field integral equation for a short ground side) in `scripts/lib/antenna-sim.ts`; `vp run antenna` (`scripts/antenna-check.ts`) prints every number quoted here. None of it was checked against a measurement.
- Radio background for the rules (ground wave and sky wave, D layer, F2 layer, skip zone, MUF): [Radio basics](/learn/day-night-and-the-sun#propagation) and its sources.
- Inputs: the EiBi schedule, DWD ICON weather through Open-Meteo, and solar flux and Kp from NOAA SWPC. See [Sources](./sources.md).
- Not used yet: measured foF2 from ionosondes (Juliusruh JR055, Prague-Pruhonice PQ052) through a service such as KC2G's API, see [The ionosphere port](#the-ionosphere-port) and [Sources](./sources.md#not-used-and-why).
- Reading a result on screen: [Using the Planner](./using-the-planner.md#reading).
