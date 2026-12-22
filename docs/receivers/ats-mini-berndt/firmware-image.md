# Inside the firmware image

## Check which build matches your radio {#short}

Look at **06** in the main menu, then open **10 BAND** and find the wide 145–30000 kHz preset. A radio showing **Gain/AGC** and **SW** matches the November 2026 examples in this handbook. If yours says **AGC/Att** and **ALL**, follow the February column below.

These clues narrow the possibilities. Other builds can share the names. The `400` at the start of a [serial status reply](./remote-control.md#status) is fixed text in the November image, so it can’t identify an exact release.

### February and November 2026 compared {#builds}

| Item                           | February 2026 build | November 2026 build    |
| ------------------------------ | ------------------- | ---------------------- |
| All-band preset name           | `ALL`               | `SW`                   |
| Menu item 6                    | `AGC/Att`           | `Gain/AGC`             |
| Decoder options                | no WeFAX, no SSTV   | WeFAX and SSTV present |
| NCDXF beacon list              | not found           | present (18 entries)   |
| `/eibi.idx`, `/eibi.chk` names | not present         | present                |
| Setting keys `noise`, `detect` | not present         | present                |
| Setting key `play`             | not present         | present                |
| Built-in station directory     | 445 identified      | 529 entries            |
| Built-in SSB frequency list    | 30 entries          | 35 entries             |

The two images agree on the [preset limits and band codes](./bands.md#presets). The presence of decoder options tells you what the firmware offers. [Check the audio connections](./decoders.md#hardware) before expecting those features to work on a V4.

If you have the actual file, compare its size and SHA-256 digest with the [recorded downloads](./bands.md#method). The text beside the `----- DUALCORE ----` banner reads `Feb 21 2026` or `Nov 19 2026`, probably the compile date. `Jun 12 2023` belongs to the underlying Arduino software.

Before installing a build, check [which parts of the flash it overwrites](#flash-layout). The storage comparison includes the November BLE build.

## How to read these tables {#about}

Berndt distributes compiled firmware. The tables here come from `targetSEEK.bin` and `targetRemoteNoBLE.bin`, downloaded on 28 November 2026. **Read** means a value appears in the image. **Inferred** means the layout or nearby labels suggest what it does. Berndt hasn’t confirmed these interpretations. Separate [checks of the November code](./remote-control.md#firmware) explain how the radio uses some tables.

For the method and confidence labels, see [Compare two image files](#compare). For operating instructions, use the [numbered menu](./controls.md#menu-numbered), [settings reference](./files.md#setting-values) or [SSB tuning procedure](./everyday-use.md#ssb). The [built-in frequencies](#ssb-list) below help if your dial differs from a worked example.

## What an update overwrites {#flash-layout}

**Read from the images, 22 December 2026.** To check the [Web Flasher's description of the layout](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#image-layout), we read the partition table at `0x8000` and compared each region with the bytes in the file. The two builds above and [Berndt's BLE build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) (`targetBLEtest.bin`, 19 November 2026, 1,014,800 bytes) agree. Both November binaries match the SHA-256 values in the [flasher catalogue](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#releases).

| Region                                          | Address range on the chip | What the three images contain at that address     |
| ----------------------------------------------- | ------------------------- | ------------------------------------------------- |
| Non-volatile storage (`nvs`, 20 KiB)            | `0x9000`–`0xDFFF`         | All 20,480 bytes are `0xFF`, the erased value.    |
| USB drive (`ffat`, 1,408 KiB before formatting) | `0x290000`–`0x3EFFFF`     | No bytes. All three files end before this region. |

![The first 4 MiB of flash. A 2 MiB backup includes the memory and settings area near the start but ends before the USB drive at 0x290000.](./img/flash-layout.svg)

_The yellow mark represents the small storage area for memories and settings, enlarged for clarity. The blue bracket shows how far Berndt’s example backup reaches. It misses the entire green block. On a larger chip, a complete copy also extends beyond the right edge of this drawing._

**Effect on an update.** [Espressif's flasher erases the sectors it writes](https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html#erasing-flash-before-write). Writing any of these complete images at `0x0` therefore clears NVS even with **Erase all** off. A 2 MiB backup starting at zero ends at `0x1FFFFF`, short of the USB drive.

Berndt calls the memory slots [EEPROM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store). The [EEPROM library in his ESP32 core version](https://github.com/espressif/arduino-esp32/blob/2.0.11/libraries/EEPROM/src/EEPROM.cpp) stores those values in NVS. This agrees with the [Web Flasher's warning about settings and memories](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#what-is-erased). We checked the files without flashing a radio. See [what to back up](./flashing.md#what-changes).

## Menu labels {#menu}

The labels are stored in the image. Their order follows a list of text addresses starting at `VOLUME`. This explains small differences from Berndt’s [menu descriptions](./controls.md#menu).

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

### What a menu position means

The November menu code groups the choices as follows. Count from **zero** when reading `setting.txt`. For example, `battery 1` selects Percent.

| Setting                            | Options in order                                               |
| ---------------------------------- | -------------------------------------------------------------- |
| [AutoMute](./controls.md#automute) | Off, Pop/TA, SNR, RSSI, Pop, News, Time, On                    |
| [Decoder](./decoders.md)           | Off, Tone/BL, RTTY, RTTY45, RTTY75, Morse, Replay, WeFAX, SSTV |
| Battery                            | Icon, Percent, Voltage, CpuTemp, Off                           |
| [Mode](./files.md#record-fields)   | FM, LSB, USB, AM                                               |

The February decoder list ends at Replay. Nearby are 31 names that appear to be RDS programme types, including News, Current Affairs, Information and Sport.

## Bandwidth and step tables {#bandwidth-steps}

**The number in a file selects a position in the row.** The number in parentheses is what the firmware sends to the receiver chip. For example, position 4 in AM selects 3.0 kHz and sends chip code 2. In SSB, position 4 also selects 3.0 kHz, but the chip code is 4.

| Table | Position order, label (chip code)                             |
| ----- | ------------------------------------------------------------- |
| FM    | AUT (0), 110 (1), 84 (2), 60 (3), 40 (4)                      |
| AM    | 1.0 (4), 1.8 (5), 2.0 (3), 2.5 (6), 3.0 (2), 4.0 (1), 6.0 (0) |
| SSB   | 0.5 (4), 1.0 (5), 1.2 (0), 2.2 (1), 3.0 (2), 4.0 (3)          |

The image stores labels without units. The bandwidths above are in kHz. The [BAND records](./bands.md#method) contain bandwidth index 0 for FM and 4 for AM and SSB. Interpreting those as positions gives automatic FM bandwidth and 3.0 kHz in AM and SSB. The interpretation is inferred.

### Tuning steps

| Mode | Entries | Steps                                                                                |
| ---- | ------- | ------------------------------------------------------------------------------------ |
| FM   | 6       | 50, 100, 200, 500, 1000, 10 kHz (stored as 5, 10, 20, 50, 100, 1 in units of 10 kHz) |
| AM   | 7       | 1, 5, 9, 10, 50, 100, 1000 kHz                                                       |
| SSB  | 9       | 0.5, 1, 5, 9, 10 kHz, then 0.01, 0.025, 0.05, 0.1 kHz (the last four stored in Hz)   |

The band records use step index 0 for MW1, 2 for MW2 and 1 elsewhere. Reading these as positions gives **9 kHz for MW2**, **5 kHz for shortwave** and **100 kHz for FM**. These are stored table entries. When you switch on, the radio can [replace settings with saved values](./files.md#setting-mistakes).

## Built-in lists {#lists}

### SSB frequency list {#ssb-list}

When **22 ETM** fills instantly in USB, you’re seeing [preset frequencies](./scanning.md#etm-ssb). The November image contains 35 records that appear to be this list. Each has mode code **2** (USB), a base frequency and a signed fine adjustment, the BFO. February’s 30 records differ in order and in some offsets.

**Why does entry 1 tune below 150 kHz?** The stored base is 150 kHz. Adding the BFO offset of −3780 Hz gives **150.000 − 3.780 = 146.220 kHz**, the first DWD weather frequency in Berndt’s example. Use the preset to reach it.

| Entry | Base kHz | BFO Hz | Result kHz | Difference from February |
| ----- | -------- | ------ | ---------- | ------------------------ |
| 1     | 150      | -3780  | 146.220    |                          |
| 2     | 4583     | -1150  | 4581.850   |                          |
| 3     | 7646     | -1150  | 7644.850   |                          |
| 4     | 10100    | -520   | 10099.480  | February BFO -350        |
| 5     | 11039    | -1150  | 11037.850  |                          |
| 6     | 14467    | -1070  | 14465.930  | not in February          |
| 7     | 3855     | -1800  | 3853.200   |                          |
| 8     | 7880     | -1800  | 7878.200   |                          |
| 9     | 13882    | -1300  | 13880.700  | not in February          |
| 10    | 2618     | -1320  | 2616.680   | not in February          |
| 11    | 4610     | -1850  | 4608.150   | February BFO -1800       |
| 12    | 8040     | -1800  | 8038.200   |                          |
| 13    | 11086    | -1300  | 11084.700  | not in February          |
| 14    | 3413     | 0      | 3413       |                          |
| 15    | 5505     | 0      | 5505       |                          |
| 16    | 8957     | 0      | 8957       |                          |
| 17    | 13264    | 0      | 13264      |                          |
| 18    | 5450     | 0      | 5450       |                          |
| 19    | 11253    | 0      | 11253      |                          |
| 20    | 4995     | 0      | 4995       |                          |
| 21    | 9995     | 0      | 9995       |                          |
| 22    | 14995    | 0      | 14995      |                          |
| 23    | 4625     | 0      | 4625       |                          |
| 24    | 14230    | 0      | 14230      |                          |
| 25    | 14233    | 0      | 14233      |                          |
| 26    | 3573     | 0      | 3573       |                          |
| 27    | 5357     | 0      | 5357       |                          |
| 28    | 7074     | 0      | 7074       |                          |
| 29    | 10136    | 0      | 10136      |                          |
| 30    | 14074    | 0      | 14074      |                          |
| 31    | 18100    | 0      | 18100      |                          |
| 32    | 21074    | 0      | 21074      |                          |
| 33    | 24915    | 0      | 24915      |                          |
| 34    | 28074    | 0      | 28074      |                          |
| 35    | 6825     | -1000  | 6824.000   | not in February          |

- **Weather fax.** Six steps to the right from entry 1 reach entry 7. Its result of 3853.200 kHz matches the [WeFax shortcut](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax).
- **Weather text.** Entry 2 gives 4581.850 kHz. The [DWD macro](./remote-control.md#dwd-macro) gives 4581.820 kHz, a difference of 30 Hz. The reason is uncertain. Check the decoder response on your unit.

### NCDXF beacons {#beacons}

The November image pairs 18 place names with 18 call signs. These appear to supply the [International Beacon Project display](./scanning.md#ibp). The spelling below follows the stored text. The same list wasn’t found in February.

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

### CB channels {#cb}

The image contains 40 pairs of frequencies and channel numbers from 26965 to 27405 kHz. Their pattern matches the CB channel plan. Most steps are 10 kHz, but channel 3 is 26985 and channel 4 is 27005. Channel 23 (27255) sits above channels 24 (27235) and 25 (27245) on the dial.

### AM station directory {#directory}

The November code counts 529 entries spanning 147–28200 kHz. The first is Pinneberg, at 147 kHz. This is a [directory label](./files.md#station-list). For a tuned sideband offset use the [SSB list](#ssb-list).

A search by record shape found 445 entries in February, up to 28074 kHz. That count may be low because the same technique missed some November records. The actual entries also changed. To inspect your own list, [export `stations.txt`](./quick-start.md#export).

## Files and setting keys {#files}

The names and format strings below appear in the images. Their grouping follows their position in memory and is inferred. Compare the [file formats on the drive](./files.md#overview) before editing a file.

| Name in the image                                                        | Strings stored next to it                                                                                 |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `/user.txt`                                                              | `9998` (beside `/stations.txt` in February), "no user stations", "Userdata found", "user stations ready." |
| `/stations.txt`                                                          | `%5d,%s` (frequency, name)                                                                                |
| `/mem.txt`                                                               | none of its own                                                                                           |
| `/memo.txt`                                                              | `9999`, `%02d,%05d,%d,%d,%d` (memory number, frequency, band, mode, BFO)                                  |
| `/setting.txt`                                                           | `9997`, "Setting found", then the import keys                                                             |
| `/settings.txt`                                                          | export keys                                                                                               |
| `/etm.txt`                                                               | `ETM at %02d.%02d.%d - %02d:%02d Local` and the record format `%02d %04X %8s %5d %3d`                     |
| `/eibi.txt`, `/README.txt`, `/playlist.txt`, `/logfile.txt`, `/test.txt` | name only, or unrelated strings                                                                           |
| `/eibi.idx`, `/eibi.chk`                                                 | November build only, name only                                                                            |
| `/hardcopy.bmp`                                                          | name only                                                                                                 |

The five fields beside `memo.txt` match the [memory export](./files.md#record-fields). The [scan examples](./scanning.md#etm-txt) explain which fields carry the FM station code and name. The images also include [flags](./files.md#flag-files) such as `/noserial` and `/rotate`.

### Why imports and exports differ

The November start-up code recognises [27 setting keys](./files.md#setting-values). A simple text search can miss `inverse`, `greyscale` and `play` because the firmware reuses parts of longer strings.

The export includes four extra keys, `frequency`, `agcFM`, `agcAM` and `agcSSB`. The import ignores all four. It also reads `seek`, `play` and `noise` in the opposite sense to their exported values. [Create a small override file](./files.md#setting-one) to avoid changing unrelated settings.

## Compare two image files {#compare}

To [check a new firmware build](/project/maintenance#firmware) from a local checkout, supply the downloaded `.bin` or `.zip` file. The script reads text and constant tables locally without executing the firmware.

```sh
vp run firmware -- path/to/targetX.zip
vp run firmware -- path/to/targetX.zip --json
vp run firmware -- path/to/targetX.zip --out data/raw/firmware
vp run firmware -- path/to/new.bin --compare path/to/old.bin
```

The default report is plain text. `--json` changes its format, `--out` saves both reports and `--strings` adds raw text strings. The report marks candidate matches as **uncertain**. A missing table may simply have changed shape. The script cannot determine behaviour encoded only in program instructions.

## Sources {#sources}

- Berndt’s [download page](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download) and [the images examined for this handbook](./sources.md#firmware-images).
- The repository’s `scripts/firmware-info.ts` and [band table measurements](./bands.md#method).
