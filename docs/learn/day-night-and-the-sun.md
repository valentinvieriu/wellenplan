# Day, night and the sun

Shortwave travels far because the upper atmosphere bends it back to Earth. That reflection depends on the sun, so which bands work depends on the time of day, the season and the solar cycle. This page explains the physics behind the rule "low bands need the night, high bands need daylight".

New to radio? [Radio basics](./radio-basics.md) explains frequency, bands, modes and time zones in ten minutes.

## In short {#short}

- A signal reaches you by ground wave (near, steady) or sky wave (far, bent back by the ionosphere). Between the two lies the skip zone ([propagation](#propagation)).
- Low bands such as 49 m need the night, high bands need daylight ([the ionosphere and the sun](#the-ionosphere-and-the-sun)).
- The season, the solar cycle and geomagnetic storms shift this further ([season](#season-and-solar-cycle), [storms](#geomagnetic-storms)).
- The pattern is general. Use it as a starting point, then listen.

## Propagation {#propagation}

**Propagation** is how a signal gets from transmitter to antenna.

- **Ground wave.** The signal follows the curve of the Earth near the surface. It works best on low frequencies (longwave, mediumwave) and reaches from tens to a few hundred kilometres. It is steady day and night.
- **Sky wave.** Part of the signal goes up. Shortwave signals meet the **ionosphere**, electrically charged layers of the upper atmosphere, and are bent back to Earth, like a mirror. One hop can cover 2,000 km or more, several hops cross the world.

![Side view of a curved Earth. A short green ground wave leaves a transmitter. A yellow dashed sky wave goes up to a blue band, the ionosphere, and comes down far away at a listener. The stretch between the end of the ground wave and the landing point is marked as the skip zone.](./img/radio-basics-propagation.svg)

_The ground wave dies out; the sky wave lands far away. In between lies the skip zone. Illustration._

The **skip zone** is the ring where neither wave arrives. Skywaves come down far from the transmitter, and between the groundwave range and the point where the sky signal lands you hear nothing. A station 300 km away can be silent on a frequency while one 1,500 km away is loud. Because the layers move with the sun, the best band changes during the day.

**Fading** is the other everyday effect. A sky wave often arrives over several paths that add up and cancel as the layer moves, so strength rises and falls over seconds to minutes. A brief dip is normal.

## The ionosphere and the sun {#the-ionosphere-and-the-sun}

The sun's UV radiation makes the lowest layer (D) absorb low frequencies by day, while the high layer (F2) reflects higher frequencies better. At night the D layer disappears and the F2 layer thins.

![Two side views, day and night. By day the D layer absorbs a low-band signal while a high-band signal bounces off the dense F2 layer. At night the D layer is gone: the low-band signal bounces off the F2 layer and the high-band signal escapes through the thin layer.](./img/radio-basics-daynight.svg)

_Low bands need the night, high bands need daylight. Illustration._

- **Day and night.** In daylight the D layer (about 60 to 90 km up) soaks up low shortwave frequencies. Signals below roughly 10 MHz die by day and come alive after sunset, when the D layer fades. This is why 49 m and 41 m are the evening bands (see [which bands are evening bands](#evening-bands)).
- **The F2 layer.** High up (about 250 to 400 km) it does the real reflecting. Higher frequencies pass through it unless it is dense enough. By day it is dense, at night it thins out.
- **MUF, the maximum usable frequency.** The highest frequency the layer will still bend back on a given path. Above it, the signal escapes into space. Longer paths allow a higher MUF than short ones.
- **The grey line.** At dawn and dusk the boundary between day and night can carry signals unusually well. Paths along that line are worth a try.

In central Europe in winter, as a general rule of thumb:

| Time of day (local)    | Usually open                                                            | Mostly closed                     |
| ---------------------- | ----------------------------------------------------------------------- | --------------------------------- |
| Morning, after sunrise | 31, 25, 22 m, and 19 m as the sun climbs; 49 and 41 m fade out          | 120 to 75 m                       |
| Midday                 | 25, 22, 19, 16 m (higher ones only with an active sun)                  | 90 to 41 m except nearby stations |
| Evening, around sunset | 31 m, 25 m while the path is still lit, and 49 and 41 m as it gets dark | 16 m and higher                   |
| Night                  | 75, 60, 49, 41 m, sometimes 31 m                                        | 25 m and higher                   |

It is a general pattern. The sun's 11-year cycle, the season, space weather, transmitter power and the direction of the beam all change it. [How we calculate](/planner/how-we-calculate) turns it into a score; use the [Planner](/planner/) for an estimate at your place and time ([how to use it](/planner/using-the-planner)).

### Which bands are evening bands? {#evening-bands}

The evening bands are 49 m and 41 m: they open as the path goes dark and stay open at night. 31 m works at both ends of the day. 25 m and the bands above it are daytime bands; around sunset one may stay open for a while on a path that is still partly in daylight, until it goes dark. This follows the model: it penalises a frequency above the MUF, which falls after dark, and the D layer absorbs the lower bands by day ([How we calculate](/planner/how-we-calculate#step-3-shortwave-1-710-to-30-000-khz)).

## Season and solar cycle {#season-and-solar-cycle}

Winter nights are long, so high-latitude paths stay dark for hours. The sun's activity swings over about 11 years. More activity (higher solar flux) makes the F2 layer denser, so higher bands open. At a low point of the cycle, 25 m and 22 m can stay empty in the evening while 49 m is crowded.

## Geomagnetic storms {#geomagnetic-storms}

When the sun throws charged particles at Earth, the planetary K index (Kp) rises. At Kp 5 and above the ionosphere gets disturbed, especially on paths through the far north. Signals fade, flutter, or vanish for hours.

::: tip Try it in the Planner
Look at the same broadcaster at 1900 UTC and at 1200 UTC: the low-band frequencies should gain and the high-band ones lose between the two. Check the live Kp in the conditions panel; at 5 or above expect the north paths to suffer.
:::

::: info On your ATS Mini
Which bands the radio covers, and the presets for them: [Bands and presets](/receivers/ats-mini-berndt/bands).
:::

## Sources {#sources}

- [Skywave](https://en.wikipedia.org/wiki/Skywave) and [Ionosphere](https://en.wikipedia.org/wiki/Ionosphere): D layer absorption by day, F2 reflection, skip zone.
- The model and its limits: [How we calculate](/planner/how-we-calculate), built on `src/domain/propagation.ts`.
- The live data (solar flux, Kp): [Sources](/planner/sources).
