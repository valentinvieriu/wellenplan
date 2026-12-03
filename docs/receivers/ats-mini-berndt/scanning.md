# Scanning, logging and monitoring

This page is the reference for everything the firmware does to find signals and keep a record of them: the ETM scans, the `etm.txt` list, the signal plotter, the band monitor, the waterfalls, Sporadic-E logging, the IBP beacon display and the log (ring buffer). Decoders for RTTY, Morse and images are on [Decoders](./decoders.md) and [Image decoders](./image-decoders.md). Backlight numbers below are the numeric functions described in [Controls](./controls.md#backlight). For the ideas behind ETM, the ETM list and TUNE ETM, see [Concepts](./concepts.md#etm). The TUNE states `Mnn` and `Enn` are explained in [Concepts](./concepts.md#tune).

## In short {#short}

Nearly everything here is started the same way: set a **Backlight number** (menu 12), then pick the **ETM** menu item (22). The number decides which function runs. Pick the function by what you want to know:

| I want to...                             | Function                                          | Start                                                                          | How long                                                                      | Where the result goes                                                  |
| ---------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Find what is on the air now              | [ETM scan](#etm)                                  | Ordinary Backlight, menu 22 ETM                                                | About 30 s in FM, about 40 s over the AM broadcast bands (the author's times) | The temporary ETM list (TUNE ETM, `Enn`) and yellow marks on the scale |
| Listen along while it scans              | [Preview scanner](#etm-scanner)                   | Backlight 34/35, menu 22 ETM                                                   | Runs until you turn the knob                                                  | Audio only. A click returns to the original frequency                  |
| Check my stored stations in turn         | [Memory scan](#etm-memory-scan)                   | Backlight 36/37, TUNE MEM or TUNE ETM, menu 22 ETM                             | Not documented                                                                | Audio only                                                             |
| Watch one station over a minute          | [Signal plotter](#plotter-monitor)                | Backlight 20, 50 or 90, no decoder running. No menu item                       | Always the last minute                                                        | The screen. Explained in [Signal and noise](./signal.md#plotter)       |
| Watch a band over hours                  | [Band monitor](#band-monitor)                     | AM or SSB, Backlight 38/39, menu 22 ETM                                        | Up to five hours, over a 400 kHz range                                        | The screen (you may photograph it). Not saved                          |
| See a band at a glance                   | [Waterfall](#waterfalls)                          | Backlight 32/33, menu 22 ETM                                                   | Runs until you leave it (long press and release in FM)                        | The screen                                                             |
| See which beacon should be on air now    | [IBP display](#ibp)                               | Tune to one of the five beacon frequencies. A separate start is not documented | A beacon schedule of 3 minutes                                                | The screen, above the frequency                                        |
| Keep a record of an ETM scan             | [`etm.txt`](#etm-txt) and [Sporadic-E](#sporadic) | Backlight 53 + Freeze, SoftMute not 0                                          | Instant                                                                       | File `etm.txt` on the flash drive (serial export also possible)        |
| Keep a record of text, RDS and EiBi hits | [Log and replay](#log)                            | Replay: menu Decoder, then Replay. File: Backlight 66 + Freeze                 | Fills as you listen                                                           | RAM ring buffer, serial command `log`, file `logfile.txt`              |

Terms used on this page, in half a sentence each:

- **ETM** (Easy Tuning Mode): a fast scan of the current band that notes the stations strong and clear enough to hear. Speed matters more than accuracy.
- **RDS** (Radio Data System): the small data signal an FM station sends along with the sound: its name, a clock, scrolling text.
- **PI code**: the station identification inside RDS, four hexadecimal digits such as `D312`. `0000` here means "not decoded".
- **Sporadic-E**: short-lived reflections of VHF radio waves from the ionosphere that make FM stations from hundreds of kilometres away audible. See [Radio basics](/learn/day-night-and-the-sun#propagation).
- **FT8**: a digital amateur radio mode. Its signals start at fixed times within the minute ([radio basics](/learn/radio-basics#modes)).
- **BFO** (beat frequency oscillator): the fine tuning offset in Hz used for SSB, see [radio basics](/learn/radio-basics#modes).
- **IBP** (International Beacon Project): 18 amateur beacons that transmit on a fixed timetable.
- **Waterfall**: a picture of signal strength across a stretch of frequency, drawn as colour and redrawn by scanning continuously.

## ETM scans {#etm}

Easy Tuning Mode (ETM) is adapted from Tecsun radios. It scans the current band very quickly for stations with enough field strength and signal-to-noise ratio ([signal and noise](./signal.md#numbers)). Speed matters more than accuracy. It is handy when travelling in FM, and for a quick overview at different times of day or with different antennas. Found stations are kept temporarily in the ETM list, in ascending order of frequency. The list is separate from `user.txt` (the station directory) and from the permanent memories. Your own stored stations stay unchanged after power-off. They change only through Store plus click. See [Concepts](./concepts.md#lists) for how the ETM list differs from memories and stations.

Start ETM from menu item 22, ETM ([devlog #etm](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm)).

![Left: ten example signals as bars along a frequency axis with a dashed threshold. Four yellow bars above it are labelled E01 to E04 in ascending order; six grey bars below it are skipped. Right: three boxes. FM scans 87 to 108 MHz in 100 kHz steps in about 30 seconds, from 65 MHz at Backlight 66. AM in band ALL starts at 2300 kHz in a broadcast band and covers broadcast bands only, about 40 seconds at Step 5. USB and LSB do not scan and load fixed frequencies.](./img/scanning-etm-scan.svg)

_A scan keeps what rises above a threshold, numbers the hits upwards in frequency and leaves the rest. The three variants differ in where they look. The bar heights are invented and the devlog gives no threshold value. Illustration._

### Which function runs {#etm-lookup}

Read the table from the left: your mode, then the band and start frequency, then the Backlight number. "Ordinary" means a Backlight number that has no function of its own (any brightness not listed in [Controls](./controls.md#backlight)). Every row is started with the ETM menu item (22). The ETM-AM rows apply in AM only.

| Mode             | Band and start                                                | Backlight | What runs                           | What it does                                                                                |
| ---------------- | ------------------------------------------------------------- | --------- | ----------------------------------- | ------------------------------------------------------------------------------------------- |
| FM               | any                                                           | ordinary  | [ETM-FM](#etm-fm)                   | About 30 s over 87-108 MHz in fixed 100 kHz steps, then ETM tune mode is active             |
| FM               | any                                                           | 66        | Extended ETM-FM                     | The scan starts at 65 MHz                                                                   |
| AM               | any preset except ALL                                         | ordinary  | [ETM-AM](#etm-am), selected band    | Scans the whole selected band                                                               |
| AM               | ALL, Step 5, start frequency in a broadcast band (green line) | ordinary  | ETM-AM, broadcast bands             | Starts in the 120 m band (2300 kHz) and considers broadcast bands only; about 40 s          |
| AM               | ALL, start frequency elsewhere (for example CB, blue)         | ordinary  | ETM-AM, other ranges                | Other ranges are scanned; the devlog does not list them                                     |
| AM               | any                                                           | 30        | Continuous ETM-AM                   | Repeats the scan until a station is found                                                   |
| USB, LSB         | any                                                           | ordinary  | [ETM-SSB](#etm-ssb)                 | Loads fixed preset SSB frequencies, not a live scan                                         |
| FM, AM, USB, LSB | any                                                           | 34 or 35  | [Preview scanner](#etm-scanner)     | Scans the displayed scale range silently with extended criteria and stops to let you listen |
| FM, AM, USB, LSB | TUNE MEM                                                      | 36 or 37  | [Memory scan](#etm-memory-scan)     | Scans stored memories                                                                       |
| FM, AM, USB, LSB | TUNE ETM (`Enn`)                                              | 36 or 37  | [ETM memory scan](#etm-memory-scan) | Scans the hits of the ETM list the same way (October 2026 addition)                         |
| AM, USB, LSB     | any                                                           | 38 or 39  | [Band monitor](#band-monitor)       | Occupancy of a 400 kHz range over up to five hours                                          |
| FM, AM, USB, LSB | any                                                           | 32 or 33  | [Waterfall](#waterfalls)            | Repeated narrow tuning over the displayed scale, drawn as colour                            |

The times are examples from the author, not guaranteed values: other bands and step sizes give other times. An older version of the devlog gave about 3.5 minutes for a full ALL-band scan at Step 5; the current text gives about 40 s for the broadcast bands only ([older version](./legacy-2025.md)).

### ETM-FM {#etm-fm}

During the scan the radio draws yellow station markers on the scale. Their intensity matches strength and quality, so the scan doubles as a picture of current FM conditions. Afterwards the knob steps through the found stations. An ETM station is moved to permanent memory with Store. Whole lists of hits can also be produced, see [Sporadic-E logging](#sporadic).

![ATS Mini FM scale with yellow station marks of different brightness and a few names such as WDR 4, WDRcosmo and ANTENNE](./img/miniV3ETM.png)

_Marks left on the FM scale by an ETM run. Reading the picture: the dial runs left to right (here about 101 to 104 MHz), each yellow mark is one scan hit, and a brighter mark means better reception. A mark with a vertical stroke carries at least an RDS identifier, and the name shows above it when it was decoded. Image: H. J. Berndt._

### ETM-AM {#etm-am}

- In band ALL the start frequency at launch decides what is scanned. If it lies in a broadcast band (the green line along the bottom of the screen, see [band marks](./controls.md)), the scan begins in the 120 m band at 2300 kHz and covers broadcast bands only. In other places of band ALL, such as the CB range (blue area), other ranges are scanned.
- Other band settings scan the whole selected band. ETM tells band types apart only in band ALL.
- With Backlight 30 the range is rescanned until a station is found. For example, you can watch the CB range of band ALL until a carrier appears. AutoMute can act as squelch.
- Results are held in volatile memory and can be read out as text over the serial port ([devlog #etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam)).
- The AFC arrows under the fast signal bar show whether an AM carrier is tuned off-centre. A very fast ETM run can miss the exact carrier on fading signals, so check and fine-tune by hand in TUNE Freq mode afterwards. The indicator imitates 1970s/80s consumer receivers (August 2025).

### ETM-SSB {#etm-ssb}

A real scan in USB or LSB normally does not work because of the hardware. In this setting the firmware loads fixed frequencies where such signals are found (SSB is the mode of amateur and utility voice and data; see [radio basics](/learn/radio-basics#modes)): RTTY, WeFax, Volmet, time signals, SSTV, FT8 and the "buzzer". The first entry is DWD Pinneberg on 146.220 kHz (longwave, reachable in band MW1), followed by further DWD frequencies, other SSB stations and several FT8 frequencies ([devlog #ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb)). For an actual search for SSB signals use the [preview scanner](#etm-scanner) instead.

### Preview scanner (ETM-Scanner) {#etm-scanner}

Backlight 34/35, October to December 2025, experimental. It works in FM, AM, USB and LSB and leaves time for listening.

- It scans only the displayed scale range (400 kHz, or 4 MHz in FM), silently, using extended reception criteria. These differ from the plain ETM-AM and ETM-FM signal analysis. Plain ETM gives the fastest overview; this scanner is for acoustic monitoring of a range.
- When a station meets the criteria, the volume is raised so you can judge the signal and content.
- One turn of the knob ends the continuous scan (the red pointer then shows without "ETM"). A click returns to the original frequency.
- The addition was made for sporadic signals that are hard to find, especially in SSB.
- It always uses the AM step. In SSB the tuning frequency should ideally have BFO 0 Hz (the fine tuning offset, [explained above](#short)).
- In FM, with enough signal, the hexadecimal PI is shown for quick identification. In AM the station is shown only if the frequency is in the directory.

Starting frequencies the author tested successfully:

| Start (kHz) | Mode | Tuned range begins at | What is there                                                                            |
| ----------- | ---- | --------------------- | ---------------------------------------------------------------------------------------- |
| 3500        | LSB  | 3700.000              | Radio amateurs on lower sideband                                                         |
| 5800        | AM   | 6000                  | Europaband, changing stations at weekends or early on weekday mornings in central Europe |
| 7000        | LSB  | 7200.000              | Amateurs with Morse, RTTY and speech                                                     |
| 14000       | USB  | 14200.000             | The same on upper sideband                                                               |
| 27000       | AM   | 27200                 | Sporadic CB, probably truckers                                                           |

Source: [devlog #etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl).

### Memory scan and ETM memory scan {#etm-memory-scan}

Backlight 36 or 37, TUNE set to MEM, ETM menu item (December 2025, changed October 2026). During the scan the slot number is prefixed with **S** instead of **M**.

- From any slot except MEM01, only memories of the currently set mode are scanned. Started in FM, only FM slots are used; likewise AM, LSB and USB.
- From MEM01, all occupied slots are scanned regardless of mode, so every stored station can be checked in turn.
- With TUNE set to ETM (display `Enn`), the hits in the ETM list are scanned the same way. That TUNE state exists only when an ETM list exists, that is, after ETM has run at least once. After power-on the list is empty, so with Backlight 36 the radio first runs an ordinary ETM search. When it finds something, it switches to TUNE `Enn` by itself.

Sources: [devlog #etlmem](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station).

### Start-up with an empty radio {#empty-radio}

The author stores the strongest local RDS station in slot 64 as a quick clock source and a few more in slots 1-10, then uses ETM to see current conditions. See [Everyday use](./everyday-use.md) for the full sessions ([devlog #alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)).

## etm.txt {#etm-txt}

Export a completed scan with Backlight 53 + Freeze and a nonzero SoftMute (see [Quick start](./quick-start.md#export)). A file `etm.txt` is created or overwritten on the flash drive. The same list can be read out serially, and since December 2025 also through the USB drive mode. With SoftMute 0, Backlight 51-55 + Freeze shows the file in the terminal instead ([devlog #logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile)).

Each line holds the running number or memory slot, the RDS PI as a hexadecimal number (FM), the RDS name (at most eight characters), the frequency and a strength/quality value. There are two layouts in use.

**Plain layout** (some exports have no `+` fences):

```text
ETM at 01.01.1970 - 00:02 Local

01 D312 Bayern 2  8840  45
15 0000           9550  88
22 0000          10170  80
```

**Fenced layout**: the author's own lists put the eight-character name between two `+` signs, so an empty name is visible as spaces:

```text
21.06.2025 - 23:00 CEST

00 0000 +        +  8740  39
01 D395 +WDR 5   +  8800  47
```

The first line in the author's files is an edited header (date, time and a free label, for example `05.07.2025 - 7:00 Bathroom` in his [capture.txt](http://www.hjberndt.de/dvb/capture.txt) log, which has 92 lines from 8740 to 10790). The `+` signs are literal separators, not part of the name. Wellenplan's importer accepts both layouts. The complete 85-station example is the author's [ETMsporadic.txt](http://www.hjberndt.de/dvb/ETMsporadic.txt) (we do not rehost it).

| Column     | Interpretation                                                                                                    |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `01`       | Temporary ETM index; numbering starts at 00 or 01 depending on the file                                           |
| `D312`     | RDS PI (programme identification, hexadecimal); `0000` means not decoded                                          |
| `Bayern 2` | RDS name, at most eight characters; empty if not decoded                                                          |
| `8840`     | 88.40 MHz (FM, in 10 kHz units); AM exports use kHz                                                               |
| `45`       | Reception strength/quality value as described in the devlog; not a percent or a documented, calibrated dBm figure |

A header date of `01.01.1970` means the clock was never set; see [Correct the clock](./files.md#clock).

A rapid scan often lacks RDS names, even for strong stations. Closely spaced hits can be adjacent-channel responses or interference. Listen and wait for RDS before claiming a separate station.

To keep a station permanently, tune the temporary result and use Store. `etm.txt` is a report; no general ETM file import is documented on the radio. For AM results, identify frequencies using EiBi and audio, then add verified labels to the ascending [`user.txt`](./files.md#user-txt); for FM use [`mem.txt`](./files.md#mem-txt) or Store.

## Sporadic-E logging {#sporadic}

ETM-FM and ETM-AM can build reception lists. The author's example excerpt has some RDS channels and a university radio station in Dusseldorf on 97.1 MHz without RDS (it shows `0000`):

```text
13 D392 +WDR 2   + 9570  46
14 D393 +WDR 3   + 9590  39
15 D220 +Dlf Kult+ 9650  68
16 0000 +        + 9710  31
17 D6A4 +SWR4 K  + 9740  46
18 D359 +NEANDER + 9760  35
```

One ETM run is not enough for a useful list, because the short search time does not allow RDS data to be read. In sporadic-E, the DXer (a listener to distant transmitters; ordinary listeners say "overreach") tries to catch and list as many stations as possible by skilfully rotating the antenna. A rod antenna of about 76 cm can already give surprising results, depending on place and time. See also [Sporadic-E on Wikipedia (German)](https://de.wikipedia.org/wiki/Sporadic-E).

1. Run ETM first. It leaves a trail of yellow station marks on the scale, bright in proportion to reception quality.
2. Then identify manually in ETM tuning mode. Station names appear in the text area as long as no RadioText arrives.
3. Wait until the station name is complete, then switch quickly to the next station, so you do not lose a name that was hard to get.
4. A station drawn with a vertical stroke at its mark has at least an RDS identifier. For the others only strength and frequency can be logged.

Real example: on the longest day of the year (21.06.2025, header `21.06.2025 - 23:00 CEST`), while the extension was still warm, the author produced a list of 85 FM stations in the Dusseldorf area, 51 of them with a nonzero RDS identifier (counted in the author's list; the devlog gives only the total).

Caveats:

- The ETM list is volatile. The data is lost when the radio is switched off or reset.
- Export with any terminal program, but turn hardware handshake (RTS/DTR) off, otherwise opening the port resets the ESP32-S3 (see [Remote control](./remote-control.md)).
- Since December 2025 you can also save and read the list through the USB drive mode ([Quick start](./quick-start.md#usb-drive)).

Source: [devlog #sporadic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic).

## Signal plotter {#plotter-monitor}

The signal plotter (Backlight 20, 50 or 90) is a time plotter of reception strength and quality. RSSI is the first Signal value (green), SNR the second (yellow). The curves, drawn from many single measurements, show how reception changes during one minute. To read it: the horizontal axis is time, one minute wide, and the height of each curve is the value at that moment (green in the top half, yellow in the bottom half, as on the [signal page](./signal.md#plotter)). With the clock synchronised over RDS, the vertical line acts like a seconds hand, which helps with FT8 (see [terms](#short)): its signals start at fixed times within the minute. The plotter is active only at Backlight 20, 50 or 90 and when no decoder runs ([devlog #plotter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#plotter)).

Backlight 50 + Freeze saves a screenshot instead; see the numeric functions in [Controls](./controls.md#backlight).

How to read the curves, with examples, and how to use them to find the best antenna position: [Signal and noise](./signal.md#plotter).

## Band monitor (five hours) {#band-monitor}

![Band monitor screen: grid with yellow and blue traces for 5800 to 6200 kHz, labelled MINI RADIO BAND MONITOR](./img/miniv3Monitor.jpg)

_Mini Radio Band Monitor on the 49 m band, 5800 to 6200 kHz. Image: H. J. Berndt._

ETM-Monitor (January 2026, experimental) starts in AM or SSB with Backlight 38 or 39 through the ETM menu item. A graph of band occupancy builds slowly over up to five hours across a 400 kHz range. The author first wrote it in the [Mini Radio Script](./mini-radio-script.md) for the 49 m band ([Europaband page](http://www.hjberndt.de/dvb/europaband.html)); it is now part of the firmware ([devlog #monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [#etmmon](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon)).

- **X axis:** time over five hours, in 15-minute sections.
- **Y axis:** the frequency range of the current scale, with the current frequency in the middle. This watches 400 kHz. In the picture above the frequency labels 5800 to 6200 kHz stand at the right-hand edge; the other numbers along the grid are not explained in the devlog.
- The scanner runs continuously and moves one step right per minute, so 300 pixels cover 300 minutes.
- Times are local time if the clock is synchronised via RDS.
- Yellow means the reception quality meets the criteria. Blue means only some signal strength was registered.
- The bottom line shows the current scan frequency at left, after a full run the battery voltage, and at the far right the current minute. In between are detected frequencies of sufficient quality, which usually indicate a station the Si4732 can demodulate.
- The screen can be photographed freely, for example to document geo-tag and date.

To read the picture: the trace builds from left to right, one step per minute, so a long horizontal yellow line is a frequency that met the quality criteria for a long time (inferred from the screenshot), and blue marks are weaker. These are monitoring aids, not calibrated spectrum measurements.

## Waterfalls {#waterfalls}

The radio is a DSP receiver that listens to one frequency at a time, unlike an SDR. The waterfall approximates a wideband view: it scans the current scale range continuously and draws signal strength as colour. All three variants start with Backlight 32 or 33 and the ETM menu item. To read a waterfall: the frequency runs left to right along the dial scale below it, and the colour of the strip shows signal strength at that frequency. The colour legend is not documented. In the author's pictures the quiet background is blue and the stronger spots are green, yellow and red (observed in the screenshots, not stated in the devlog). Do not confuse it with the I2S spectrum and waterfall of Backlight 22, 52 or 92, which draws the audio signal and needs a microphone modification, see [Controls](./controls.md#backlight). The operation is not final ([devlog #fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater), [#ssbwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssbwater)).

### FM (October 2025) {#fm-waterfall}

![FM waterfall around 100.0 MHz with coloured activity strip above the frequency scale](./img/fmwater.png)

_FM waterfall on the 4 MHz scale. Image: H. J. Berndt._

- Shows signal strength over the current scale range of 4 MHz.
- Useful in special conditions, especially sporadic E. The range below 87 MHz can be interesting too; depending on your location you can register signals you cannot hear.
- Bandwidth and Step influence the picture.
- Where RDS reception works, a vertical marker shows it.
- Turning the knob tunes. A click switches to listening (the scan stops) and back. Leave with a long press and release.

### AM (October 2025) {#am-waterfall}

![AM waterfall on the 14.2 MHz amateur band with coloured activity strip above the scale](./img/amwater.png)

_AM waterfall around 14200 kHz. Image: H. J. Berndt._

The author's observations:

- The amateur bands on an October morning show constant switching on and off. The FT8 signal on 14075 kHz is almost always visible.
- The 6000 kHz broadcast band also switches around that time and towards evening, for example when smaller stations give way to those with excessive power (he names Europe, Europe24 and Mi Amigo Int.).
- Mediumwave is interesting in western Europe mainly in the evening. In the daytime household noise dominates. With a loop antenna a few island stations from Britain come in. With a rod antenna close to people you mostly see interference spectra, as on the frequency of Lyca Radio (the devlog says "MW2/9 kHz").

![Narrow waterfall strip labelled Lyca Radio with a broad green and red interference blob in the middle](./img/lyca.png)

_Waterfall strip at the Lyca Radio frequency on mediumwave: mostly interference. Image: H. J. Berndt._

### SSB (October 2025) {#ssb-waterfall}

![SSB waterfall at 10135 kHz USB with the waterfall strip above the scale](./img/x3water.png)

_Waterfall in USB mode near 10135 kHz. Image: H. J. Berndt._

In USB or LSB the display and operation match AM, with these differences:

- The BFO should already be 0, as with the ETM lists. Starting the waterfall with Backlight 32/33 sets the BFO to 0 Hz automatically to avoid unwanted frequency jumps (see [SSB tuning](./controls.md)).
- The waterfall uses the **AM** step setting, ideally 5 kHz, which keeps the display fast. The SSB step can differ, for example 1 kHz, and takes effect immediately when you leave the waterfall with a click.
- Turning the knob sets the frequency. A very short click returns to the standard mode. A slightly delayed click stays in the ETM menu (AM only). A long press adjusts volume and so on.
- On frequencies that do not end in the digit 0 the scan slows down, so the receiver has more measuring time between the frequency change and the level reading. This can give a cleaner picture.

## International Beacon Project (IBP) {#ibp}

_March 2026, experimental._ Sources: [devlog #ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), the [IBP schedule](https://iaruhfbeacons.wordpress.com/schedule-of-ibp-ncdxf-beacon-transmissions/) and the [NCDXF beacon site](https://www.ncdxf.org/beacon/).

![World map with the locations of the 18 IBP beacon stations marked with callsign labels](./img/IBP.jpg)

_The NCDXF/IARU beacon network: 18 amateur beacons spread over the world. Image: H. J. Berndt._

The NCDXF/IARU International Beacon Project consists of 18 amateur radio beacons around the world. They transmit automatically in a repeating 3-minute cycle.

- Each beacon sends its callsign followed by four carrier bursts with decreasing power: 100 W, 10 W, 1 W and 0.1 W.
- The transmissions rotate over five frequencies. Each beacon stays 10 s on a frequency, then moves to the next higher one.
- At any moment five different beacons are on air, one per band. The devlog also says "Nach 50 s wechselt die nächste Bake in der globalen Reihenfolge" (after 50 s the next beacon in the global order takes over). That does not fit the 10 s per frequency stated just before it. Inferred: with 18 beacons in 180 s, each frequency gets a new beacon every 10 s, and the 50 s are the time one beacon needs to go through all five frequencies. All 18 beacons need 180 s for a full round.

| Band | Frequency (kHz) |
| ---- | --------------: |
| 20 m |           14100 |
| 17 m |           18110 |
| 15 m |           21150 |
| 12 m |           24930 |
| 10 m |           28200 |

From UTC and the selected band, the firmware works out which beacon is scheduled on the tuned frequency and shows its name above the frequency. This is a schedule calculation. It does not prove you hear the beacon, and it needs a correct UTC clock ([clock note](./files.md#clock)).

![Display tuned to 21150 kHz in USB showing the beacon name "MADEIRA (CS3B)" above the frequency and the label IBP below it](./img/IBPm.jpg)

_Mini Radio on 21150 kHz USB, memory M62: the firmware names the scheduled beacon (here Madeira, CS3B). Image: H. J. Berndt._

### Memory slots for the five IBP frequencies {#ibp-memories}

On a Mini Radio V3 the five beacon frequencies can be placed in memory slots by serial import or by a `mem.txt` on the USB drive (record format `slot,frequency,band,mode,bfo`, see [mem.txt](./files.md#mem-txt)). The author's example uses slots 51 to 55, band `19` (ALL), mode `2` (USB), and a BFO value per slot:

```text
9999
51,14100,19,2,-920
52,18110,19,2,80
53,21150,19,2,-920
54,24930,19,2,-920
55,28200,19,2,-920
```

The BFO values (-920, and 80 for slot 52) are those of the author's unit. Determine your own with a known tone, as in [setting the 1000 Hz detector tone](./decoders.md#tone-1000), and do not copy them blindly.

### Reading the beacon in Morse {#ibp-morse}

The built-in Morse decoder is not ideal for sporadic CW such as IBP callsigns. The author found that matching smartphone software works very well, and shows the Android app "Morse Expert" decoding `CS3B` at 23 WPM.

![Morse Expert on a phone decoding a beacon callsign (CS3B) at 23 WPM, with spectrogram above](./img/IBPme.jpg)

_Phone decoder output while the radio is on 21150 kHz. Image: H. J. Berndt._

## Log and replay {#log}

_December 2025 (replay), March/April 2026 (ring buffer, logger), experimental._ Sources: [#replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay), [#buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer), [#logger](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logger), [#logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile).

The terminal view was first made to show decoded RTTY and CW clearly, and it also shows other text. The main example is the **ring buffer**. It was first designed to keep incoming RTTY messages and save them over the serial port or to the USB drive. It now receives:

- RTTY messages between `ZCZC` and `NNNN` (DWD weather broadcasts)
- Morse while the decoder is LOCKED or in the terminal
- EiBi search results, if there are any (AM)
- RDS text, filtered in the same way as the serial output (FM)

The buffer is RAM, not a permanent log. Ways to use it:

- **Replay:** Menu Decoder, then Replay. The replay shows in the terminal only with Backlight 66, 68 or 70, which select the three font sizes (small monospace, medium proportional, large proportional), and only if the matching character set is available.
- **Serial:** the command `log` exports the buffer.
- **File:** Backlight 66 + Freeze writes `logfile.txt` on the flash drive (experimental). Flash memory has limited write cycles, so do not export repeatedly. For a correct creation date, the clock must be synchronised via RDS or entered in the NumPad.
- A BLE test build has a much smaller buffer.

The DWD publishes its RTTY schedule as a [PDF broadcast plan](https://www.dwd.de/DE/derdwd/it/_functions/Teasergroup/sendeplan_rtty.pdf).

### EiBi/RDS logger {#logger}

The logger records without any extra action:

- in AM, every hit of the EiBi frequency search, so each identified station and its assignment is logged automatically;
- in FM, the received RDS texts, which are otherwise only sent (filtered) to the serial port.

An excerpt from the author's `logfile.txt`: the first two lines are FM RDS texts, the others are AM/EiBi hits.

```text
Preis der Leiziger Buchmesse - Das sind die Nominierten, Kais H
Nico Santos - Human Being
16:44 11900 1600-1730 IND AIR Akashvani Ext.Sce FS IRN 46/09 7519 km Bengaluru-Doddaballapur (
16:44 13680 1630-1700 ROU Radio Romania Int. A ME 37/17 1593 km Tiganesti
16:46 15565 1630-1700 CVA Radio Vaticana E SAf 40/20 8661 km Santa Maria di Galeria
```

An AM line reads: time, frequency (kHz), EiBi broadcast time (UTC), ISO country code, station name, language code, target area, a pair of signal values (probably RSSI/SNR; the devlog does not say), distance to the transmitter, and the transmitter site. Lines are cut at the display/buffer width (note the cut-off "(" and "Kais H"). The headline spelling is the author's. The stations are an example from his log, not a statement about current schedules.

To check exported files on the radio itself, see the terminal file view (SoftMute 0, Backlight 51-55 + Freeze) in [Files](./files.md).

## Sources {#sources}

- Devlog of the firmware author, sections [#etm](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [#etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl), [#etlmem](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [#etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam), [#ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb), [#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station), [#sporadic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic), [#logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile), [#plotter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#plotter), [#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [#etmmon](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon), [#fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater), [#ssbwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssbwater), [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [#replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay), [#buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer), [#logger](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logger), [#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag).
- The [IBP schedule](https://iaruhfbeacons.wordpress.com/schedule-of-ibp-ncdxf-beacon-transmissions/) and the [NCDXF beacon site](https://www.ncdxf.org/beacon/).
- Other pages: [Concepts](./concepts.md), [Controls](./controls.md#backlight), [Signal and noise](./signal.md), [Files](./files.md).
