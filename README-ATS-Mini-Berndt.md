# ATS Mini V4 — H. J. Berndt firmware

**Practical reference for shortwave listening, configuration files, memory management and local reception in Munich**  
Documentation snapshot: November 2026 · Reference compiled 26 November 2026

> This is a community-style companion README, not an official manual. It is based primarily on the saved HTML development log supplied by the owner of the receiver, with examples from their own `stations.txt`, `memo.txt`, `etm.txt` and `eibi.txt`. The developer describes the original page as an evolving development log, not a manual. Firmware version and physical radio revision are different things: the author says he tests mainly V1/V3 hardware and had not been supplied an ATS Mini V4 or an official V4 schematic at the time of this snapshot. The owner's V4 is running this firmware, but individual features and hardware modifications have not all been tested on it.

## Contents

- [1. Quick start and backup](#1-quick-start-and-backup)
- [2. File formats at a glance](#2-file-formats-at-a-glance)
- [3. Station directory: user.txt](#3-station-directory-usertxt)
- [4. Receiver memories: mem.txt](#4-receiver-memories-memtxt)
- [5. Settings: setting.txt](#5-settings-settingtxt)
- [6. EiBi, time and transmitter distance](#6-eibi-time-and-transmitter-distance)
- [7. Menu and encoder reference](#7-menu-and-encoder-reference)
- [8. Backlight function reference](#8-backlight-function-reference)
- [9. ETM, scanning and signal monitoring](#9-etm-scanning-and-signal-monitoring)
- [10. Decoders and special modes](#10-decoders-and-special-modes)
- [11. Playlist, logs and display options](#11-playlist-logs-and-display-options)
- [12. USB serial and Bluetooth control](#12-usb-serial-and-bluetooth-control)
- [13. Munich listening workflow](#13-munich-listening-workflow)
- [14. Troubleshooting and recovery](#14-troubleshooting-and-recovery)
- [15. Sources and verification notes](#15-sources-and-verification-notes)

## 1. Quick start and backup

### Access the internal USB flash drive

1. Switch the radio off.
2. Hold the encoder button down while turning the radio on.
3. Connect a data-capable USB cable to the computer (or use USB OTG with a compatible mobile device). A USB drive symbol should appear and the computer should recognise a drive. If not, try unplugging/reconnecting the cable while in drive mode.
4. Copy files to/from the root of this drive. Use a plain-text editor for text files, not a word processor.
5. Safely eject the drive after writes. Switch the radio off and back on without holding the button to run the firmware normally.

The drive is ESP32 flash storage, not a conventional USB stick with its own controller. Limit unnecessary writes. Keep copies elsewhere. See [USB-Flash-Drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

### Export your current configuration first

In normal radio operation, set **SoftMute to 1** (or another nonzero value), then select Backlight 51, 52, 53 or 54 and hold the encoder until **Freeze** (approximately 3.5 seconds). Return the Backlight and SoftMute to the desired listening settings afterwards. Backlight 51 exports memories; 52 exports the station directory; 53 exports a previously completed ETM scan; 54 exports settings. With SoftMute 0 these actions may display existing files instead of exporting them on recent firmware.

Back up all files on the drive, especially `memo.txt`, `stations.txt`, `settings.txt` and any already installed import files. Give the backups dates on your computer. Do not overwrite a working configuration before making a backup.

## 2. File formats at a glance

| Name on radio | Direction | Header | Purpose / behaviour |
|---|---|---|---|
| `user.txt` | Import | `9998` | Replaces the complete internal AM station directory on startup |
| `stations.txt` | Export | `9998` | Station directory; Backlight 52 + Freeze |
| `mem.txt` | Import | `9999` | Selectively overwrites specified permanent memory slots on startup |
| `memo.txt` | Export | `9999` | Permanent memories; Backlight 51 + Freeze |
| `setting.txt` | Import | `9997` | Selectively overrides settings on startup (singular filename) |
| `settings.txt` | Export | `9997` | Export of supported settings; Backlight 54 + Freeze (plural filename) |
| `etm.txt` | Export | None of the above | Temporary scan results; Backlight 53 + Freeze |
| `eibi.txt` | Import / lookup | Original EiBi text header | Frequency-sorted schedule; keep original fixed-width structure |
| `README.txt` | Import / lookup | Original EiBi file | EiBi station/transmitter site codes and coordinates |
| `playlist.txt` | Import | No magic header documented | Time, memory slot, duration; activated on boot |
| `hardcopy.bmp` | Export | BMP | Screenshot; Backlight 50 + Freeze, hardware dependent |
| `logfile.txt` | Export | Text | Replay / ring-buffer log; Backlight 66 + Freeze |
| `greyscale`, `inverse`, `rotate` | Flags | Empty files | Optional display changes, no extensions |
| `noserial` | Flag | Empty file convention | Suppresses many unsolicited serial outputs |
| `ble` | Flag | Empty file convention | Auto-activate BLE after startup on BLE test builds |
| `test.txt` | Generated | Text | Storage test file on initialisation |

The three magic headers are **format identifiers**, not entry counts. Import filenames must not be confused with export filenames. The original developer log gives exact examples in its [USB drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) and [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings) sections.

Recommended text conventions for newly created configuration files: use ASCII where possible (or UTF-8 without BOM), no introductory comment or blank line, one record per line, a final newline and no formatting markup. LF is a reasonable starting choice; the original docs do not specify a mandatory LF versus CRLF rule. Avoid adding fields that are not documented. Do not reformat the official EiBi files with these rules: they have their own format.

## 3. Station directory: user.txt

### Exact documented format

```text
9998
6125,Ankara
```

This is Berndt's own example. It makes the AM directory contain just one entry at 6125 kHz. The owner confirmed that a minimal import worked on their V4.

Each subsequent line consists of an integer frequency in **kHz**, a comma and a display label. All frequency entries must be in **ascending order**. Keep names concise for the small screen. Avoid duplicates and use one label per frequency when possible; if several broadcasters share a frequency, use a short combined label as a practical convention, not a separate metadata field.

### Example: short Munich listening directory

```text
9998
540,Kossuth
3955,Ch292
3975,SWRadioGold
3995,HCJB
5920,HCJB
6070,Ch292
6100,CHINA CRI
6125,TURKEY
6160,SWRadioGold
7255,CHINA CRI
7415,CHINA CRI
9500,ROMANIA RRI
9585,CHINA CRI
11895,CHINA CRI
```

This is an illustrative frequency-label directory, not a complete, live or reception-verified schedule. Labels include candidates inherited from the owner's earlier listening and directory. Consult current EiBi and the actual audio for identification. A frequency may carry different stations at different times.

### What the list does and does not do

- The `Station` menu selects a named frequency and sets band ALL, mode AM.
- Directory stations can be indicated with yellow markers; serially imported custom station markers are described as mirrored in the devlog.
- `user.txt` replaces the internal AM directory; it does not append. Delete `user.txt` and reboot to restore the original list (for a USB-file import).
- FM station names are normally obtained from RDS. **Do not put FM values such as `9550,Charivari` here**: they collide with genuine shortwave frequencies in kHz. The correct FM preset mechanism is `mem.txt`.
- The label does not store a mode, BFO, bandwidth, programme language, time or measured signal strength. Even if a label says USB/LSB, selecting it through Station is documented as AM. Use a memory or switch mode manually.
- The factory directory includes utility signals, amateur frequencies, historic stations, placeholder labels and offsets for decoding; it is not a list of live reception results.

### Editing and verifying

Export `stations.txt`, save a backup, edit a copy and rename it `user.txt`. If a large import fails, try the exact two-line Ankara example, then a small sorted list without leading spaces before the frequency. Leading spaces do appear in some exports, so they are not proven to be the cause of a failure; the simplified format avoids unnecessary uncertainty. On a serial connection the `user` command reports the number of active user entries; `5` exports the AM directory. Verify via Station, not Recall or ETM. See [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## 4. Receiver memories: mem.txt

A memory saves a **tuning state**. Unlike the station directory, it supports FM, AM, USB and LSB. The firmware documents 64 memory slots for serial import. Import selectively overwrites the numbered slots; back up before changing them.

```text
9999
22,06000,19,3,0
```

The above is the author's documented AM example: memory 22, 6000 kHz, band ALL, AM, BFO 0.

### Record fields

```text
slot,frequency,band,mode,bfo
```

| Field | Meaning | Example |
|---|---|---|
| Slot | Permanent memory position, 01–64 | `22` |
| Frequency | FM in units of 10 kHz; other bands in kHz base value | `09450` = 94.50 MHz FM; `06000` = 6000 kHz AM |
| Band | Internal band index | `0` = FM; `19` = ALL |
| Mode | Internal demodulation mode | `0` FM, `1` LSB, `2` USB, `3` AM |
| BFO | Stored signed oscillator / fine-tuning parameter | `0`, `-920`, `1800` |

The record examples support zero-padded five-digit frequencies and two-digit memory positions. Preserve exported BFO values for known good memories, especially SSB. Do not assume that the final field is RSSI or that it must always be zero. The exact handling of the BFO versus displayed fractional tuning is implementation-specific.

Confirmed or inferred mappings from the developer examples and the owner's actual export:

| Band code | Band | Evidence |
|---:|---|---|
| 0 | FM | Both documentation and actual export |
| 19 | ALL / wide AM-SW range | Author's documented import example |
| 2 | Mediumwave region | Owner's 632 kHz record; exact firmware band name not verified |
| 7 | 41 m region | Owner's 7254 kHz record; inferred |
| 9 | 31 m region | Owner's 9500 kHz record; inferred |
| 10 | 25 m region | Owner's 11895 kHz record; inferred |

Other band indices and numeric menu enums should be established by saving known states on the particular firmware build and inspecting an export, not guessed from the official ATS Mini firmware.

### FM example — preserve existing memories

The owner's own `memo.txt` contained these four lines:

```text
9999
01,09450,0,0,59
02,08900,0,0,78
03,09680,0,0,57
04,10170,0,0,81
```

These match Munich FM allocations for ROCK ANTENNE, Radio 2Day, Deutschlandfunk Kultur and Deutschlandfunk respectively. These are frequency matches, not station identities verified by audio or RDS in that memory export.

To add two further FM tuning points without replacing slots 01–04, use **unused** slots (check your latest `memo.txt` first):

```text
9999
05,09550,0,0,0
06,09630,0,0,0
```

These are example presets for 95.5 and 96.3 MHz; BFO 0 is a proposed value for new FM memories, not a value exported from those particular stations. Verify on the receiver. The `mem.txt` format contains no station name field; FM identification remains RDS-dependent.

### Installation and recall

1. Use Store to save a known station if needed; choose a free memory position and click.
2. Export `memo.txt` with Backlight 51 + Freeze, SoftMute nonzero.
3. Prepare `mem.txt` with the `9999` header and only the memory lines to be changed.
4. Back up the old file and copy the new one to the drive. Eject and reboot normally.
5. Inspect via Recall or `TUNE MEM`. Export again to verify that the desired slots changed and others stayed intact.
6. Once the import is correct, remove the import file if you do not want it reapplied on every boot. The permanent memories themselves remain stored.

The developer documents storing frequency 9999 kHz to free a memory slot; use the on-device method deliberately, not as a normal listening preset. Existing slots 56–64 on the owner's radio contain personal AM/SSB discoveries: preserve those unless intentionally replacing them.

Source: [Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [serial memory examples](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## 5. Settings: setting.txt

This is a **selective override file**, not a complete system configuration that must be supplied. Use the singular `setting.txt` on import; the export is plural `settings.txt`. The first line is `9997`. Each following line contains a parameter name, a space and its value.

### Recommended minimal setup for Munich

```text
9997
home 48.137200, 11.575600
```

This uses approximate public city-centre coordinates. It does not reveal a private address. The `home` parameter is specifically documented for transmitter-distance calculation.

Optional addition (author's documented example for percentage battery display):

```text
9997
battery 1
home 48.137200, 11.575600
```

### Explicitly documented setting keys

| Key | Documented example | Behaviour |
|---|---|---|
| `home` | `48.137200, 11.575600` | Receiver latitude, longitude; used with EiBi coordinates |
| `battery` | `1` | Percentage battery display in the developer example |
| `greyscale` | `1` | Greyscale mode |
| `inverse` | `0` | Non-inverted display in developer example |
| `tint` | `55000` | Example tint value, for greyscale display |
| `slow` | `1` | Lower CPU speed on boot, saves power but disables decoders |
| `seek` | `0` | Start without optional Tune SEEK mode |

Other values may be exported depending on the build. Do not treat the table as an exhaustive key list or assume that a menu setting's displayed value equals its serialized index.

Earlier in the discussion, a community export was reported to include these additional fields. They are useful names to look for, **not a verified numeric schema for this receiver**:

| Area | Possible keys |
|---|---|
| Tuning | `frequency`, `band`, `mode`, `bfo`, `stepAM`, `stepFM`, `stepSSB` |
| Filters | `bandwidthAM`, `bandwidthFM`, `bandwidthSSB` |
| Audio and gain | `volume`, `softmute`, `automute`, `agcAM`, `agcFM`, `agcSSB` |
| Interface/state | `menu`, `store`, `station`, `decoder`, `backlight` |

To establish an enum, export settings, change **one** menu option on the radio, export again and compare the two files. Repeat for any desired setting. Use the values generated by your installed firmware. Prefer a minimal `setting.txt` containing only intentional overrides; a full exported configuration may reset tuning and other state at every boot.

### Everyday starting settings (recommendations, not numeric file values)

| Use | Mode | Bandwidth | Step | Gain / mute |
|---|---|---|---|---|
| Local UKW | FM | Default/automatic | 100 kHz | Auto gain, AutoMute OFF |
| International broadcasts | AM | Approx. 4 kHz; narrower if adjacent interference | 5 kHz | AGC ON, AutoMute OFF |
| MW broadcasts | AM | Approx. 4 kHz | 9 kHz in Europe | AGC ON |
| Amateur voice | LSB below 10 MHz, USB usually above | Approx. 2.2–3 kHz | 0.1 or 0.01 kHz for fine tuning | AGC ON, adjust by ear |
| Decoder | USB/LSB as applicable | Appropriate for audio tones | 10 Hz fine tuning | Normal CPU mode; decoder-specific level |

SoftMute is overloaded in this firmware: it is also a numeric threshold for AutoMute and a selector for some export/display actions. Restore the value after exporting. For weak AM, experiment with low SoftMute; the radio may become noisier. Gain/AGC is a renamed gain/attenuation interface, not an entirely new hardware feature.

Sources: [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [tint](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tint), [transmitter distance](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km), [slow/fast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast), [seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek), [softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute).

## 6. EiBi, time and transmitter distance

### Download the right files

- [eibi.txt](http://www.eibispace.de/dx/eibi.txt) — frequency-sorted schedule, keep the original filename.
- [README.TXT](http://www.eibispace.de/dx/README.TXT) — save as `README.txt`, exactly as specified by Berndt. Contains code definitions and transmitter locations.
- [EiBi homepage](http://www.eibispace.de/) — current season, archive and alternative CSV formats.

Place both original text files in the root of the radio drive and reboot. `bc-b26.txt` is the time-sorted version, whereas the firmware specifies the frequency-sorted `eibi.txt`. Do not substitute the semicolon-delimited CSV, `user.txt`, or a time-sorted export. For app development the CSV may be more convenient, but it is not the documented firmware lookup format.

**Important:** the owner's supplied `eibi.txt` was exactly 4096 bytes and ended abruptly at `77.5`, well below shortwave. It is only a fragment of the B26 file and cannot support most of the desired lookups. Verify the file on the device is complete. The supplied fragment says it is valid 25 October 2026 – 28 March 2027, last updated 31 October 2026. These are the dates printed in that file, not an assertion that no later updates exist.

### Read a schedule line

```text
kHz           Time(UTC) Days  ITU Station                Lang. Target   Remarks
```

| Column | Meaning |
|---|---|
| kHz | Frequency in kHz (some entries contain decimals) |
| Time (UTC) | Start and end times in UTC |
| Days | Days of operation; numeric 1 = Monday etc.; consult README for special codes |
| ITU | Country / broadcaster designation |
| Station | Organisation name |
| Lang. | Language or signal code |
| Target | Intended region of reception |
| Remarks | Site codes and other notes |

Munich uses CET (UTC+1) in winter and CEST (UTC+2) in summer. For example 20:00 UTC corresponds to 21:00 CET or 22:00 CEST. Do not assume a schedule entry is an observation or guarantee of reception.

### Behaviour on the radio

- After tuning a new frequency, firmware searches `eibi.txt` and displays a matching entry.
- With RDS clock sync, the firmware uses UTC schedule times; without it, the first frequency entry is displayed by default. Manual clock input is available but treats UTC and local time as the same in the documented implementation.
- The firmware does **not** filter by target region. A schedule match may be from the wrong region or an entirely different broadcaster sharing the frequency.
- `user.txt` supplies static frequency labels/markers independently of EiBi's schedule search.
- With `README.txt` and `home` coordinates, the radio can show a transmitter location and approximate distance. Some relay sites are identified. This is a geometric distance, not predicted reception coverage.
- July 2026 changed lookup to a much faster implementation that depends on a healthy filesystem; it also corrected handling of southern-hemisphere coordinates. The earlier EiBi-Fast cache is documented as removed in July.
- For edits to an existing EiBi file, Berndt recommends opening and saving it directly on the radio drive in a plain-text editor rather than editing a copy and replacing it. Preserve fixed-width formatting, sort order and complete contents. Back up first and eject after writes.

### Correct the clock before logging

The owner's FM ETM export began `ETM at 01.01.1970 - 00:02 Local`, indicating an unset clock at the time of the scan.

Tune a strong FM station that transmits RDS clock time. Wait at least until the next full minute, and try another station if time does not appear. Verify both local time and UTC on screen. RDS is preferable for Munich because it supplies the offset. On the owner's radio 88.4 MHz identified itself as Bayern 2 in the scan; other strong local stations may also provide clock time, but their RDS time capability is not verified here.

For manual entry, select TUNE and use the NumPad (long press roughly 350 ms in the documented build). Rotate to select a key, click to enter it, use the bottom-right Enter key to accept; long press deletes the last character. The date/time examples are `11.55` and `21.02.1989`. For serial control the documented examples are `T12.45.23` and `D21.04.2026`. Manual time sets UTC equal to local in this firmware; this can produce a one- or two-hour error in EiBi or IBP interpretation if you enter Munich local time. Verify the time shown before using schedules. Playlist uses local time, so prefer RDS for both purposes.

Source: [EiBi support](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [editing](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2), [transmitter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#transmitter), [NumPad/time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time).

## 7. Menu and encoder reference

A single click opens the menu in Info mode. Classic mode changes the original interaction (single click for band, double click for menu). The menu order follows the developer's additions, not a functional hierarchy.

| # | Menu | Function |
|---:|---|---|
| 01 | VOLUME | Audio level; changing it cancels muting |
| 02 | Step | Tuning increment; mode-dependent |
| 03 | Mode | FM, AM, USB, LSB as applicable |
| 04 | Bfo | Beat-frequency / SSB fine adjustment |
| 05 | Bandwidth | Reception filter width |
| 06 | Gain/AGC (formerly AGC/Att) | Automatic or manual gain/attenuation |
| 07 | SoftMute | Weak-signal behaviour; also threshold and multifunction parameter |
| 08 | SeekUp | Seek upwards (experimental Info implementation from Feb 2026) |
| 09 | SeekDn | Seek downwards |
| 10 | BAND | Select radio band; ALL useful for wide AM/SW coverage |
| 11 | Mute | Mute output |
| 12 | Backlight | Brightness and special functions (see next section) |
| 13 | Timer | Sleep timer in minutes; power cycle to resume |
| 14 | Battery | Battery icon, percentage, voltage, off; ESP temperature in Info |
| 15 | AutoMute | Automatic mute logic |
| 16 | Classic/Info | Original or enriched display and operation |
| 17 | Store | Save current frequency and mode/band/BFO in a permanent slot |
| 18 | Recall | Browse permanent memories; click to exit |
| 19 | TUNE | Change what encoder rotation does; NumPad access |
| 20 | Decoder | CW/RTTY/Replay and supported image decoders |
| 21 | Station | Browse static AM directory; selects ALL/AM |
| 22 | ETM | Scan, load SSB tuning references, waterfall, monitor or memory scan depending on context |

### Encoder long press (normal listening)

| Approximate hold | Function |
|---:|---|
| 0.5 s | Quick volume adjustment |
| 1.5 s | TuneLock (menu remains accessible) |
| 2.5 s | TuneFast toggle between accelerated and older tuning |
| 3.5 s | Freeze/Frozen, also invokes Backlight-selected actions |

The context matters: in NumPad, long press deletes a character; in a locked decoder, it activates volume adjustment. Do not assume the normal long-press actions apply within every submenu.

### TUNE states

- `FREQ`: encoder changes frequency.
- `MEM` / `Mnn`: encoder walks stored memories. Example `M05` is slot 5.
- `ETM` / `Enn`: encoder walks temporary scan results.
- `SEEK`: optional automatic search according to encoder direction. Toggle using Backlight 63 + Freeze (or documented `seek 0` to start without it).
- `LOCK`: prevents unwanted tuning, but still allows menu access. Use TUNE to unlock.
- NumPad: select TUNE and long press for direct frequency or clock input; frequency decimal input is documented for FM only. SSB may need BFO correction afterwards.

### AutoMute options

`OFF` leaves audio on; `ON` mutes. `POP/TP` mutes pop programme type except news/traffic; `POP` mutes pop; `NEWS` opens audio for news; `TIME` uses clock-based news windows and traffic logic. `SNR` and `RSSI` open audio when the corresponding signal parameter exceeds the threshold in SoftMute. These are experimental or RDS-dependent behaviours, not universal squelch settings. Adjusting volume clears muting. For uncomplicated listening select OFF.

Source: [menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu), [long press](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [automute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#automute).

## 8. Backlight function reference

Backlight (menu 12) ranges from 0 to 99. Odd brightness values dim to level 1 after a minute without encoder activity; rotation restores brightness. Value 0 is not persisted. Many numbers also select experimental functions. The table is based on the November 2026 documentation; check your installed build.

| Backlight | Context / trigger | Action |
|---:|---|---|
| 20, 50, 90 | Normal display, no decoder | One-minute signal plotter |
| 22, 52, 92 | I2S-equipped normal display | Audio spectrum/waterfall and peaks |
| 30 | ETM AM | Repeat scan until a station is found |
| 32, 33 | ETM | FM/AM/SSB scanned waterfall |
| 34, 35 | ETM | Thorough preview scanner in current scale range |
| 36, 37 | ETM in TUNE MEM or ETM | Memory/temporary-result preview scanner |
| 38, 39 | ETM in AM/SSB | Five-hour band monitor |
| 43 | Freeze | Toggle USB/BLE serial (BLE test firmware only) |
| 44 | Freeze | Slow/Fast CPU mode toggle |
| 46, 47 | FM | Force mono |
| 48 | FM | Mute right stereo channel |
| 49 | FM | Mute left stereo channel |
| 50 | Freeze | Export `hardcopy.bmp` (experimental) |
| 51 | Freeze | Export/display `memo.txt` |
| 52 | Freeze | Export/display `stations.txt` |
| 53 | Freeze | Export/display `etm.txt` |
| 54 | Freeze | Export/display `settings.txt` |
| 55 | Freeze | Toggle playlist or display it |
| 60 | Freeze | Set/toggle tint using AM frequency as colour value |
| 61 | Freeze | Toggle inverse |
| 62 | Freeze | Toggle greyscale/colour |
| 63 | Freeze | Toggle TUNE SEEK |
| 64 | Freeze | Change decoder detector tone (1000/880 Hz) |
| 66 | Freeze | Export `logfile.txt` |
| 66 | FM ETM | Scan starting at 65 MHz rather than usual FM band |
| 66 | Locked decoder/Replay | Small monospace terminal font |
| 68 | Locked decoder/Replay | Medium proportional font |
| 68 | Freeze | Toggle detector noise threshold |
| 70 | Locked decoder/Replay | Large proportional font |
| 20, 44, 69, 82, 83 | Various | Also mentioned for other experiments; no complete stable mapping supplied |

**Important overlaps:** Backlight 50 can be the plotter during listening and the screenshot command when Freeze is triggered. Backlight 52 can select I2S spectral display during normal operation and export station labels on Freeze. Backlight 66 does several different things depending on mode and action. A Backlight number is therefore not a standalone command.

**SoftMute 0** displays existing files for Backlight 51–55 + Freeze, while a nonzero value exports/replaces 51–54 or toggles the playlist at 55. This is a common reason an expected export does not appear on the drive. The developer calls SoftMute 1 the default in this context. Restore your preferred ordinary listening settings after using these functions.

Source: [Backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [terminal/file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile).

## 9. ETM, scanning and signal monitoring

Easy Tuning Mode searches for signals using field strength and signal-to-noise criteria. Normal ETM is designed for speed, not precise identification. Its temporary memory is separate from both `user.txt` and permanent memories.

| Scan | How to invoke | Result |
|---|---|---|
| Standard FM ETM | FM, ordinary Backlight, ETM menu | About 30 s across 87–108 MHz, 100 kHz steps |
| Extended FM ETM | FM, Backlight 66, ETM | Starts at 65 MHz |
| AM selected band | AM, selected band, ordinary Backlight, ETM | Scan the band |
| AM broadcast bands | ALL/AM, tune into a broadcast band (e.g. 6160), Step 5, ordinary Backlight, ETM | About 40 s, scans broadcast bands from around 2300 kHz |
| Continuous AM ETM | Backlight 30, ETM | Repeat until signal found |
| SSB standard ETM | USB/LSB, ordinary Backlight, ETM | **Loads predefined SSB references**, not a live SSB scan |
| Preview scanner | Backlight 34/35, ETM | Scan current scale (400 kHz AM or 4 MHz FM); pauses for audio preview; supports SSB |
| Memory preview scanner | Backlight 36/37, TUNE MEM, ETM | Starting at M01 checks all modes; other slots limit to current mode |
| ETM memory preview | Backlight 36/37, TUNE ETM, ETM | Previews temporary scan entries (October 2026 addition) |
| Band monitor | Backlight 38/39, AM/SSB, ETM | 400 kHz occupancy over up to five hours |
| Waterfall | Backlight 32/33, ETM | Repeated narrow receiver tuning over displayed scale |

These durations are developer examples, not guaranteed timings. The AM/SSB waterfall uses the AM step and may reset BFO to zero; the radio is not a wideband SDR and measures one frequency at a time. Standard SSB ETM is a fixed reference list because hardware does not support ordinary seek in SSB in the same way. Use the special preview scanner for actual SSB signal searching; select an appropriate public/amateur band and BFO near zero.

### Example FM scan file

Actual lines from the owner's 34-entry `etm.txt`:

```text
ETM at 01.01.1970 - 00:02 Local

01 D312 Bayern 2  8840  45
15 0000           9550  88
22 0000          10170  80
```

| Column | Interpretation |
|---|---|
| `01` | Temporary ETM index |
| `D312` | RDS PI (programme identification, hexadecimal); `0000` means not decoded |
| `Bayern 2` | RDS name where available |
| `8840` | 88.40 MHz (FM in 10 kHz units); AM exports use kHz |
| `45` | Receiver strength/quality reading as described in devlog; not a percent or a documented calibrated dBm value |

A rapid scan often lacks RDS names, even for strong stations. Closely spaced hits can be adjacent-channel responses or interference. Listen and wait for RDS before claiming a separate station. To keep a station permanently, tune the temporary result and use Store. Export with Backlight 53 + Freeze and nonzero SoftMute. `etm.txt` is a report; no general ETM file import is documented. For AM results, identify frequencies using EiBi/audio, then add verified labels to the ascending `user.txt`; for FM use `mem.txt` or Store.

### Signal plotter, AFC and monitor

The signal plotter (20/50/90) shows strength and quality changes during one minute. RSSI is the first Signal value (green) and SNR the second (yellow). AFC arrows indicate whether an AM carrier is tuned off-centre; tune manually after ETM if needed. The band monitor (38/39) progresses roughly one pixel per minute for 300 minutes across the current 400 kHz span; yellow indicates quality meeting the receiver's criteria, blue indicates strength without that quality. These are monitoring aids, not spectrum-analyser calibration.

Source: [ETM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [memory scan](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [sporadic-E / export](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic).

## 10. Decoders and special modes

### Hardware and build limitations

The firmware is oriented towards shortwave listening. The author tests the basic RTTY/CW audio path using a hardware bridge (GPIO11) on V1/V3; without a suitable audio connection, the firmware can still operate as a radio but cannot necessarily decode. Image decoders and fast audio FFT require the described experimental I2S audio path (INMP441 microphone in the devlog). Do **not** modify V4 hardware based on V1/V3 wiring assumptions. Obtain a V4-specific schematic or verified hardware guidance first. The BLE test build removes I2S-related features to save RAM. Slow CPU mode disables decoding. These distinctions are crucial.

| Decoder menu | Purpose |
|---|---|
| Off | Disable decoding |
| Tune/BL | Tone detector; backlight responds to tone alignment |
| RTTY | 50 baud teletype, including DWD weather |
| RTTY45 | Amateur RTTY |
| RTTY75 | 75 baud signals |
| Morse | CW text with automatic speed recognition |
| Replay | Read the ring-buffer log |
| SSTV | I2S experimental image decoder with auto-detect and supported modes |
| WeFAX | I2S experimental grayscale weather fax, 120 lines/minute |

### DWD public weather RTTY

For an initial experiment, select an AM station, switch to USB, then call ordinary ETM. This loads the firmware's preconfigured SSB frequencies. The developer documents 146.220 kHz and 4581.820 kHz USB tuning points, not just the published carrier frequency. The owner's station labels include 4582, 7645 and 10100 kHz; these are approximate offset tuning references, not exact carrier values.

Use Decoder Tune/BL first, adjust until the detector reacts to the tone, then choose RTTY and click into LOCKED. The default detector target is the lower audio tone at 1000 Hz in USB (upper audio tone in LSB); alternate 880 Hz via Backlight 64 + Freeze. Do not confuse detector audio frequency with RTTY frequency shift. Use 10 Hz fine tuning and a clean signal. In recent firmware, rotating in LOCKED changes frequency by 10 Hz; a click exits, and long press selects Instant Level (volume), with another click returning to fine tuning. Backlight 66/68/70 chooses terminal font size. These controls changed during 2026; earlier builds may behave differently.

The main DWD published HF frequencies discussed previously were 4583, 7646 and 10100.8 kHz; the developer's receiver reference is intentionally tuned below the nominal signal to place audio tones within the decoder passband. Consult the [DWD maritime radio service](https://www.dwd.de/EN/specialusers/shipping/shipping_node.html) for current official schedules. A valid tuning offset can vary by radio. The examples are starting points, not a claim that weather decoding works on this specific V4 without its required audio connection.

### Amateur radio and images

- For European evening amateur voice, try public amateur activity around 3650–3750 kHz LSB and 7100–7200 kHz LSB. Use modest bandwidth and fine steps. These are search ranges, not scheduled stations.
- For CW, use Morse decoder on suitable public amateur signals; automatic text may be imperfect, particularly for short or weak bursts.
- FT8 signals at 3573 or 7074 kHz USB can be heard and identified by their audio pattern. A frequency label or a waterfall does not mean this firmware decodes FT8/FT4; the devlog explicitly distinguishes the spectrum display from an FT4 decoder.
- SSTV at 14230 kHz USB: I2S builds support Martin 1/2 and Scottie 1/2 colour decoding, auto-detection and Raw B/W for some other formats. Other recognized modes are not necessarily decoded in colour. The documented SSTV mode can be exited by long press.
- WeFAX: public weather charts via experimental I2S audio input. Follow the developer's tuning references for this decoder. No guarantee of image quality or hardware support on V4.
- International Beacon Project (IBP): the firmware can use UTC to indicate the scheduled amateur beacon on 14100, 18110, 21150, 24930 or 28200 kHz. This is a schedule-based prediction of the beacon identity, not proof the signal was received. Sync the clock first.

### I2S spectrum and TinySA

The June 2026 experimental I2S peak/waterfall display (Backlight 22/52/92) uses audio spectrum measurements to help recognise signal patterns; it requires compatible audio hardware. The November 2026 devlog also describes an optional 3.3 V UART connection to a TinySA Basic for bidirectional frequency control and external spectrum display. It is not a built-in 1 GHz spectrum analyzer, and the separate wiring/integration guide is required. Do not connect hardware without confirming voltage levels, pins and compatibility.

Sources: [decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder), [RTTY/CW](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [instant tuning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [I2S](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s), [SSTV](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [IBP](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [TinySA integration](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).

## 11. Playlist, logs and display options

### playlist.txt

Plain text, one line per scheduled playback, time in local HH:MM, memory slot, duration in minutes, separated by spaces. No numeric magic header is documented.

```text
19:00 01 30
20:00 22 30
```

Example only: slots must exist, and these times are not a researched broadcast timetable. This would play memory 01 at 19:00 for 30 minutes, then 22 at 20:00 for 30 minutes. The file activates at startup and is checked once a minute. The timer mutes audio at the end even after manual retuning; it does not necessarily power off. Backlight 55 + Freeze toggles activation when SoftMute is nonzero or displays the file at SoftMute 0. Remove the file and restart if unwanted. RDS clock synchronization is important.

### Log and replay

The ring buffer records decoded DWD RTTY messages (ZCZC to NNNN), Morse in the relevant locked/terminal context, EiBi matches and filtered FM RadioText. It is RAM storage, not an unlimited persistent log. Use Decoder Replay with Backlight 66/68/70 for font sizes, serial `log` to export, or Backlight 66 + Freeze to create `logfile.txt`. A BLE test build has a much smaller buffer. Avoid frequent flash writes.

### Optional display files

Empty files named `greyscale`, `inverse` and `rotate` can select monochrome, inversion and upside-down display respectively; inversion is documented in conjunction with greyscale. Tint can be configured in `setting.txt` or via Backlight 60/61/62 + Freeze. These change appearance, not reception. Preserve backups of working display preferences.

### Slow/Fast power mode

Backlight 44 + Freeze toggles reduced CPU speed. `slow 1` in `setting.txt` starts in Slow mode. The developer measured a longer battery-voltage interval on one unit, not a universal battery runtime improvement. Decoders require normal startup without `slow 1`. Use the sleep timer for ordinary unattended shutoff.

Sources: [playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist), [buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer), [greyscale](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#greyscale), [slow/fast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast).

## 12. USB serial and Bluetooth control

The firmware deliberately avoids Wi-Fi/internet. The October 2026 development log documents local text commands over USB serial and a separate experimental BLE build. Ordinary firmware does not necessarily have BLE. Do not flash a new build merely to get remote control without checking compatibility and backing up first.

### Serial connection

Use a terminal such as [CoolTerm](https://freeware.the-meiers.org/) or a compatible Android Serial USB Terminal app. The original serial section specifies 9600 baud; a later file-copy test used 19200 baud. These are documented contexts, not a universal setting for all builds. Avoid unintended RTS/DTR hardware handshaking (can reset the device). Legacy list transfers may require a character delay of at least 1 ms; the developer says CoolTerm may not need it. USB connection and unsolicited output can disrupt reception and decoding. The `noserial` flag or command `3` reduces automatic output; battery operation or a charge-only cable helps when not transferring data. The author also discusses USB isolation for connected operation.

### Commands documented in the October 2026 remote-control section

| Command | Action |
|---|---|
| `R` / `r` | Encoder rotation + / - |
| `V` / `v` | Volume + / - |
| `A` / `a` | Gain/AGC + / - |
| `W` / `w` | Bandwidth + / - |
| `M` / `m` | Mode + / - |
| `B` / `b` | Band + / - |
| `S` / `s` | Step + / - |
| `L` / `l` | Backlight + / - |
| `D` / `d` | AutoMute + / - |
| `p` | Battery display + |
| `t` | TUNE + |
| `e` | ETM |
| `o` | BFO |
| `N` / `n` | Seek + / - |
| `x` | Button press |
| `F9550` | Tune raw frequency, interpreted by current band (95.50 MHz in FM; 9550 kHz in AM) |
| `B0` / `B19` | Select FM / ALL respectively |
| `V44` | Set volume 44 (example, not a recommendation for all hardware) |
| `L53` | Set Backlight 53 |
| `T12.45.23` | Set time |
| `D21.04.2026` | Set date |
| `.20` | Select menu 20 |
| `SM1` | Set SoftMute 1 |
| `?` | Output version/frequency etc. |
| `ram` | Available memory (test) |

Commands are case-sensitive as documented. Send simple remote-control commands as raw characters, **without CR/LF**. For macros, send sequentially with 2–3 seconds between commands. For example, to tune Munich 95.5 MHz from another band, send `B0`, wait, then send `F9550`. `#` in the author's Android terminal macro examples represents a configured delay, not necessarily a command to transmit to the radio.

### Older serial export and file commands

| Command | Behaviour |
|---|---|
| `1` | Binary BMP screen image; capture as binary, hardware dependent |
| `3` | Toggle unsolicited serial output |
| `4` | Export permanent memories as text |
| `5` | Export AM station directory as text |
| `9999` + memory records | Import permanent memory records (up to 64) |
| `9998` + station records | Import AM directory |
| `user` | Report active custom station entry count |
| `erase` / `del` | Clear serially imported station list, restore firmware list |
| `log` | Export ring buffer |
| `copy setting.txt` + file body | Copy body to flash-drive file |
| `type setting.txt` | Read file content |
| `rename eibi.txt eibi.tmp` | Rename to disable lookup on future startup |
| `remove setting.txt` | Delete file permanently; use carefully |

The devlog historically described unspecified characters as triggering ETM export; this may conflict with the newly assigned remote-control commands. Prefer the documented explicit actions for the installed version, or export ETM via Backlight 53. A serial file-copy payload is a multiline text transfer, not the same protocol as a single raw remote-control command. Example:

```text
copy setting.txt
9997
battery 1
```

### BLE variant

The BLE test firmware can switch USB/BLE serial with Backlight 43 + Freeze. It supports compatible Nordic UART/GATT terminal apps. The developer recommends `noserial` to suppress unsolicited traffic; a `ble` flag starts BLE after approximately 30 seconds if the encoder has not moved. The experimental build has low RAM, a small ring buffer and no I2S image decoding; BLE has higher power usage and can become unstable. It is not equivalent to the non-BLE build. For the owner’s working V4, ordinary USB drive transfers are the simplest reliable route unless remote control is specifically needed.

Sources: [serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [serial file extensions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [remote control](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote), [BLE](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).

## 13. Munich listening workflow

### Establish reliable local FM reception

The owner's actual 34-hit ETM export provides better local evidence than a generic list. The strongest selected hits are below. Apart from the Bayern 2 RDS identification, the station names are likely frequency assignments from previous Munich directory research, not confirmed by this particular scan. Verify the name from RDS or audio.

| MHz | Scan reading | Likely broadcaster |
|---:|---:|---|
| 95.5 | 88 | Charivari |
| 93.7 | 85 | Bayern 1 |
| 94.5 | 85 | ROCK ANTENNE |
| 96.3 | 83 | Radio Gong |
| 101.7 | 80 | Deutschlandfunk |
| 89.5 | 78 | Bayern 2 |
| 101.3 | 77 | Antenne Bayern |
| 96.8 | 74 | Deutschlandfunk Kultur |
| 92.4 | 72 | Shared local programming |
| 93.3 | 71 | Energy München |
| 104.0 | 71 | Radio Arabella |
| 102.3 | 69 | BR-Klassik |
| 89.0 | 64 | Radio 2Day |
| 88.4 | 45 | Bayern 2 (PI D312, decoded RDS) |

These are relative raw readings from one scan, not permanent reception scores. Save the favourites with Store or prepare a verified `mem.txt`. Try RDS synchronization before moving to AM. Reference directories: [RadioMap Munich](https://radiomap.eu/de/muenchen), [BR UKW Oberbayern](https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html).

### Find strong shortwave stations after sunset

The owner's stated interests are China Radio International, Radio Romania International and other strong public broadcasts, not a large collection of weak signals. Use the following workflow rather than assuming a list from a schedule is a reception forecast:

1. Synchronize time on FM, then switch to ALL/AM and tune to a broadcast band (e.g. 6160 kHz). Set AM Step 5, AutoMute OFF, AGC on and an ordinary Backlight such as 40. Ensure Decoder is off.
2. Run standard ETM, browse `TUNE Enn`, fine-tune carriers using AFC, then listen for spoken station ID and language.
3. Export the completed scan with Backlight 53 + Freeze and SoftMute nonzero. Copy the file to the computer, naming the backup with actual date/time and antenna setup.
4. Match each received frequency and UTC time against complete current EiBi data. Prefer broadcasters targeting Europe and corroborate with audio or programme announcements. For uncertain identities, use tentative labels instead of asserting certainty.
5. Store the best received stations permanently and update the sorted `user.txt` with concise prefixes such as `CHINA CRI`, `ROMANIA RRI` and `TURKEY`. Do not group by section if it breaks ascending frequency order.
6. Repeat on other evenings; compare which frequencies are reliably heard. Standard shortwave reception changes with time, season, transmitter antenna, ionosphere and local noise.

### Personal shortwave candidates from actual memory export

| Slot | Saved frequency | Mode | Interpretation |
|---:|---:|---|---|
| 56 | 632 kHz | AM | Off standard 630 kHz European channel; retune/check possible station |
| 57 | 11895 kHz | AM | Possible CRI, verify time/language |
| 58 | 7254 kHz | USB | Near 7255 kHz AM; identity and offset uncertain |
| 59 | 9585 kHz | AM | Possible CRI or other sharing broadcaster |
| 60 | 7415 kHz | AM | Possible CRI |
| 61 | 7255 kHz | AM | Possible CRI or other sharing broadcaster |
| 62 | 6020 kHz | AM | Multiple candidates including CRI or independent broadcaster |
| 63 | 9500 kHz | AM | Possible Radio Romania International |
| 64 | 6090 kHz | AM | Several possible broadcasters |

These are stored tuning points, not authenticated station IDs. The original file does not give the listening time or reception strength. Values -9978 and 11022 in slots 56 and 58 are BFO fields, not signal readings; verify actual tuning before identifying them. Do not alter the owner's existing memories without backup.

For winter evenings, generally start with the lower shortwave broadcast bands around 3.9–10 MHz, and mediumwave after dark. Try 3975/6160 kHz (Shortwave Radio Gold references), 6070/3955 kHz (Channel 292 reference), 3995/5920 kHz (HCJB references) and the Chinese/Romanian candidates above. Nearby transmitters are not necessarily strong on shortwave because of skip zones. Programme schedules and reception are not re-verified here; use EiBi and the actual receiver before labelling. 540 kHz is a commonly used Hungarian broadcast reference from the original station list. For additional schedule browsing use [EiBi](http://www.eibispace.de/) or [HFCC](https://new.hfcc.org/).

### Improve signal-to-noise

Use the telescopic antenna near a window and battery operation first. Disconnect noisy chargers and move away from LED lamps, computers and power supplies. Compare antenna positions and times. A modest external receiving antenna may help, but too much signal can overload the radio; compare gain/attenuation settings. Avoid unsafe outdoor antenna arrangements near power lines and during thunderstorms. Observe local rules on reception: focus on public broadcasting, publicly intended weather services and permitted amateur reception; non-public communications are subject to German restrictions.

## 14. Troubleshooting and recovery

| Symptom | What to check |
|---|---|
| `user.txt` ignored | Filename, root directory, first line exactly 9998, sorted integer frequency lines, plain text, no leading blank line, normal reboot; test exact Ankara example; use Station menu |
| FM labels not imported with `user.txt` | It is an AM directory only; use Store / `mem.txt` and RDS |
| FM frequency looks like 9550 | In FM this is 95.50 MHz; in AM it is 9550 kHz. Band/mode matter |
| `mem.txt` not applied | Check 9999, proper five fields, correct import filename, unused slot, boot; compare `memo.txt` export |
| Memories keep reverting | Remove `mem.txt` after successful import to avoid boot-time overwrite |
| Settings do not persist | Ensure singular `setting.txt` and 9997; remove unintended boot overrides |
| No exported file | SoftMute 0 may display rather than write. Set nonzero, correct Backlight, hold to Freeze |
| ETM scan missing stations | Scan is fast, threshold/antenna/step matter; manually tune and try preview scanner |
| ETM in SSB seems to return same stations | Standard SSB ETM loads fixed references; use preview scanner for live search |
| Wrong EiBi station | Check complete frequency-sorted file, clock/UTC, target region, shared frequency, actual audio |
| No transmitter distance | Check exact `README.txt` filename and `home` setting, site code in EiBi |
| Date 1970 | No clock sync; use RDS or manual input with UTC caveat |
| Decoder gives gibberish | Check hardware audio path, firmware variant, CPU mode, audio tone, BFO, volume, noise and USB interference |
| Encoder jumps or stops | Try TuneFast toggle, memory/ETM or serial controls; hardware may be faulty |
| No USB drive | Hold encoder on power-on, data cable, reconnect; safely eject after writes |
| File errors / corrupted drive | Back up readable files first. The author documents host formatting as a recovery option that deletes stored files but leaves firmware; do not format the wrong drive |

### Firmware updates — not needed for routine file editing

The author distributes binary firmware builds and documents flashing at offset `0x0` using a browser ESP tool. Save a copy of your current/original firmware before experimenting. Exact backup size and restore procedure depend on the hardware and build; the author's example uses a 2 MB read for his hardware, not a validated full V4 backup. Do not use an unverified firmware image or erase all flash unless necessary and you have a tested recovery path. Erase can destroy memories and user data. Hardware-specific display issues and USB drive initialisation problems are described in the original page. Follow that source for recovery, not a generic factory-reset guide for another ATS Mini firmware.

For ordinary use, simply remove the problematic import file and reboot; to restore overwritten memories, import the backed-up `memo.txt` as `mem.txt` with the original records. Removing `mem.txt` does not undo changes already written to memory. The station directory is different: removal of USB `user.txt` restores the firmware's original AM list on startup.

## 15. Sources and verification notes

### Primary sources used

1. H. J. Berndt, [Mini-Radio-Firmware development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), saved HTML supplied by owner, snapshot through November 2026. The full local copy was inspected. The anchor links throughout this README point to the relevant sections of the original site; they may change in a newer revision.
2. Owner's original `stations.txt` pasted in conversation; header `9998` and many factory AM labels.
3. Owner's `memo.txt` pasted in conversation; header `9999`, slots 01–04 and 56–64; actual mode/band/frequency/BFO examples.
4. Owner's `etm.txt` supplied as a file; 34 FM scan hits, only first line carrying a decoded RDS name; clock still at Unix epoch.
5. Owner's supplied `eibi.txt`; 4096-byte incomplete B26 fragment, last-update date printed 31 October 2026.
6. [EiBiSpace](http://www.eibispace.de/) — official schedule and code files. [ATS Mini project](https://atsmini.github.io/) — hardware context. Note that the official ATS Mini firmware is a different software project and its settings are not interchangeable with Berndt's custom version.

### What is established versus uncertain

- **Documented:** headers 9997/9998/9999, import/export filenames, station-directory replacement, 64 memory slots, selective setting/memory overrides, menu functions, SoftMute export/display distinction, EiBi lookup and clock caveat, the features described in the saved developer log.
- **Observed on the owner's V4:** the minimal `user.txt` worked; actual FM memory and ETM record formats; personal saved frequencies. Not every feature was hardware-tested.
- **Inferred or recommended:** some non-FM band indices, safe text-format conventions, starting audio settings, tentative shortwave identities, regional frequency selection and listening workflow. These are marked as such. Full numeric settings enums are unavailable without a current `settings.txt` export from this specific radio.
- **Not verified in this README:** live November 2026 broadcast changes beyond the supplied snapshot, actual reception of each named station, every example import on physical hardware, V4 internal wiring, or the current availability of the author's live download links. Do not treat candidate station names as guaranteed current broadcasts. This document is for the computer, not a file to copy to the radio as `README.txt` (that filename on the radio is reserved for the EiBi transmitter-code file).

---

**Practical takeaway:** Use `user.txt` for AM station labels, `mem.txt` for actual tuning memories including FM, `setting.txt` for selective settings, the full EiBi files for schedule information, and ETM exports for actual local reception evidence. Back up before changes and preserve the original file formats.
