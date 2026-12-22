# ATS Mini V4 with H. J. Berndt firmware

This handbook covers H. J. Berndt’s firmware for the ATS Mini V4. Berndt [put development on hold in December 2026](./changelog.md#dec-2026).

## In short {#short}

- **First time using the radio?** Learn [what the knob and display do](./concepts.md), then [tune your first station](./everyday-use.md).
- **Changing firmware?** [Back up the radio](./flashing.md#backup-original) before installing. Even a standard update can reset stored memories and settings.
- **Already listening?** Try the [starting settings](#starting-settings), [run a scan](./scanning.md) or [save a station](./memories-and-stations.md#mem-howto).
- **Something missing?** [Check your build](./firmware-image.md#builds) and [hardware revision](./check-on-your-radio.md#check-revision).

## About this firmware {#about}

Berndt’s firmware runs on the SI4732 receiver and ESP32-S3 controller. It is separate from the [official ATS Mini firmware](https://atsmini.github.io/). The two use different settings and file formats.

![Info mode on FM 104.2 MHz with the station name, clock, RadioText and signal plot](./img/miniV3.png)

_Info mode on FM. The radio gets the station name and time from RDS. Image: H. J. Berndt._

### Test hardware and scope {#scope}

::: warning Check the board before modifying it
Berndt tested mainly on V1 and V3 boards. The V4, V4a and V4b differ in their [decoder audio connection](./decoders.md#hardware) and [headphone wiring](./signal.md#hardware). Only the V4b has both components of the documented decoder circuit. Check your own board before following any V1 or V3 wiring instructions.
:::

## What the radio offers {#what-the-radio-offers}

- FM with RDS, AM on longwave, mediumwave and shortwave, plus USB and LSB.
- 64 [memory slots and a separate AM station directory](./concepts.md#lists).
- [ETM scans and band monitoring](./scanning.md), with [EiBi schedule lookup](./files.md#eibi) and transmitter distances.
- [RTTY and Morse](./decoders.md), [SSTV and weather fax](./image-decoders.md), depending on the audio hardware and build.
- [USB serial or experimental Bluetooth control](./remote-control.md) and an optional [tinySA link](./tinysa.md).

## What Wellenplan uses from it {#what-wellenplan-uses-from-it}

Use the [Planner](/planner/) to find broadcasts and [transfer files](./quick-start.md#usb-drive) over USB. On a local copy, [Radio Control](/radio-control/using) can also read, edit and verify settings, memories and station labels over a serial connection.

| Wellenplan feature                    | Radio side                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tuning hints for tonight's broadcasts | Frequency, band, mode and BFO as stored in [`mem.txt`](./files.md#mem-txt) records                      |
| Export of presets and station labels  | [`user.txt`](./files.md#user-txt) (AM station directory) and [`mem.txt`](./files.md#mem-txt) (memories) |
| Import of scan results                | [`etm.txt`](./scanning.md#etm-txt) produced by an ETM scan                                              |

## Listening workflow {#listening-workflow}

### Local FM {#local-fm}

Run [FM ETM](./scanning.md#etm-fm) and tune to a strong signal. Let RDS set the clock and display the station name. Save favourites with **17 Store**.

### Shortwave after sunset

1. Choose **SW2** for 49 m, **SW3** for 41 m or **SW4** for 31 m. Set AM, 5 kHz steps, AGC on, AutoMute off and Backlight 40.
2. Select **22 ETM**. Browse the hits in `TUNE Enn` and listen for a spoken station name.
3. [Export the scan](./quick-start.md#export) with Backlight 53 and Freeze, with SoftMute set to 1. Note the UTC time and [compare the results with the schedule](/planner/from-plan-to-radio).
4. Store stations you want to hear again. For labels on the AM scale, use [`user.txt`](./files.md#user-txt).

### Improve signal-to-noise {#snr}

On a display reading `SIGNAL:52/34`, the second number tells you how far the signal stands above the noise. Unplug the charger, extend the antenna and try a window. Use the [signal plotter](./signal.md#plotter) to compare a minute before and after each change.

## Starting settings {#starting-settings}

Use these as starting points in the radio menus.

| Use                      | Mode                                | Bandwidth                                      | Step                            | Gain / mute                             |
| ------------------------ | ----------------------------------- | ---------------------------------------------- | ------------------------------- | --------------------------------------- |
| Local FM                 | FM                                  | Default/automatic                              | 100 kHz                         | Auto gain, AutoMute OFF                 |
| International broadcasts | AM                                  | About 4 kHz; narrower if adjacent interference | 5 kHz                           | AGC ON, AutoMute OFF                    |
| MW broadcasts            | AM                                  | About 4 kHz                                    | 9 kHz in Europe                 | AGC ON                                  |
| Amateur voice            | LSB below 10 MHz, USB usually above | About 2.2-3 kHz                                | 0.1 or 0.01 kHz for fine tuning | AGC ON, adjust by ear                   |
| Decoder                  | USB/LSB as applicable               | Appropriate for audio tones                    | 10 Hz fine tuning               | Normal CPU mode; decoder-specific level |

Restore your usual [SoftMute and Backlight](./controls.md#backlight) values after exporting files. Both settings also control other functions.

## Page map {#page-map}

| Task                 | Pages                                                                                                                                                 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Get started          | [How it works](./concepts.md) · [Install](./flashing.md) · [Backup and restore](./quick-start.md) · [Everyday use](./everyday-use.md)                 |
| Tune and scan        | [Controls](./controls.md) · [Bands](./bands.md) · [Scanning](./scanning.md) · [Signal and noise](./signal.md) · [Antennas](./antennas.md)             |
| Decode signals       | [Text and Morse](./decoders.md) · [Images](./image-decoders.md)                                                                                       |
| Manage the radio     | [Memories and stations](./memories-and-stations.md) · [Files and formats](./files.md) · [Remote control](./remote-control.md) · [tinySA](./tinysa.md) |
| Solve problems       | [Troubleshooting](./troubleshooting.md) · [Checks on your radio](./check-on-your-radio.md)                                                            |
| Check a build        | [Changelog](./changelog.md) · [Firmware image](./firmware-image.md) · [May 2025 build](./legacy-2025.md)                                              |
| Program the receiver | [Mini Radio Script](./mini-radio-script.md) (separate firmware)                                                                                       |

## Sources {#sources}

The [sources and verification notes](./sources.md) distinguish [Berndt’s devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) from hardware reports, firmware checks and recommendations in this handbook.
