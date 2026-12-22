# Scan, listen and log

## Choose a search {#short}

**To find a station quickly**, choose FM or an AM preset, set **12 Backlight → 40**, then choose **22 ETM**. Easy Tuning Mode keeps a temporary list. Once `TUNE E…` appears, turn to hear each result. If you already know the number, [enter it directly](./controls.md#numpad).

| What you want to do                       | Start here                                      |
| ----------------------------------------- | ----------------------------------------------- |
| Search until the first usable station     | [08 Seek Up or 09 Seek Dn](./controls.md#seek)  |
| Hear samples as the radio searches        | [Preview scanner](#etm-scanner)                 |
| Check saved or temporary entries          | [Memory scan](#etm-memory-scan)                 |
| Watch one station for a minute            | [Signal plotter](#plotter-monitor)              |
| See which frequencies are busy now        | [Waterfall](#waterfalls)                        |
| See when stations open or fade over hours | [Band monitor](#band-monitor)                   |
| Check a distant path at a known time      | [IBP beacons](#ibp)                             |
| Keep a record                             | [Scan results](#etm-txt) or [logged text](#log) |

::: tip Before leaving a scan
Use [17 Store](./controls.md#store-recall) for a favourite. To keep the whole list, [export it](#etm-txt) **before switching off, resetting or starting another scan**. The scan itself leaves your permanent memories alone.
:::

## What ETM finds {#etm}

A quick scan favours strong, clear signals. It can miss a station in a fade. Try that frequency manually before ruling it out.

![Four of ten illustrated signals rise above a dashed line. They become E01, E02, E03 and E04 in order of increasing frequency.](./img/scanning-etm-scan.svg)

_Turn once from E01. You land on E02, skipping the grey channel between them. The dashed line illustrates the radio’s quality test. It’s a simplified example. In USB or LSB the standard command loads a preset list instead._

### Which function runs {#etm-lookup}

Select **12 Backlight** first, then **22 ETM**. Use **40** to return to a standard run afterwards. Scan times are examples from Berndt’s radio.

| Backlight | Mode or start                     | Result                                                   |
| --------- | --------------------------------- | -------------------------------------------------------- |
| 40        | [FM](#etm-fm)                     | 87–108 MHz in 100 kHz steps, about 30 s                  |
| 66        | FM                                | Extended scan starting at 65 MHz                         |
| 40        | [AM](#etm-am) in a narrow preset  | Entire preset                                            |
| 40        | AM in ALL, green line, Step 5 kHz | Broadcast bands only, starting at 2300 kHz, about 40 s   |
| 40        | AM in ALL, outside the green line | Other ranges depending on start frequency                |
| 30        | AM                                | Repeat until a hit                                       |
| 40        | [USB or LSB](#etm-ssb)            | Fixed reference frequencies                              |
| 32, 33    | Any mode                          | [Band waterfall](#waterfalls)                            |
| 34, 35    | Any mode                          | [Preview the visible scale](#etm-scanner)                |
| 36, 37    | `TUNE M…` or `TUNE E…`            | [Listen through memories or scan hits](#etm-memory-scan) |
| 38, 39    | AM or SSB                         | [Five-hour band monitor](#band-monitor)                  |

Here **ALL** also means the unnumbered **SW** preset. [Why the label varies](./bands.md#presets).

### ETM-FM {#etm-fm}

Turn through the hits after the scan. Use **17 Store** for a station you want to hear again. For a record of a whole opening, [collect the RDS identifiers](#sporadic) while the stations are still audible.

![ATS Mini FM scale with yellow station marks of different brightness and names including WDR 4, WDRcosmo and ANTENNE](./img/miniV3ETM.png)

_Follow the dial from 101 to 104 MHz. Each yellow mark is a hit. Brighter marks mean better reception. A vertical stroke means at least a programme identifier arrived. A name appears when the radio decodes it. Image by H. J. Berndt._

### ETM-AM {#etm-am}

- **One preset.** Choose **SW2** to cover 5500–6500 kHz, including the 49 m band. The scan covers the entire preset.
- **Several broadcast bands.** Choose **ALL** and tune to **6000 kHz**. Check for the green line under the scale, then choose **22 ETM**. The scan starts at 2300 kHz and skips the gaps between broadcast bands. Starting in another part of ALL, such as the blue CB range, selects a different search.
- **Wait for a signal.** Set Backlight **30** and run ETM to repeat the search until a station appears. [AutoMute](./controls.md#automute) can silence the receiver while you wait.

A fast scan can stop a little off frequency while a signal fades. Read the [AFC arrows](./controls.md#afc), switch to `TUNE FREQ` and adjust by hand.

### ETM-SSB {#etm-ssb}

If the same entries appear each time, that’s expected. Standard ETM in either sideband loads [known frequencies](./firmware-image.md#ssb-list) for weather, time signals, digital modes and other services. An entry can be silent.

The first on Berndt’s unit is DWD Pinneberg, **146.220 kHz USB**. The November list stores 150 kHz with a −3780 Hz offset. [Use the preset](./everyday-use.md#weather) to reach it. For a live search, use the preview scanner below.

### Preview scanner (ETM-Scanner) {#etm-scanner}

1. Tune near the middle of the range you want to hear. For example, try **6000 kHz AM**, **7200 kHz LSB** or **14200 kHz USB**. The scanner covers the visible scale, about 400 kHz on AM/SSB or 4 MHz on FM.
2. Set the **AM step** even for SSB. Berndt recommends a BFO of 0 Hz for SSB scans.
3. Set **Backlight 34 or 35** and choose **22 ETM**. The radio searches silently, opening the audio at promising signals. FM may show the four-digit RDS programme ID (PI). AM names come from the directory.
4. **Turn** to stop scanning or **click** to return to your original frequency. Restore Backlight 40 for ordinary scans.

This [experimental scanner](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl) is useful for intermittent signals, such as a voice that comes and goes as two operators take turns.

### Memory scan and ETM memory scan {#etm-memory-scan}

Set **12 Backlight → 36 or 37**. Select the list with **19 TUNE** before choosing **22 ETM**.

| Start on           | What the radio checks                                                         |
| ------------------ | ----------------------------------------------------------------------------- |
| `M01`              | Every occupied slot, even if the mode changes                                 |
| Any other `M` slot | Memories in the current mode only. Start in FM to skip AM and sideband slots. |
| An `E` entry       | Hits from the last scan                                                       |

Look for an **S** in place of **M** during a memory scan. Return Backlight to **40** when you’re done.

### Starting with an empty list {#empty-radio}

You won’t see an `E` option just after switching on. With Backlight 36 and no temporary list, the radio first runs an ordinary search. Once it finds stations, it switches to `TUNE E…`. [Save one in a free slot](./everyday-use.md#fresh) to have a starting point tomorrow.

## Save and read a scan (etm.txt) {#etm-txt}

With the scan still in memory, choose **07 SoftMute → 1**, **12 Backlight → 53** and hold the knob to **Freeze**. This overwrites `etm.txt`. Restore both settings, then [copy the file in drive mode](./quick-start.md#verify). You can [import it in the Planner](/planner/using-the-planner#import) or keep it with a note of time, place and antenna.

The [Planner importer](/planner/using-the-planner#import) accepts both common layouts. Here’s a plain FM export.

```text
ETM at 01.01.1970 - 00:02 Local

01 D312 Bayern 2  8840  45
15 0000           9550  88
22 0000          10170  80
```

In some [lists](http://www.hjberndt.de/dvb/capture.txt) a pair of `+` signs marks the edges of the eight-character RDS name. Spaces between them mean no name came through.

```text
21.06.2025 - 23:00 CEST

00 0000 +        +  8740  39
01 D395 +WDR 5   +  8800  47
```

Read the first station in the plain export from left to right.

| Column     | Interpretation                                                 |
| ---------- | -------------------------------------------------------------- |
| `01`       | Temporary entry number. Some files start at 00.                |
| `D312`     | RDS programme identifier in hexadecimal. `0000` means unknown. |
| `Bayern 2` | RDS name, up to eight characters.                              |
| `8840`     | 88.40 MHz on FM. Divide by 100. AM uses whole kHz.             |
| `45`       | A reception score. Berndt gives no calibrated unit.            |

A header date of `01.01.1970` suggests an [unset clock](./files.md#clock). Nearby hits can come from the same transmitter. Listen before counting them as separate stations.

The radio can’t reload this report as a scan. Keep a favourite with [17 Store](./everyday-use.md#fresh). For an AM label, check the frequency against the schedule and what you heard before [adding a name](./memories-and-stations.md#user-howto).

## Sporadic-E logging {#sporadic}

An unusually busy FM band can be a sign of sporadic E, a short-lived opening that lets distant stations reach you. A fast scan can miss RDS names, so collect the identifiers while the opening lasts.

1. Run a standard FM scan. Turn through the results, adjusting the antenna for clear sound.
2. Wait for a complete name before moving on. A vertical stroke on a yellow mark means at least a PI code came through.
3. [Save the scan](#etm-txt). If you export over a [serial terminal](./remote-control.md#terminal-settings), disable RTS/DTR handshaking first. Opening the port can otherwise reset the radio and lose the scan.

In Berndt’s [June 2025 log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic) from Düsseldorf, only 51 of 85 entries had a nonzero PI. An empty name alone is a poor reason to skip a signal.

## Signal plotter {#plotter-monitor}

Set **Backlight 90** and switch the decoder off. No ETM command is needed. The green trace shows strength (RSSI), the yellow one signal-to-noise ratio (SNR). With RDS time the vertical line also acts as a seconds hand, useful for timed signals such as FT8. [Read four example plots](./signal.md#plotter).

Backlight 20 and 50 also show this display. At 50, holding to Freeze [writes a screenshot](./files.md#hardcopy).

## Watch the 49 m band for an evening {#band-monitor}

The **band monitor** watches 400 kHz of AM or SSB for up to five hours. You can see when signals came up or faded while you were away from the radio.

1. Run on battery near a window. [Set the clock from FM](./everyday-use.md#fm) for local hour marks along the bottom of the grid.
2. Select **10 BAND → SW2**, **03 Mode → AM** and **02 Step → 5 kHz**. In `TUNE FREQ` tune to **6000 kHz**. This centres the display on **5800–6200 kHz** and includes the 49 m broadcast band, **5900–6200 kHz**.
3. Set **12 Backlight → 38 or 39** and choose **22 ETM**. Leave the radio and antenna in place. Each minute adds one column. Give it at least 15 minutes.
4. Photograph the display before leaving the monitor. Return Backlight to **40** and [tune a promising frequency](./everyday-use.md#am).

![Example monitor with time running left to right from 18 to 23 local time. At 6160 kHz, near the bottom, a blue trace turns yellow at 19 and ends at 21.](./img/band-monitor-49m.svg)

_An illustrated example. Find **6160** on the right, then follow that row across. It turns yellow at **19:00** and ends at **21:00**. Try this channel around 20:00 on another evening._

**Yellow** means the receiver’s quality test passed. **Blue** means it detected strength alone. A gap could mean a fade, a change in local noise or the end of a programme. A continuous yellow line can cover two stations taking turns on the hour. [Look up the time and frequency in the Planner](/planner/) and listen for a spoken name.

![Berndt’s band monitor screen. At right the numbers start at 5800 above the grid and reach 6200 at the bottom. Several long yellow traces cross the lower half.](./img/miniv3Monitor.jpg)

_H. J. Berndt’s [49 m recording](http://www.hjberndt.de/dvb/europaband.html), 12:00–17:00 on 8 January 2026. Grid lines are 15 minutes apart. Compare the long yellow lines between 6000 and 6200 with the broken blue marks higher up._

Read **frequency on the right** and the **hour marks just inside the lower edge**. The row below the grid lists the current scan frequency, hits and the current minute. At the end it also shows battery voltage. [How Berndt’s monitor works](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor).

## Waterfalls {#waterfalls}

Set **Backlight 32 or 33**, then choose **22 ETM**. Read frequency from left to right on the dial. Brighter streaks in these pictures mark stronger signals. The radio samples frequencies one at a time, so a short burst can disappear between sweeps.

This shows activity **across the band**. To see the audio tones inside one signal you need the [I2S audio spectrum](./image-decoders.md).

### FM and RDS markers {#fm-waterfall}

![FM waterfall around 100.0 MHz with coloured activity strip above the frequency scale](./img/fmwater.png)

_FM waterfall on the 4 MHz scale. Image by H. J. Berndt._

A vertical marker means the receiver decoded RDS. Step and bandwidth both affect the picture. **Turn** to tune. **Click** to stop and listen, then click again to resume. To leave this FM display, hold the knob and release it.

### AM and local interference {#am-waterfall}

![AM waterfall on the 14.2 MHz amateur band with coloured activity strip above the scale](./img/amwater.png)

_AM waterfall around 14200 kHz. Image by H. J. Berndt._

A wide patch can be local interference. Try unplugging a charger and watch whether the whole patch vanishes. A station often occupies a narrower, steadier strip.

![Narrow waterfall strip labelled Lyca Radio with a broad green and red interference blob in the middle](./img/lyca.png)

_On this mediumwave channel the broad patch is interference. Image by H. J. Berndt._

### USB and LSB {#ssb-waterfall}

![SSB waterfall at 10135 kHz USB with the waterfall strip above the scale](./img/x3water.png)

_Waterfall in USB mode near 10135 kHz. Image by H. J. Berndt._

Starting a sideband waterfall resets **04 Bfo** to **0 Hz**. Note any [correction you need](./controls.md#ssb-tuning) before starting. The sweep uses the **AM** step. Try 5 kHz for a quick display. At frequencies that don’t end in zero the sweep slows down to spend longer on each reading.

Turn to tune. A short click returns to listening and your SSB step takes effect again. In the AM and SSB waterfalls, a hold adjusts volume.

## International Beacon Project (IBP) {#ibp}

A beacon gives you a known signal to listen for. The [NCDXF/IARU network](https://www.ncdxf.org/beacon/) schedules 18 stations around the world on a three-minute cycle.

1. [Check UTC](./files.md#clock), then choose **ALL** and **USB**. Start at **14100 kHz**.
2. Keep the dial still for three minutes. A different beacon is due every ten seconds. Listen for a Morse callsign followed by four tones at decreasing power, **100 W, 10 W, 1 W and 0.1 W**.
3. Note the callsign, time and how many tones you heard. Compare another band or try again an hour later. Check [the beacon schedule](https://iaruhfbeacons.wordpress.com/schedule-of-ibp-ncdxf-beacon-transmissions/) before interpreting silence.

![A beacon starts at 14100 kHz. Every ten seconds it moves to the next band until it finishes at 28200 kHz after 50 seconds.](./img/beacon-cycle.svg)

_Follow the green steps to track one transmitter. For example, ten seconds after its slot begins at 14100, listen on 18110 kHz for the same callsign._

| Band | Frequency (kHz) |
| ---- | --------------: |
| 20 m |           14100 |
| 17 m |           18110 |
| 15 m |           21150 |
| 12 m |           24930 |
| 10 m |           28200 |

![World map with the locations of the 18 scheduled beacon stations marked with callsigns](./img/IBP.jpg)

_Find the callsign you heard and trace a path back to your location. Map from H. J. Berndt’s [beacon notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp)._

The experimental beacon display calculates the name from UTC and the band. It can name Madeira even when the signal is inaudible. Listen for the Morse callsign to confirm it.

![Display tuned to 21150 kHz in USB showing the beacon name "MADEIRA (CS3B)" above the frequency and the label IBP below it](./img/IBPm.jpg)

_At 21150 kHz USB the radio shows the expected beacon, Madeira (CS3B). M62 is the stored tuning. Image by H. J. Berndt._

### Memory slots for the five IBP frequencies {#ibp-memories}

If you want to jump between bands quickly, save the five tunings in [free memory slots](./memories-and-stations.md#mem-fm-example).

::: warning Check these slots before importing
Berndt’s V3 example below would overwrite slots **51–55**. It uses band 19 and USB. The last number is the BFO in Hz. [Find your own offset](./decoders.md#tone-1000) before using the records.
:::

```text
9999
51,14100,19,2,-920
52,18110,19,2,80
53,21150,19,2,-920
54,24930,19,2,-920
55,28200,19,2,-920
```

### Reading the beacon in Morse {#ibp-morse}

A short callsign can end before the [built-in Morse decoder](./decoders.md) catches up. Try a phone decoder close to the speaker. In Berndt’s example, Morse Expert on Android picked up `CS3B` at 23 words per minute.

![Morse Expert on a phone decoding a beacon callsign (CS3B) at 23 WPM, with spectrogram above](./img/IBPme.jpg)

_Phone decoder output while the radio is on 21150 kHz. Image by H. J. Berndt._

## Log and replay {#log}

To read a message you just missed, try **20 Decoder → Replay**. The radio keeps recent text in a **ring buffer**. New text gradually replaces the oldest lines. Switching off clears the buffer. The experimental Bluetooth build holds fewer characters.

- **Read on screen.** Set Backlight to **66**, **68** or **70** before selecting Replay. These choose small fixed-width, medium proportional or large proportional type. The matching character set must be available.
- **Copy over USB.** Send [`log` in a terminal](./remote-control.md#commands).
- **Save on the radio.** On the listening screen, **Backlight 66 + Freeze** writes `logfile.txt`. Set the [clock](./controls.md#time-date) first for a useful file date. Avoid repeated writes to flash.

The buffer collects [DWD weather messages](./decoders.md#dwd) between `ZCZC` and `NNNN` and Morse text while the decoder is locked or in the terminal. It also collects broadcasting information while you listen.

### Reading an FM or AM log {#logger}

On FM the radio records filtered RDS text, such as a song title. On AM it records matches from [EiBi](./files.md#eibi). An AM line can appear even if you couldn’t hear the station.

```text
Nico Santos - Human Being
16:44 13680 1630-1700 ROU Radio Romania Int. A ME 37/17 1593 km Tiganesti
```

Read the second line from [Berndt’s example](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile) in three parts.

- `16:44 13680` gives the log time and the tuned frequency in kHz.
- `1630-1700 ROU Radio Romania Int. A ME` gives the scheduled UTC slot, country, station, language and target area.
- `37/17 1593 km Tiganesti` ends with a pair of readings, distance and transmitter site. The pair resembles RSSI/SNR. Berndt doesn’t specify the units.

For memory, name, scan and settings files use the separate [terminal file view](./files.md#terminal-view).

## Sources {#sources}

H. J. Berndt on [ETM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [AM scans](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam), [memory scanning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [band monitoring](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon), [Replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay) and the [ring buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer). The [source index](./sources.md#anchors) links to the individual waterfall and logger notes.
