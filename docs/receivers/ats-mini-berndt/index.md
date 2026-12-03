# ATS Mini V4 with H. J. Berndt firmware

A practical reference for the ATS Mini V4 running H. J. Berndt's custom firmware: configuration files, memory management, scanning, decoders and remote control. It is a community-style companion, not an official manual. It is based mainly on the developer's own development log, which he describes as an evolving log rather than a manual (snapshot through November 2026).

## In short {#short}

- These pages describe the ATS Mini V4 with H. J. Berndt's firmware: one knob, one display, files on a small USB drive.
- They are written from the author's devlog and from tables read out of the firmware image. Where the source is silent, a page says "not documented". [Check it on your radio](./check-on-your-radio.md) collects those open points as a checklist.
- Start with [How the radio is organised](./concepts.md), then [Everyday use](./everyday-use.md). The [page map](#page-map) lists everything else.
- What do the two numbers after `SIGNAL` mean, and what makes them better? See [Signal and noise](./signal.md#short).
- Which V4 you have (V4, V4a or V4b) matters for the decoders and the headphone cable: see the warning below and [check it on your radio](./check-on-your-radio.md#check-revision).
- The firmware author has no V4. V4 hardware facts come from one third-party source and are marked where they appear.

::: tip New to this radio?
Read [How the radio is organised](./concepts.md) first: the four lists (memories, ETM list, station directory, EiBi schedule), what TUNE does to the knob, and what the screen shows. Then follow [Everyday use](./everyday-use.md) with the radio in your hand. General radio terms (kHz, metre bands, AM and SSB, UTC) are explained in [Radio basics](/learn/radio-basics).
:::

::: warning Hardware revision is not firmware version
The firmware author says he tests mainly **V1/V3** hardware. At the time of this snapshot he had not been supplied with an ATS Mini **V4** or an official V4 schematic. A V4 unit can run this firmware (a minimal `user.txt` import was confirmed to work on one), but individual features and hardware modifications have not all been tested on V4. Do not modify V4 hardware based on V1/V3 wiring assumptions.

There are three V4 revisions (V4, V4a, V4b), and sellers do not always say which one they ship. They differ in ways that matter: only the V4b has the complete audio connection the RTTY and Morse decoders need (the V4 has none, the V4a has one of its two parts and whether it decodes is not stated: [Decoders](./decoders.md#short)), and the headphone cable is wired into the antenna path differently ([Signal and noise](./signal.md#hardware)). These statements come from Peter Neufeld's reverse engineering, not from the firmware author.
:::

::: warning Personal firmware, closed binaries
The author calls this a "personal firmware" built for his own needs, not a polished product for a wide audience, and recommends radio amateurs use the community ats-mini firmware instead. He publishes only compiled builds, and the devlog says it is "not a manual" and may contain errors ([#Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start)). The devlog also warns that free support for newer commercial hardware revisions cannot be guaranteed. Download links on his page are not permanent, so use the page address, not a saved link.
:::

::: tip The official ATS Mini firmware is a different project
The official ATS Mini firmware ([atsmini.github.io](https://atsmini.github.io/)) is separate software. Its settings and files are not interchangeable with Berndt's version.
:::

::: warning Experimental firmware
Hunting bugs is slow, and some shortcomings only show up after targeted reproduction. Until fixed, the author asks that every bug be treated as a feature. Use the firmware at your own risk. Several features are labelled experimental in the devlog ([devlog #download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download)).
:::

## About this firmware {#about}

The radio is a pocket receiver built around the SI4732 chip and an ESP32-S3, with a 320x170 colour display. The author bought it for four reasons: the polished look of the then-current official firmware, the small size, the low price of a ready-built unit, and above all the chance to change the firmware himself.

The source of the original firmware (the March 2025 version, [archived copy](https://web.archive.org/web/20250319033531/https://oshwhub.com/sunnygold/esp32s3-si4732-shou-yin-ji)) could be compiled with the Arduino IDE and uploaded after some research. That opened the way for custom changes. The author's own base was the original mini-radio.com firmware of early 2025, not the ats-mini firmware by G8PTN. The look of the original was kept on purpose. One menu entry switches to an Info display with much more information, and the firmware tries to show as much received information as possible on the screen at once.

![The ATS Mini display showing an FM station with large clock, station name, scrolling RadioText with correct umlauts, stereo flag, signal bar and a frequency scale](./img/miniV3L.png)

_The author's first goal: RadioText with correct umlauts, shown on Friday 13 June 2025. Image: H. J. Berndt._

After a short splash screen the preset Info mode appears. Date and time come from RDS, and on Sundays and public holidays the time at top right is red. Stereo is active and the station name is shown. The RadioText (with umlauts) scrolls and changes. Some stations appear as yellow boxes on the scale depending on strength, and the signal history is drawn as a plot.

![ATS Mini screen in Info mode showing FM 104.2 MHz, time 11:21, station name ANTENNE, RadioText and a signal plot](./img/miniV3.png)

_Default Info mode: FM 104.2 MHz at 11:21, with RadioText, stereo indicator and signal plot. Image: H. J. Berndt._

The firmware's three working areas mirror the receiver: **FM** (stereo and RDS; the V3 has a stereo headphone output with its own amplifier), **AM** on long, medium and shortwave from 150 to 30000 kHz, and **SSB** (single sideband) for voice and digital modes such as weather reports, radioteletype, fax pictures and SSTV.

### Test hardware and scope {#scope}

- The devlog is a development log, not a manual. It keeps changing and may contain mistakes ([devlog #Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start)).
- Testing is done on an [ATS-Mini V1/V3](https://atsmini.github.io/) with a plain wire bridge for the RTTY/CW decoder. A temporary I2S microphone was added to the V1 for the newer decoders and the fast waterfall.
- Defaults are therefore tuned for exactly that setup. Other audio paths may need other parameters.
- The author had no ATS Mini V4 and no official schematic when he wrote this, so he makes no statement about V4. The firmware targets the open V1 hardware with the modifications described in the devlog, plus compatible boards.
- His opinion on the commercial seller (AMNVOLT): it takes designs from free sources and sells several hardware revisions, some of them faulty, at high prices. He therefore expects that free support for those variants from his personal firmware will probably not last. He repeats the point in English on the page.

Since October 2025 the author also offers a way to program the radio's behaviour yourself, as a separate firmware: see [Mini Radio Script](./mini-radio-script.md). For the earliest public build (May 2025) see [Legacy May 2025 build](./legacy-2025.md).

## What the radio offers {#what-the-radio-offers}

- Shortwave, mediumwave and FM reception (SI4732 receiver chip), with AM, USB, LSB and FM modes.
- 64 permanent memory slots, plus a built-in AM station directory.
- A flash drive exposed over USB, for configuration and schedule files.
- Lookup of the tuned frequency in the EiBi schedule, with transmitter distance when site data and a home position are present.
- Easy Tuning Mode (ETM) scans, signal plotter and band monitor.
- Optional decoders (RTTY/DWD, Morse, SSTV, WeFax) depending on hardware, plus an I2S spectrum waterfall.
- Local serial remote control over USB, an experimental BLE build, and (since November 2026) a serial link to a TinySA spectrum analyser. The firmware deliberately avoids Wi-Fi and the internet.

## What Wellenplan uses from it {#what-wellenplan-uses-from-it}

The published Wellenplan site runs in a browser and never talks to the radio. It uses the radio's file formats as an interchange layer. On a local copy (`vp run dev`), [Radio Control](/radio-control/) goes further: it talks to the radio over USB (Web Serial, Chrome, Edge or Opera), reads and syncs the settings, the memories and the station directory, and reads each list back to check it ([how to use it](/radio-control/using), [the commands it relies on](./remote-control.md#radio-page)).

| Wellenplan feature                    | Radio side                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tuning hints for tonight's broadcasts | Frequency, band, mode and BFO as stored in [`mem.txt`](./files.md#mem-txt) records                      |
| Export of presets and station labels  | [`user.txt`](./files.md#user-txt) (AM station directory) and [`mem.txt`](./files.md#mem-txt) (memories) |
| Import of scan results                | [`etm.txt`](./scanning.md#etm-txt) produced by an ETM scan                                              |

The [Planner](/planner/) automates the "what is on tonight" part of the listening workflow below ([Using the Planner](/planner/using-the-planner) explains its screen). For the wider picture of how Wellenplan models your radio, see [Your radio](/planner/from-plan-to-radio).

## Listening workflow {#listening-workflow}

A generic workflow for finding strong shortwave broadcasts after sunset. A schedule is not a reception forecast, so the loop is: scan, listen, check against EiBi, save.

1. Synchronise the clock on a strong FM station with RDS, then switch to ALL/AM and tune to a broadcast band (for example 6160 kHz). Set AM step 5, AutoMute OFF, AGC on and an ordinary Backlight such as 40. Make sure the Decoder is off.
2. Run standard ETM, browse `TUNE Enn`, fine-tune carriers using AFC, then listen for a spoken station ID and language.
3. Export the completed scan with Backlight 53 + Freeze and SoftMute nonzero (see [Quick start](./quick-start.md#export)). Copy the file to the computer and name the backup with the actual date/time and antenna setup.
4. Match each received frequency and UTC time against complete current EiBi data. Prefer broadcasters targeting your region and corroborate with audio or programme announcements. For uncertain identities, use tentative labels.
5. Store the best received stations permanently and update the sorted `user.txt` with concise labels. Do not group by section if it breaks ascending frequency order.
6. Repeat on other evenings and compare which frequencies are reliably heard. Shortwave reception changes with time, season, transmitter antenna, ionosphere and local noise.

For winter evenings, generally start with the lower shortwave broadcast bands around 3.9-10 MHz, and mediumwave after dark. Nearby transmitters are not necessarily strong on shortwave because of skip zones. For additional schedule browsing use [EiBi](http://www.eibispace.de/) or [HFCC](https://new.hfcc.org/).

### Local FM {#local-fm}

Establish reliable local FM first. Run the standard FM ETM (about 30 s across 87-108 MHz), wait for RDS names, and save the favourites with Store or prepare a verified [`mem.txt`](./files.md#mem-txt). Scan readings are relative raw values from one scan, not permanent reception scores. Closely spaced hits can be adjacent-channel responses. Try RDS clock synchronisation before moving to AM.

### Improve signal-to-noise {#snr}

`SIGNAL:52/34` means RSSI 52 (everything arriving, station plus noise) and SNR 34 (how far the station stands above the noise). Aim for the highest SNR, not the highest RSSI: about 10 is listenable, 20 or more is comfortable. Use the signal plotter (Backlight 90) to compare a full minute before and after each change. The telescopic antenna is only half of the antenna; the other half is the radio's ground, so hold the radio or hang a loose wire on it. Unplug the charger, extend the antenna, move to a window and as high as you can, tune exactly and choose a fitting bandwidth. Lower Gain only if a longer wire makes SNR fall. On FM, the stereo percentage is a second meter. [Signal and noise](./signal.md) explains the numbers, shows what to look for on the plotter, has a test for whether more antenna can help, and walks through an antenna session, the radio's settings and FM stereo. It also lists what differs between the V1 to V3 units and the V4, V4a and V4b.

## Starting settings {#starting-settings}

Recommendations, not numeric file values:

| Use                      | Mode                                | Bandwidth                                      | Step                            | Gain / mute                             |
| ------------------------ | ----------------------------------- | ---------------------------------------------- | ------------------------------- | --------------------------------------- |
| Local FM                 | FM                                  | Default/automatic                              | 100 kHz                         | Auto gain, AutoMute OFF                 |
| International broadcasts | AM                                  | About 4 kHz; narrower if adjacent interference | 5 kHz                           | AGC ON, AutoMute OFF                    |
| MW broadcasts            | AM                                  | About 4 kHz                                    | 9 kHz in Europe                 | AGC ON                                  |
| Amateur voice            | LSB below 10 MHz, USB usually above | About 2.2-3 kHz                                | 0.1 or 0.01 kHz for fine tuning | AGC ON, adjust by ear                   |
| Decoder                  | USB/LSB as applicable               | Appropriate for audio tones                    | 10 Hz fine tuning               | Normal CPU mode; decoder-specific level |

SoftMute is overloaded in this firmware: it is also a numeric threshold for AutoMute and a selector for some export/display actions (see [Backlight](./controls.md#backlight)). Restore the value after exporting. For weak AM, experiment with low SoftMute; the radio may become noisier. Gain/AGC is a renamed gain/attenuation interface, not a new hardware feature.

## Page map {#page-map}

The pages follow the sidebar.

| Page                                                 | Contents                                                                                                                                                                      |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Getting started**                                  |                                                                                                                                                                               |
| [How it is organised](./concepts.md)                 | Start here: the knob, the screen, the four lists, TUNE, bands and presets, the two overloaded numbers                                                                         |
| [Install the firmware](./flashing.md)                | Firmware builds, flashing in the browser (Espressif's ESP Tool first, the author's tool second) and from Android, original-firmware backup, going back                        |
| [First start and backup](./quick-start.md)           | USB drive access, backup, exporting your configuration                                                                                                                        |
| [Everyday use](./everyday-use.md)                    | The author's everyday sessions: fresh install, FM, AM, SSB                                                                                                                    |
| **Listening**                                        |                                                                                                                                                                               |
| [Controls](./controls.md)                            | Menu, Backlight and SoftMute functions, knob long press, TUNE states, NumPad, Seek, Gain/AGC, display                                                                         |
| [Bands and presets](./bands.md)                      | The 20 BAND presets with their limits, which metre band lies in which preset, band labels                                                                                     |
| [Scanning](./scanning.md)                            | ETM, `etm.txt`, memory scan, plotter, band monitor, waterfalls, Sporadic-E, IBP, logger                                                                                       |
| [Signal and noise on the display](./signal.md)       | RSSI and SNR, the signal plotter, noise sources, antenna and ground, settings, FM stereo, V4 differences                                                                      |
| [Antennas on the ATS Mini](./antennas.md)            | What the antenna socket expects, which antenna types suit the radio and how each connects, coax, the Theremin adapter; general antenna pages are in [Learn](/learn/antennas/) |
| [The 49 m band](./band-notes.md)                     | The 49 m Europe band and the XHDATA D-220 comparison                                                                                                                          |
| **Decoding**                                         |                                                                                                                                                                               |
| [Decoders](./decoders.md)                            | Hardware limits, GPIO11 wire mod, RTTY/DWD, Morse, terminal, Instant Tuning, RDS and RadioText                                                                                |
| [Image decoders](./image-decoders.md)                | SSTV, WeFax, I2S spectrum and waterfall, INMP441 microphone                                                                                                                   |
| **Files and computer**                               |                                                                                                                                                                               |
| [Memories and stations](./memories-and-stations.md)  | How to edit, install and check `user.txt` and `mem.txt`, what can change or remove a memory, typical mistakes                                                                 |
| [Files and formats](./files.md)                      | Reference: the flash drive, `user.txt`, `mem.txt`, `setting.txt`, EiBi files, playlist, flag files, magic headers                                                             |
| [Remote control (USB)](./remote-control.md)          | USB serial and BLE commands, macros, USB isolation, phone and PC terminal apps, Radio Control                                                                                 |
| [TinySA link](./tinysa.md)                           | Serial link between the radio and a TinySA spectrum analyser                                                                                                                  |
| **Help**                                             |                                                                                                                                                                               |
| [Troubleshooting](./troubleshooting.md)              | Symptom table, firmware update caveats, recovery                                                                                                                              |
| [Confirm it on your radio](./check-on-your-radio.md) | A twenty-minute checklist that settles what these pages call not documented or inferred: TUNE order, Store, Recall, ETM, the bars, the 1 kHz check, antenna length            |
| **Background**                                       |                                                                                                                                                                               |
| [Inside the firmware image](./firmware-image.md)     | What the tables and strings in the firmware image show, and how they were read                                                                                                |
| [Mini Radio Script](./mini-radio-script.md)          | The separate scripting firmware for the same hardware                                                                                                                         |
| [Changelog](./changelog.md)                          | Dated list of firmware changes, newest first, with devlog links                                                                                                               |
| [Legacy May 2025 build](./legacy-2025.md)            | What only the older devlog version documents                                                                                                                                  |
| [Sources](./sources.md)                              | Source links, devlog anchor table, and what is documented versus observed versus inferred                                                                                     |

## Sources {#sources}

This overview rests on the author's [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) (sections [#Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start) and [#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download)) and on the pages it links. [Sources](./sources.md) lists every source, the devlog anchors and what is documented, observed, read from the image or inferred. The listening workflow and the starting settings are recommendations written for these pages, not the author's.
