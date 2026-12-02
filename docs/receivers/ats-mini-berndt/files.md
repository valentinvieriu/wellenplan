# Files and formats

This page covers every file the firmware reads from or writes to its internal flash drive, the formats of the import files, how to edit them safely, and the on-radio shortcuts that write or display them. How to reach the drive and how to back it up is in [Quick start](./quick-start.md#usb-drive). The author's own description is in the [devlog drive section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## In short {#short}

- The radio keeps separate lists ([concepts](./concepts.md#lists)): the memories, the station directory and the temporary ETM list, plus its settings, which have a file pair in the same way.
- Each of them has **a file going in** (you write it on the PC and copy it to the drive) and **a file coming out** (the radio writes it). The two names are different on purpose: `mem.txt` goes in, `memo.txt` comes out. The devlog's recipe for turning an export into an import is to rename a copy of it.
- An import file is read at **every normal start** and stays in force until you remove it from the drive.
- An export is written by choosing a **Backlight number** (51 to 54) and holding the knob until **Freeze** appears, with SoftMute not 0.
- Everything else on the drive is either a lookup file the radio only reads (`eibi.txt`, `README.txt`, `playlist.txt`) or an empty flag file that switches a display or serial mode.
- A memory can change or vanish for a few reasons (a later Store, storing 9999, a `mem.txt` left on the drive, an erase when flashing): see [what can change or remove a memory](#mem-change).
- Before you change anything, back up what is on the drive ([Quick start](./quick-start.md#backup)).

## Which file belongs to which list {#which-file}

![Four rows from left to right. Memories: import mem.txt, list header 9999, export memo.txt with Backlight 51 + Freeze. Station directory: import user.txt, header 9998, export stations.txt with Backlight 52 + Freeze. Settings: import setting.txt, header 9997, export settings.txt with Backlight 54. ETM list: no import file, no header, export etm.txt with Backlight 53. Below: the lookup files eibi.txt, README.txt and playlist.txt, and the flag files greyscale, inverse, rotate, noserial and ble.](./img/files-lists.svg)

_The import file (blue) goes in at every boot, the export file (yellow) comes out with the Backlight number shown. The header number is the first line of both files of a pair. The ETM list has no import file. Illustration._

## Replace, overwrite or override {#replace}

The three import files behave differently, although all three are applied at every normal start while they are on the drive.

| Import file   | What it does at start                         | What it leaves alone                 | Remove the file to undo it?                                                                             |
| ------------- | --------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `user.txt`    | **Replaces** the whole AM station directory   | Nothing of the built-in list is kept | Yes: the built-in list is active again at the next start                                                |
| `mem.txt`     | **Overwrites** only the memory slots it lists | All other slots                      | No: slots already overwritten stay overwritten; restore them from `memo.txt`                            |
| `setting.txt` | **Overrides** only the settings keys it lists | All other settings                   | Removes the override at the next start; whether the stored value was changed for good is not documented |

Sources: [devlog #drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) (`user.txt`, `mem.txt`, `setting.txt` rules), [#logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile) (applied at every start). The "No" for `mem.txt` is the conclusion of the [troubleshooting page](./troubleshooting.md#routine).

## The flash drive {#drive}

Since December 2025 the radio can behave like a USB stick. Switch it off, hold the knob (a rotary encoder, see [concepts](./concepts.md#knob)) down and switch it on while holding. The screen shows a drive symbol and a computer should list a new drive. If it does not, unplug the cable and plug it in again while the radio is on. A phone or tablet reaches the drive through a USB-C to USB-C (OTG) cable.

The point is simpler handling of the lists and images that were already available over [serial](./remote-control.md#serial): the stored stations (memories), the AM station directory, ETM lists and, on some radio versions, a bitmap screenshot.

Without the knob pressed at power-on the radio starts as usual. At that start it also looks for the import files described below (`mem.txt`, `user.txt`, `setting.txt`, `eibi.txt`, `README.txt`, `playlist.txt` and the flag files) and applies them. An import file present at start overwrites the values stored the classic way: `mem.txt` over the stored memories, `setting.txt` over the stored settings. Remove an import file once it has done its job if you do not want it applied on every boot.

Files written by the radio get a correct creation date only when the clock is synchronised, by RDS or by the [NumPad](#clock).

::: warning Flash memory, not a stick controller
This is not a USB stick with its own controller. According to the author, ESP32-S3 flash survives only about 100,000 write cycles; reads do not count. Always eject the drive after writing. Frequent edits (for example of `eibi.txt`) mean many flash writes.
:::

### If the drive behaves oddly {#drive-format}

First check whether the drive is simply [full](#drive-full). A drive that acts strangely can be formatted from the PC. This deletes every file on it but not the firmware, and afterwards the drive should work properly ([devlog #format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format)). Back up first and format the right drive. A healthy file system also matters for the fast EiBi lookup (see [below](#eibi)).

If the drive is not created at all, the author's recovery uses the [WebSerial ESPTool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/) (Espressif's [ESP Tool](./flashing.md#esptool-js) does the same with **Erase Flash** and Flash Address `0x0`):

1. Erase all.
2. Flash `targetDRIVE.bin` to address `0x0`.
3. Switch off and on. The radio starts normally; let it run for more than 10 seconds.
4. Switch off. Hold the knob and switch on. The screen reads "USB DRIVE no files".
5. Switch off and on again; the radio starts normally.
6. Switch off. Hold the knob and switch on. The screen reads "USB DRIVE test.txt file present".
7. Ready.

Erasing all flash also removes stored memories and user data (inferred from the devlog's "gesamte Speicher gelöscht", the whole memory erased), so back them up first if the radio still runs (see [Quick start](./quick-start.md#backup)). The same sequence is summarised in [Troubleshooting](./troubleshooting.md); the flashing procedure itself is on the [flashing page](./flashing.md).

### A full drive {#drive-full}

The drive is small: 1.328 MB on the V4 unit measured for these pages, of which `eibi.txt` alone takes about 630 kB. A Mac can use up the rest without showing it in the Finder:

- **The Trash.** A file deleted in the Finder is moved to a hidden `.Trashes` folder on the same drive. It keeps its space until you empty the Trash while the drive is connected. An old `eibi.txt` in the Trash and a new one beside it do not fit together.
- **Companion files.** For files it copies, macOS can add a hidden file of the same name with `._` in front. Each one took 4096 bytes here, and nearly every file had one.

On that unit the drive had no free space left, and three things went wrong that looked unrelated: the serial `copy` command created files that stayed empty, the radio's own `eibi.idx` and `eibi.chk` had a size of 0, and `setting.txt` held the beginning of another file. Once the Trash was emptied, 0.586 MB were free, `copy` stored its file, and at its next start the radio wrote a new `eibi.idx` (66,768 bytes) and `eibi.chk` (4 bytes) by itself. That the full drive also caused the damaged `setting.txt` is inferred.

To check, send `dir` over [serial](./remote-control.md#observed) and read the last line, `Free Space`. Or, with the radio in drive mode on a Mac, in Terminal:

```sh
ls -la /Volumes/<name>
df -k /Volumes/<name>
```

To make room on a Mac, back up first ([Backups](/guide/your-radio#backups)), then with the drive connected:

1. Empty the Trash in the Finder.
2. Remove the companion files: `dot_clean -m /Volumes/<name>`.
3. Check with `df -k /Volumes/<name>` that space is free again, then eject.

To keep it that way, delete files on the drive in Terminal (`rm /Volumes/<name>/old.txt`) instead of the Finder, and copy with `cp -X`, which leaves the companion file out. The devlog's advice to [edit `eibi.txt` in place](#eibi-edit) instead of overwriting it with a copy fits the same limit: there is room for one `eibi.txt`, not for two (inferred).

If files are still wrong afterwards, format the drive as described above.

**Do formatting and flashing touch the memories?** The devlog says only that formatting deletes the files on the drive and keeps the firmware ("alle darauf gespeicherten Dateien löscht (Firmware bleibt erhalten)", [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format)). Store saves a memory "im ausgewählten Speicherplatz und EEPROM-Bereich" ([#store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store)), an area the devlog does not describe as part of the drive, so formatting probably leaves memories alone (inferred; not documented). For flashing, the devlog says that odd behaviour is usually caused by the memory layout of a previous firmware and that the whole memory should then be erased first ("Vor der Übertragung sollte dann mit dem ESPTool der gesamte Speicher gelöscht (Erase) werden", [#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download)). Whether flashing **without** erase keeps the memories is not documented; whether erasing removes them is inferred from "gesamte Speicher". The safe course is the same in all three cases: export `memo.txt` first ([what can change or remove a memory](#mem-change)).

## File overview {#overview}

| Name on radio                    | Direction       | Header                     | Purpose / behaviour                                                                                                                          |
| -------------------------------- | --------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `user.txt`                       | Import          | `9998`                     | Replaces the complete internal AM station directory on startup                                                                               |
| `stations.txt`                   | Export          | `9998`                     | Built-in station directory; Backlight 52 + Freeze                                                                                            |
| `mem.txt`                        | Import          | `9999`                     | Selectively overwrites specified permanent memory slots on startup                                                                           |
| `memo.txt`                       | Export          | `9999`                     | Permanent memories; Backlight 51 + Freeze                                                                                                    |
| `setting.txt`                    | Import          | `9997`                     | Selectively overrides settings on startup (singular filename)                                                                                |
| `settings.txt`                   | Export          | `9997`                     | Export of supported settings (experimental); Backlight 54 + Freeze (plural filename)                                                         |
| `etm.txt`                        | Export          | None of the above          | Temporary scan results; Backlight 53 + Freeze                                                                                                |
| `eibi.txt`                       | Import / lookup | Original EiBi text header  | Frequency-sorted schedule; keep original fixed-width structure                                                                               |
| `README.txt`                     | Import / lookup | Original EiBi file         | EiBi station/transmitter site codes and coordinates                                                                                          |
| `playlist.txt`                   | Import          | No magic header documented | Time, memory slot, duration; activated on boot; Backlight 55 + Freeze                                                                        |
| screenshot `.bmp`                | Export          | BMP                        | Screenshot of the secondary screen; Backlight 50 + Freeze, hardware dependent                                                                |
| `logfile.txt`                    | Export          | Text                       | Replay / ring-buffer log (experimental); Backlight 66 + Freeze                                                                               |
| `greyscale`, `inverse`, `rotate` | Flags           | Empty files                | Optional display changes, no extensions                                                                                                      |
| `noserial`                       | Flag            | Empty file                 | Suppresses many unsolicited serial outputs                                                                                                   |
| `ble`                            | Flag            | Empty file                 | Auto-activate BLE after startup on BLE test builds                                                                                           |
| `test.txt`                       | Generated       | Text                       | Storage test file on initialisation                                                                                                          |
| `eibi.idx`, `eibi.chk`           | Unknown         | Unknown                    | Names present only in the November 2026 image. The purpose is inferred from the names (index and checksum for `eibi.txt`) and not documented |

The devlog never names the screenshot file in text, and the author's own Explorer picture above shows it as `capture.bmp`. Both firmware images contain the string `/hardcopy.bmp` (read, see [Inside the firmware image](./firmware-image.md#files)), so that is the name the firmware uses; it is a `.bmp` in the drive root.

### Magic headers {#magic-headers}

| Header | Format                                             |
| -----: | -------------------------------------------------- |
|   9997 | Settings (`setting.txt` / `settings.txt`)          |
|   9998 | AM station directory (`user.txt` / `stations.txt`) |
|   9999 | Permanent memories (`mem.txt` / `memo.txt`)        |

The three magic headers are **format identifiers**, not entry counts. A file is read as an import when its first line matches, for example `mem.txt` with first line `9999`. The same three numbers start the text blocks you can send over [serial](./remote-control.md#serial-files). Import filenames must not be confused with export filenames. The devlog gives exact examples in its [USB drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) and [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings) sections.

### Writing and viewing files {#terminal-view}

The files marked "export" are written by choosing a Backlight value and a long press until **Freeze** appears. The same gesture can instead show the file on the radio's screen in the terminal view, the way RTTY and Replay data are shown (March 2026, experimental; [devlog #tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile)). SoftMute decides which happens:

1. SoftMute **0**: the file is shown in the terminal.
2. SoftMute not 0 (the default is 1): the file is written or overwritten on the drive, as before.
3. Set the Backlight value of the file, then long press until Freeze appears.

| Backlight | File           | With SoftMute not 0                     | With SoftMute 0 |
| --------: | -------------- | --------------------------------------- | --------------- |
|        51 | `memo.txt`     | Written                                 | Shown           |
|        52 | `stations.txt` | Written                                 | Shown           |
|        53 | `etm.txt`      | Written                                 | Shown           |
|        54 | `settings.txt` | Written                                 | Shown           |
|        55 | `playlist.txt` | Toggles the playlist active / inactive  | Shown           |
|        50 | screenshot     | Not documented (see [below](#hardcopy)) | Not documented  |
|        66 | `logfile.txt`  | Not documented (see [below](#logfile))  | Not documented  |

The devlog states the SoftMute rule only for the five files 51 to 55. For 50 and 66 it describes the Freeze gesture but says nothing about SoftMute. If the file does not exist, an empty info box appears. Restore SoftMute and Backlight to your listening values afterwards, otherwise a later Freeze can overwrite a file you meant only to view. SoftMute is also the AutoMute threshold for SNR and RSSI and a parameter of other functions, so check it before using these gestures. See the [Backlight table](./controls.md#backlight).

### Text conventions {#text-conventions}

Recommended for newly created configuration files: ASCII where possible (or UTF-8 without BOM), no introductory comment or blank line, one record per line, a final newline and no formatting markup. LF is a reasonable starting choice; the devlog does not specify a mandatory LF versus CRLF rule. Avoid adding fields that are not documented. Do not reformat the official EiBi files with these rules: they have their own format.

## user.txt: station directory {#user-txt}

**What it is for.** `user.txt` gives the radio your own list of AM station labels: the yellow markers on the scale and the name shown when you tune to a listed frequency ([concepts](./concepts.md#stations)). **Do you need it?** No. Without it the radio uses the built-in directory. **Smallest working example:** the author's two lines below, which make the directory hold one entry.

### Documented format {#user-format}

```text
9998
6125,Ankara
```

This is Berndt's own example. It makes the AM directory contain just one entry at 6125 kHz. A minimal import like this was confirmed to work on a V4 unit in testing.

![Radio display showing band ALL, the frequency 6125 kHz and the label Ankara above the scale between 6.100 and 6.200 MHz](./img/miniv3ankara.png)

_The two-line example on the radio: the label appears below the frequency, above the scale. Image: H. J. Berndt._

Each subsequent line is an integer frequency in **kHz**, a comma and a display label. All frequency entries must be in **ascending order**. Keep names concise for the small screen. Avoid duplicates and use one label per frequency when possible; if several broadcasters share a frequency, a short combined label is a practical convention, not a separate metadata field.

### Example: short listening directory {#user-example}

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

### What the list does and does not do {#station-list}

Local FM stations get their names from RDS when reception is good. In the other bands worldwide reception is possible, so the firmware has an internal station directory (the devlog says "Sendertabelle", station table). It is drawn like an old radio dial, as yellow rectangles in the frequency band, and together with the fast signal display this gives a retro feel, especially with fading. The name appears in the usual place. The `Station` menu (21) selects a named frequency from a list and tunes it directly, in band ALL and mode AM.

![Radio display in AM on 15520 kHz, band ALL, station label ExtEspana, memory TUNE E14, signal 49/12, with yellow station markers on the scale between 15.400 and 15.700 MHz and a small signal plotter at the left](./img/capture.png)

_ETM hit 14 (`TUNE E14`) on 15520 kHz in AM with the label ExtEspana, strong signal. The author's text says late afternoon; the clock on the screen reads 19:53. Other stations heard nearby are shown by the yellow markers; the green line at the bottom edge means a broadcast range. The signal plotter at the left records the last minute. Image: H. J. Berndt._

- The built-in directory was compiled in from the author's own band scans in western Europe with a Sony wide-range antenna AN-1, so it is a personal log, not a general frequency table like [eibispace.de](http://www.eibispace.de/). As with old radios, not every listed station can be heard everywhere; time of day and propagation matter. A leading apostrophe marks a relay broadcast (for example `'VoA`), a trailing apostrophe a sporadic station ([#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station)).
- Since September 2025 the directory can be exported and imported serially (your own lists), and since December 2025 the drive makes this easier. A serially imported list persists until overwritten or erased; an active user list shows its markers mirrored on the scale.
- `user.txt` **replaces** the internal AM directory; it does not append. Delete `user.txt` and reboot to restore the original list (for a drive import).
- FM station names are normally obtained from RDS. **Do not put FM values such as `9550,Charivari` here**: they collide with genuine shortwave frequencies in kHz. The correct FM mechanism is a memory, see [`mem.txt`](#mem-txt).
- The label does not store a mode, BFO, bandwidth, programme language, time or measured signal strength. Even if a label says USB/LSB, selecting it through Station is documented as AM. Use a memory or switch mode manually.
- The factory directory includes utility signals, amateur frequencies, historic stations, placeholder labels and offsets for decoding; it is not a list of live reception results.
- The directory is independent of the EiBi lookup: yellow markers come from this list, EiBi text from `eibi.txt`.

### Editing and verifying {#user-edit}

Export `stations.txt` (Backlight 52 + Freeze), save a backup, edit a copy and rename it `user.txt`; at the next restart the radio uses that list. If a large import fails, try the exact two-line Ankara example, then a small sorted list without leading spaces before the frequency. Leading spaces do appear in some exports, so they are not proven to be the cause of a failure; the simplified format avoids unnecessary uncertainty. On a serial connection the `user` command reports the number of active user entries and `5` exports the AM directory (see [Remote control](./remote-control.md#serial-files)). Verify via Station, not Recall or ETM. See [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

Read from the firmware (November 2026 build, from the code that reads the file at start; nothing was run on a radio, and another build may differ):

- The first line must be `9998`. Otherwise the radio prints `No 9998 found` and keeps the built-in directory. With the header it prints `Userdata found`, and at the end `<n> user stations ready.`. Without the file it prints `no user stations`.
- Each line is split at the first comma: a whole number in kHz before it, the label after it.
- Frequencies from 147 to 30000 kHz are accepted. Lines outside that range are skipped.
- At most 1000 entries are taken, and at most 18 characters of each label are kept. An 18-character label is copied without a terminator (read), which may be a problem; keep labels to 17 characters (a possible problem, not seen on a radio).
- If no entry was taken (a file with only the header), the built-in directory stays in use. That directory has 529 entries (read; an earlier reading said 530).
- The code does not check the order of the lines. The devlog still says the entries must be ascending, so keep that advice; the reader itself does not enforce it.

Wellenplan's `user.txt` export (from My list) follows these rules: only AM and shortwave broadcasts, one line per kHz, ascending, ASCII only (accents folded, commas replaced by a space), labels cut to 16 characters, and several broadcasters on one frequency joined with `/` (cut to 18). It warns that the file replaces the whole directory. The 16-character limit is that exporter's choice: the firmware keeps 18 characters (read, see above), and the devlog gives no length limit.

### Typical mistakes {#user-mistakes}

- **File ignored.** Check the exact name `user.txt` in the drive root, first line exactly `9998` (otherwise the radio prints `No 9998 found` on serial), integer frequencies from 147 to 30000 kHz in ascending order, plain text with no blank first line, and a normal restart (not drive mode). If a large file still fails, test the exact Ankara example above.
- **Expecting an addition.** The file replaces the built-in list. Your list contains only what is in the file.
- **FM labels.** The directory is AM only. `9550,Charivari` is read as 9550 kHz. Use [`mem.txt`](#mem-txt) and RDS for FM.
- **Expecting a mode.** Picking a label through Station tunes AM, even if the label says USB or LSB. Use a memory for SSB.
- **Frequency out of range, label too long.** A line below 147 or above 30000 kHz is skipped, and a label is cut to 18 characters (read, [above](#user-edit)). A file in which no line was taken leaves the built-in directory in use.
- **Comma in a label.** The comma separates frequency and label, so a comma inside a label is likely to break the line (inferred from the format; the devlog does not say).
- **Forgetting the file is there.** It stays in force at every start. Delete it and restart to get the built-in list back.

## mem.txt: receiver memories {#mem-txt}

**What it is for.** `mem.txt` writes memories into chosen slots without using the menu: to restore a backup, or to prepare many at once on the PC ([concepts](./concepts.md#memories)). **Do you need it?** No. Store (menu 17) on the radio is the normal way. **Smallest working example:** the two lines below.

A memory saves a **tuning state**. Unlike the station directory, it supports FM, AM, USB and LSB. The firmware documents 64 memory slots for serial import. Memories are stored with Store (menu 17) in the EEPROM area (non-volatile memory inside the radio, which keeps its content without power), survive power-off, and can be read out and read in over serial or through the drive. Storing the frequency 9999 kHz frees a slot, which then shows as unoccupied (the export leaves such a slot out, see [below](#mem-change)); use that on-device method deliberately, not as a normal listening preset. Import selectively overwrites the numbered slots, so back up before changing them.

```text
9999
22,06000,19,3,0
```

This is the author's documented AM example: memory 22, 6000 kHz, band ALL, AM, BFO 0. A file `mem.txt` with only these lines is enough.

### Record fields {#record-fields}

One line is one memory. The five fields are separated by commas, with no spaces:

```text
slot,frequency,band,mode,bfo
```

![Two memory records taken apart. 22,06000,19,3,0 is slot 22, frequency 6000 kHz, band code 19 (ALL), mode 3 (AM), BFO 0. 05,09550,0,0,0 is slot 05, frequency 9550 in units of 10 kHz which is 95.50 MHz, band code 0 (FM), mode 0 (FM), BFO 0. A footer lists the mode codes 0 FM, 1 LSB, 2 USB, 3 AM.](./img/files-mem-record.svg)

_Top: the author's AM example. Bottom: an FM memory, where the frequency field counts in steps of 10 kHz, so `09550` means 95.50 MHz and not 9550 kHz. The same digits on an AM line would mean 9550 kHz. Illustration._

| Field     | Meaning                                              | Example                                       |
| --------- | ---------------------------------------------------- | --------------------------------------------- |
| Slot      | Permanent memory position, 01-64                     | `22`                                          |
| Frequency | FM in units of 10 kHz; other bands in kHz base value | `09450` = 94.50 MHz FM; `06000` = 6000 kHz AM |
| Band      | Internal band index                                  | `0` = FM; `19` = ALL                          |
| Mode      | Internal demodulation mode                           | `0` FM, `1` LSB, `2` USB, `3` AM              |
| BFO       | Stored signed oscillator / fine-tuning parameter     | `0`, `-920`, `1800`                           |

The record examples support zero-padded five-digit frequencies and two-digit memory positions. Another record from the author's drive section is `18,03741,19,1,1800`: memory 18, 3741 kHz, band ALL, mode 1 (LSB), BFO 1800. Preserve exported BFO values for known good memories, especially SSB. Do not assume that the final field is RSSI or that it must always be zero. The documented BFO values range from `-1000` to `1800`; no limit is stated. The exact handling of the BFO versus displayed fractional tuning is implementation-specific.

### Band codes {#band-codes}

The band code is the index of the preset in the BAND menu. The table below was read from two firmware images (November 2026 and February 2026) and is identical in both, apart from the name of index 19. The ranges, default frequencies and the broadcast bands inside each preset are on [Bands and presets](./bands.md#presets). The author has not confirmed the table and it was not checked on a physical radio.

| Band code | Name | Band code | Name     |
| --------: | ---- | --------: | -------- |
|         0 | FM   |        10 | SW5      |
|         1 | MW1  |        11 | SW6      |
|         2 | MW2  |        12 | 20M      |
|         3 | MW3  |        13 | SW7      |
|         4 | 80M  |        14 | SW8      |
|         5 | SW1  |        15 | 15M      |
|         6 | SW2  |        16 | SW9      |
|         7 | 40M  |        17 | CB       |
|         8 | SW3  |        18 | 10M      |
|         9 | SW4  |        19 | SW (ALL) |

Index 19 is the all-band preset (145 to 30000 kHz). It is called `SW` in the November 2026 build and `ALL` in the February 2026 build.

The exports agree with this table. The author's sample export uses code 1 for 490 and 518 kHz and code 6 for 5800 kHz. Exports from a V4 unit used 2, 7, 9, 10 and 19 for 632, 7254, 9500 and 11895 kHz and for wide-range entries. Code 19 remains the documented safe value for imports, because it accepts any frequency from 145 to 30000 kHz. Wellenplan's `mem.txt` export writes the preset index of each frequency by default, as the radio does in its own exports; sent over USB serial as a `9999` block, records with the narrow codes 2, 7 and 9 were stored as sent on a V4 unit ([observed](./remote-control.md#observed)); that such a memory also recalls correctly has not been checked. Setting `memBand: "all"` in the adapter options makes it write 19 for every non-FM entry. Other firmware builds may number the presets differently; if you run another build, check the names in its BAND menu or save a known state and inspect an export.

### Author's sample export {#mem-sample}

The serial command `4` prints the permanent memories as CSV in the order memory number, frequency, band, mode, BFO, with `9999` as the first line. This is the sample shown in the [devlog serial section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial):

```text
9999
01,09510,0,0,70
02,09650,0,0,62
03,09920,0,0,72
04,10130,0,0,80
05,10280,0,0,28
06,10420,0,0,72
07,10740,0,0,57
09,05195,19,2,-977
21,27230,19,3,80
25,14250,19,2,272
26,06290,19,3,28
27,06285,19,3,57
28,05800,6,3,57
29,05880,19,3,28
30,00490,1,2,-1000
31,00518,1,2,1000
32,08880,0,0,56
```

What the sample shows:

- Only used slots are listed; slot 08 and 10-20 are absent.
- FM slots use band `0`, mode `0`. The BFO field is small (28-80) for FM and AM and carries real offsets for SSB (`-977`, `272`, `-1000`, `1000`).
- Band `19` (ALL) holds 5195 and 14250 kHz in mode 2 (USB) and AM entries at 27230, 6290, 6285 and 5880 kHz.
- Band `6` appears for 5800 kHz in AM; band `1` for 490 and 518 kHz in USB (the NAVTEX frequencies).

The author says text exported like this should not be edited if you plan to upload it again, for example after a firmware update. Edits through `mem.txt` on the drive are "at your own risk".

### FM example: preserve existing memories {#mem-fm-example}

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

These are example memories for 95.5 and 96.3 MHz (`09550` and `09630` are in units of 10 kHz). BFO 0 is a proposed value for new FM memories, not a value exported from those particular stations. Verify on the receiver. The `mem.txt` format contains no station name field; FM identification remains RDS-dependent.

The International Beacon Project example in the [scanning page](./scanning.md) uses the same record format: five slots (51 to 55) with band 19, mode 2 (USB) and an individual BFO per slot.

### Installation and recall {#mem-install}

1. Use Store to save a known station if needed; choose a free memory slot and click. How to see which slots are free: export `memo.txt` and read it; whether Recall shows empty slots is not documented ([check it on your radio](./check-on-your-radio.md#check-recall)).
2. Export `memo.txt` with Backlight 51 + Freeze, SoftMute nonzero.
3. Prepare `mem.txt` with the `9999` header and only the memory lines to be changed.
4. Back up the old file and copy the new one to the drive. Eject and reboot normally.
5. Inspect via Recall or `TUNE MEM`. Export again to verify that the desired slots changed and others stayed intact.
6. Once the import is correct, remove the import file if you do not want it reapplied on every boot. The permanent memories themselves remain stored.

::: warning Import files win at every boot
A `mem.txt` on the drive at start-up overwrites the memories stored the classic way. The same applies to `setting.txt` and the stored settings ([devlog #logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile)). Preserve existing personal memories unless you intend to replace them.
:::

Wellenplan's `mem.txt` export (from My list) writes AM, SSB and FM entries sorted by frequency, with BFO `0` in every line, starting at slot 50 unless you choose another first slot (1 to 64). Entries that do not fit before slot 64 are left out with a warning. Check which slots are free before you copy it: the [IBP example](./scanning.md#ibp) uses slots 51 to 55, which the default start slot would overwrite.

### What can change or remove a memory {#mem-change}

- **Store** writes the current tuning into the slot you chose. Whether it warns before it overwrites an occupied slot is not documented ([check it on your radio](./check-on-your-radio.md#check-store)). To confirm a Store worked, open Recall (menu 18) and turn to the slot.
- **Storing 9999 kHz** frees the slot; it then shows as unoccupied ([devlog #store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store)). The export code agrees (read, November 2026 build): a record is the frequency, the band, the mode and the BFO value, and `memo.txt` and the serial command `4` leave out every slot whose frequency is 9999, whatever its band and mode. So 9999 kHz, and in FM units 99.99 MHz, cannot be kept as a memory.
- **A `mem.txt` on the drive** overwrites the slots it lists at every normal start, so a Store into one of those slots is undone at the next start.
- **An erase when flashing** probably removes them (inferred, see [above](#drive-format)).
- **Formatting the drive** and **flashing without erase**: not documented, see [above](#drive-format).

**The rule:** export `memo.txt` (Backlight 51 + Freeze, SoftMute not 0) before any flash or format, and copy it to your computer ([Quick start](./quick-start.md#export)). To put the memories back afterwards, rename a copy to `mem.txt`.

### Typical mistakes {#mem-mistakes}

- **Import not applied.** Check the first line `9999`, five fields per line, the import name `mem.txt` (not the export name `memo.txt`), a slot between 01 and 64, and a normal restart. Compare with a fresh `memo.txt` export.
- **Memories keep reverting.** The file is read at every start and overwrites the listed slots each time. Remove `mem.txt` once the import is correct. Removing it does not bring old memories back; import a backed-up `memo.txt` (renamed to `mem.txt`) for that.
- **Overwriting a slot you wanted.** Only the listed slots change, but they change without asking. Export `memo.txt` first and pick unused slots.
- **FM frequency off by a factor of ten.** `09550` on an FM line is 95.50 MHz, on an AM line 9550 kHz. The band code decides: `0` is FM.
- **Guessing the band code.** Use the [table above](#band-codes), or the safe value 19 (ALL), which accepts 145 to 30000 kHz.
- **Editing an exported text for a later re-upload.** The author says exported text should not be edited if you plan to upload it again, for example after a firmware update.
- **Expecting a name.** There is no name field. FM names come from RDS.

Sources: [Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [serial memory examples](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

## setting.txt: settings {#setting-txt}

**What it is for.** `setting.txt` makes the radio start with one or a few settings different from the stored ones, for example the battery shown in percent or your home position for transmitter distances. **Do you need it?** Only for those cases. `home` is the one key the EiBi distance feature needs. **Smallest working example:** two lines, the header and one setting.

```text
9997
battery 1
```

The devlog marks the settings feature as experimental. `settings.txt` is a trial export of some current settings, written with Backlight 54 + Freeze. A file `setting.txt` (no "s") on the drive at start-up is a **selective override file**: it overrides the classically stored values and is not a complete system configuration that must be supplied. Use the singular `setting.txt` on import; the export is the plural `settings.txt`. The first line is `9997`. Each following line contains a parameter name, a space and its value.

### Minimal setup {#setting-minimal}

```text
9997
home 48.137200, 11.575600
```

The `home` parameter is documented for transmitter-distance calculation (see [below](#eibi-home)). Use the coordinates of your area; approximate city-centre coordinates are enough and do not reveal a private address. Optional addition (the author's documented example for percentage battery display):

```text
9997
battery 1
home 48.137200, 11.575600
```

### Change one setting only (the author's recipe) {#setting-one}

To change just one thing, for example the battery display in percent:

1. Set the option on the radio and export `settings.txt` (Backlight 54 + Freeze).
2. Rename the file on the PC to `setting.txt` (without "s").
3. Open it in a plain text editor (ASCII or UTF-8). Delete every line below `9997` except the `battery` line. Save.

Or create a new text file `setting.txt` with these two lines:

```text
9997
battery 1
```

Without a PC the file can also be created over serial with the `copy` command; see [Remote control](./remote-control.md#serial-files).

### Documented setting keys {#setting-keys}

| Key         | Documented example     | Behaviour                                                              |
| ----------- | ---------------------- | ---------------------------------------------------------------------- |
| `home`      | `48.137200, 11.575600` | Receiver latitude, longitude; used with EiBi coordinates               |
| `battery`   | `1`                    | Percentage battery display in the developer example                    |
| `greyscale` | `1`                    | Greyscale mode                                                         |
| `inverse`   | `0`                    | Non-inverted display in developer example                              |
| `tint`      | `55000`                | Display tint as 16-bit colour value; only effective with `greyscale 1` |
| `slow`      | `1`                    | Lower CPU speed on boot, saves power but disables decoders             |
| `seek`      | `0`                    | Start without the optional TUNE SEEK mode; the state is also exported  |

The author's tint example for the drive is:

```text
9997
battery 1
tint 55000
inverse 0
greyscale 1
```

The radio then starts with a grey tone and the battery in percent. The devlog says tint is set through the AM frequency in the range 150 to 30,000 but its own example uses 55000; this is unexplained, so do not assume a mapping.

Other values may be exported depending on the build. The table above is the devlog's own and is not a key list. The next part is.

### Accepted values, read from the firmware {#setting-values}

The routine that reads `setting.txt` at start was read in the November 2026 build (`targetRemoteNoBLE.bin`) with a disassembler; see [Remote control](./remote-control.md#firmware) for how. Nothing was run on a radio, the author has not confirmed any of it, and another build may differ. The devlog marks the settings feature as experimental, so the author may change it.

How the file is read (read):

- The first line must be `9997`. The radio then prints `Setting found` on serial.
- Every following line is read as a word and a whole number, separated by a space. The word must equal a key exactly. A value outside the accepted range is dropped without a message, and a line with another key is ignored.
- `home` is the exception: everything after `home ` is kept as the position text. Without a `home` the firmware uses 51.198467, 6.879189 (read).

The keys the import accepts, in the order the firmware tests them (read, apart from the cells that say otherwise):

| Key                                             | Accepted        | Meaning of the number                                                                                                                                                            |
| ----------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `menu`                                          | 0 to 21         | Position in the [numbered menu](./controls.md#menu-numbered), counted from 0: 0 is VOLUME, 21 is ETM                                                                             |
| `bandwidthSSB`                                  | 0 to 5          | Position in the SSB bandwidth table: 0.5, 1.0, 1.2, 2.2, 3.0, 4.0 kHz                                                                                                            |
| `bandwidthAM`                                   | 0 to 6          | Position in the AM table: 1.0, 1.8, 2.0, 2.5, 3.0, 4.0, 6.0 kHz                                                                                                                  |
| `bandwidthFM`                                   | 0 to 4          | Position in the FM table: AUT, 110, 84, 60, 40 kHz                                                                                                                               |
| `stepFM`                                        | 0 to 5          | Position in the FM step table: 50, 100, 200, 500, 1000, 10 kHz                                                                                                                   |
| `stepAM`                                        | 0 to 6          | Position in the AM step table: 1, 5, 9, 10, 50, 100, 1000 kHz                                                                                                                    |
| `stepSSB`                                       | 0 to 8          | Position in the SSB step table: 0.5, 1, 5, 9, 10 kHz, then 10, 25, 50, 100 Hz                                                                                                    |
| `mode`                                          | 0 to 3          | FM, LSB, USB, AM (the codes of [`mem.txt`](#record-fields))                                                                                                                      |
| `battery`                                       | 0 to 4          | Icon, Percent, Voltage, CpuTemp, Off. `battery 1` is percent, as in the devlog's example                                                                                         |
| `decoder`                                       | 0 to 8          | Off, Tone/BL, RTTY, RTTY45, RTTY75, Morse, Replay, WeFAX, SSTV                                                                                                                   |
| `automute`                                      | 0 to 7          | Off, Pop/TA, SNR, RSSI, Pop, News, Time, On: the number is the position in this list (read from the code on 2 December 2026)                                                     |
| `band`                                          | 0 to 20         | Index of the [BAND preset](#band-codes); this page documents 0 to 19, the code accepts one more: 20 is the record named `292`, 9600 to 9700 kHz ([bands](./bands.md#presets))    |
| `store`                                         | 0 to 63         | By name and range the position of the Store menu, counted from 0 (inferred)                                                                                                      |
| `station`                                       | 0 to 529        | Index into the built-in station directory, the position of the Station menu; the directory has 529 entries, so 528 is its last. The radio replaces the value at start, see below |
| `volume`                                        | 0 to 63         | The serial command `V` takes 0 to 62                                                                                                                                             |
| `softmute`                                      | 0 to 32         |                                                                                                                                                                                  |
| `bfo`                                           | -14000 to 14000 |                                                                                                                                                                                  |
| `backlight`                                     | 1 to 99         |                                                                                                                                                                                  |
| `tint`                                          | 0 to 65535      | A 16-bit colour value                                                                                                                                                            |
| `inverse`, `greyscale`, `seek`, `play`, `noise` | 0 or 1          | `seek`, `play` and `noise` are inverted in the export, see below. `noise` is the decoder's noise threshold (Backlight 68 + Freeze), read                                         |
| `detect`                                        | 1000 or 880     | The decoder tone in Hz (Backlight 64 + Freeze), read; only these two values; not documented by the author                                                                        |
| `home`                                          | text            | Everything after `home ` is kept                                                                                                                                                 |
| `slow`                                          | 1               | Only the value 1 does something (it switches to the slow speed); any other value is ignored                                                                                      |

The bandwidth and step numbers are positions in the tables as the menus list them, not the codes the firmware hands to the receiver chip. The tables are on [Inside the firmware image](./firmware-image.md#bandwidth-steps). An export from a V4 unit held `stepFM 1`, which is the 100 kHz step by that table: the file holds the position.

**Replaced by the radio at start (read).** `station` (reset in the start-up code) and `bandwidthFM`, `bandwidthAM` and `bandwidthSSB` (the radio uses the stored value of each band) are read, but replaced afterwards, so they have no lasting effect. The step key of the starting mode is replaced too: when the radio starts in FM, `stepAM` is replaced as well. A whole export used as `setting.txt` therefore does not force the bandwidths. Not checked on a radio.

**The export writes `seek`, `play` and `noise` inverted (read, from the assembly; not checked on a radio).** In `settings.txt` a flag of 0 is written as `1`, while `setting.txt` reads the number as it is. Do not copy these three lines from an export into `setting.txt` unchanged.

**Four keys are export only.** The import has no branch for `frequency`, `agcFM`, `agcAM` and `agcSSB`. They appear in the export `settings.txt` and are ignored in `setting.txt`. A whole export renamed to `setting.txt` therefore does not force the frequency, but it does force band, mode, volume, most steps and the rest at every start (read); the bandwidths and `station` are replaced by the radio, see above.

::: tip Checking it on your own build
Export settings, change **one** menu option on the radio, export again and compare the two files. This still works as a check of the table above on your own firmware, and it is the way to learn a value for a key that the table does not explain. Prefer a minimal `setting.txt` containing only intentional overrides.
:::

### Typical mistakes {#setting-mistakes}

- **Wrong name.** The import is `setting.txt` (no "s"); the export is `settings.txt`. A file with the wrong name is not read as an import. The first line must be `9997`.
- **Settings do not persist.** A `setting.txt` on the drive is applied at every start, so it overrides what you changed on the radio for the keys it lists. Remove those lines or the file.
- **Importing a whole export.** It forces band, mode, volume, most steps and the other keys at every boot. The frequency is not among them: the import ignores `frequency` and the three `agc` keys, and the radio replaces the bandwidths and `station` ([read](#setting-values)). `seek`, `play` and `noise` are written inverted in the export. Keep only the lines you intend.
- **Assuming a menu value equals the number in the file.** The number is the position in the menu's option list, counted from 0 (table [above](#setting-values)): `bandwidthAM 4` is 3.0 kHz, not 4.0. A value outside the range is dropped without a message. To check on your own build, change one menu option, export again and compare.
- **Tint without greyscale.** `tint` has an effect only together with `greyscale 1`.
- **`slow 1` and decoders.** Starting in SLOW disables the decoders.
- **Treating it as stable.** The devlog marks the settings feature as experimental.
- **A line that the radio runs as a command.** Sent with `copy`, a line that is only `erase`, `del`, `dir`, `user` or `ram`, or that starts with `show`, is run as a command and not stored (read; not tried on a radio). Keep such lines out of any file you send over serial.

Sources: [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [tint](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tint), [transmitter distance](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km), [slow/fast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast), [seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek), [softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute).

## etm.txt: scan export {#etm-txt}

**What it is for.** `etm.txt` is a report of the last ETM scan, kept on the PC because the ETM list itself disappears at power-off ([concepts](./concepts.md#etm)). **Do you need it?** No. **Smallest working example:** after a scan, set SoftMute to 1, set Backlight to 53 and hold the knob until Freeze appears; the file is on the drive afterwards.

Backlight 53 + Freeze creates or overwrites `etm.txt` from the current ETM list (since December 2025; before that only serially). It is a report, not an import. Lines are fixed-width: index, PI code, the RDS name, frequency and strength. The author's own logs fence the eight-character name with `+` signs (`01 D395 +WDR 5   +  8800  47`); some exports have no `+` (`01 D312 Bayern 2  8840  45`). A header date of `01.01.1970` means the clock was never set (see [the clock](#clock)). The full format, both variants and the author's sample logs are on the [scanning page](./scanning.md#etm-txt).

### Typical mistakes {#etm-mistakes}

- **Looking for an import.** There is none. To keep a hit, tune it and use Store, or enter it in `mem.txt`.
- **Exporting after power-off.** The ETM list is temporary. After a restart or reset it is empty until the next scan.
- **Nothing written.** With SoftMute 0 the gesture shows the file instead of writing it ([above](#terminal-view)).
- **Date 1970.** The clock was not set when the scan ran ([the clock](#clock)).
- **Missing RDS names.** A rapid scan often lacks them, even for strong stations.

## playlist.txt {#playlist-txt}

**What it is for.** `playlist.txt` tunes a stored memory at a given clock time, so the radio plays a chosen station without you touching the knob. **Do you need it?** No. **Smallest working example:** one line, time, memory slot, minutes. The devlog's own line plays memory 21 at 09:00 local time for one hour and then mutes.

```text
09:00 21 60
```

![Menu icon: three horizontal lines, the lowest with a play triangle](./img/miniv3playlist.jpg)

_The playlist symbol (queue with play arrow). Image: H. J. Berndt._

The script `playlist.txt` plays a memory slot at a given clock time, so the radio tunes certain stations at certain times without touching the knob. Typical use: listen to broadcasts in one language on different transmitters through the day. Plain text, one line per scheduled playback: time in local HH:MM, memory slot, duration in minutes, separated by spaces. No numeric magic header is documented.

```text
19:00 01 30
20:00 22 30
```

Example only: slots must exist, and these times are not a researched broadcast timetable. This plays memory 01 at 19:00 for 30 minutes, then 22 at 20:00 for 30 minutes. The devlog's own example, `09:00 21 60`, plays the station stored in Mem21 at 09:00 local time for one hour and then mutes.

- A `playlist.txt` on the drive at power-on activates the list; it is checked once a minute.
- The duration stays valid even if you tune manually, so the radio still mutes itself when it expires. It does not necessarily power off.
- The playlist lives **only on the drive**, not in RAM. It can be created with a terminal program using the serial `copy` command ([Remote control](./remote-control.md#serial-files)).
- Backlight 55 + Freeze: with SoftMute 0 the list is shown in the terminal; with SoftMute not 0 it toggles between active and inactive (see the [table above](#terminal-view)).
- Remove the file and restart if you do not want it.
- Synchronise the clock via RDS first, since the playlist uses local time.

### Typical mistakes {#playlist-mistakes}

- **Empty slot.** The slot must hold a memory ([`mem.txt`](#mem-txt), or Store).
- **Clock not set.** The list runs on the clock and needs local time. A manual NumPad time counts as local and UTC at once, so prefer RDS ([clock](#clock)).
- **Expecting power-off.** When the duration ends the radio mutes; it does not necessarily switch off.
- **Forgetting the file.** It is activated at power-on. Remove the file and restart if you do not want it, or toggle it with Backlight 55 + Freeze (SoftMute not 0).

Source: [devlog #playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist). The devlog gives no date for the playlist; it stands between the March 2026 sections.

## eibi.txt and README.txt {#eibi}

**What it is for.** EiBi is a public schedule of shortwave and mediumwave broadcasts, compiled by Eike Bierwirth: for each frequency it lists when a station broadcasts, in which language and towards which region (see [Sources](/guide/sources) and [reading a schedule](/guide/radio-basics#reading-a-schedule)). The times in it are **UTC** (Coordinated Universal Time, one clock for the whole world, see [Time](/guide/radio-basics#time); Germany is one hour ahead in winter and two in summer), so a line means the same everywhere ([concepts](./concepts.md#eibi)). With `eibi.txt` on the drive the radio looks up the frequency you are tuned to and shows the matching line under the station name. **Do you need it?** No. Without it the firmware works as before. **Smallest working example:** copy the original, frequency-sorted `eibi.txt` into the drive root and restart; add `README.txt` for transmitter site and distance.

The firmware supports the [EiBi frequency list](http://www.eibispace.de/) directly from the flash drive through `eibi.txt` (December 2025, updated July 2026; [devlog #eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi)). After a frequency change, a search through the list of about 10,000 entries starts automatically after a short time and shows matching station information below the classic station name. Without an `eibi.txt` on the drive the firmware works as before.

### Download the right files {#eibi-download}

- [eibi.txt](http://www.eibispace.de/dx/eibi.txt): frequency-sorted schedule, keep the original filename.
- [README.TXT](http://www.eibispace.de/dx/README.TXT): save as `README.txt`, exactly as specified by Berndt. Contains code definitions and transmitter locations.
- [EiBi homepage](http://www.eibispace.de/): current season, archive and alternative CSV formats.

Place both original text files in the root of the radio drive and reboot. While the radio is in drive mode, a right click on the two links with "Save link as..." saves them straight onto the radio drive. `bc-b26.txt` is the time-sorted version, whereas the firmware specifies the frequency-sorted `eibi.txt`. Do not substitute the semicolon-delimited CSV, `user.txt` or a time-sorted export. For app development the CSV may be more convenient, but it is not the documented firmware lookup format.

![eibi.txt open in a Windows text editor, header "BC B25 - The comprehensive shortwave broadcasting schedule", frequency version, valid October 26 2025 to March 29 2026](./img/miniv3eibi.png)

_The frequency-sorted `eibi.txt` in a plain-text editor (winter 2025/26 edition). Image: H. J. Berndt._

::: warning Check the file is complete
A truncated `eibi.txt` (for example one cut off at exactly 4096 bytes, ending below shortwave) cannot support most lookups. Verify the file on the device is complete. The validity dates printed in the file are the season it covers, not an assertion that no later updates exist.
:::

::: tip The README.txt name is reserved
On the radio, `README.txt` is the EiBi transmitter-code file. Do not copy any other documentation to the radio under that name.
:::

### Reading a schedule line {#eibi-line}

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

### Behaviour on the radio {#eibi-behaviour}

![Radio screen on 6160 kHz AM showing SWRadioGold with an EiBi line giving 0800-1600 Mo-Fr D and Shortwave Radio Gold under the station name](./img/miniv3hardcopy2.png)

_An EiBi match shown below the station name (hardcopy of the display, 12 Dec 2025). Image: H. J. Berndt._

- **Present at start.** `eibi.txt` has to be on the drive when the radio starts.
- **Clock.** With RDS clock sync, the firmware uses the UTC times in the list. Without it, the first frequency entry is displayed by default. A manual NumPad time counts as synchronised, but treats UTC and local time as the same (see [the clock](#clock)).
- **No target region.** The firmware does **not** filter by target region. A schedule match may be from the wrong region or an entirely different broadcaster sharing the frequency. The remedy is to edit the text file at the relevant place ([below](#eibi-edit)).
- **Two independent lists.** The EiBi schedule (`eibi.txt`) and the station directory (yellow markers on the scale, `user.txt`) have separate sources and functions.
- **Site codes.** The abbreviation of the transmitter site from the list is shown above the frequency. Using it is optional (needs `README.txt`).
- **Search speed.** The old linear search started at the top of the list and stopped at the first match, so high frequencies took longer. July 2026 replaced it: results across the whole spectrum within a few milliseconds, provided the file system on the drive is completely error-free ([devlog #drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive)). Southern-hemisphere coordinates were fixed at the same time.
- **EiBi-Fast (February 2026, experimental, removed July 2026).** The firmware kept the last search results in a short-term memory, so repeated lookups of still-valid entries appeared instantly. The faster July search made it unnecessary ([devlog #eibifast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibifast)).
- **Core 2.** After first tests the search runs on the second core, so the reception display keeps updating while the list is searched.
- This firmware version uses the **Fast-Tune** extension by default; the long-press menu switches back to the earlier standard tuning (see [Controls](./controls.md)).

### Editing eibi.txt on the drive {#eibi-edit}

Open and save the file **directly on the radio drive** in a plain-text editor. Saving a copy elsewhere and overwriting the original can cause problems ([devlog #eibi2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2)). Preserve the fixed-width formatting, the sort order and the complete contents.

1. Start the radio with the knob pressed. The contents of the internal drive appear on the computer.
2. Open `eibi.txt` from the radio drive in a plain text editor. Do not copy it or edit it elsewhere.
3. Make the changes and save at once (Ctrl+S). Wait a few seconds for the save to finish.
4. To renew the whole list: open the [eibi.txt](http://www.eibispace.de/dx/eibi.txt) link in a browser, press Ctrl+A and Ctrl+C. In the editor press Ctrl+A, then Ctrl+V, which replaces the old list with the clipboard content.
5. Close the editor.
6. Close the file manager window showing the drive.
7. Eject the USB drive safely.
8. Restart the radio.

Back up first, and on a Mac make sure the old file is not left in the [Trash](#drive-full). Changing `eibi.txt` often means many flash writes (see the [flash warning](#drive)). To pause the lookup temporarily, the serial command `rename eibi.txt eibi.tmp` works ([Remote control](./remote-control.md#serial-files)).

### Transmitter site and distance {#eibi-distance}

The EiBi site provides `README.TXT` with transmitter-site information. With it the firmware can usually show the site in plain text, and it recognises some relay transmissions. If the receiver position is known, it computes the distance to the transmitter and shows it at the top of the screen in kilometres (orange if the clock is not synchronised) ([devlog #transmitter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#transmitter), [#km](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km), February 2026, updated July 2026, experimental).

Required on the drive, with exactly this spelling: `eibi.txt` and `README.txt`. After you tune a new frequency, a search (SEARCH) of `eibi.txt` starts after a while; then the transmitter site and the computed distance appear. The distance is a geometric great-circle figure, not predicted reception coverage. The clock can be set by hand through the NumPad when RDS is not available, to get correct schedule results.

![A distance calculator map showing a great-circle line from Duesseldorf to Miami, FL, with 7,601.06 km](./img/miniv3TX.jpg)

_The author checks a distance with an online distance calculator (Duesseldorf to Miami, 7,601.06 km). Image: H. J. Berndt._

![Radio display tuned to 15770 kHz, WRMI Miami, with Okeechobee FL (WYFR) above the frequency and 7492 km at the top](./img/miniv3TXfl.jpg)

_Test display: transmitter site "Okeechobee, FL (WYFR)" and 7492 km. For the test the author set the clock to 6.00 at midday. Image: H. J. Berndt._

A second check used Mahajanga on 13670 kHz:

![Distance tool web page showing 8,467.15 km between Duesseldorf and Mahajanga on a world map](./img/miniv3TXmdg.jpg)

_Reference distance from a web tool ([luftlinie.org](https://www.luftlinie.org/Düsseldorf,Nordrhein-Westfalen,DEU/Mahajanga,Mahajanga-I,Boeny,MDG)). Image: H. J. Berndt._

![Radio screen on 13670 kHz AM with Christian, Mahajanga (WCBC), 8291 km and manual date 01.01.1970](./img/miniv3RXmdg.jpg)

_Test made at midday with the clock set by hand to 18:01 (the red clock and 01.01.1970 show a manual time): transmitter site Mahajanga (WCBC) and distance 8291 km. Image: H. J. Berndt._

The web tool gives 8,467.15 km and the radio 8291 km. The devlog does not explain the difference; the two positions probably differ. Likewise the 7,601.06 km map figure (Duesseldorf to Miami) and the radio's 7492 km (Okeechobee site) are not a contradiction, since the site and origin differ.

The July 2026 southern-hemisphere check is Charleville, Queensland, with 15,638.89 km according to the internet. The author cannot verify other home coordinates in his personal firmware without a flight and several days of accommodation.

#### Your own location {#eibi-home}

Put an entry `home` in `setting.txt` ([format](#setting-txt)). A `settings.txt` export then contains that coordinate. You can copy the coordinates straight from a maps service:

```text
9997
battery 1
home 48.137200, 11.575600
```

The example uses approximate Munich city-centre coordinates; the author's devlog shows his own position, which is not repeated here. Other coordinate formats the firmware recognises are listed in the EiBi `README.txt`, section "IV) Transmitter site codes". Southern-hemisphere coordinates are handled correctly since July 2026.

### Typical mistakes with EiBi {#eibi-mistakes}

- **Wrong file.** The firmware wants the frequency-sorted `eibi.txt`. The time-sorted `bc-b26.txt`, the semicolon-delimited CSV or `user.txt` do not work as lookup file.
- **Wrong name for the site codes.** The EiBi `README.TXT` must be saved as `README.txt`. No other file may use that name.
- **Truncated file.** A file cut off partway (for example at 4096 bytes) supports few lookups. Check that it is complete.
- **File not on the drive at start.** `eibi.txt` has to be there when the radio starts.
- **Wrong result.** The firmware does not filter by target region, so a match can be another broadcaster on a shared frequency. Check the audio and the target region, or edit the file at that place.
- **No clock.** Without a synchronised clock the first entry for the frequency is shown. Set the time by RDS or the NumPad ([clock](#clock)).
- **Editing a copy.** Edit `eibi.txt` directly on the radio drive and keep the fixed-width layout, the sort order and the complete contents.
- **No transmitter distance.** Check the exact spelling of `eibi.txt` and `README.txt`, a `home` entry in [`setting.txt`](#eibi-home) and the site code in the EiBi line.

### Correct the clock before logging {#clock}

An ETM export headed `ETM at 01.01.1970 - 00:02 Local` indicates an unset clock at the time of the scan.

Tune a strong FM station that transmits RDS clock time. Wait at least until the next full minute, and try another station if time does not appear. Verify both local time and UTC on screen: the red local clock is at the top right and the UTC time sits beside the frequency ([where UTC is shown](./controls.md#time-shown)). RDS is preferable where it supplies the local offset. Not every station provides clock time.

**UTC or local time: what to enter by hand.** A manual entry is not tagged. The devlog says the firmware "does not distinguish between world time and local time" ("Es wird nicht zwischen Welt- und Lokalzeit unterschieden") and shows the same value as local time and as UTC ("UTC=Local, da manuelle Eingabe"). The features then read that one value differently ([UTC](/guide/radio-basics#time) is the world time that schedules use):

| Feature      | What the devlog says                                                                                                                                                                                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EiBi lookup  | With RDS time sync "the UTC times in the list are taken into account" ("Mit aktiver Zeitsynchronisation über RDS werden die in der Liste hinterlegten UTC-Angaben berücksichtigt", [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi)). With a manual time, nothing more is documented. |
| IBP beacons  | The firmware works out the active beacon "from the UTC time and the band" ("anhand der UTC-Zeit und des Bandes", [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp)).                                                                                                                     |
| Playlist     | The devlog example plays "at 9:00 local time" ("um 9:00 Ortszeit", [#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist)).                                                                                                                                                         |
| Band monitor | With a time synchronised by RDS, times count as local time ("Bei ... via RDS synchronisierten Zeit gelten Zeitangaben in Ortszeit", [#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor)).                                                                                          |

Recommendation (inferred, the devlog gives none): if you use the EiBi line or IBP, enter **UTC**. A playlist then runs on UTC too, so write its times shifted by your offset. If you use only the playlist and the monitor, enter local time. One manual value cannot serve both. RDS avoids the problem where it supplies the offset.

#### Manual time and date via NumPad (February 2026, experimental) {#clock-numpad}

If the time cannot be synchronised by RDS, enter it by hand. EiBi data then become fully usable, and the band monitor shows the time ([devlog #time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time)). The numbered steps (menu TUNE, hold the click just over 350 ms, type, Enter) are in [Controls](./controls.md#time-date); the list of what needs the clock is in [What needs the clock](./controls.md#clock-needs). Examples shown in grey below the input field are `11.55` and `21.02.1989`. For serial control the documented examples are `T12.45.23` and `D21.04.2026`. Whether your build has this feature depends on its date ([how the builds were read](./bands.md#method), [check which build you have](./check-on-your-radio.md#check-build)).

- The firmware does not distinguish between world time (UTC) and local time.
- Entering `11.55` sets five to twelve; the radio then counts as synchronised. The devlog's examples use the form `HH.MM`; whether a 24-hour entry such as `21.30` works is not documented. The devlog says "Uhrzeit und/oder Datum" (time and/or date), so time and date can each be entered on their own.
- Afterwards a red clock and an equal UTC value appear, with the start date of the Unix epoch (01.01.1970). This is success, not an error: the radio now counts as synchronised. The devlog says red "because of the holiday" and UTC equal to local because the entry was manual ("Rot, wegen des Feiertags und UTC=Local, da manuelle Eingabe"). "Holiday" is not explained further; the firmware shows the time in red on Sundays and public holidays, and 01.01. is a public holiday, so the red is probably that mark (inferred).
- The date matters less for the extra functions. It can be set the same way in the central European format, for example `21.02.1989`.

::: warning Manual time sets UTC equal to local
This can produce a one- or two-hour error in EiBi or IBP interpretation if you enter local time (see UTC or local time above). Verify the time shown before using schedules. The playlist uses local time, so prefer RDS for both purposes.
:::

## Display and mode flag files {#flag-files}

<span id="flags"></span>

**What they are for.** A flag file switches a display or serial behaviour on by being there: greyscale or inverse colours, an upside-down display, quieter serial output, automatic BLE. **Do you need one?** No. **Smallest working example:** create an empty file named `greyscale` in the drive root and restart.

Empty files in the drive root, with no extension. The exact name matters; with a different name the mode is not activated. Remove the file to switch the mode off again.

| File        | Effect                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------ |
| `greyscale` | Starts the display in greyscale / black-and-white mode ("Schuurmans greyscale" in the devlog, December 2025)       |
| `inverse`   | Inverted display; takes effect together with `greyscale`                                                           |
| `rotate`    | Display upside down so the knob sits on the left (for left-handers, and "guests from Australia")                   |
| `noserial`  | Suppresses many unsolicited serial outputs; strongly recommended with BLE                                          |
| `ble`       | Auto-activates BLE about 30 seconds after startup if the knob has not been moved in between (BLE test builds only) |

To enable greyscale: open the flash drive, create an empty file named `greyscale` and restart; the firmware finds it and starts in greyscale. A file `inverse` alongside gives the inverted version.

The `ble` file was added because the knob's rotary encoder (the hardware part) failed repeatedly. In one case on a freshly flashed build with very little RAM, BLE could no longer be activated, even after several attempts, until the files `noserial` and `ble` were on the drive (tested on an AMNVOLT V3 with a defective encoder). See [Remote control](./remote-control.md#ble) for the BLE build.

### Typical mistakes {#flag-mistakes}

- **A file extension.** `greyscale.txt` is not `greyscale`. On a PC that hides file extensions, check that no `.txt` was added (general computer knowledge, not from the devlog).
- **Wrong spelling.** The devlog says the file must be named exactly `greyscale`, otherwise the mode is not activated. The same holds for the other flag names.
- **Switching it off.** Delete the file and restart.
- **`inverse` alone.** The devlog describes it as an addition to `greyscale`. Create both files.
- **`ble` on a normal build.** It is meant for the BLE test builds only.

### Greyscale, tint and Slow/Fast {#greyscale}

Tint can be configured in `setting.txt` (see the [keys table](#setting-keys)) or via Backlight 60/61/62 + Freeze. These change appearance, not reception. The Backlight functions, the tint colour range and the on-screen examples are described in [Controls](./controls.md).

#### Tint {#tint}

Tint colours the greyscale display with a 16-bit colour value (about 60,000 shades together with inverse) and works only while greyscale is active. Backlight 62 + Freeze toggles black-and-white versus colour mode, 60 + Freeze sets the tint through the AM frequency (150 to 30,000) and 61 + Freeze toggles inverse. Tint, inverse and greyscale are part of the `settings.txt` export and the `setting.txt` import. The author calls it a toy (December 2025, experimental).

#### Slow/Fast power mode {#slow-fast}

Backlight 44 + Freeze toggles reduced CPU speed (February 2026, experimental): normal after power-on, SLOW with reduced clock, FAST which resets SLOW. While SLOW is active the `settings.txt` export contains `slow 1`, and a `setting.txt` with `slow 1` starts the radio in SLOW from the beginning. Decoders only work in the classic state, after a normal power-on without `slow 1`.

The author's measurement (AMNVOLT unit, wording "AMNVOLT Rot" is not explained; 6000 kHz AM, volume 46, Backlight 50, no antenna so only noise, battery first charged and discharged to 3.9 V): the battery fell from 3.90 V to 3.85 V in 13:10 min in normal mode and in 21:25 min in SLOW, about 62 percent longer. Mute (amplifier off) and a lower brightness can improve it further. This is one measurement on one unit, not a universal battery runtime figure. Use the sleep timer for ordinary unattended shutoff.

## hardcopy: screenshot file {#hardcopy}

**What it is for.** A picture of the radio's screen as a bitmap on the drive. **Do you need it?** No. **Smallest working example:** Backlight 50, then hold the knob until Freeze appears; look for the `.bmp` in the drive root.

Experimental. Depending on the display or radio version, Backlight 50 and a Freeze long press save the current screen as a bitmap on the flash drive. It is the secondary screen. The author made it work on his V1 to V3 radios. Some units occasionally produce shifted lines in the upper part of the picture or other faults; formatting the drive can help ([devlog #format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format)). Typical mistake: expecting a file on every radio. It depends on the display or radio version, and the author tested V1 to V3 only; for a V4 nothing is documented (the author has no V4; [check it on your radio](./check-on-your-radio.md#check-screenshot)). Use is explicitly at your own risk. The file is a `.bmp` in the drive root (see the name note under the [overview](#overview)). The same image can be pulled over serial with the command `1` (320x170 pixels, two bytes per pixel, 163,254 bytes including the header); see [Remote control](./remote-control.md) for the CoolTerm steps.

## logfile.txt: replay messages {#logfile}

**What it is for.** A permanent copy of the ring buffer (decoded RTTY messages, EiBi hits in AM, RDS texts in FM), which is otherwise only in RAM. **Do you need it?** No. **Smallest working example:** Backlight 66, then hold the knob until Freeze appears. Typical mistake: exporting repeatedly, which uses up flash write cycles.

Experimental. Decoded RTTY messages are kept only in RAM while decoding. A file `logfile.txt` stores them permanently; create it with Backlight 66 and a Freeze long press. Mind the limited flash write cycles. Alternatives: Replay shows the messages on screen, and the serial command `log` exports them ([devlog #logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile), [#replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay)). Since March 2026 the ring buffer also holds EiBi hits (AM) and RDS texts (FM); the sample lines and the line layout are on the [scanning page](./scanning.md#log).

## Sources {#sources}

Devlog sections ([devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html)): [#drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format), [#capture](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#capture), [#settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [#softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station), [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [#time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time), [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist), [#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [#logfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile), [#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download).

Pages here: [Concepts](./concepts.md), [Controls](./controls.md), [Scanning](./scanning.md), [Remote control](./remote-control.md), [Inside the firmware image](./firmware-image.md#files) (file names read from the images), [Flashing](./flashing.md), [Troubleshooting](./troubleshooting.md). Wellenplan's own exporters: `src/`.
