# Bands and presets

The BAND menu (menu 10) offers 20 presets: FM, three mediumwave ranges, amateur and shortwave slices up to 30 MHz, CB and one all-band preset. This page is the reference for their limits, which broadcast bands fall into which preset, and a second table of band labels by frequency range. The index of a preset is the band code stored in [`mem.txt` and `memo.txt` records](./files.md#band-codes). For the idea of a band on the radio see [Concepts](./concepts.md#bands); for what a broadcast band is see [Radio basics](/learn/radio-basics#bands).

## In short {#short}

- A **preset** is a tuning range of this radio: it decides which frequencies the knob can reach and where the scale starts and ends. It is not the same as a broadcast "metre band" such as 49 m (5900 to 6200 kHz), which is an international convention. The 49 m band lies inside preset SW2.
- **ALL** (145 to 30000 kHz) covers every AM frequency of the other presets, so it reaches everything except FM. It is the safe choice when you are unsure, and it tunes normally like any other preset. The scale on screen stays a window of about 400 kHz around the tuned frequency in AM ([devlog #etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl): "im eingestellten Skalenbereich von 400 kHz bzw. 4 MHz"), so ALL does not make the scale span the whole range. On the November 2026 build its entry reads `SW`, not to be confused with SW1 to SW9 ([note under the table](#presets)).
- **Which preset for which band:** 49 m is in SW2, 31 m in SW4, 41 m in SW3 (40M stops at 7300 kHz, SW3 holds the whole band), 25 m in SW5, 22 m in SW6, 19 m in SW7, 16 m in SW8, 13 m in SW9. The full list is in [Broadcast bands by preset](#broadcast).
- **Which preset for an evening session:** choose SW2 (49 m), SW3 (41 m, the whole band, which 40M does not cover) or SW4 (31 m), or ALL if you are unsure. A preset is one tuning range, so you pick one at a time and switch in menu 10 when you want another; start with SW2 (49 m). The evening bands are 49 m and 41 m (31 m works at both ends of the day), see [Radio basics](/learn/day-night-and-the-sun#evening-bands); the [Planner](/planner/) shows what is likely at your time. ALL changes only how ETM (the radio's automatic search for stations) scans, with a wider rule, see [Concepts](./concepts.md#bands); no other cost is documented.
- **Three gaps:** 11000 to 11100, 18000 to 20000 and 22800 to 26000 kHz belong to no preset except ALL. Two broadcast bands sit in them: 15 m (18900 to 19020 kHz) and most of 11 m (25670 to 26000 kHz). The rest of 11 m, 26000 to 26100 kHz, is in CB.
- Presets **overlap** in a few places, so one frequency can be stored under more than one band code.

![Two panels with a frequency axis in MHz. Panel A, 0.15 to 7.5 MHz: ALL across the top, then MW1, MW2, MW3, 80M, SW1, SW2, 40M and the start of SW3 as blue brackets, with MW2 inside MW1, and the broadcast bands 120 m, 90 m, 75 m, 60 m, 49 m and 41 m as green blocks. Panel B, 7 to 30 MHz: ALL across the top, then 40M, SW3 to SW9, 20M, 15M, CB and 10M as blue brackets, the broadcast bands 41 m to 11 m as green blocks, and three red shaded gaps at 11000 to 11100, 18000 to 20000 and 22800 to 26000 kHz.](./img/bands-presets.svg)

_Each blue bracket is one BAND preset, each green block one broadcast band, each red stripe a stretch that only ALL reaches. The two panels have different scales, given in their titles. Drawn from the tables on this page. Illustration._

The device does not document these tables. They were read from the firmware images themselves, see [How the tables were read](#method). Treat the numbers as read from two builds, not as confirmed by the author: they were found by matching known limit pairs in the image, and nothing was run or measured on a radio ([how](#method)). To see which build your radio runs, see [check it on your radio](./check-on-your-radio.md#check-build).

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

Notes on the table:

- Index 19 is the all-band preset. Its name differs by build: `SW` in the November 2026 image and `ALL` in the February 2026 image. The limits are the same. This page and every other page call it ALL, as the author's devlog does. This is also how to tell the builds apart on a radio: the last BAND entry reads `SW` or `ALL` ([check it on your radio](./check-on-your-radio.md#check-build)).
- FM is stored in 10 kHz units in the image (6400, 10800, 8880); the table shows kHz.
- Type is the band-type field of the firmware record: 0 on FM, 1 on MW1 to 80M, 2 on everything else. Its exact meaning in these builds is not verified.
- One more record follows index 19 (9600 to 9700 kHz, default 9670). Its name pointer lands in the tail of the string `Channel292` (November build) or `Channel 292` (February build), and 9670 kHz is listed in the built-in station directory as Channel 292. That the record is a band entry for that channel is inferred. Its name is `292` (read, 2 December 2026), and the `B` / `b` command, the `band` key of `setting.txt` (20) and the band list cycle through 21 records, not 20 (read). Whether it shows in the BAND menu on a radio was not checked. This page documents the 20 presets of the menu table and leaves this record out of it.

## What the presets leave out {#coverage}

Three stretches below 30 MHz belong to no preset except the all-band one:

- 11000 to 11100 kHz
- 18000 to 20000 kHz
- 22800 to 26000 kHz

The 15 m broadcast band (18900 to 19020 kHz) lies inside these stretches, so it can only be reached through the all-band preset. So can the 11 m broadcast band (25670 to 26100 kHz) up to 26000 kHz; the top 100 kHz of it, 26000 to 26100 kHz, lies in the CB preset (26000 to 28000 kHz). The same holds for anything else in the gaps, such as the 12 m amateur band (24890 to 24990 kHz).

The presets also overlap:

- MW1 contains all of MW2.
- 40M and SW3 share 7200 to 7300 kHz.
- Small overlaps: 1700 to 1720 kHz (MW1 and MW3), 5500 to 5510 kHz (SW1 and SW2), 9000 to 9010 kHz (SW3 and SW4).

A frequency in an overlap can therefore be stored under more than one band code. When you enter a frequency with the [NumPad](./controls.md#numpad), it is only accepted if it lies inside the current preset.

## Broadcast bands by preset {#broadcast}

A preset holds more than the broadcast band inside it: SW2 runs from 5500 to 6500 kHz, while the 49 m band is only 5900 to 6200 kHz. Which preset holds which broadcast band, using the band limits of the second table below:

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

The record layout matches the open-source ATS Mini firmware this build descends from. Compared with its `band.ino` ([zhang-chong/4732mini](https://github.com/zhang-chong/4732mini)), these limits differ; the other presets are the same:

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

| Build    | Archive            | File                    | Size in bytes | File date   | SHA-256 of the `.bin`                                              |
| -------- | ------------------ | ----------------------- | ------------: | ----------- | ------------------------------------------------------------------ |
| Current  | `targetTinySA.zip` | `targetRemoteNoBLE.bin` |        834352 | 19 Nov 2026 | `7c030d59130c7e09107bb736eb5756b038799a1bd453173ca62c8dc5c8d18906` |
| Previous | `targetSEEK.zip`   | `targetSEEK.bin`        |        772064 | 21 Feb 2026 | `dac10c695ccc073979264ceca45a6ca14ad566781069f639bd43a8871f808593` |

All numbers on this page are identical in both builds. The only difference is the name of preset 19 (see the [note under the table](#presets)).

Not verified: the author has not confirmed the tables, nothing was checked on a physical radio, and other builds may differ. Which build a radio runs has to be checked on the radio, for example by the name of the last BAND entry ([check it on your radio](./check-on-your-radio.md#check-build)).

## Sources {#sources}

- Firmware zips from the [devlog download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), see [Sources](./sources.md#firmware-images).
- The [open-source ATS Mini firmware table](https://github.com/zhang-chong/4732mini), for comparison.
- [Inside the firmware image](./firmware-image.md#about), for the reading method.
