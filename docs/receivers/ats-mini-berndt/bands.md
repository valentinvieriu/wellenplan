# Bands and Presets

Which entry of the **BAND** menu holds the station you want, and what the coloured line under the scale means.

## Choose a preset {#choose}

A **preset** is a tuning range of this radio. It sets how far the knob can turn, and the [NumPad](./controls.md#numpad) accepts only frequencies inside it.

1. Click the knob, turn to **BAND** (item 10) and click.
2. Turn to a preset and click.

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-band.png', alt: 'The BAND list with SW, 292, FM, MW1 and MW2. FM is highlighted.', do: 'SW is everything below 30 MHz', text: 'The list is a ring: from FM turn left past 292.' },
    { src: '/receivers/ats-mini-berndt/screens/sw2-band.png', alt: 'The BAND list with 80M, SW1, Europa, 40M and SW3. Europa is highlighted, and the top of the screen reads SW2.', do: 'Europa is SW2', text: 'The list says Europa, the top of the screen SW2. It holds the 49 m band.' },
  ]"
/>

| You want                         | Take                                        |
| -------------------------------- | ------------------------------------------- |
| FM                               | **FM**                                      |
| Longwave or mediumwave           | **MW1**                                     |
| An evening on shortwave          | **Europa** (SW2, 49 m), then **SW3** (41 m) |
| Around sunrise and sunset        | **SW4** (31 m)                              |
| The middle of the day            | **SW5** (25 m), then **SW7** (19 m)         |
| Any frequency, or you are unsure | **SW**, beside 292                          |

::: tip The entry SW is called ALL here
It covers 145 to 30000 kHz. The November 2026 firmware shows it as **SW**, older builds as **ALL**. This site and the Planner say ALL, so that nobody confuses it with SW1 to SW9.
:::

ALL tunes like any other preset. Only the scan differs: it goes by [kind of band](./scanning.md#etm-range) and not from end to end. Picking a station from the **Station** menu also puts you into ALL.

Each preset remembers its own frequency, step and bandwidth.

## Find a broadcast band {#broadcast}

Schedules name a **metre band**, such as 49 m. That is an international range for broadcasters and not a setting of the radio ([what a band is](/learn/frequency-and-bands#bands)). The chart shows which preset it lies in.

![Two strips of a frequency axis from 0 to 30 MHz. Blue boxes are the presets, green blocks below them the broadcast bands. 49 m lies in SW2, 41 m in 40M and SW3, 31 m in SW4, 25 m in SW5, 22 m in SW6, 19 m in SW7, 16 m in SW8 and 13 m in SW9. Two dashed boxes at 18 to 20 and 22.8 to 26 MHz are marked only ALL. They hold 15 m and most of 11 m.](./img/bands-presets.svg)

_Blue: presets. Green: broadcast bands. Dashed: no preset but ALL._

**Only ALL reaches** 11000 to 11100, 18000 to 20000 and 22800 to 26000 kHz. That includes the whole 15 m broadcast band and most of 11 m.

**For 41 m take SW3.** The preset 40M ends at 7300 kHz, in the middle of the band.

## All presets {#presets}

The number is the band code in [`mem.txt`](./files.md#mem-txt) and in the serial command [`B<nn>`](./remote-control.md#commands).

| No. | Name                    |     Range, kHz | Broadcast bands and other uses    |
| --: | ----------------------- | -------------: | --------------------------------- |
|   0 | FM                      |  64 to 108 MHz | FM broadcasting                   |
|   1 | MW1                     |    150 to 1720 | Longwave and mediumwave           |
|   2 | MW2                     |    486 to 1701 | Mediumwave                        |
|   3 | MW3                     |   1700 to 3500 | 120 m, 90 m; amateurs on 160 m    |
|   4 | 80M                     |   3500 to 4000 | 75 m; amateurs on 80 m            |
|   5 | SW1                     |   4000 to 5510 | 60 m                              |
|   6 | SW2, in the list Europa |   5500 to 6500 | 49 m                              |
|   7 | 40M                     |   6500 to 7300 | Amateurs on 40 m; 41 m up to 7300 |
|   8 | SW3                     |   7200 to 9010 | 41 m                              |
|   9 | SW4                     |  9000 to 11000 | 31 m; amateurs on 30 m            |
|  10 | SW5                     | 11100 to 13000 | 25 m                              |
|  11 | SW6                     | 13000 to 14000 | 22 m                              |
|  12 | 20M                     | 14000 to 15000 | Amateurs on 20 m                  |
|  13 | SW7                     | 15000 to 17000 | 19 m                              |
|  14 | SW8                     | 17000 to 18000 | 16 m                              |
|  15 | 15M                     | 20000 to 21400 | Amateurs on 15 m, up to 21400     |
|  16 | SW9                     | 21400 to 22800 | 13 m                              |
|  17 | CB                      | 26000 to 28000 | CB radio; 11 m from 26000         |
|  18 | 10M                     | 28000 to 30000 | Amateurs on 10 m                  |
|  19 | SW, here ALL            |   145 to 30000 | Everything below 30 MHz           |
|  20 | 292                     |   9600 to 9700 | Around Channel 292 on 9670 kHz    |

Where two presets overlap, such as 7200 to 7300 kHz in 40M and SW3, the same frequency can be stored under either number.

## The coloured line under the scale {#labels}

In AM the lowest line of the screen shows who uses the stretch you see:

| Colour    | Who              | Where, kHz                                                |
| --------- | ---------------- | --------------------------------------------------------- |
| Green     | Broadcasters     | Longwave, mediumwave and the metre bands from 120 to 11 m |
| Pink      | Radio amateurs   | The amateur bands from 160 to 10 m                        |
| Blue      | CB radio         | 26965 to 27405                                            |
| Cyan      | Air traffic      | 3400 to 3500, 5450 to 5730, 6525 to 6765                  |
| Red       | Military         | 4000 to 4063                                              |
| Dark blue | Ships and coasts | 4063 to 4438, 6200 to 6525, 8195 to 8815, 12330 to 13200  |

No colour means that the firmware has no entry there. The **60 m** broadcast band (4750 to 5060 kHz) is one of these gaps.

A [scan in ALL](./scanning.md#etm-range) follows the same list, so it skips 60 m. It also leaves out longwave and mediumwave, although they are green. Scan 60 m in **SW1**, and mediumwave in **MW1** or **MW2**.

The yellow marks above the line are stations of the radio's directory in AM, and hits of the [last scan](./scanning.md#etm-walk) in FM.

## Sources {#sources}

- The tables come from the firmware of 19 November 2026, read with the script described in [Inside the firmware image](./firmware-image.md#builds).
- H. J. Berndt: [devlog of the firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), sections `#band` and `#etmam`.
