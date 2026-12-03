# Reading a schedule

A broadcast schedule is a list of plans: which station transmits on which frequency, at which time, in which language and aimed at which region. This page shows how to read one line of it, and why the line does not tell you whether you will hear the station.

New to radio? [Radio basics](./radio-basics.md) explains frequency, bands, modes and time zones in ten minutes.

## In short {#short}

- One schedule line gives frequency, time (UTC), days, country, station, language and target area ([one schedule line](#schedule-line)).
- A schedule says when a station transmits, not whether you can hear it ([the schedule is not a reception forecast](#the-schedule-is-not-a-reception-forecast)).
- Power, antenna direction, the sun, noise and your own antenna decide the rest: see [Day, night and the sun](./day-night-and-the-sun.md) and [What decides what you hear](./what-decides-what-you-hear.md).

## One schedule line {#schedule-line}

One line of the [EiBi schedule](/planner/sources) looks like this. It is an invented example, not a real broadcast:

```text
6150;1900-2000;1245;D;Example Radio Intl.;E;WEu;
```

| Part      | Value                 | Meaning                                                                   |
| --------- | --------------------- | ------------------------------------------------------------------------- |
| Frequency | `6150`                | kHz. In the 49 m band.                                                    |
| Time      | `1900-2000`           | 19:00 to 20:00 UTC, so 20:00 to 21:00 in winter.                          |
| Days      | `1245`                | Monday, Tuesday, Thursday and Friday (1 = Monday). Empty means every day. |
| Country   | `D`                   | Home country of the broadcaster, by ITU code.                             |
| Station   | `Example Radio Intl.` | Name of the broadcaster.                                                  |
| Language  | `E`                   | English.                                                                  |
| Target    | `WEu`                 | Aimed at Western Europe.                                                  |

What the line **does not** say: whether you can hear it. It does not give the transmitter power, the antenna direction or the weather in the ionosphere, and the station may have changed its plan since the file was written. A line is a plan. Whether you hear it is what [Propagation](./day-night-and-the-sun.md#propagation) and the [Planner](/planner/) estimate, and what your own listening decides. The field list is on [Sources](/planner/sources). For the clock the times use, see [Time](./radio-basics.md#time).

## The schedule is not a reception forecast {#the-schedule-is-not-a-reception-forecast}

The EiBi schedule lists about 9,000 lines per season: frequency, time, station, language, target area. That is the _plan_ of the broadcasters. Whether you hear it depends on physics between the transmitter and your antenna, on the sun, and on your own room.

Schedules change during the season; EiBi is updated often, and so is the data in the Planner. A transmitter can also be down for repair without the schedule saying so.

::: tip Try it in the Planner
Open the [Planner](/planner/) and pick one broadcast marked likely and one marked unlikely at the same hour. The detail view shows the schedule line and, next to it, the reasons for the score.
:::

::: info On your ATS Mini
How to turn a schedule line into a tuned station on the radio: [Everyday use](/receivers/ats-mini-berndt/everyday-use).
:::

## Sources {#sources}

- [EiBi schedules](http://www.eibispace.de/): field layout and the A and B seasons.
- [Coordinated Universal Time](https://en.wikipedia.org/wiki/Coordinated_Universal_Time) and [Central European Time](https://en.wikipedia.org/wiki/Central_European_Time): the clock the times use.
- The schedule and the live data: [Sources](/planner/sources).
