# ATS Mini V4 with H. J. Berndt firmware

A practical reference for the ATS Mini V4 running H. J. Berndt's custom firmware: configuration files, memory management, scanning, decoders and remote control. It is a community-style companion, not an official manual. It is based mainly on the developer's own development log, which he describes as an evolving log rather than a manual (snapshot through November 2026).

::: warning Hardware revision is not firmware version
The firmware author says he tests mainly **V1/V3** hardware. At the time of this snapshot he had not been supplied with an ATS Mini **V4** or an official V4 schematic. A V4 unit can run this firmware (a minimal `user.txt` import was confirmed to work on one), but individual features and hardware modifications have not all been tested on V4. Do not modify V4 hardware based on V1/V3 wiring assumptions.
:::

::: warning Personal firmware, closed binaries
The author calls this a "personal firmware" built for his own needs, not a polished product for a wide audience, and recommends radio amateurs use the community ats-mini firmware instead. He publishes only compiled builds, and the devlog says it is "not a manual" and may contain errors ([#Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start)). The devlog also warns that free support for newer commercial hardware revisions cannot be guaranteed. Download links on his page are not permanent, so use the page address, not a saved link.
:::

::: tip The official ATS Mini firmware is a different project
The official ATS Mini firmware ([atsmini.github.io](https://atsmini.github.io/)) is separate software. Its settings and files are not interchangeable with Berndt's version.
:::

## What the radio offers

- Shortwave, mediumwave and FM reception (Si4735 based), with AM, USB, LSB and FM modes.
- 64 permanent memory slots, plus a built-in AM station directory.
- A flash drive exposed over USB, for configuration and schedule files.
- Lookup of the tuned frequency in the EiBi schedule, with transmitter distance when site data and a home position are present.
- Easy Tuning Mode (ETM) scans, signal plotter and band monitor.
- Optional decoders (RTTY/DWD, Morse, SSTV, WeFAX) depending on hardware.
- Local serial remote control over USB, and an experimental BLE build. The firmware deliberately avoids Wi-Fi and the internet.

## What Wellenplan uses from it

Wellenplan itself runs in a browser and never talks to the radio. It uses the radio's file formats as an interchange layer:

| Wellenplan feature                    | Radio side                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Tuning hints for tonight's broadcasts | Frequency, band, mode and BFO as stored in [`mem.txt`](./files.md#mem-txt) records                      |
| Export of presets and station labels  | [`user.txt`](./files.md#user-txt) (AM station directory) and [`mem.txt`](./files.md#mem-txt) (memories) |
| Import of scan results                | [`etm.txt`](./scanning-and-decoders.md#etm-txt) produced by an ETM scan                                 |

The Evening Planner automates the "what is on tonight" part of the listening workflow below. For the wider picture of how Wellenplan models your radio, see [Your radio](/guide/your-radio).

## Listening workflow

A generic workflow for finding strong shortwave broadcasts after sunset. A schedule is not a reception forecast, so the loop is: scan, listen, check against EiBi, save.

1. Synchronise the clock on a strong FM station with RDS, then switch to ALL/AM and tune to a broadcast band (for example 6160 kHz). Set AM step 5, AutoMute OFF, AGC on and an ordinary Backlight such as 40. Make sure the Decoder is off.
2. Run standard ETM, browse `TUNE Enn`, fine-tune carriers using AFC, then listen for a spoken station ID and language.
3. Export the completed scan with Backlight 53 + Freeze and SoftMute nonzero (see [Quick start](./quick-start.md#export)). Copy the file to the computer and name the backup with the actual date/time and antenna setup.
4. Match each received frequency and UTC time against complete current EiBi data. Prefer broadcasters targeting your region and corroborate with audio or programme announcements. For uncertain identities, use tentative labels.
5. Store the best received stations permanently and update the sorted `user.txt` with concise labels. Do not group by section if it breaks ascending frequency order.
6. Repeat on other evenings and compare which frequencies are reliably heard. Shortwave reception changes with time, season, transmitter antenna, ionosphere and local noise.

For winter evenings, generally start with the lower shortwave broadcast bands around 3.9-10 MHz, and mediumwave after dark. Nearby transmitters are not necessarily strong on shortwave because of skip zones. For additional schedule browsing use [EiBi](http://www.eibispace.de/) or [HFCC](https://new.hfcc.org/).

### Local FM

Establish reliable local FM first. Run the standard FM ETM (about 30 s across 87-108 MHz), wait for RDS names, and save the favourites with Store or prepare a verified [`mem.txt`](./files.md#mem-txt). Scan readings are relative raw values from one scan, not permanent reception scores. Closely spaced hits can be adjacent-channel responses. Try RDS clock synchronisation before moving to AM.

### Improve signal-to-noise

Use the telescopic antenna near a window and battery operation first. Disconnect noisy chargers and move away from LED lamps, computers and power supplies. Compare antenna positions and times. A modest external receiving antenna may help, but too much signal can overload the radio, so compare gain/attenuation settings. Avoid unsafe outdoor antenna arrangements near power lines and during thunderstorms. Observe local rules on reception: focus on public broadcasting, publicly intended weather services and permitted amateur reception. In Germany, non-public communications are subject to legal restrictions.

## Starting settings

Recommendations, not numeric file values:

| Use                      | Mode                                | Bandwidth                                      | Step                            | Gain / mute                             |
| ------------------------ | ----------------------------------- | ---------------------------------------------- | ------------------------------- | --------------------------------------- |
| Local FM                 | FM                                  | Default/automatic                              | 100 kHz                         | Auto gain, AutoMute OFF                 |
| International broadcasts | AM                                  | About 4 kHz; narrower if adjacent interference | 5 kHz                           | AGC ON, AutoMute OFF                    |
| MW broadcasts            | AM                                  | About 4 kHz                                    | 9 kHz in Europe                 | AGC ON                                  |
| Amateur voice            | LSB below 10 MHz, USB usually above | About 2.2-3 kHz                                | 0.1 or 0.01 kHz for fine tuning | AGC ON, adjust by ear                   |
| Decoder                  | USB/LSB as applicable               | Appropriate for audio tones                    | 10 Hz fine tuning               | Normal CPU mode; decoder-specific level |

SoftMute is overloaded in this firmware: it is also a numeric threshold for AutoMute and a selector for some export/display actions (see [Backlight](./controls.md#backlight)). Restore the value after exporting. For weak AM, experiment with low SoftMute; the radio may become noisier. Gain/AGC is a renamed gain/attenuation interface, not a new hardware feature.

## Page map

| Page                                                | Contents                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [Quick start](./quick-start.md)                     | USB drive access, backup, exporting your configuration                                |
| [Files and formats](./files.md)                     | `user.txt`, `mem.txt`, `setting.txt`, EiBi files, playlist, flag files, magic headers |
| [Controls](./controls.md)                           | Menu, encoder long press, TUNE states, AutoMute, Backlight functions                  |
| [Scanning and decoders](./scanning-and-decoders.md) | ETM, signal plotter, band monitor, RTTY/Morse/SSTV/WeFAX/IBP, hardware caveats        |
| [Remote control](./remote-control.md)               | USB serial and BLE command tables                                                     |
| [Troubleshooting](./troubleshooting.md)             | Symptom table, firmware update caveats, recovery                                      |
| [Sources](./sources.md)                             | Source links and what is documented versus observed versus inferred                   |
