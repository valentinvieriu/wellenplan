# Inside the firmware image

The author publishes the firmware only as compiled images. This page lists what can be read out of those images without running or disassembling any code: text strings, pointer tables and tables of numbers. It is a cross-check for the other pages, not a replacement for the [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). Each section says whether the content was read directly or inferred.

The band and label tables have their own page, [Bands and presets](./bands.md).

## In short {#short}

A firmware image is the file that gets flashed into the radio. Besides program code it holds plain text (menu names, file names) and tables of numbers (band limits, step sizes, built-in lists such as the station directory). A script in this repository reads those texts and tables out of two builds without running anything, and this page reports what it found, with a tag saying how sure each reading is.

**Most owners never need this page.** It exists to cross-check the other pages against the firmware and to help whoever maintains this site after a new build ([Maintenance](/project/maintenance#firmware)). Read it if you doubt a statement elsewhere, or if you want to see exactly where a number such as a band limit comes from. Most readers who do come for:

- [telling two builds apart](#builds) and what a user can notice between them,
- [which parts of the flash an update overwrites](#flash-layout),
- [the menu names as stored](#menu), which differ slightly from the names in the devlog,
- [the setting keys](#files) of `setting.txt` and `settings.txt`,
- [the built-in lists](#lists): SSB frequencies, NCDXF beacons, CB channels and the [station directory](./concepts.md#stations).

## What this page is {#about}

The images (the `.bin` files that get flashed, see [Flashing](./flashing.md)) come from the zips linked in the devlog [download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download) (for example `targetTinySA.zip` and `targetSEEK.zip`). The tables compare two builds downloaded on 28 November 2026, the November 2026 build (`targetRemoteNoBLE.bin`) and the February 2026 build (`targetSEEK.bin`). Sizes and hashes are on [Bands and presets](./bands.md#method). The separate [flash layout check](#flash-layout) also covers the November BLE build.

The repository contains a research script that does the reading. Download an image yourself (the script never touches the network), then run:

```sh
vp run firmware -- path/to/targetX.zip
vp run firmware -- path/to/targetX.zip --json
vp run firmware -- path/to/targetX.zip --out data/raw/firmware
vp run firmware -- path/to/new.bin --compare path/to/old.bin
```

It accepts a `.bin` or a `.zip`. Without options it prints a text report; `--json` prints the same data as JSON, `--out` writes both files to a directory, `--strings` adds the raw string list and `--compare` shows what differs between two builds. Every section of the report is tagged:

- **read:** the bytes say it directly.
- **inferred:** deduced from adjacency, sizes or the shape of the labels; plausible but not proven.
- **uncertain:** a candidate only.

The same tags are used here. Limits:

- Only constants and text are visible to the script. Anything that lives in code is not: the serial command characters and global defaults such as start-up volume or backlight. The serial commands, the routines that read `setting.txt` and `user.txt`, and the use of the option and step tables were later read from the code itself, by hand with a disassembler; that is reported on [Remote control](./remote-control.md#firmware) and [Files and formats](./files.md#setting-values), and where it settles a point on this page the text says so.
- The author has not confirmed any of this and nothing was checked on a physical radio. Another build may differ.
- The script finds tables by content, not at fixed offsets, so a new build may still parse. A section that is missing in the report means the table was not found, not that it is gone.

## Telling builds apart {#builds}

The images carry no version number. Each one contains a date-shaped string next to the `----- DUALCORE ----` banner: `Nov 19 2026` in the November build and `Feb 21 2026` in the February build. That this is the compile date is inferred. A separate `Jun 12 2023` belongs to the Arduino core the firmware was built with and says nothing about the radio firmware.

Differences between the two builds that a user can notice:

| Item                           | February 2026 build | November 2026 build    |
| ------------------------------ | ------------------- | ---------------------- |
| All-band preset name           | `ALL`               | `SW`                   |
| Menu item 6                    | `AGC/Att`           | `Gain/AGC`             |
| Decoder options                | no WeFAX, no SSTV   | WeFAX and SSTV present |
| NCDXF beacon list              | not found           | present (18 entries)   |
| `/eibi.idx`, `/eibi.chk` names | not present         | present                |
| Setting keys `noise`, `detect` | not present         | present                |
| Setting key `play`             | not present         | present                |
| Built-in station directory     | 445 entries         | 529 entries            |
| Built-in SSB frequency list    | 30 entries          | 35 entries             |

All other band numbers are identical, see [Bands and presets](./bands.md#presets).

## What an update overwrites {#flash-layout}

**Read from the images, 22 December 2026.** To check the [Web Flasher's description of the layout](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#image-layout), we read the partition table at `0x8000` and compared each region with the bytes in the file. The two builds above and [Berndt's BLE build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) (`targetBLEtest.bin`, 19 November 2026, 1,014,800 bytes) agree. Both November binaries match the SHA-256 values in the [flasher catalogue](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#releases).

| Region                                          | Address range on the chip | What the three images contain at that address     |
| ----------------------------------------------- | ------------------------- | ------------------------------------------------- |
| Non-volatile storage (`nvs`, 20 KiB)            | `0x9000`–`0xDFFF`         | All 20,480 bytes are `0xFF`, the erased value.    |
| USB drive (`ffat`, 1,408 KiB before formatting) | `0x290000`–`0x3EFFFF`     | No bytes. All three files end before this region. |

**Effect on an update.** [Espressif's flasher erases the sectors it writes](https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html#erasing-flash-before-write). Writing any of these complete images at `0x0` therefore clears NVS even with **Erase all** off. A 2 MiB backup starting at zero ends at `0x1FFFFF`, short of the USB drive.

Berndt calls the memory slots [EEPROM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store). The [EEPROM library in his ESP32 core version](https://github.com/espressif/arduino-esp32/blob/2.0.11/libraries/EEPROM/src/EEPROM.cpp) stores those values in NVS. This agrees with the [Web Flasher's warning about settings and memories](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#what-is-erased). We checked the files without flashing a radio. See [what to back up](./flashing.md#what-changes).

## Menu strings {#menu}

The 22 menu names are stored as one run of pointers (a list of addresses, each pointing at a text) that starts at `VOLUME`. Reading the run is **inferred** (it is anchored on that name); the strings themselves are read. In order:

| #   | Stored string                           | #   | Stored string |
| --- | --------------------------------------- | --- | ------------- |
| 1   | VOLUME                                  | 12  | Backlight     |
| 2   | Step                                    | 13  | Timer         |
| 3   | Mode                                    | 14  | Battery       |
| 4   | Bfo                                     | 15  | AutoMute      |
| 5   | Bandwidth                               | 16  | Info          |
| 6   | Gain/AGC (November), AGC/Att (February) | 17  | Store         |
| 7   | SoftMute                                | 18  | Recall        |
| 8   | Seek Up                                 | 19  | = TUNE =      |
| 9   | Seek Dn                                 | 20  | Decoder       |
| 10  | BAND                                    | 21  | Station       |
| 11  | Mute                                    | 22  | - ETM -       |

[Controls](./controls.md#menu) uses the names from the devlog (SeekUp, SeekDn, TUNE, ETM, Classic/Info). The on-screen strings differ slightly, as above.

Next to the menu the image holds the option values as one pointer run (26 strings in November, 24 in February). The menus draw their options from separate pointer tables inside that run (read, from the code of the November build), so the run can be split where each table starts:

- AutoMute: `Off, Pop/TA, SNR, RSSI, Pop, News, Time, On` (8 strings), see [AutoMute](./controls.md#automute). That the number in `setting.txt` is the position in this order is inferred.
- Decoder: `Off, Tone/BL, RTTY, RTTY45, RTTY75, Morse, Replay, WeFAX, SSTV` (9 strings). The February build has the same list without `WeFAX` and `SSTV`.
- Battery: `Icon, Percent, Voltage, CpuTemp, Off` (5 strings). The `Off` after `CpuTemp` is Battery's fifth option.
- Mode: `FM, LSB, USB, AM`, without an `Off`. The order agrees with the mode codes in [`mem.txt`](./files.md#mem-txt) (0 FM, 1 LSB, 2 USB, 3 AM).

An earlier version of this page split the run before each `Off`. That gave Battery four options and put Battery's last `Off` at the start of the Mode list; the code settles it as above.

The image also holds the 31 RDS programme type names (News, Current Affairs, Information, Sport and so on) just before the menu, **inferred** from position.

## Bandwidth and step tables {#bandwidth-steps}

Each BAND record carries a step index and a bandwidth index, see [Bands and presets](./bands.md#method). Three bandwidth tables are stored as value and label pairs. The labels are as read. That the tables serve FM, AM and SSB follows from the menu code (read, November build); the unit, kHz, is not stored.

The first field of each pair is the code that is handed to the receiver chip. The menus and the `bandwidth` keys of [`setting.txt`](./files.md#setting-values) use the **position** in the table, counted from 0. Position order, with the chip code in brackets:

| Table | Position order, label (chip code)                             |
| ----- | ------------------------------------------------------------- |
| FM    | AUT (0), 110 (1), 84 (2), 60 (3), 40 (4)                      |
| AM    | 1.0 (4), 1.8 (5), 2.0 (3), 2.5 (6), 3.0 (2), 4.0 (1), 6.0 (0) |
| SSB   | 0.5 (4), 1.0 (5), 1.2 (0), 2.2 (1), 3.0 (2), 4.0 (3)          |

An earlier version of this page read the first field as the index. That was wrong. Every AM and SSB band record has bandwidth index 4: as a position that is 3.0 kHz in the AM table and 3.0 kHz in the SSB table, not 1.0 and 0.5. The FM record has index 0, which is `AUT`. Whether the band records hold a position or a chip code is not shown by the table itself; the positions agree with the reading of the menu code.

The step values are stored as one run of 22 value and label pairs, listed here as read (the quote marks are part of some labels in the image). The code that handles the step command settles which group belongs to which mode (read):

| Mode | Entries | Steps                                                                                |
| ---- | ------- | ------------------------------------------------------------------------------------ |
| FM   | 6       | 50, 100, 200, 500, 1000, 10 kHz (stored as 5, 10, 20, 50, 100, 1 in units of 10 kHz) |
| AM   | 7       | 1, 5, 9, 10, 50, 100, 1000 kHz                                                       |
| SSB  | 9       | 0.5, 1, 5, 9, 10 kHz, then 0.01, 0.025, 0.05, 0.1 kHz (the last four stored in Hz)   |

Stored as read: `500:0.5, 1000:1, 5000:5, 9000:9, 10000:10` | `10:0.01, 25:.025, 50:0.05, 100:0.1` | `1:1, 5:5, 9:9, 10:10, 50:50, 100:100, 1000:1000` | `5:50, 10:100, 20:200, 50:500, 100:1000` | `1:10`

The BAND records use step index 0 for MW1, 2 for MW2 and 1 for the rest. With the tables above, index 1 is 5 kHz in AM bands and 100 kHz in FM. That the records hold positions is inferred, as for the bandwidths. For the documented step behaviour see [Controls](./controls.md#ssb-tuning).

## Files, formats and setting keys {#files}

File names appear as strings in the image. The formats and keys listed under a name are the strings stored next to it. The grouping is by adjacency, so it is **inferred**; the strings are read. Explanations of the files are in [Files and formats](./files.md#overview).

| Name in the image                                                        | Strings stored next to it                                                                                        |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| `/user.txt`                                                              | `9998` (February: next to `/stations.txt` instead), "no user stations", "Userdata found", "user stations ready." |
| `/stations.txt`                                                          | `%5d,%s` (frequency, name)                                                                                       |
| `/mem.txt`                                                               | none of its own                                                                                                  |
| `/memo.txt`                                                              | `9999`, `%02d,%05d,%d,%d,%d` (memory number, frequency, band, mode, BFO)                                         |
| `/setting.txt`                                                           | `9997`, "Setting found", then the key list below                                                                 |
| `/settings.txt`                                                          | the second key list below                                                                                        |
| `/etm.txt`                                                               | `ETM at %02d.%02d.%d - %02d:%02d Local` and the record format `%02d %04X %8s %5d %3d`                            |
| `/eibi.txt`, `/README.txt`, `/playlist.txt`, `/logfile.txt`, `/test.txt` | name only, or unrelated strings                                                                                  |
| `/eibi.idx`, `/eibi.chk`                                                 | November build only, name only                                                                                   |
| `/hardcopy.bmp`                                                          | name only                                                                                                        |

The field meanings given in brackets for `memo.txt` match the documented [record fields](./files.md#record-fields). The meaning of the five fields in the `etm.txt` record format is not stored; the first two look like a running number and a hexadecimal value (an RDS identifier on FM is plausible). The markers 9997, 9998 and 9999 sit next to the same files that [Magic headers](./files.md#magic-headers) lists.

The key lists are **read**; that they are the keys of `setting.txt` and `settings.txt` is **inferred** from the file name that precedes them. A key stored only as the tail of another string is not found by the scan, so the string lists may be incomplete: `inverse`, `greyscale` and `play` are missing from the import list in this way.

`setting.txt` (import). The routine that reads the file was read with a disassembler (November build), so this list is complete and in the order the routine tests the keys:

`menu`, `bandwidthSSB`, `bandwidthAM`, `bandwidthFM`, `stepFM`, `stepAM`, `stepSSB`, `mode`, `battery`, `decoder`, `automute`, `band`, `store`, `station`, `volume`, `softmute`, `bfo`, `backlight`, `tint`, `inverse`, `greyscale`, `home`, `slow`, `seek`, `play`, `noise`, `detect`

The accepted values of each key are in the table on [Files and formats](./files.md#setting-values). The February list found by the string scan is the same up to `seek`.

`settings.txt` (export), November build, in stored order (string scan):

`menu`, `bandwidthSSB`, `bandwidthAM`, `bandwidthFM`, `stepSSB`, `stepAM`, `stepFM`, `mode`, `battery`, `decoder`, `automute`, `band`, `store`, `station`, `volume`, `agcFM`, `agcAM`, `agcSSB`, `softmute`, `bfo`, `frequency`, `backlight`, `tint`, `inverse`, `greyscale`, `home`, `slow`, `seek`, `play`, `noise`, `detect`

The February list is the same up to `seek`. Four keys appear only in the export: `frequency`, `agcFM`, `agcAM` and `agcSSB`. The import routine has no branch for them (read), so a `setting.txt` that contains them ignores those lines. See [Documented setting keys](./files.md#setting-keys).

The image also holds the text of a few other fixed strings, among them the flag file names `/noserial` and `/rotate`, which are covered under [flag files](./files.md#flag-files).

## Built-in lists {#lists}

### SSB frequency list {#ssb-list}

A list of 35 records in the November build (30 in February), each a frequency in kHz, a mode code and a BFO offset in Hz. The record layout is **read**; that it is the list the radio offers under ETM SSB is **inferred**. The mode code is 2 on every record, which is USB in the mode order above (inferred). The last column is the frequency plus the BFO offset, in kHz. The first record, 150 kHz with an offset of -3780 Hz, gives 146.220 kHz, which matches the devlog's entry E01 (see [Decoders](./decoders.md)). In the February build the order differs and the entries marked in the last column differ; the other records are the same. Two cross-checks against the devlog. The WeFAX shortcut there turns the knob six times to the right after the ETM click and arrives at 3853.200 kHz ([devlog #wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax)); six steps up from record 1 is record 7 below, 3855 kHz with an offset of -1800 Hz, which gives exactly that. The DWD macro on [Remote control](./remote-control.md#dwd-macro) names 4581.820 kHz for the first step; record 2 gives 4581.85 kHz, 30 Hz higher. The devlog table may be rounded or from another build, and the cause is not established.

| #   | kHz   | Mode | BFO Hz | Result kHz | Note               |
| --- | ----- | ---- | ------ | ---------- | ------------------ |
| 1   | 150   | 2    | -3780  | 146.22     |                    |
| 2   | 4583  | 2    | -1150  | 4581.85    |                    |
| 3   | 7646  | 2    | -1150  | 7644.85    |                    |
| 4   | 10100 | 2    | -520   | 10099.5    | February BFO -350  |
| 5   | 11039 | 2    | -1150  | 11037.9    |                    |
| 6   | 14467 | 2    | -1070  | 14465.9    | not in February    |
| 7   | 3855  | 2    | -1800  | 3853.2     |                    |
| 8   | 7880  | 2    | -1800  | 7878.2     |                    |
| 9   | 13882 | 2    | -1300  | 13880.7    | not in February    |
| 10  | 2618  | 2    | -1320  | 2616.68    | not in February    |
| 11  | 4610  | 2    | -1850  | 4608.15    | February BFO -1800 |
| 12  | 8040  | 2    | -1800  | 8038.2     |                    |
| 13  | 11086 | 2    | -1300  | 11084.7    | not in February    |
| 14  | 3413  | 2    | 0      | 3413       |                    |
| 15  | 5505  | 2    | 0      | 5505       |                    |
| 16  | 8957  | 2    | 0      | 8957       |                    |
| 17  | 13264 | 2    | 0      | 13264      |                    |
| 18  | 5450  | 2    | 0      | 5450       |                    |
| 19  | 11253 | 2    | 0      | 11253      |                    |
| 20  | 4995  | 2    | 0      | 4995       |                    |
| 21  | 9995  | 2    | 0      | 9995       |                    |
| 22  | 14995 | 2    | 0      | 14995      |                    |
| 23  | 4625  | 2    | 0      | 4625       |                    |
| 24  | 14230 | 2    | 0      | 14230      |                    |
| 25  | 14233 | 2    | 0      | 14233      |                    |
| 26  | 3573  | 2    | 0      | 3573       |                    |
| 27  | 5357  | 2    | 0      | 5357       |                    |
| 28  | 7074  | 2    | 0      | 7074       |                    |
| 29  | 10136 | 2    | 0      | 10136      |                    |
| 30  | 14074 | 2    | 0      | 14074      |                    |
| 31  | 18100 | 2    | 0      | 18100      |                    |
| 32  | 21074 | 2    | 0      | 21074      |                    |
| 33  | 24915 | 2    | 0      | 24915      |                    |
| 34  | 28074 | 2    | 0      | 28074      |                    |
| 35  | 6825  | 2    | -1000  | 6824       | not in February    |

### NCDXF beacons {#beacons}

The November build contains 18 beacon entries, stored as one run of 36 text pointers: the first 18 are the places, the last 18 the call signs (two equal halves). This is **inferred** to be the NCDXF/IARU international beacon project list. The February build has no such list.

| Call sign | Place       | Call sign | Place        |
| --------- | ----------- | --------- | ------------ |
| 4U1UN     | New York    | JA2IGY    | Japan        |
| VE8AT     | Inuvik NT   | RR9O      | Siberia      |
| W6WX      | California  | VR2HK     | Hongkong     |
| KH6WO     | Hawai       | 4S7B      | Sri Lanka    |
| ZL6B      | New Zealand | ZS6DN     | South Africa |
| VK6RBP    | Australia   | 5Z4B      | Kenya        |
| 4X6TU     | Israel      | OH2B      | Finland      |
| CS3B      | Madeira     | LU4AA     | Argentina    |
| OA4B      | Peru        | YV5B      | Venezuela    |

Place names are as stored. The radio's IBP beacon function is described under [Scanning](./scanning.md#ibp).

### CB channels {#cb}

A run of 40 records pairs a frequency with a channel number. It spans 26965 to 27405 kHz in steps of 10 kHz, with the jumps of the usual CB channel plan: for example channel 3 is 26985 and channel 4 is 27005, and channel 23 (27255) comes before channels 24 (27235) and 25 (27245). The records are **read**; that they are the CB channels follows from the values and is **inferred** (the script tags it so).

### Station directory {#directory}

The built-in station directory is stored as `{kHz, name}` records, **inferred** from the shape. The count is 529 records in the November build (read: the routines that list the directory count to it; an earlier count by shape alone gave 489) and 445 by shape in the February build, which may be too low for the same reason (including 28074 kHz FT8 in both, and 28200 kHz IBP in November). Frequencies run from 147 kHz to 28200 kHz in November (28074 kHz in February). The first record is 147 kHz, Pinneberg, the longwave weather station. The entries differ between the two builds, so one is not simply a longer copy of the other. The directory is not reproduced here. To see the one on your radio, export `stations.txt` ([Files and formats](./files.md#overview)); the radio's Station menu most plausibly lists this table (inferred).

## Sources {#sources}

- Firmware images from the [devlog download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), read with `scripts/firmware-info.ts` in this repository.
- How the images were obtained and checked: [Sources](./sources.md#firmware-images).
