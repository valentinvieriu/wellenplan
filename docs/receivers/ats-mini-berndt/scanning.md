# Scanning

Let the radio find the stations: run a scan, go through what it found and keep the good ones. Further down are the special scans, such as the waterfall and the band monitor.

## Run a scan {#etm}

The scan is called **ETM**, Easy Tuning Mode. It runs once through the band and makes a list of what it heard.

First pull the antenna out fully and choose the [band](./bands.md) under **BAND**. On shortwave set **Step** to 5, on mediumwave to 9.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/menu-22.png', alt: 'The menu at item 22. - ETM - is highlighted between Station and VOLUME.', do: 'Click, turn to - ETM -, click', text: 'Item 22 is the last one, three steps to the right of = TUNE =.' },
    { src: '/receivers/ats-mini-berndt/screens/etm-scanning.png', alt: 'A running FM scan at 104.0 MHz. An orange line reads EasyTuneMode: Scan/Store Stations Temporary. Yellow marks stand on the scale.', do: 'Leave the knob alone', text: 'The frequency runs up by itself. In FM every hit leaves a yellow mark.' },
    { src: '/receivers/ats-mini-berndt/screens/etm-first-hit.png', alt: 'The finished scan: the box reads TUNE E01 and the radio stands on 87.1 MHz.', do: 'Wait for TUNE E01', text: 'You are on the first hit. Now each step of the knob is the next one: E02, E03 and so on.' },
  ]"
/>

