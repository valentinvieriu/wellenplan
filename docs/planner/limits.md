# What the Planner can and cannot do

The Planner turns a schedule and a simple physical model into a short list of broadcasts worth trying. This page says what it tries to do and where it stops.

## In short {#short}

- It keeps what is on the air in your window, estimates how likely each broadcast is to reach you, and says why.
- It is a rule of thumb, not a ray-tracing program. The model is explained in [How the score is calculated](/planner/how-we-calculate).
- It does not know your noise floor, your antenna, or whether a transmitter is down.

## What the tool tries to do {#what-the-tool-tries-to-do}

- Take the current EiBi season and keep what is on the air in your window.
- Estimate, from a simple physical model, how likely each broadcast is to reach you, and say _why_.
- Pull in live conditions: solar flux, Kp, thunderstorm risk at your place.
- Show it as a calendar and hand you tuning information for your radio. See [Using the Planner](./using-the-planner.md) for what each part of the screen does.

## What it cannot do {#what-it-cannot-do}

- It is a rule of thumb, not a ray-tracing program. See [how we calculate](./how-we-calculate.md) for the full list of limits.
- It does not know your noise floor (see [Measuring antennas](/learn/antennas/measuring) for how to judge it, and [Signal and noise](/learn/signal-and-noise#noise-floor)), your antenna, or whether a transmitter is down for repair.
- Schedules change during the season; EiBi is updated often, and so is this data. See [sources](./sources.md).

::: tip
Use the result as a short list of things worth trying, then listen. Your radio is the final judge. If you log what you hear, you can [calibrate the model](./how-we-calculate.md#how-to-calibrate-it-yourself).
:::

The reasons behind the limits are in the Learn section: [What decides what you hear](/learn/what-decides-what-you-hear), [Day, night and the sun](/learn/day-night-and-the-sun) and [Signal and noise](/learn/signal-and-noise).

## Sources {#sources}

- The model and its limits: [How we calculate](./how-we-calculate.md), built on `src/domain/propagation.ts`.
- The schedule and the live data: [Sources](./sources.md).
