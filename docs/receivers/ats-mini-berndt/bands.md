# Bands and presets

## Find the right range for a frequency {#short}

**10 BAND** sets the limits for the knob, the keypad and most scans. If a number won’t go in, try **ALL** (labelled **SW** in the November 2026 image) for 145–30000 kHz. For a local station such as 94.5 MHz choose **FM**.

| You have…                        | Use                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| A frequency, e.g. 6160 kHz       | [Tuning ranges](#presets). SW2 covers 5500–6500 kHz.                                                   |
| A schedule band, e.g. 49 m       | [Metre bands](#broadcast). All of 49 m fits inside SW2.                                                |
| A number in a memory file        | [Preset index](#presets). Code 6 is SW2. It’s different from the number of the menu item, **10 BAND**. |
| An unexpected label on the scale | [Band labels](#labels), a separate table in the firmware.                                              |

For a first evening in Europe, try [SW2](./scanning.md#band-monitor), SW3 or SW4. In a narrow preset **22 ETM** searches the whole range. In ALL, start on the green line to [scan the broadcast bands](./everyday-use.md#scan).

![The 41 m broadcast band overlaps the 40M and SW3 presets. The 15 m broadcast band falls in a gap between SW8 and 15M. Use ALL for that gap.](./img/bands-presets.svg)

_Trace the green strip on each scale. At 7250 kHz you can choose 40M or SW3. To follow the whole 41 m band up to 7450, use SW3. On the lower scale, the **15M** amateur preset misses the entire **15 m broadcast band**. Use **ALL** or **SW** there._

Limits come from [two firmware images](#method). [Check your build](./check-on-your-radio.md#check-build) if the names differ.

## BAND menu presets {#presets}

| Index | Name     | Lower kHz | Upper kHz | Default kHz | Type |
| ----: | -------- | --------: | --------: | ----------: | ---: |
|     0 | FM       |     64000 |    108000 |       88800 |    0 |
|     1 | MW1      |       150 |      1720 |         648 |    1 |
|     2 | MW2      |       486 |      1701 |         518 |    1 |
|     3 | MW3      |      1700 |      3500 |        2500 |    1 |
|     4 | 80M      |      3500 |      4000 |        3700 |    1 |
|     5 | SW1      |      4000 |      5510 |        5505 |    2 |
|     6 | SW2      |      5500 |      6500 |        6085 |    2 |
|     7 | 40M      |      6500 |      7300 |        7100 |    2 |
|     8 | SW3      |      7200 |      9010 |        7200 |    2 |
|     9 | SW4      |      9000 |     11000 |        9500 |    2 |
|    10 | SW5      |     11100 |     13000 |       11900 |    2 |
|    11 | SW6      |     13000 |     14000 |       13500 |    2 |
|    12 | 20M      |     14000 |     15000 |       14230 |    2 |
|    13 | SW7      |     15000 |     17000 |       15300 |    2 |
|    14 | SW8      |     17000 |     18000 |       17500 |    2 |
|    15 | 15M      |     20000 |     21400 |       21100 |    2 |
|    16 | SW9      |     21400 |     22800 |       21500 |    2 |
|    17 | CB       |     26000 |     28000 |       27500 |    2 |
|    18 | 10M      |     28000 |     30000 |       28400 |    2 |
|    19 | SW / ALL |       145 |     30000 |       15000 |    2 |

The numbers are in kHz. FM uses 10 kHz units in [memory files](./files.md#record-fields), so the default of 88800 kHz (88.8 MHz) is stored as `08880`. The Type column reproduces the firmware field. Its exact purpose is uncertain.

::: details Why do I also see 292?
Both images have an extra record after 19 named `292`, covering 9600–9700 kHz with 9670 as the default. The directory associates 9670 with Channel 292. The November build accepts index 20 in `setting.txt` and cycles through 21 records over serial. Whether the extra entry appears on every radio’s BAND menu is unconfirmed. Wellenplan uses the 20 presets above.
:::

## What the presets leave out {#coverage}

Only ALL covers the gaps **between** 11000 and 11100, 18000 and 20000, and 22800 and 26000 kHz. That includes the 15 m broadcast band, the 12 m amateur band and most of 11 m. The listed endpoints themselves belong to the neighbouring presets.

Other presets overlap. MW1 includes all of MW2. At 7250 kHz, for example, both 40M and SW3 work. When you [save a memory](./memories-and-stations.md), the band code determines which range you return to.

## Broadcast bands by preset {#broadcast}

Find the metre band in the first column, then select the preset on the right. SW2 covers a wider range than 49 m, so a scan can turn up stations outside that broadcast band.

| Broadcast band | Range kHz   | Preset                                   |
| -------------- | ----------- | ---------------------------------------- |
| 120 m          | 2300-2495   | MW3                                      |
| 90 m           | 3200-3400   | MW3                                      |
| 75 m           | 3900-4000   | 80M                                      |
| 60 m           | 4750-5060   | SW1                                      |
| 49 m           | 5900-6200   | SW2                                      |
| 41 m           | 7200-7450   | 40M (to 7300) and SW3                    |
| 31 m           | 9400-9900   | SW4                                      |
| 25 m           | 11600-12100 | SW5                                      |
| 22 m           | 13570-13870 | SW6                                      |
| 19 m           | 15100-15800 | SW7                                      |
| 16 m           | 17480-17900 | SW8                                      |
| 15 m           | 18900-19020 | all-band only                            |
| 13 m           | 21450-21850 | SW9                                      |
| 11 m           | 25670-26100 | all-band only up to 26000; CB from 26000 |

The 60 m range (4750 to 5060 kHz) is the tropical broadcast band. It is not in the second table, which labels a different "60m" (see below).

## Band labels by frequency range {#labels}

The images contain a second table of 12-byte records: a name, a lower and an upper limit and a category number. How the radio uses it on screen is not verified. It presumably supplies the band name shown for the tuned frequency. Category values as read: 0 on broadcast bands, 1 on amateur bands, 2 on CB. These meanings are inferred from the entries.

| Label | Lower kHz | Upper kHz | Category |
| ----- | --------: | --------: | -------: |
| LW    |       150 |       283 |        0 |
| MW    |       522 |      1606 |        0 |
| 160m  |      1810 |      1880 |        1 |
| 120m  |      2300 |      2495 |        0 |
| 90m   |      3200 |      3400 |        0 |
| 80m   |      3500 |      3800 |        1 |
| 75m   |      3900 |      4000 |        0 |
| 60m   |      5352 |      5367 |        1 |
| 49m   |      5900 |      6200 |        0 |
| 40m   |      7000 |      7199 |        1 |
| 41m   |      7200 |      7450 |        0 |
| 31m   |      9400 |      9900 |        0 |
| 30m   |     10100 |     10150 |        1 |
| 25m   |     11600 |     12100 |        0 |
| 22m   |     13570 |     13870 |        0 |
| 20m   |     14000 |     14350 |        1 |
| 19m   |     15100 |     15800 |        0 |
| 16m   |     17480 |     17900 |        0 |
| 17m   |     18070 |     18170 |        1 |
| 15m   |     18900 |     19020 |        0 |
| 10m   |     21000 |     21449 |        1 |
| 13m   |     21450 |     21850 |        0 |
| 12m   |     24890 |     24990 |        1 |
| 11m   |     25670 |     26100 |        0 |
| CB    |     26965 |     27405 |        2 |
| 10m   |     28000 |     30000 |        1 |

Two things to watch:

- The label `10m` at 21000 to 21449 kHz is read as it stands in the image. That range is the 15 m amateur band, so the string looks like a slip in the firmware. It is reported here unchanged.
- `60m` at 5352 to 5367 kHz is the amateur allocation. The 60 m broadcast band (4750 to 5060 kHz) has no label of its own in this table.

Directly after this table the images hold utility ranges with categories 3, 4 and 5. The list may be incomplete:

| Label | Lower kHz | Upper kHz |
| ----- | --------: | --------: |
| AIR   |      3400 |      3500 |
| MIL   |      4000 |      4063 |
| SEA   |      4063 |      4438 |
| AIR   |      5450 |      5730 |
| SEA   |      6200 |      6525 |
| AIR   |      6525 |      6765 |
| SEA   |      8195 |      8815 |
| SEA   |     12330 |     13200 |

## Differences from the open-source ATS Mini firmware {#upstream}

The record layout also appears in an early open-source Mini Radio project. Compared with its `band.ino` ([zhang-chong/4732mini](https://github.com/zhang-chong/4732mini)), these limits differ; the other presets are the same:

| Preset   | Berndt builds | Upstream   |
| -------- | ------------- | ---------- |
| MW1      | 150-1720      | 153-1719   |
| MW2      | 486-1701      | 531-1701   |
| MW3      | 1700-3500     | 1701-3501  |
| SW1      | upper 5510    | upper 5500 |
| SW3      | upper 9010    | upper 8000 |
| All-band | lower 145     | lower 150  |

The official ATS Mini firmware is a different project, see [Sources](./sources.md#primary). Do not carry band codes between the two without checking.

## How the tables were read {#method}

The tables are constant data in the firmware image. They can be reproduced with the script described on [Inside the firmware image](./firmware-image.md#about) (`vp run firmware path/to/targetX.zip`), which also reads the other tables listed there. The band table is a run of 16-byte records: a 4-byte pointer to the name string, the band type, the lower limit, the upper limit, the default frequency, a step index and a bandwidth index, with the numbers as 16-bit little-endian values. It was found by searching for known limit pairs and reading the records in order. No code was disassembled or run.

Two builds were read, both from the zips linked in the [devlog download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), downloaded on 28 November 2026:

| Build         | Archive            | File                    | Size in bytes | File date   | SHA-256 of the `.bin`                                              |
| ------------- | ------------------ | ----------------------- | ------------: | ----------- | ------------------------------------------------------------------ |
| November 2026 | `targetTinySA.zip` | `targetRemoteNoBLE.bin` |        834352 | 19 Nov 2026 | `7c030d59130c7e09107bb736eb5756b038799a1bd453173ca62c8dc5c8d18906` |
| February 2026 | `targetSEEK.zip`   | `targetSEEK.bin`        |        772064 | 21 Feb 2026 | `dac10c695ccc073979264ceca45a6ca14ad566781069f639bd43a8871f808593` |

The preset limits agree. Preset 19 reads `ALL` in February and `SW` in November.

Other builds may differ. The image data alone cannot establish what appears in the menu on every unit.

## Sources {#sources}

- Firmware zips from the [devlog download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), see [Sources](./sources.md#firmware-images).
- The [open-source ATS Mini firmware table](https://github.com/zhang-chong/4732mini), for comparison.
- [Inside the firmware image](./firmware-image.md#about), for the reading method.
