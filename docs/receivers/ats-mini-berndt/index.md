# ATS Mini V4 with H. J. Berndt’s firmware

Start with a local FM station you recognise. You can check the controls, hear what a clear signal sounds like and often set the clock, all without a computer.

**Changing firmware?** [Back up first](./flashing.md#backup-original). Even a standard update can reset stored memories and settings.

## Tune your first station {#short}

Unplug the charging cable, extend the whip and switch on with the knob released. Start at low volume, especially with headphones.

Click the knob once. In **Info** mode you’ll see a menu. If the band changes, double-click for the menu and choose **16 Classic/Info**. Look for **19 TUNE** and **22 ETM** (Easy Tuning Mode). If they’re missing, [check which firmware you have](#about).

![In Info mode, click once to open the menu, turn to highlight 10 BAND and click to select it.](./img/concepts-knob.svg)

### Listen on FM {#local-fm}

1. In the menu, turn to **01 VOLUME** and click. Turn to a comfortable level and click to finish. Changing the volume also cancels mute.
2. Click, turn to **10 BAND** and click again, as shown above. Select **FM**. Look at the top left of the screen. If it doesn’t say `TUNE FREQ`, select **19 TUNE** until it does.
3. Turn slowly to a familiar frequency. If you don’t know one, set **12 Backlight** to **40** and choose **22 ETM** to scan. After about 30 seconds, turn through the stations the radio found. The top left now shows an `E` and a number.
4. Stop on clear speech or music. Give the station a minute to send its name and time by RDS (Radio Data System). You can listen even if neither appears.

![FM at 94.5 MHz, with TUNE FREQ at top left, ROCKANBY below the frequency and SIGNAL:52/29 on the right](/receivers/ats-mini-berndt/screen-fm-94-5-stereo.png)

_One listener’s screen in Munich. The dial reads 94.5 MHz. The station sent `ROCKANBY` and the song title. [Read the other indicators](./controls.md#reading-the-screen)._

### Make the sound clearer {#snr}

Read `52/29` as strength **52** and signal-to-noise ratio **29 dB**. The second number tells you how far the signal rises above the noise. Try moving the radio half a metre and listen again. If the first number rises but the second falls, you may just have picked up more noise. For hiss on FM try **12 Backlight → 46** for mono. Return to **40** to allow stereo again. For buzz, fading or weak speech, [try these reception checks](./signal.md#short).

## What to try next {#listening-workflow}

| I want to…                                | Start here                                                                                                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Find this station again tomorrow          | [Store and recall a favourite](./everyday-use.md#fresh). An `E` number disappears at power-off.           |
| Enter a frequency from a schedule         | [Tune a shortwave broadcast by number](./everyday-use.md#am). Try the 49 m band in the evening in Europe. |
| Explore without a schedule                | [Scan the broadcast bands](./everyday-use.md#scan) or [try mediumwave after dark](./everyday-use.md#mw).  |
| Make sense of voices that sound distorted | [Tune amateur speech on a sideband](./everyday-use.md#voice).                                             |
| Work out why the knob stopped tuning      | [Read the TUNE indicator](./concepts.md#tune) or [find a symptom](./troubleshooting.md).                  |

## Settings to try by ear {#starting-settings}

Start with **06 Gain/AGC** on automatic and **15 AutoMute** off. These are listening suggestions for the menus. The [settings file](./files.md#setting-values) uses numbers for menu positions.

| What you’re listening to | 10 BAND              | 03 Mode | 02 Step              | 05 Bandwidth     |
| ------------------------ | -------------------- | ------- | -------------------- | ---------------- |
| Local FM                 | FM                   | FM      | 100 kHz              | Auto             |
| Shortwave broadcast      | SW2 for 49 m, or ALL | AM      | 5 kHz                | Start near 4 kHz |
| Mediumwave in Europe     | MW2                  | AM      | 9 kHz                | Start near 4 kHz |
| Amateur voice on 40 m    | 40M                  | LSB     | 0.1 kHz to fine-tune | 2.2–3 kHz        |
| Amateur voice on 20 m    | 20M                  | USB     | 0.1 kHz to fine-tune | 2.2–3 kHz        |

**ALL** is the wide 145–30000 kHz range. The November 2026 build calls it **SW**, without a digit. **SW2**, for example, covers only 5500–6500 kHz. [Find your band](./bands.md#broadcast).

## Handbook map {#page-map}

### Using the radio on its own {#what-the-radio-offers}

- [The knob and screen](./concepts.md) explains why one turn can move the dial, jump to another station or do nothing. [Controls](./controls.md#menu-numbered) lists all 22 menu items and the [Backlight shortcuts](./controls.md#backlight).
- [Scanning and monitoring](./scanning.md) covers a quick search, listening as you scan, waterfalls, beacons and logs. [An evening on 49 m](./scanning.md#band-monitor) shows what changes over several hours.
- [Antennas](./antennas.md) starts with the supplied whip. [Radio basics](/learn/radio-basics) explains frequencies, metre bands and modes.
- [RTTY and Morse](./decoders.md) and [weather charts and pictures](./image-decoders.md) require different audio connections. Check the hardware first.

### Using a computer {#what-wellenplan-uses-from-it}

- [The Planner](/planner/) shows what’s scheduled at your location and time. [My list](/planner/using-the-planner#my-list) can make a file of memories or AM labels. You can also [import a scan](/planner/using-the-planner#import) to compare it with the schedule.
- [Back up the radio](./quick-start.md) before [editing memories or names](./memories-and-stations.md). Look up [file formats](./files.md) and [install a schedule on the radio](./files.md#eibi) for use away from a computer.
- On a **local copy** of Wellenplan, [Radio Control](/radio-control/using) can read, edit and check lists over USB. The public site has no live connection to the receiver. For terminal commands see [Remote control](./remote-control.md). A [tinySA link](./tinysa.md) needs separate hardware.

## Check your version {#about}

Berndt’s builds use the SI4732 receiver and ESP32-S3 in the ATS Mini. The [community ATS Mini firmware](https://atsmini.github.io/) and [Mini Radio Script](./mini-radio-script.md) are separate projects with different controls. Keep their files separate.

If you’re deciding whether to switch, read [installation and recovery](./flashing.md) first. If Berndt’s menus are already there, you can start listening. [Build clues](./firmware-image.md#builds), the [change history](./changelog.md) and the [May 2025 version](./legacy-2025.md) help explain missing features.

### V4, V4a and V4b {#scope}

The version on a firmware download won’t tell you which circuit board you have. Berndt developed these features mainly on V1 and V3 radios. V4 revisions differ in the [headphone and antenna paths](./signal.md#hardware) and [decoder wiring](./decoders.md#hardware). [Check your unit](./check-on-your-radio.md#check-revision) before assuming a feature will work. Of the three V4 revisions, only V4b has both components of the documented decoder circuit. Never use V1 or V3 wiring instructions on a V4 board.

## Sources {#sources}

Berndt [paused development in December 2026](./changelog.md#dec-2026). This independent handbook follows [H. J. Berndt’s development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start) for the November 2026 build. [Sources and evidence](./sources.md) separates his instructions, firmware tables, third-party hardware reports and observations on one V4.
