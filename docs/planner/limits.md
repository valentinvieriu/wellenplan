# What the Planner can and cannot do

The Planner gives you a short list of broadcasts worth trying. It does not tell you what you will hear.

## What it does {#what-the-tool-tries-to-do}

- It takes the current EiBi schedule and keeps what is on the air in the 12 hours you look at.
- It estimates how likely each broadcast is to reach your place, and shows the reasons.
- It uses today's solar flux and Kp, and the thunderstorm forecast for your place.
- It gives you the settings for your radio.

## What it does not know {#what-it-cannot-do}

- **Your noise.** A switching power supply next to the radio can hide a station with a score of 80. [Signal and noise](/learn/signal-and-noise#noise-hunt) shows how to find such sources.
- **Your antenna.** The score assumes that you can hear a signal once it arrives.
- **The exact transmitter power, and faults.** The power is what the operator [registered](./sources.md#hfcc), in rough classes, and a station can be off the air for repair.
- **Last-minute changes.** Schedules change during the season. The site fetches new data once a week.
- **The ionosphere of the moment.** The model takes the usual values for the month and the solar flux. It is a rule of thumb, not a ray-tracing program. [How we calculate](./how-we-calculate.md#limits) lists its limits.

::: tip
Try the green ones first, then listen. If you note what you hear, you can [calibrate the model](./how-we-calculate.md#how-to-calibrate-it-yourself) for your place.
:::

[Nothing there?](/learn/finding-a-station#nothing-there) turns these limits into five questions to ask at the radio.
