---
description: Read a line of the shortwave schedule, turn UTC into your own time, pick the station you will probably hear, and find out why nothing is there.
---

<script setup>
import LessonPath from "../../src/ui/components/learn/lesson-path.vue";
import Spotlight from "../../src/ui/components/learn/spotlight.vue";
import ScheduleLine from "../../src/ui/components/learn/schedule-line.vue";
import ClockStrip from "../../src/ui/components/learn/clock-strip.vue";
import StationBeam from "../../src/ui/components/learn/station-beam.vue";
import StationChecklist from "../../src/ui/components/learn/station-checklist.vue";
</script>

<LessonPath lesson="stations" />

# Finding a station

One line of a schedule tells you who is on the air, when, from where and for whom. After this lesson you can pick the station you will probably hear, and find out in a minute why another one is not there.

## One line of the schedule {#schedule-line}

[EiBi](/planner/sources#eibi) is a free list of the world's shortwave and mediumwave broadcasts, one line for each. The radio can carry this list and shows the line for your frequency and the hour. This is the line of the station you know from the other lessons. Choose a field to see what it says:

<ScheduleLine />

These are the codes you will meet most:

| Field    | Codes                                                                                                                                                                                                        |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| days     | empty: daily. `1245`: Monday, Tuesday, Thursday and Friday. `Mo-Fr`, `SaSu`. `irr`: irregular. The number behind the date on the ATS Mini's screen counts differently: there `-1` is Sunday                  |
| home     | `CHN` China, `D` Germany, `ROU` Romania, `USA`                                                                                                                                                               |
| language | `E` English, `D` German, `F` French, `S` Spanish, `R` Russian, `A` Arabic, `M` Mandarin                                                                                                                      |
| for      | `Eu` Europe, `WEu` and `CEu` its west and centre, `NAf` North Africa, `ME` Middle East, `SAs` South Asia, `FE` Far East, `Oc` Oceania, `NAm` North America. A country's code means listeners in that country |
| from     | `ka`: a site in the home country. `/OMA-a`: a site in another country, here Oman. Empty: the main site, or not known                                                                                         |

The rest of the line, `0;;` here, is bookkeeping for the list.

## UTC and your clock {#time}

Shortwave crosses time zones, so schedules use one clock for the whole world: **UTC**, practically the same as GMT. The clock in Munich is one hour ahead of it in winter and two in summer.

<ClockStrip />

The weekday follows UTC too. At half past midnight in Munich, it is still the day before.

Broadcasters change their schedules on the days when the European clocks change. The **A season** starts on the last Sunday of March, the **B season** on the last Sunday of October. Many stations then move to another hour or frequency.

**What to do:** read UTC off the screen instead of calculating, and use the list of the current season.

## Is it aimed at you? {#beam}

Shortwave broadcasters send most of their power in one direction, towards the **target area**. In the hour of our example, China Radio International sends in English from Kashgar to three of them:

<StationBeam />

On the way to the target area, or beyond it, your chances are good too. Beside the beam they are lower. Power counts as well: with all else equal, 500 kW arrives 17 dB stronger than 10 kW. The schedule does not list it, but the Planner knows the [registered power](/planner/sources#hfcc) of many stations and shows it in their details.

**What to do:** take the stations that are on now, keep the bands that are open at this hour, and start with a station aimed at your region.

## Who is it really? {#shared-frequencies}

Several stations can share a frequency. The strongest covers the others, and which one that is can change from day to day.

<Spotlight :on="['schedule']" src="/receivers/ats-mini-berndt/screens/sw-eibi.png" alt="The radio on 6070 kHz in AM at 06:04 UTC. The large name reads GER Ch292, the orange line 0000-2400 CAN CFRX Toronto, CFRB 1010 E NAm. SIGNAL is 00/00.">

6070 kHz, two answers: the large name says Channel 292 from Germany, the orange line says CFRX from Toronto. Both are on the schedule around the clock. The radio cannot tell which one you hear.

</Spotlight>

**What to do:** trust your ears. Compare the language with the line, and wait for the announcement on the hour. If the station has a second frequency at that time, tune there: the same voice on both settles it.

## Nothing there? {#nothing-there}

Two minutes after 17490 kHz the radio stood on 15690 kHz. The orange line named a station, and there was nothing to hear. Five questions find the cause, the quick ones first. The first "no" is usually the reason. Here there are two:

<StationChecklist />

Five times yes, and still nothing? A schedule says what is planned, not what is on the air. The transmitter can be off or weak, or the plan has changed. Try another frequency of the station, or come back an hour later.

## At your radio {#at-your-radio}

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-fm.png', alt: 'FM on 94.5 MHz with a large orange clock, 09:20, and the date 23.12.26 at the top', do: 'Set the clock', text: 'Tune to a strong FM station and wait up to a minute. It sends the time, and the radio then knows UTC as well.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-step.png', alt: 'The Step list on 17490 kHz with 5 highlighted', do: 'Choose AM and Step 5', text: 'Shortwave stations sit 5 kHz apart. One kHz beside the station, the radio finds no line.' },
    { src: '/receivers/ats-mini-berndt/screens/sw-search.png', alt: 'The radio on 6155 kHz with the word SEARCH in the mode box', do: 'Tune, then let go of the knob', text: 'SEARCH: the radio looks through the list for this frequency and hour.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-17490.png', alt: 'The radio on 17490 kHz with the orange line 0700-0900 CHN China Radio Int. E Eu', do: 'Read the orange line', text: 'It is the first line that fits. The radio does not check the weekday and does not mention a second station.' },
  ]"
/>

The line needs the file `eibi.txt` on the radio ([how to get it there](/receivers/ats-mini-berndt/files#eibi)). On another radio, look for a clock you can set to UTC, and read the list on a computer.

The [Planner](/planner/) asks the first three questions for every line of the schedule at once, for your place and the hour you choose. The best station stands on top, with the mode and the step to set. The fifth question stays with you: the Planner knows neither your noise nor your antenna.

## Sources {#sources}

- Eike Bierwirth: [EiBi schedules](http://www.eibispace.de/), winter season B26. The codes and the advice on target areas are from its README.
- The three scores on the map: [How we calculate](/planner/how-we-calculate).
