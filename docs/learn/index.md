---
title: Learn
description: Six short lessons that take you from the numbers on the dial to a station you can name.
aside: false
pageClass: course-page
---

<script setup>
import CourseMap from "../../src/ui/components/learn/course-map.vue";
import CourseLessons from "../../src/ui/components/learn/course-lessons.vue";
</script>

# Learn radio in six short lessons

A radio like this one leaves the choices to you: the frequency, the mode, the filter, the antenna. Six short lessons show what each choice does, so that you turn the knob on purpose. No physics needed, and no radio either, although it is more fun with one beside you.

<CourseMap />

<CourseLessons />

## Before you start {#before}

Three things make the radio show what the lessons talk about. On the ATS Mini, click the knob for the menu, turn to an item, click, turn to the value and click again.

1. **The clock.** Stay on a strong FM station for a minute. It sends the time.
2. **The plot,** a small chart of the last minute: set **Backlight** to 90. That sounds odd, but on this firmware some brightness values are also switches.
3. **The schedule,** so that the radio can name a station: [copy `eibi.txt` to it](/receivers/ats-mini-berndt/files#eibi). It can wait until lesson 6.

To change the volume, hold the knob until **Volume** appears, let go, and turn.

## The same six on the screen {#screen}

One real station goes with you through all six lessons: China Radio International on 17490 kHz, sent from Kashgar in the far west of China, 5,100 km from the radio in Munich. Every lesson explains one part of this screen.

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/learn-17490.png"
  alt="Shortwave screen on 17490 kHz in AM: SIGNAL:39/07 with a green dot, a green plot with a yellow line at the left, 08:24 UTC, a small ka under the band name, an orange line with 0700-0900, CHN China Radio Int., E and Eu, and the scale with its red pointer below"
  caption="17490 kHz on 23 December 2026, on an ATS Mini. Another radio shows most of the same facts in other places."
  :marks="[
    { x: 0.37, y: 0.42, label: 'The frequency', text: 'the station’s address on the dial.' },
    { x: 0.735, y: 0.17, label: 'The mode', text: 'how the sound is packed into the wave.' },
    { x: 0.735, y: 0.595, label: 'The hour', text: 'in UTC, the clock of all schedules. The sun decides which bands are open.' },
    { x: 0.735, y: 0.30, label: 'Signal and noise', text: '39 is how strong it is, 07 is how clear.' },
    { x: 0.245, y: 0.42, label: 'The plot', text: 'move the antenna and watch these two lines.' },
    { x: 0.25, y: 0.70, label: 'The schedule', text: 'who should be here now, from where, for whom.' },
  ]"
/>

## After the lessons {#next}

- **Hear it better:** guides for [FM](./antennas/fm.md), for [mediumwave and shortwave](./antennas/am.md), for the [telescopic rod](./antennas/telescopic.md) and for a [reel wire](./antennas/reel-wire.md).
- **Build or measure an antenna:** start with the [types](./antennas/types.md).
- **Know your radio:** the [ATS Mini handbook](/receivers/ats-mini-berndt/) has every button and menu.
- **Listen now:** the [Planner](/planner/) does the sums of lessons 3 and 6 for your place and hour.

## Words you will meet {#glossary}

<dl class="glossary-list">
<dt>AGC</dt><dd>Automatic gain control. The radio turns itself down on strong signals and up on weak ones, so the volume stays even.</dd>
<dt>dB, dBµV</dt><dd>Decibels compare two levels. dBµV is a level at the antenna socket.</dd>
<dt>DX</dt><dd>Listening to distant stations.</dd>
<dt>Fading</dt><dd>A signal that slowly rises and falls. Also written QSB.</dd>
<dt>Kp</dt><dd>How disturbed the Earth's magnetic field is, from 0 to 9. High is bad for shortwave.</dd>
<dt>MUF</dt><dd>Maximum usable frequency: the highest one that still comes back from the sky on a given path.</dd>
<dt>PI code</dt><dd>Four characters in the RDS data that identify an FM station, for example D312.</dd>
<dt>QRM, QRN</dt><dd>QRM is interference made by people, other stations included. QRN is natural noise, mainly lightning.</dd>
<dt>RSSI</dt><dd>Received signal strength, station and noise together.</dd>
<dt>SNR</dt><dd>Signal-to-noise ratio: how far the station stands out from the noise.</dd>
<dt>UTC</dt><dd>The one clock that all schedules use.</dd>
</dl>
