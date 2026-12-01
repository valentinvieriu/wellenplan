# The challenge

"What can I hear right now?" sounds like a lookup. It is not.

New to radio? [Radio basics](./radio-basics.md) explains frequency, bands, modes and time zones in ten minutes.

## In short {#short}

- A schedule says when a station transmits, not whether you can hear it ([the schedule is not a forecast](#the-schedule-is-not-a-reception-forecast)).
- What reaches you depends mostly on the sun: low bands such as 49 m need the night, high bands need daylight ([the ionosphere and the sun](#the-ionosphere-and-the-sun)).
- The season, the solar cycle and geomagnetic storms shift this further ([season](#season-and-solar-cycle), [storms](#geomagnetic-storms)).
- Transmitter power, your noise and your antenna decide the rest, and the tool cannot see them ([noise](#local-noise), [antenna](#a-small-antenna), [what it cannot do](#what-it-cannot-do)).
- So treat the result as a short list of things worth trying, then listen.

A broadcast schedule tells you when a station _transmits_ (see [reading a schedule](./radio-basics.md#reading-a-schedule)). It says nothing about whether the signal reaches your living room, and whether it is strong enough to beat the noise there. The same transmitter can boom in on Tuesday and be gone on Wednesday.

## The schedule is not a reception forecast {#the-schedule-is-not-a-reception-forecast}

The EiBi schedule lists about 9,000 lines per season: frequency, time, station, language, target area. That is the _plan_ of the broadcasters. Whether you hear it depends on physics between the transmitter and your antenna, on the sun, and on your own room.

## The ionosphere and the sun {#the-ionosphere-and-the-sun}

Shortwave travels far because the upper atmosphere bends it back to Earth. That reflection depends on the sun. ([Radio basics](./radio-basics.md#propagation) shows the ground wave, the sky wave and the skip zone.)

![Two side views, day and night. By day the D layer absorbs a low-band signal while a high-band signal bounces off the dense F2 layer. At night the D layer is gone: the low-band signal bounces off the F2 layer and the high-band signal escapes through the thin layer.](./img/radio-basics-daynight.svg)

_Low bands need the night, high bands need daylight. Illustration._

- **Day and night.** In daylight the D layer (about 60 to 90 km up) soaks up low shortwave frequencies. Signals below roughly 10 MHz die by day and come alive after sunset, when the D layer fades. This is why 49 m and 41 m are the evening bands (see [which bands are evening bands](./radio-basics.md#evening-bands)).
- **The F2 layer.** High up (about 250 to 400 km) it does the real reflecting. Higher frequencies pass through it unless it is dense enough. By day it is dense, at night it thins out.
- **MUF, the maximum usable frequency.** The highest frequency the layer will still bend back on a given path. Above it, the signal escapes into space. Longer paths allow a higher MUF than short ones.
- **The skip zone.** (See the drawing in [Radio basics](./radio-basics.md#propagation).) Skywaves come down far from the transmitter. Between the groundwave range and the point where the sky signal lands there is a ring where you hear nothing. A station 300 km away can be silent on a frequency that a station 1,500 km away fills.
- **The grey line.** At dawn and dusk the boundary between day and night can carry signals unusually well. Paths along that line are worth a try.

## Season and solar cycle {#season-and-solar-cycle}

Winter nights are long, so high-latitude paths stay dark for hours. The sun's activity swings over about 11 years. More activity (higher solar flux) makes the F2 layer denser, so higher bands open. At a low point of the cycle, 25 m and 22 m can stay empty in the evening while 49 m is crowded.

## Geomagnetic storms {#geomagnetic-storms}

When the sun throws charged particles at Earth, the planetary K index (Kp) rises. At Kp 5 and above the ionosphere gets disturbed, especially on paths through the far north. Signals fade, flutter, or vanish for hours.

## Transmitter power and antenna direction {#transmitter-power-and-antenna-direction}

EiBi does not publish transmitter power or antenna patterns. A 500 kW station with a beam aimed at your region is a different animal from a 10 kW transmitter aimed at another continent, even when both are at the same distance and frequency. The _target area_ in the schedule is the only hint. A broadcast aimed at you should be better than one aimed away.

## Local noise {#local-noise}

At home, noise is often the real limit:

- LED lamps, USB chargers and switching power supplies radiate buzzing and hash across the shortwave bands.
- A thunderstorm within a few hundred kilometres adds crackle, mainly below 10 MHz.
- Your location indoors, on the wrong side of the building, makes a difference of several S units.

Why noise sets the limit, and what to do about it: [Antenna basics](/guide/antennas/#noise).

## A small antenna {#a-small-antenna}

A telescopic whip on a pocket radio catches a fraction of what a long wire does. Strong broadcasters with a good beam still come through; weak ones do not. The tool errs on the side of what _can_ work, not what is guaranteed. What a bigger antenna can and cannot add, and which one to try: [Antenna basics](/guide/antennas/) and [Antenna types](/guide/antennas/types#choose).

## Shared frequencies {#shared-frequencies}

Several stations often share one frequency at different times, and sometimes at the same time from different sites. Even a "likely" broadcast may be covered by another one. The detail view of each broadcast lists others on the same frequency.

## What the tool tries to do {#what-the-tool-tries-to-do}

- Take the current EiBi season and keep what is on the air in your window.
- Estimate, from a simple physical model, how likely each broadcast is to reach you, and say _why_.
- Pull in live conditions: solar flux, Kp, thunderstorm risk at your place.
- Show it as a calendar and hand you tuning information for your radio. See [Using the Planner](./using-the-planner.md) for what each part of the screen does.

## What it cannot do {#what-it-cannot-do}

- It is a rule of thumb, not a ray-tracing program. See [how we calculate](./how-we-calculate.md) for the full list of limits.
- It does not know your noise floor (see [Measuring antennas](/guide/antennas/measuring) for how to judge it, and [Signal and noise](/receivers/ats-mini-berndt/signal#noise-floor) for the ATS Mini), your antenna, or whether a transmitter is down for repair.
- Schedules change during the season; EiBi is updated often, and so is this data. See [sources](./sources.md).

::: tip
Use the result as a short list of things worth trying, then listen. Your radio is the final judge. If you log what you hear, you can [calibrate the model](./how-we-calculate.md#how-to-calibrate-it-yourself).
:::

## Sources {#sources}

- The model and its limits: [How we calculate](./how-we-calculate.md), built on `src/domain/propagation.ts`.
- Radio background (ground wave, sky wave, D and F2 layers, skip zone, time): [Radio basics](./radio-basics.md) and its sources.
- The schedule and the live data: [Sources](./sources.md).
