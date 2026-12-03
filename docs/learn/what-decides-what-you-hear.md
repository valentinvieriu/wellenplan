# What decides what you hear

"What can I hear right now?" sounds like a lookup. It is not. A schedule says when a station transmits, not whether the signal reaches your living room and beats the noise there. The same transmitter can boom in on Tuesday and be gone on Wednesday. Besides the sun ([Day, night and the sun](./day-night-and-the-sun.md)), three things decide.

## In short {#short}

- A schedule says when, not whether ([Reading a schedule](./reading-a-schedule.md)).
- Transmitter power and the direction of the beam matter, and the schedule does not list them ([power and direction](#transmitter-power-and-antenna-direction)).
- A small antenna catches a fraction of what a long wire does ([a small antenna](#a-small-antenna)).
- Several stations often share one frequency ([shared frequencies](#shared-frequencies)). Your own noise is the fourth factor: see [Signal and noise](./signal-and-noise.md).
- So treat any estimate as a short list of things worth trying, then listen.

## Transmitter power and antenna direction {#transmitter-power-and-antenna-direction}

EiBi does not publish transmitter power or antenna patterns. A 500 kW station with a beam aimed at your region is a different animal from a 10 kW transmitter aimed at another continent, even when both are at the same distance and frequency. The _target area_ in the schedule is the only hint. A broadcast aimed at you should be better than one aimed away.

## A small antenna {#a-small-antenna}

A telescopic whip on a pocket radio catches a fraction of what a long wire does. Strong broadcasters with a good beam still come through; weak ones do not. The Planner errs on the side of what _can_ work, not what is guaranteed. What a bigger antenna can and cannot add, and which one to try: [Antenna basics](/learn/antennas/) and [Antenna types](/learn/antennas/types#choose).

## Shared frequencies {#shared-frequencies}

Several stations often share one frequency at different times, and sometimes at the same time from different sites. Even a "likely" broadcast may be covered by another one. The detail view of each broadcast lists others on the same frequency.

::: tip Try it in the Planner
Open the detail view of a broadcast and read the other stations on the same frequency. Then compare a broadcast whose target area is your region with one aimed elsewhere at the same hour. See also [what the Planner can and cannot do](/planner/limits).
:::

::: info On your ATS Mini
What the supplied telescopic antenna can and cannot do, band by band: [Antennas](/receivers/ats-mini-berndt/antennas).
:::

## Sources {#sources}

- The model and its limits: [How we calculate](/planner/how-we-calculate), built on `src/domain/propagation.ts`.
- The schedule: [Sources](/planner/sources) (EiBi has no power or antenna data).
