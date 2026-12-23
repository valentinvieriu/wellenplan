---
description: Hold and set the rod for the station you are on, give the radio its other half, and see on its two numbers whether it helped.
---

<script setup>
import LessonPath from "../../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../../src/ui/components/learn/spotlight.vue";
import RodStation from "../../../src/ui/components/learn/rod-station.vue";
import RodCheck from "../../../src/ui/components/learn/rod-check.vue";
import AntennaHalves from "../../../src/ui/components/learn/antenna-halves.vue";
import AntennaPlace from "../../../src/ui/components/learn/antenna-place.vue";
</script>

<LessonPath lesson="antenna" />

# Your antenna

Set the rod for the station you are on, and see on the radio itself whether it helped. The best improvements are free.

<Spotlight :on="['frequency', 'signal', 'plot']">

The **frequency** says how to hold the rod. 17490 kHz is far below FM: upright, fully out.

**SIGNAL** and the **plot** say whether a change helped. Here it is 39/07, and the 7 is the number to raise.

</Spotlight>

## Set it for the station you are on {#station}

What counts is the rod's length against the wave. Up to a fifth of the wave, more rod is more signal. Change the station and the rod, and watch both.

<RodStation />

**What to do:**

- **Below FM:** rod upright and fully out. No portable's rod is long enough to need tuning.
- **On FM:** rod flat, side-on to the transmitter, fully out. If yours is longer than about 60 cm, also try it a section or two shorter.
- **A strong station distorts,** or turns up where it does not belong: that is too much signal. Push the rod in.

## Then check it on the radio {#check}

A station from far away swings by itself, so one glance proves nothing. Change **one** thing, watch the second number for a minute, and change it back.

<RodCheck />

Count a rise of 3 or more in the second number as real, and less as flicker ([why 3](/learn/signal-and-noise#decibels)).

## Give it the other half {#ground}

The radio measures the voltage between the rod and its own metal parts, the **ground side**. Alone on a table that side has no hold on anything, and the signal is weak.

<AntennaHalves />

**What to do:** below FM, hold the radio. If the case is plastic, touch the metal ring at the foot of the rod. To put the radio down, clip a few metres of [loose wire](./build-sheets.md#counterpoise) to that ring and leave the far end free. On FM, your hand and the case are the other half.

If both numbers rise, the ground is good. If only the first one rises, it brought noise.

## Place beats size {#place}

Kashgar is 5,095 km away, and ten metres change nothing for that station. For the charger beside the radio they change a lot: its noise is at least 20 dB weaker at 10 m than at 1 m, by calculation.

<AntennaPlace />

- **Cables** carry noise too. Run the radio on its battery, with everything unplugged.
- **Walls** hold the station back, most of all on longwave and mediumwave. Try the window, then a balcony or the garden.
- **Outside,** go further from the house: 20 m is clearly quieter than 10 m.
- **On FM,** also shift the radio by 10 to 30 cm. Reflections make weak spots that small.

## Is more antenna worth it? {#enough}

A longer antenna raises the station and the noise outside by the same amount. It helps until the noise from outside stands clearly above the radio's own. This test tells you:

1. In the band you want to hear, find a channel with **nothing scheduled and nothing audible**. Use AM, and fix the gain if your radio allows it.
2. Push the rod in completely, or take the antenna off. Note the **first** number.
3. Pull the rod fully out and note it again. How much did the noise rise?

| The noise rises       | Do this                                                                         | Because more antenna could still add |
| --------------------- | ------------------------------------------------------------------------------- | ------------------------------------ |
| Hardly, about 1 dB    | A ground first, then height, then length                                        | Up to 7 dB to the second number      |
| A little, about 3 dB  | Try a ground or more height                                                     | Up to 3 dB                           |
| Clearly, 6 dB or more | Find a quieter place, or turn a [small loop](./types.md#loop) against the noise | 1.3 dB at most                       |

Indoors the rod usually passes. Outdoors, where it is quiet, it often does not. Test each band, by day and after dark: nature is louder on the low bands and at night. On FM the outside noise is no louder than the radio's own, so there more signal helps directly.

### Which guide next {#next}

| You want                                 | Read                                      |
| ---------------------------------------- | ----------------------------------------- |
| FM without hiss, or in stereo            | [Better FM reception](./fm.md)            |
| Shortwave or mediumwave voices clearer   | [Better AM reception](./am.md)            |
| To know what each step is worth, and why | [The telescopic antenna](./telescopic.md) |
| To hang up a few metres of wire          | [A reel wire](./reel-wire.md)             |
| Another antenna for your flat or garden  | [Antenna types](./types.md)               |

## Safety {#safety}

- **Thunderstorms.** Do not connect or touch an outdoor antenna or a long wire when a thunderstorm is near. Disconnect it when you are not listening, and leave the plug outside or grounded.
- **Static.** Wind, rain and snow charge a long wire even in fine weather, and that can destroy a receiver's input. Touch its end to ground before you connect it, and give the charge a [path to ground](./design-rules.md#protection).
- **Power lines.** Never run a wire over, under or near a power line, or where it could fall onto one.
- **Mains earth.** Do not use the earth contact of a mains socket as a radio ground.

## At your radio {#at-your-radio}

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-17490.png', alt: 'Shortwave screen on 17490 kHz, SIGNAL:39/07, with a green dot and both curves swinging in the plot', do: 'Tune in, rod up, radio in your hand', text: 'The plot shows with Backlight 20, 50 or 90. Green is the first number, yellow the second.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-agc.png', alt: 'Shortwave screen on 17490 kHz with the box Gain/AGC and a large 30 at the top left', do: 'For the rod test, fix the gain', text: 'Click, turn to Gain/AGC (menu 6), click, and choose a number such as 30. Go back to AGC On after the test.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-fm.png', alt: 'FM screen on 94.5 MHz with a large clock, the name ROCKANBY, 0% STEREO and SIGNAL:37/12', do: 'On FM, lay the rod flat', text: '37/12 and 0% STEREO. The percentage climbs as the signal gets clearer: a second meter.' },
  ]"
/>

To do all of this in one evening, step by step: [Make it better](/receivers/ats-mini-berndt/signal#antenna-session). The Planner says the same for any station under [**Antenna** in its details](/planner/using-the-planner#antenna), on FM with the direction to the transmitter.

On another radio, look for an S-meter or signal bars, and judge the clarity by ear.

## Sources {#sources}

- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) and [Grounding of active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html) (the rod and its ground side).
- RSGB EMC Committee: [The background noise on the HF amateur bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf) (the 6 dB rule).
- K. Fockens and others, University of Twente: [Propagation measurements in urban areas](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf) (noise against distance).
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf) (losses in walls).
