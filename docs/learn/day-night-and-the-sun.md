# Day, night and the sun

Shortwave reaches you by way of the upper atmosphere, and the sun decides which frequencies it sends back. So the first question on shortwave is not "which station?" but "which band, at this hour?"

## Which band at which hour {#evening-bands}

The rule: **low bands after dark, high bands by day, 31 m in between.** The evening bands are 49 m and 41 m.

![Two charts of the shortwave bands from 13 m to 75 m over 24 hours, for late December and late June. The bands from 75 m to 49 m are likely all night and only possible around noon. The bands from 25 m to 19 m are likely in daylight and closed at night. 31 m is likely around sunrise and sunset. In June the daytime bands stay open much longer.](./img/day-night-band-hours.svg)

_Hours in local time, night shaded. Calculated with the Planner's model for Munich, for stations 1,000 to 3,000 km away that aim at you, under a moderately active sun._

In winter 41 m is only "possible" at night here, because stations nearer than about 1,500 km drop out. Farther ones come in well.

**What to do:**

- **After dark:** start with 49 m, then 41 m.
- **Around sunrise and sunset:** try 31 m as well, and 25 m as long as part of the path is still in daylight.
- **By day:** try 25 m, 22 m and 19 m.
- **On a summer evening:** stay on the high bands longer than the chart says. In reality they close later than in the model.

For your place, tonight's stations and today's sun, use the [Planner](/planner/).

## How a signal reaches you {#propagation}

![Side view of the curved Earth, to scale. A transmitter's ground wave ends after 80 km. A steep ray passes through the ionosphere 300 km up and escapes. Flatter rays come back down 800 km and 1,500 km away. Between the ground wave and 800 km lies the skip zone, where nothing arrives.](./img/radio-basics-propagation.svg)

_A station on 6 MHz at night, to scale. The first place its sky wave comes down is about 800 km away._

- **Ground wave.** The signal follows the surface of the Earth. It is steady day and night. It carries about 600 km on longwave, 150 to 300 km on mediumwave and only some tens of kilometres on shortwave.
- **Sky wave.** The signal goes up, and the **ionosphere**, electrically charged layers of the upper atmosphere, bends it back down. One hop covers 2,000 km or more, and several hops cross the world.
- **Skip zone.** A ray that goes up too steeply is not bent back. So there is a ring around the transmitter where the ground wave has ended and the sky wave has not come down yet. A station 300 km away can be silent while one 1,500 km away is loud.
- **Line of sight.** FM frequencies normally pass through the ionosphere and never come back, so FM ends near the horizon. Now and then, mostly in summer, dense patches called **sporadic E** return them, and FM stations from more than 1,000 km away appear for minutes or hours.

**Fading** is normal on a sky wave. The signal arrives over several paths that shift against each other, so it rises and falls within seconds to minutes. Wait a minute before you retune or change a setting.

**What to do:** if a nearby shortwave station is silent, try its lower frequencies. The skip zone is smaller there, and by day it can vanish.

## What the sun does {#the-ionosphere-and-the-sun}

Two layers matter. The lower one absorbs, the higher one reflects.

![Two side views. Day: the 49 m signal is absorbed in the D layer, while the 19 m signal passes it, bounces off the dense F2 layer and arrives. Night: the D layer is gone, so the 49 m signal bounces off the F2 layer and arrives, while the 19 m signal passes through the thin F2 layer and escapes.](./img/radio-basics-daynight.svg)

_By day the low bands are absorbed. At night the high bands escape._

- **The D layer**, 60 to 90 km up, exists only in daylight. It absorbs low frequencies most, and more the higher the sun stands. That is why 49 m still carries some stations at a winter noon and few at a summer noon.
- **The F2 layer**, about 250 to 400 km up, sends signals back. Sunlight makes it denser, and a denser layer returns higher frequencies. After dark it thins out, and the high bands go quiet one after the other, starting at the top.
- **The MUF**, the maximum usable frequency, is the highest frequency the F2 layer still returns on a given path. Above it the signal escapes into space. Long paths have a higher MUF than short ones, because the signal meets the layer at a flatter angle.

So the best frequency is usually a little below the MUF. Absorption is lowest there, and the signal still comes back.

At dawn and dusk, paths along the line between day and night, the **grey line**, can carry unusually well.

**What to do:** if a station is weak and noisy by day, try its higher frequency. If it vanishes after sunset, try its lower one.

## Season and solar cycle {#season-and-solar-cycle}

In winter the night is long, so the low bands are good from late afternoon to the morning. In summer the high bands are open for most of the day.

The sun's activity also rises and falls over about 11 years. It is measured as the **solar flux**: about 70 is a quiet sun, and well above 150 a very active one. An active sun opens 16 m and 13 m by day and keeps 31 m going at night. Under a quiet sun, expect little above 19 m.

## Geomagnetic storms {#geomagnetic-storms}

When the sun throws charged particles at the Earth, the ionosphere is disturbed. The **Kp index** measures this from 0 to 9, and a storm starts at 5. Signals then fade, flutter or vanish for hours, most of all on paths across the far north.

**What to do:** if the bands seem dead, check Kp in the Planner's conditions panel before you blame the radio. At 5 or above, try stations to the south, or wait a day.

::: tip Try it
In the [Planner](/planner/), compare the same broadcaster at 12:00 and at 19:00 UTC. How the sun becomes a score is on [How we calculate](/planner/how-we-calculate).
:::

## Sources {#sources}

- Wikipedia: [Skywave](https://en.wikipedia.org/wiki/Skywave), [Ionosphere](https://en.wikipedia.org/wiki/Ionosphere), [Sporadic E propagation](https://en.wikipedia.org/wiki/Sporadic_E_propagation), [Solar cycle](https://en.wikipedia.org/wiki/Solar_cycle).
- The chart, the ground-wave distances and the skip zone: the [Planner's model](/planner/how-we-calculate), with a solar flux of 100.