If something else happens, look at **Backlight**: numbers from 30 to 39, 82 and 83 start a [special scan](#special). Set it to 90 for a normal one.

### Where it looks and how long it takes {#etm-range}

| Mode and band              | What is scanned                            | Time                          |
| -------------------------- | ------------------------------------------ | ----------------------------- |
| FM                         | 87.0 to 108.0 MHz, every 100 kHz           | About 30 seconds              |
| AM, ALL, on a green line   | Shortwave broadcast bands from 2300 kHz up | About 40 seconds with step 5  |
| AM, ALL, on another colour | All bands of that kind, such as amateur    | Depends on the kind           |
| AM, ALL, no colour         | 145 to 30000 kHz                           | About 3.5 minutes with step 5 |
| AM, any other preset       | The whole preset                           | Less, there is less to scan   |
| USB, LSB                   | Nothing: [35 fixed frequencies](#etm-ssb)  | At once                       |

ALL is the preset that the radio shows as **SW**. The colour is the [line under the scale](./bands.md#labels) at the frequency where you start. With **Backlight 66** the FM scan starts at 65 MHz.

**Mediumwave needs MW1 or MW2.** On a green line the scan in ALL leaves out longwave and mediumwave, even if you start there.

### What counts as a hit {#etm-hits}

The scan compares the two [**SIGNAL** numbers](./signal.md#numbers), strength and SNR, with a limit:

- **FM:** SNR of 2 or more, and strength plus SNR of 20 or more. That is low: `17/03` is a hit, and it only hisses.
- **AM:** strength and SNR of 1 or more. That is almost nothing, so an AM list also holds plain noise.

A strong station can appear on the channels beside it as well. In Munich one FM scan filled the whole list that way.

**The list ends at 99.** Later hits overwrite the last one. If your list is full, scan a smaller preset, or push the antenna in so that only the strong stations are left.

### Go through the list {#etm-walk}

- **Turn slowly.** Hits come in order of frequency. The list is a ring: right from the last hit is **E01**, and left from **E01** is the last hit.
- **Look at the arrows and the dot.** A green [dot](./signal.md#afc) means a proper station on this channel. A green arrow means that you are beside one.
- **Fine-tune in AM.** The scan is fast and can stop a step beside a station. Switch to **TUNE FREQ** and turn one step each way.
- **In FM, wait for the name.** The scan moves on before a station has sent it. Stay a few seconds on each hit. Once a name is known, it also stands at the mark on the scale.
- **Come back to the list** with **= TUNE =**: click until the box reads **E** and a number ([how TUNE works](./concepts.md#tune)).

The yellow marks on the scale are your hits only in FM, brighter for a better signal. In AM they are the stations of the radio's [built-in directory](./concepts.md#stations).

### Keep a hit {#etm-keep}

The list is gone when you switch off, and every new scan deletes it first, even one that finds nothing.

- **One station:** tune to it and use [**Store**](./controls.md#store-recall).
- **The whole list:** [write it to a file](#etm-txt).

### Stop a running scan {#etm-stop}

| You do | In AM                                      | In FM                               |
| ------ | ------------------------------------------ | ----------------------------------- |
| Click  | You are at the last hit, in **TUNE Enn**   | **TUNE FREQ**, the hits stay listed |
| Turn   | **TUNE FREQ**, at the frequency it reached | **TUNE FREQ**, the hits stay listed |

### In USB and LSB {#etm-ssb}

The receiver chip cannot scan for these signals. **- ETM -** loads 35 fixed frequencies instead: weather by [RTTY](./decoders.md) and [WeFax](./image-decoders.md), aviation weather, time signals, SSTV and FT8. [All 35](./firmware-image.md#ssb-list).

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/ssb-etm.png"
  alt="The radio in USB on 146.220 kHz with the name Pinneberg. The box reads TUNE E01, and an orange line says EasyTuneMode: SSB Presets Copied Temporarly."
  caption="The first of the 35: Pinneberg, the longwave transmitter of the weather service."
/>

To search for voices, use the [preview scanner](#etm-scanner).

### A map of the last AM scan {#band-map}

After an AM scan set **SoftMute** to **2**. A map of the whole scan appears at the bottom of the screen: green is strength, yellow is SNR, white is the stretch on the scale, and the numbers are MHz. It is most useful in ALL. As soon as you tune by hand, SoftMute jumps to 5 and the map is gone.

## Special scans {#special}

The **Backlight** number decides which scan **- ETM -** starts. The radio prints the name beside the number:

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/bl-34.png', alt: 'Backlight 34 with the hint ETM Scanner.', do: 'Backlight 34', text: 'ETM Scanner: listens at each station.' },
    { src: '/receivers/ats-mini-berndt/screens/bl-38.png', alt: 'Backlight 38 with the hints AM/SSB and ETM Monitor.', do: 'Backlight 38', text: 'ETM Monitor: watches a band for hours, in AM and SSB.' },
  ]"
/>

1. Open **Backlight** (item 12), turn to the number and click.
2. Start **- ETM -**.
3. Afterwards set **Backlight** back to 90, or the next scan is a special one again.

| Backlight | Scan                            | Use it to                         |
| --------- | ------------------------------- | --------------------------------- |
| 30        | [Continuous](#etm-continuous)   | wait for a station to appear      |
| 32, 82    | [Waterfall](#waterfalls)        | see a stretch of the band at once |
| 34        | [Preview scanner](#etm-scanner) | listen without touching the knob  |
| 36        | [Memory scan](#etm-memory-scan) | go through your stored stations   |
| 38        | [Band monitor](#band-monitor)   | see when a band opens and closes  |

33, 35, 37, 39 and 83 do the same, but the display dims after a minute.

### Preview scanner (34) {#etm-scanner}

It searches the stretch you see on the scale, 400 kHz in AM and SSB or 4 MHz in FM. The search is silent. At each station it turns the sound on for up to eight seconds and then moves on. **Turn** to stay where you are, **click** to return to where you started.

This is the scan for SSB voices and for bands where signals come and go. In SSB set **Bfo** to 0 first. Good places to start:

| Tune to, kHz | Mode | What you may find                      |
| -----------: | ---- | -------------------------------------- |
|         3700 | LSB  | Radio amateurs in the evening          |
|         6000 | AM   | Broadcasters, smaller ones at weekends |
|         7200 | LSB  | Radio amateurs                         |
|        14200 | USB  | Radio amateurs by day                  |
|        27200 | AM   | CB radio                               |

### Memory scan (36) {#etm-memory-scan}

Works like the preview scanner, but on a list. Set **TUNE** to **M01** and start it: the radio goes through all your memories, up to eight seconds each, round and round. From any other slot it takes only memories of the kind you are listening to, FM or AM and SSB. During the scan the slot number begins with **S** instead of **M**.

With **TUNE E** and a number it goes through the hits of the last scan instead. A turn or a click ends it.

Look at the box before you start. In **TUNE FREQ** an ordinary scan starts instead, and it deletes your list.

### Waterfall (32) {#waterfalls}

![A waterfall around 100 MHz in FM. A strip of colours lies above the scale: mostly light blue, with green, yellow and orange stripes at some frequencies.](./img/fmwater.png)

_A waterfall in FM. Image: H. J. Berndt, straightened._

The radio sweeps the visible stretch of the scale again and again and draws the strength as a colour: blue is quiet, green, yellow and red are stronger. A signal is a vertical stripe. Turning the knob moves the stretch. A short click stops the sweep so that you can listen, the next one starts it again. In FM, leave it with a long hold, in AM and SSB with a very short click.

It shows short openings well, for example distant FM stations in summer or life on an amateur band. In AM and SSB use step 5. Backlight 22, 52 and 92 show something else: a [picture of the sound](./image-decoders.md#spectrum), which needs a microphone inside the radio.

### Band monitor (38) {#band-monitor}

It watches 400 kHz for up to five hours and draws one column a minute, so you see when a band opens. It works in AM and SSB.

1. Tune a strong FM station for a minute, so that the clock is right.
2. Choose the preset and **AM**, and tune to the middle of the stretch: 6000 kHz shows 5800 to 6200 kHz.
3. Set **Backlight** to 38 and start **- ETM -**. Start with a full battery and leave the radio where it is.

![A finished band monitor of the 49 m band. Time runs from left to right over five hours, frequency from 5800 at the top to 6200 kHz at the bottom. Long yellow lines are stations, thin blue ones weak signals. More yellow lines appear towards the evening.](./img/miniv3Monitor.jpg)

_The 49 m band on a January afternoon, 12:00 to 17:00. Image: H. J. Berndt, straightened._

**Yellow** is a signal strong enough to count as a station, **blue** a weaker one. The bottom row lists the frequencies heard just now. The picture is not saved, so photograph it.

### Continuous (30) {#etm-continuous}

In AM the radio repeats the scan until it finds a station, stops there and stays in **TUNE FREQ**. Use it on a quiet band, for example the CB band, to catch the first signal. With this number you never get a full list. FM scans as usual.

## Save the list to a file {#etm-txt}

1. Run a scan. The list must still be there, so do not switch off.
2. Check that **SoftMute** is not 0. With 0 the radio only shows the list.
3. Set **Backlight** to **53**.
4. Hold the knob for three seconds and let go when **Freeze** appears.

The file `etm.txt` is now on the [USB drive](./quick-start.md#usb-drive). It is a plain list with number, station code, name, frequency and strength ([format](./files.md#etm-txt)). The radio cannot read it back, but the [Planner can](/planner/from-plan-to-radio#radio-to-plan-scan-import): it marks the stations your radio has really heard. With the radio on USB, [Radio Control](/radio-control/using#scan) fetches the list without a file.

## Look back at what was heard {#log}

The radio keeps a log while you listen, without being asked: EiBi lines in AM, station texts in FM, and decoded RTTY and Morse. It is lost when you switch off.

- **On the screen:** choose **Decoder**, then **Replay**. The text size follows **Backlight** 66, 68 or 70.
- **As a file:** set **Backlight** to 66 and hold for **Freeze**. The radio writes [`logfile.txt`](./files.md#logfile).
- **Over USB:** send [`log`](./remote-control.md#commands).

## Beacons that tell you which path is open {#ibp}

Eighteen amateur radio beacons around the world take turns on five frequencies, ten seconds each, in a round of three minutes. Each sends its callsign in Morse and four tones, from 100 W down to 0.1 W. If you hear one, the path to that place is open.

1. Set the clock from a strong FM station.
2. Choose **USB** and tune exactly to **14100**, **18110**, **21150**, **24930** or **28200** kHz.

![The radio on 21150 kHz in USB. Above the frequency it shows MADEIRA (CS3B).](./img/IBPm.jpg)

_Above the frequency stands the beacon whose turn it is. Image: H. J. Berndt._

The name comes from the timetable and the clock. It is no proof that you hear the beacon. Weak Morse is easier for a phone app than for the radio's own decoder.

## Sources {#sources}

- The limits, ranges and stop rules were read from the firmware of 19 November 2026.
- H. J. Berndt: [devlog of the firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), sections `#etm`, `#etl`, `#etlmem`, `#monitor`, `#fmwater`, `#amwater`, `#replay` and `#ibp`: the times, the special scans and the start frequencies.
- [NCDXF beacon project](https://www.ncdxf.org/beacon/) and its [timetable](https://iaruhfbeacons.wordpress.com/schedule-of-ibp-ncdxf-beacon-transmissions/).
