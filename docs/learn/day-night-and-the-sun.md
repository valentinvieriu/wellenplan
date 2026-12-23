---
description: Which shortwave band to try at any hour, and why the sun decides what arrives.
---

<script setup>
import LessonPath from "../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../src/ui/components/learn/spotlight.vue";
import SunHours from "../../src/ui/components/learn/sun-hours.vue";
import SunLayers from "../../src/ui/components/learn/sun-layers.vue";
import SkipZone from "../../src/ui/components/learn/skip-zone.vue";
</script>

<LessonPath lesson="sun" />

# Day, night and the sun

On shortwave the first question is not "which station?" but "which band, at this hour?" After this lesson you can answer it, and you know why a station that was loud at noon is gone in the evening.

<Spotlight :on="['utc', 'site']">

This signal came 5,095 km, from Kashgar (**ka**) in the far west of China. At **08:24 UTC** the sun was up there and in Munich, and a frequency as high as 17490 kHz needs that.

At 14:00 UTC it is dark in Kashgar, and by the Planner's reckoning 17490 kHz is then close to the limit of what the sky sends back.

</Spotlight>

## Which band at this hour {#evening-bands}

**Low bands after dark, high bands by day, 31 m in between.** Move the time and watch the bands open and close. The line marked **MUF** is the highest frequency that the sky still sends back:

<SunHours />

Two things the chart does not show:

- **The whole path counts, not only your own sky.** High bands open first towards the east in the morning, and last longest towards the west at the end of the day.
- **Today can differ.** The line is the usual value for the month and the solar flux. The real sky moves around it from day to day.

**What to do:** if a station sinks at dusk and does not come back, look for the same broadcaster on a lower band. If it is weak by day, try a higher one.

## Why the sun decides {#the-ionosphere-and-the-sun}

Shortwave reaches you by way of the **ionosphere**, electrically charged layers high in the atmosphere. Two of them matter, and sunlight changes both:

<SunLayers />

The highest frequency that still comes back is the **MUF**, the maximum usable frequency. It is the line in the chart above, and it is higher on long paths, because the signal meets the layer at a flatter angle. The best frequency is usually a little below the MUF: it still comes back, and absorption is lowest there.

In reality 49 m still carries some stations at a winter noon, and few at a summer noon.

## Why a near station is silent {#propagation}

A signal can take two ways to you:

- **The ground wave** follows the surface of the Earth, steady day and night. On shortwave it ends after some tens of kilometres, on mediumwave after 150 to 300 km, on longwave after about 600 km.
- **The sky wave** goes up and comes back down far away. One hop reaches up to about 4,000 km, and several cross the world.

Between the two lies the **skip zone**, where nothing arrives:

<SkipZone />

**What to do:** if a nearby shortwave station is silent, try its lower frequencies. The skip zone is smaller there, and by day it can vanish.

**Fading** is normal on a sky wave. The signal takes several paths that shift against each other, so it rises and falls within seconds to minutes. Our example did so too, as the next lesson shows. Wait a minute before you retune.

## Season and solar flux {#season-and-solar-cycle}

In winter the low bands are good from late afternoon to the morning. In summer the high bands are open for most of the day.

The sun's own activity rises and falls over about 11 years. The **solar flux** (SFI) tracks that activity. Click the [shortwave outlook](/planner/using-the-planner#place) in the Planner's top bar to see it. A higher number lifts the MUF, day and night. For the path of the chart, and higher still on longer ones:

| Solar flux (SFI)         | After dark                              | By day          |
| ------------------------ | --------------------------------------- | --------------- |
| About 70, a quiet sun    | 49&nbsp;m, perhaps 41&nbsp;m            | Up to 19&nbsp;m |
| About 100                | 49&nbsp;m, 41&nbsp;m, perhaps 31&nbsp;m | Up to 16&nbsp;m |
| 150 or more, very active | 49&nbsp;m to 25&nbsp;m                  | Up to 13&nbsp;m |

## Geomagnetic storms {#geomagnetic-storms}

When the sun throws charged particles at the Earth, the ionosphere is disturbed. The **Kp index**, beside the SFI, measures this from 0 to 9. At 4 shortwave starts to suffer, and at 5 a storm begins: signals fade, flutter or vanish for hours, most of all on paths across the far north.

**What to do:** if the bands seem dead, check Kp before you blame the radio. At 5 or above, try stations to the south, or wait a day.

## At your radio {#at-your-radio}

On shortwave the screen shows two clocks: local time at the top right, UTC below the signal bars. This table uses local time. The presets are names in the BAND list, ready-made pieces of shortwave.

| Local time           | Try                                 | ATS Mini preset   |
| -------------------- | ----------------------------------- | ----------------- |
| Morning              | 19&nbsp;m, 16&nbsp;m, from the east | SW7, SW8          |
| Midday and afternoon | 25&nbsp;m, 22&nbsp;m, 19&nbsp;m     | SW5, SW6, SW7     |
| Sunrise              | 31&nbsp;m, then 25&nbsp;m           | SW4, SW5          |
| Sunset               | 25&nbsp;m, then 31&nbsp;m           | SW5, SW4          |
| Evening and night    | 49&nbsp;m, then 41&nbsp;m           | Europa (SW2), SW3 |

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/sw2-band.png', alt: 'The BAND list with 80M, SW1, Europa, 40M and SW3. Europa is highlighted, and the top of the screen reads SW2. Two clocks: 7:04 at the top right and 06:04 UTC below.', do: 'Click, BAND: the band for now', text: 'Turn to it and click. Europa is SW2. It holds 49 m, the band for the evening.' },
    { src: '/receivers/ats-mini-berndt/screens/sw-etm.png', alt: 'A scan of SW2 in AM has reached 6500 kHz. An orange line reads EasyTuneMode: Scan/Store Stations Temporary.', do: 'Click, - ETM -, click: is the band open?', text: 'The scan starts by itself. Leave the knob alone until TUNE E01 appears, then turn from hit to hit. Voices or music mean yes. If all you hear is noise, go one band up or down.' },
  ]"
/>

**Try it today:** an hour before sunset, tune to a station on 25 m or 19 m and watch SIGNAL. When it sinks for good, go to 31 m, and after dark to Europa. The bands close from the top down.

For your place, tonight's stations and today's sun, ask the [Planner](/planner/). The handbook lists [all presets](/receivers/ats-mini-berndt/bands). On another radio, look for band keys marked in metres.

## Sources {#sources}

- Wikipedia: [Skywave](https://en.wikipedia.org/wiki/Skywave), [Ionosphere](https://en.wikipedia.org/wiki/Ionosphere), [Solar cycle](https://en.wikipedia.org/wiki/Solar_cycle).
- Charts, solar flux table, points and ground-wave distances: [the Planner's model](/planner/how-we-calculate), a rule of thumb and not a measurement.
