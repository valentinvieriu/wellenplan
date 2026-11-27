# Files and formats

## File overview {#overview}

| Name on radio                    | Direction       | Header                     | Purpose / behaviour                                                   |
| -------------------------------- | --------------- | -------------------------- | --------------------------------------------------------------------- |
| `user.txt`                       | Import          | `9998`                     | Replaces the complete internal AM station directory on startup        |
| `stations.txt`                   | Export          | `9998`                     | Station directory; Backlight 52 + Freeze                              |
| `mem.txt`                        | Import          | `9999`                     | Selectively overwrites specified permanent memory slots on startup    |
| `memo.txt`                       | Export          | `9999`                     | Permanent memories; Backlight 51 + Freeze                             |
| `setting.txt`                    | Import          | `9997`                     | Selectively overrides settings on startup (singular filename)         |
| `settings.txt`                   | Export          | `9997`                     | Export of supported settings; Backlight 54 + Freeze (plural filename) |
| `etm.txt`                        | Export          | None of the above          | Temporary scan results; Backlight 53 + Freeze                         |
| `eibi.txt`                       | Import / lookup | Original EiBi text header  | Frequency-sorted schedule; keep original fixed-width structure        |
| `README.txt`                     | Import / lookup | Original EiBi file         | EiBi station/transmitter site codes and coordinates                   |
| `playlist.txt`                   | Import          | No magic header documented | Time, memory slot, duration; activated on boot                        |
| `hardcopy.bmp`                   | Export          | BMP                        | Screenshot; Backlight 50 + Freeze, hardware dependent                 |
| `logfile.txt`                    | Export          | Text                       | Replay / ring-buffer log; Backlight 66 + Freeze                       |
| `greyscale`, `inverse`, `rotate` | Flags           | Empty files                | Optional display changes, no extensions                               |
| `noserial`                       | Flag            | Empty file convention      | Suppresses many unsolicited serial outputs                            |
| `ble`                            | Flag            | Empty file convention      | Auto-activate BLE after startup on BLE test builds                    |
| `test.txt`                       | Generated       | Text                       | Storage test file on initialisation                                   |

### Magic headers {#magic-headers}

| Header | Format                                             |
| -----: | -------------------------------------------------- |
| `9997` | Settings (`setting.txt` / `settings.txt`)          |
| `9998` | AM station directory (`user.txt` / `stations.txt`) |
| `9999` | Permanent memories (`mem.txt` / `memo.txt`)        |

The three magic headers are **format identifiers**, not entry counts. Import filenames must not be confused with export filenames. The developer log gives exact examples in its [USB drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) and [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings) sections.

### Text conventions {#text-conventions}

Recommended for newly created configuration files: ASCII where possible (or UTF-8 without BOM), no introductory comment or blank line, one record per line, a final newline and no formatting markup. LF is a reasonable starting choice; the original docs do not specify a mandatory LF versus CRLF rule. Avoid adding fields that are not documented. Do not reformat the official EiBi files with these rules: they have their own format.

## user.txt: station directory {#user-txt}

### Documented format

```text
9998
6125,Ankara
```

This is Berndt's own example. It makes the AM directory contain just one entry at 6125 kHz. A minimal import like this was confirmed to work on a V4 unit in testing.

Each subsequent line is an integer frequency in **kHz**, a comma and a display label. All frequency entries must be in **ascending order**. Keep names concise for the small screen. Avoid duplicates and use one label per frequency when possible; if several broadcasters share a frequency, a short combined label is a practical convention, not a separate metadata field.

### Example: short listening directory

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

This is an illustrative frequency-label directory, not a complete, live or reception-verified schedule. A frequency may carry different stations at different times; consult current EiBi and the actual audio for identification.

### What the list does and does not do

