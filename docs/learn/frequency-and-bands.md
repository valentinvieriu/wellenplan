---
description: Read the number on the dial, know who lives there and how far they can come from, and step through a band.
---

<script setup>
import LessonPath from "../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../src/ui/components/learn/spotlight.vue";
import DialExplorer from "../../src/ui/components/learn/dial-explorer.vue";
import BandIslands from "../../src/ui/components/learn/band-islands.vue";
import BandSteps from "../../src/ui/components/learn/band-steps.vue";
</script>

<LessonPath lesson="frequency" />

# Frequency and bands

After this lesson you can read the big number, know who lives there and how far they can come from, and step through a band without missing a station.

<Spotlight :on="['frequency', 'scale']">

The big number is the **frequency**, here in kHz. The scale is the piece of the dial around it, in MHz: the red pointer stands on 17.490, and from one short line to the next is 10 kHz.

**SW**, for shortwave, is a very wide stretch. This frequency lies in a small piece of it with a name of its own, the 16 m band.

</Spotlight>

## Read the big number {#frequency}

A radio signal is a wave, and its frequency says how often it swings in a second. One swing a second is one hertz (Hz), **kHz** means thousands of them, **MHz** millions, so 17490 kHz and 17.49 MHz are the same place. Radios show MHz in FM and mostly kHz everywhere else.

The faster a wave swings, the shorter it is. Its length in metres, the **wavelength**, is 300,000 divided by the kHz. Bands are named after it, and in lesson 5 you compare your rod with it.

<DialExplorer />

**What to do:** read a bare number in a schedule, such as 6070, as kHz.

## Know the four ranges {#bands}

A **band** is a stretch of frequencies set aside for one use. Four wide ranges matter to a listener, and they behave very differently:

| Range           | From and to     | What you hear in central Europe                                                 |
| --------------- | --------------- | ------------------------------------------------------------------------------- |
| Longwave (LW)   | 148 to 283 kHz  | A few stations from hundreds of kilometres away, day and night                  |
| Mediumwave (MW) | 526 to 1606 kHz | By day a few nearby, after dark many from all over Europe                       |
| Shortwave (SW)  | 2 to 30 MHz     | Broadcasters, amateurs, weather, aircraft: across continents, at the right hour |
| FM              | 87.5 to 108 MHz | Local radio in stereo, from tens of kilometres, over 100 from a mountain        |

## Find the islands on shortwave {#shortwave-broadcast-bands}

Broadcasters on shortwave mostly keep to 14 narrow bands. Each is called by its rough wavelength, so the metres go down as the frequency goes up: 17490 kHz, a wave of 17.2 m, lies in the 16 m band.

<BandIslands />

The bands at 120, 90 and 60 m are meant for listeners in the tropics, and little of that reaches Europe.

**What to do:** start with 49 m in the evening, or with 25 m and 19 m by day. [Lesson 3](./day-night-and-the-sun.md#evening-bands) shows why the hour matters, with a chart for every band.

### Who else is there {#who-else-is-there}

- **Radio amateurs** talk, send Morse code and exchange data.
- **Utility stations** work for weather services, aircraft, ships and the military, not for the public.
- **Time signals** send the exact time, such as WWV in the USA on 5, 10 and 15 MHz.
- **CB radio** is private talk around 27 MHz.

Listen to what is meant for the public: broadcasting, public weather services, amateur radio. In Germany other radio traffic is protected by law.

**What to do:** look at the thin line at the bottom edge of the ATS Mini's screen. Green means broadcasters, pink amateurs. With no line, the radio has no entry for that stretch ([all colours](/receivers/ats-mini-berndt/bands#labels)).

## Step from channel to channel {#channel-spacing}

Broadcasters sit on a regular grid of **channels**. The tuning **step** says how far one click of the knob goes. If the two match, every click lands on a possible station.

<BandSteps />

- **Shortwave:** 5 kHz (6140, 6145, 6150).
- **Mediumwave and longwave:** 9 kHz (531, 540, 549). The Americas use 10 kHz, so a radio set up for that market misses most European stations.
- **FM:** 100 kHz (101.7, 101.8 MHz).

## At your radio {#at-your-radio}

Go to the example and look around it:

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-band.png', alt: 'The BAND list at the top left with CB, 10M, SW, 292 and FM. SW is highlighted, the frequency is 17490.', do: 'Click, turn to BAND (menu 10), click, turn to SW, click', text: 'SW holds everything from 145 to 30000 kHz. The names around it are smaller pieces and FM.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-step.png', alt: 'The Step-kHz list with 1000, 1, 5, 9 and 10. 5 is highlighted, the frequency is 17490.', do: 'Set Step (menu 2) to 5', text: 'On mediumwave take 9, in FM 100. Each band remembers its own.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-17490.png', alt: 'Shortwave screen on 17490 kHz in AM with China Radio Int. in the orange line. The red pointer stands between 17.400 and 17.500 on the scale.', do: 'Turn to 17490', text: 'Turn fast for big jumps, slowly for single steps. At 17480 the thin green line at the bottom edge begins, and with it the 16 m band.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'FM screen on 101.7 MHz with the station name DLF and a scale from 100 to 103 MHz.', do: 'Now choose FM in the BAND list', text: 'Much higher on the same dial: the number is in MHz, and the stations are local.' },
  ]"
/>

In the winter of 2026/27, China Radio International sends to Europe on 17490 kHz every day from 0700 to 1300 UTC. **UTC** is the clock of all schedules, one hour behind Munich in winter, so that is from 8 to 14 o'clock there. Later in the day, take any station that the [Planner](/planner/) calls likely.

You can also type a frequency: [the NumPad](/receivers/ats-mini-berndt/controls#numpad). On another radio, look for a band key and a step key.

## Sources {#sources}

- Broadcast bands: the limits the Planner uses.
- Amateur bands: [IARU Region 1 HF band plan](https://www.iaru-r1.org/wp-content/uploads/2021/06/hf_r1_bandplan.pdf), October 2020.
- Other services, CB and the coloured line: the ATS Mini's firmware of 19 November 2026.
- The example: Eike Bierwirth, [EiBi schedules](http://www.eibispace.de/).
