# Reading a schedule

A broadcast schedule tells you who transmits on which frequency, and when. Here is how to read one line and turn it into something to tune to. The [Planner](/planner/) does the same for you, for every line at once.

## One schedule line {#schedule-line}

The [EiBi schedule](/planner/sources#eibi) lists the world's shortwave and mediumwave broadcasts, one per line. This line is invented:

```text
6150;1900-2000;1245;D;Example Radio Intl.;E;WEu;
```

| Part                  | Is           | Here                                            |
| --------------------- | ------------ | ----------------------------------------------- |
| `6150`                | Frequency    | 6150 kHz, in the 49 m band                      |
| `1900-2000`           | Time in UTC  | 20:00 to 21:00 in a central European winter     |
| `1245`                | Days         | Monday, Tuesday, Thursday, Friday (1 is Monday) |
| `D`                   | Home country | Germany                                         |
| `Example Radio Intl.` | Station      | The broadcaster's name                          |
| `E`                   | Language     | English                                         |
| `WEu`                 | Target area  | Western Europe                                  |

If the days are empty, the broadcast is daily. The country is the broadcaster's home. The transmitter can stand somewhere else.

## From the line to the station {#use-it}

1. Convert your local time to **UTC**: in central Europe, take off one hour in winter and two in summer ([Time](./radio-basics.md#time)).
2. Look for lines that are on the air now, on today's weekday. The weekday follows UTC too.
3. Prefer a **target area** that includes you. The transmitter's beam points there.
4. Check that the band suits the hour: low bands after dark, high bands by day ([which band at which hour](./day-night-and-the-sun.md#evening-bands)).
5. Set the radio to AM and tune to the frequency.
6. Compare the language you hear with the line. Another station may be using the same frequency.

## A schedule is not a reception forecast {#the-schedule-is-not-a-reception-forecast}

A line is the broadcaster's plan. It does not say how strong the transmitter is or whether the signal reaches you, and a transmitter can be off the air without notice. Plans also change during the season, so use a recent file.

Hearing nothing does not mean that the schedule is wrong. Try another frequency of the same station, or come back an hour later. The reasons are on [What decides what you hear](./what-decides-what-you-hear.md).

::: tip Try it
In the [Planner](/planner/), open one broadcast marked likely and one marked unlikely at the same hour. The detail view gives the reasons. To tune one on the ATS Mini, see [Everyday use](/receivers/ats-mini-berndt/everyday-use).
:::

## Sources {#sources}

- Eike Bierwirth: [EiBi schedules](http://www.eibispace.de/), with the codes for languages, countries and target areas in its README.