- The `Station` menu selects a named frequency and sets band ALL, mode AM.
- Directory stations can be indicated with yellow markers; serially imported custom station markers are described as mirrored in the devlog.
- The built-in directory was compiled in from the author's own band scans in western Europe, so it is a personal log, not a general frequency table. A leading apostrophe marks a relay broadcast (for example `'VoA`), a trailing apostrophe a sporadic station ([#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station)). Importing replaces this list; a serially imported list persists until overwritten or erased.
- `user.txt` **replaces** the internal AM directory; it does not append. Delete `user.txt` and reboot to restore the original list (for a USB-file import).
- FM station names are normally obtained from RDS. **Do not put FM values such as `9550,Charivari` here**: they collide with genuine shortwave frequencies in kHz. The correct FM preset mechanism is [`mem.txt`](#mem-txt).
- The label does not store a mode, BFO, bandwidth, programme language, time or measured signal strength. Even if a label says USB/LSB, selecting it through Station is documented as AM. Use a memory or switch mode manually.
- The factory directory includes utility signals, amateur frequencies, historic stations, placeholder labels and offsets for decoding; it is not a list of live reception results.

### Editing and verifying

Export `stations.txt`, save a backup, edit a copy and rename it `user.txt`. If a large import fails, try the exact two-line Ankara example, then a small sorted list without leading spaces before the frequency. Leading spaces do appear in some exports, so they are not proven to be the cause of a failure; the simplified format avoids unnecessary uncertainty. On a serial connection the `user` command reports the number of active user entries; `5` exports the AM directory (see [Remote control](./remote-control.md#serial-files)). Verify via Station, not Recall or ETM. See [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## mem.txt: receiver memories {#mem-txt}

A memory saves a **tuning state**. Unlike the station directory, it supports FM, AM, USB and LSB. The firmware documents 64 memory slots for serial import. Import selectively overwrites the numbered slots; back up before changing them.

```text
9999
22,06000,19,3,0
```

This is the author's documented AM example: memory 22, 6000 kHz, band ALL, AM, BFO 0.

### Record fields

```text
slot,frequency,band,mode,bfo
```

| Field     | Meaning                                              | Example                                       |
| --------- | ---------------------------------------------------- | --------------------------------------------- |
| Slot      | Permanent memory position, 01-64                     | `22`                                          |
| Frequency | FM in units of 10 kHz; other bands in kHz base value | `09450` = 94.50 MHz FM; `06000` = 6000 kHz AM |
| Band      | Internal band index                                  | `0` = FM; `19` = ALL                          |
| Mode      | Internal demodulation mode                           | `0` FM, `1` LSB, `2` USB, `3` AM              |
| BFO       | Stored signed oscillator / fine-tuning parameter     | `0`, `-920`, `1800`                           |

The record examples support zero-padded five-digit frequencies and two-digit memory positions. Preserve exported BFO values for known good memories, especially SSB. Do not assume that the final field is RSSI or that it must always be zero. The exact handling of the BFO versus displayed fractional tuning is implementation-specific.

### Band codes {#band-codes}

Confirmed or inferred mappings from the developer examples and exports from a V4 unit:

| Band code | Band                   | Evidence                                                                  |
| --------: | ---------------------- | ------------------------------------------------------------------------- |
|         0 | FM                     | Documentation and actual export                                           |
|        19 | ALL / wide AM-SW range | Author's documented import example                                        |
|         2 | Mediumwave region      | Seen in an export (632 kHz record); exact firmware band name not verified |
|         7 | 41 m region            | Seen in an export (7254 kHz record); inferred                             |
|         9 | 31 m region            | Seen in an export (9500 kHz record); inferred                             |
|        10 | 25 m region            | Seen in an export (11895 kHz record); inferred                            |

Other band indices and numeric menu enums should be established by saving known states on your particular firmware build and inspecting an export, not guessed from the official ATS Mini firmware.

### FM example: preserve existing memories

Exported FM memories look like this:

```text
9999
01,09450,0,0,59
02,08900,0,0,78
03,09680,0,0,57
04,10170,0,0,81
```

To add two further FM tuning points without replacing slots 01-04, use **unused** slots (check your latest `memo.txt` first):

```text
9999
05,09550,0,0,0
06,09630,0,0,0
```

These are example presets for 95.5 and 96.3 MHz. BFO 0 is a proposed value for new FM memories, not a value exported from those particular stations. Verify on the receiver. The `mem.txt` format contains no station name field; FM identification remains RDS-dependent.

### Installation and recall

1. Use Store to save a known station if needed; choose a free memory position and click.
2. Export `memo.txt` with Backlight 51 + Freeze, SoftMute nonzero.
3. Prepare `mem.txt` with the `9999` header and only the memory lines to be changed.
4. Back up the old file and copy the new one to the drive. Eject and reboot normally.
5. Inspect via Recall or `TUNE MEM`. Export again to verify that the desired slots changed and others stayed intact.
6. Once the import is correct, remove the import file if you do not want it reapplied on every boot. The permanent memories themselves remain stored.

The developer documents storing frequency 9999 kHz to free a memory slot; use the on-device method deliberately, not as a normal listening preset. Preserve existing personal memories unless you intend to replace them.

Sources: [Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [serial memory examples](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## setting.txt: settings {#setting-txt}

A **selective override file**, not a complete system configuration that must be supplied. Use the singular `setting.txt` on import; the export is the plural `settings.txt`. The first line is `9997`. Each following line contains a parameter name, a space and its value.

### Minimal setup

```text
9997
home 48.137200, 11.575600
```

The `home` parameter is specifically documented for transmitter-distance calculation. Use the coordinates of your area; approximate city-centre coordinates are enough and do not reveal a private address. Optional addition (the author's documented example for percentage battery display):

```text
9997
battery 1
home 48.137200, 11.575600
```

### Documented setting keys {#setting-keys}

| Key         | Documented example     | Behaviour                                                  |
| ----------- | ---------------------- | ---------------------------------------------------------- |
| `home`      | `48.137200, 11.575600` | Receiver latitude, longitude; used with EiBi coordinates   |
| `battery`   | `1`                    | Percentage battery display in the developer example        |
| `greyscale` | `1`                    | Greyscale mode                                             |
| `inverse`   | `0`                    | Non-inverted display in developer example                  |
| `tint`      | `55000`                | Example tint value, for greyscale display                  |
| `slow`      | `1`                    | Lower CPU speed on boot, saves power but disables decoders |
| `seek`      | `0`                    | Start without optional Tune SEEK mode                      |

Other values may be exported depending on the build. Do not treat the table as an exhaustive key list or assume that a menu setting's displayed value equals its serialised index.

A community export was reported to include the following additional fields. They are useful names to look for, **not a verified numeric schema for this receiver**:

| Area            | Possible keys                                                     |
| --------------- | ----------------------------------------------------------------- |
| Tuning          | `frequency`, `band`, `mode`, `bfo`, `stepAM`, `stepFM`, `stepSSB` |
| Filters         | `bandwidthAM`, `bandwidthFM`, `bandwidthSSB`                      |
| Audio and gain  | `volume`, `softmute`, `automute`, `agcAM`, `agcFM`, `agcSSB`      |
| Interface/state | `menu`, `store`, `station`, `decoder`, `backlight`                |

::: tip Establishing an enum
Export settings, change **one** menu option on the radio, export again and compare the two files. Repeat for any setting you want. Use the values generated by your installed firmware. Prefer a minimal `setting.txt` containing only intentional overrides; a full exported configuration may reset tuning and other state at every boot.
:::

Sources: [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [tint](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tint), [transmitter distance](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km), [slow/fast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast), [seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek), [softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute).

## playlist.txt {#playlist-txt}

Plain text, one line per scheduled playback: time in local HH:MM, memory slot, duration in minutes, separated by spaces. No numeric magic header is documented.

```text
19:00 01 30
20:00 22 30
```

Example only: slots must exist, and these times are not a researched broadcast timetable. This plays memory 01 at 19:00 for 30 minutes, then 22 at 20:00 for 30 minutes. Per the devlog ([#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist)) the file lives only on the USB drive, can be created with serial `copy`, keeps its duration even if you tune manually (so the radio still mutes at the end), and `09:00 21 60` plays memory 21 for an hour. SoftMute 0 + Backlight 55 + Freeze displays it. The file activates at startup and is checked once a minute. The timer mutes audio at the end even after manual retuning; it does not necessarily power off. Backlight 55 + Freeze toggles activation when SoftMute is nonzero, or displays the file at SoftMute 0. Remove the file and restart if unwanted. RDS clock synchronisation is important, because the playlist uses local time.

## eibi.txt and README.txt {#eibi}

The firmware looks up the tuned frequency in the EiBi shortwave schedule when both original EiBi files are on the drive.

### Download the right files

- [eibi.txt](http://www.eibispace.de/dx/eibi.txt): frequency-sorted schedule, keep the original filename.
- [README.TXT](http://www.eibispace.de/dx/README.TXT): save as `README.txt`, exactly as specified by Berndt. Contains code definitions and transmitter locations.
- [EiBi homepage](http://www.eibispace.de/): current season, archive and alternative CSV formats.

Place both original text files in the root of the radio drive and reboot. `bc-b26.txt` is the time-sorted version, whereas the firmware specifies the frequency-sorted `eibi.txt`. Do not substitute the semicolon-delimited CSV, `user.txt` or a time-sorted export. For app development the CSV may be more convenient, but it is not the documented firmware lookup format.

::: warning Check the file is complete
A truncated `eibi.txt` (for example one cut off at exactly 4096 bytes, ending below shortwave) cannot support most lookups. Verify the file on the device is complete. The validity dates printed in the file are the season it covers, not an assertion that no later updates exist.
:::

::: tip The README.txt name is reserved
On the radio, `README.txt` is the EiBi transmitter-code file. Do not copy any other documentation to the radio under that name.
:::

### Reading a schedule line

```text
kHz           Time(UTC) Days  ITU Station                Lang. Target   Remarks
```

| Column     | Meaning                                                                               |
| ---------- | ------------------------------------------------------------------------------------- |
| kHz        | Frequency in kHz (some entries contain decimals)                                      |
| Time (UTC) | Start and end times in UTC                                                            |
| Days       | Days of operation; numeric 1 = Monday etc.; consult the EiBi README for special codes |
| ITU        | Country / broadcaster designation                                                     |
| Station    | Organisation name                                                                     |
| Lang.      | Language or signal code                                                               |
| Target     | Intended region of reception                                                          |
| Remarks    | Site codes and other notes                                                            |

Central Europe uses CET (UTC+1) in winter and CEST (UTC+2) in summer. For example 20:00 UTC corresponds to 21:00 CET or 22:00 CEST. Do not assume a schedule entry is an observation or guarantee of reception.

### Behaviour on the radio

- After tuning a new frequency, the firmware searches `eibi.txt` and displays a matching entry.
- With RDS clock sync, the firmware uses UTC schedule times; without it, the first frequency entry is displayed by default. Manual clock input is available but treats UTC and local time as the same in the documented implementation.
- The firmware does **not** filter by target region. A schedule match may be from the wrong region or an entirely different broadcaster sharing the frequency.
- `user.txt` supplies static frequency labels/markers independently of EiBi's schedule search.
- With `README.txt` and a `home` coordinate, the radio can show a transmitter location and approximate distance. Some relay sites are identified. This is a geometric distance, not predicted reception coverage.
- July 2026 changed lookup to a much faster implementation that depends on a healthy filesystem; it also corrected handling of southern-hemisphere coordinates. The earlier EiBi-Fast cache is documented as removed in July.
- For edits to an existing EiBi file, Berndt recommends opening and saving it directly on the radio drive in a plain-text editor rather than editing a copy and replacing it. Preserve fixed-width formatting, sort order and complete contents. Back up first and eject after writes.

Sources: [EiBi support](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [editing](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2), [transmitter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#transmitter).

### Correct the clock before logging {#clock}

An ETM export headed `ETM at 01.01.1970 - 00:02 Local` indicates an unset clock at the time of the scan.

Tune a strong FM station that transmits RDS clock time. Wait at least until the next full minute, and try another station if time does not appear. Verify both local time and UTC on screen. RDS is preferable where it supplies the local offset. Not every station provides clock time.

For manual entry, select TUNE and use the NumPad (long press roughly 350 ms in the documented build). Rotate to select a key, click to enter it, use the bottom-right Enter key to accept; long press deletes the last character. The date/time examples are `11.55` and `21.02.1989`. For serial control the documented examples are `T12.45.23` and `D21.04.2026`.

::: warning Manual time sets UTC equal to local
This can produce a one- or two-hour error in EiBi or IBP interpretation if you enter local time. Verify the time shown before using schedules. The playlist uses local time, so prefer RDS for both purposes.
:::

Source: [NumPad/time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time).

## Display and mode flag files {#flag-files}

Empty files in the drive root, with no extension:

| File        | Effect                                                                                                |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `greyscale` | Monochrome display                                                                                    |
| `inverse`   | Inverted display (documented in conjunction with greyscale)                                           |
| `rotate`    | Upside-down display                                                                                   |
| `noserial`  | Suppresses many unsolicited serial outputs                                                            |
| `ble`       | Auto-activates BLE about 30 seconds after startup if the encoder has not moved (BLE test builds only) |

Tint can be configured in `setting.txt` or via Backlight 60/61/62 + Freeze. These change appearance, not reception. Keep backups of working display preferences.

### Slow/Fast power mode

Backlight 44 + Freeze toggles reduced CPU speed. `slow 1` in `setting.txt` starts in Slow mode. The developer measured a longer battery-voltage interval on one unit, not a universal battery runtime improvement. Decoders require normal startup without `slow 1`. Use the sleep timer for ordinary unattended shutoff.

Sources: [greyscale](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#greyscale), [slow/fast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast), [playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist).
