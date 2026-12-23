# Inside the Firmware Image

Background for the curious and for anyone who adapts this handbook to another build: how to tell builds apart, what an installation overwrites, and the tables stored in the firmware. You do not need any of it to use the radio.

## Telling builds apart {#builds}

The firmware has no version number, only a build date. The November 2026 build [shows it on the screen](./troubleshooting.md#build). These differences help too:

| On the radio               | February 2026     | November 2026  |
| -------------------------- | ----------------- | -------------- |
| All-band entry in **BAND** | ALL               | SW             |
| Menu item 6                | AGC/Att           | Gain/AGC       |
| **Decoder** menu           | No WeFAX, no SSTV | WeFAX and SSTV |
| Beacon names               | No                | 18             |
| Built-in station names     | About 445         | 529            |
| Fixed SSB frequencies      | 30                | 35             |

The band limits are the same in both. The files, from the zip archives on [Berndt's page](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download):

| Build                       | File in the archive                           |     Bytes |
| --------------------------- | --------------------------------------------- | --------: |
| 19 November 2026            | `targetRemoteNoBLE.bin` in `targetTinySA.zip` |   834,352 |
| 19 November 2026, Bluetooth | `targetBLEtest.bin` in `targetBLEtest.zip`    | 1,014,800 |
| 21 February 2026            | `targetSEEK.bin` in `targetSEEK.zip`          |   772,064 |

SHA-256 of the two `.bin` files without Bluetooth, newest first:

```text
7c030d59130c7e09107bb736eb5756b038799a1bd453173ca62c8dc5c8d18906
dac10c695ccc073979264ceca45a6ca14ad566781069f639bd43a8871f808593
```

## What an installation overwrites {#flash-layout}

![A bar for the first 4 MB of the flash chip. The firmware comes first, with a narrow strip for settings and memories at 0x9000. Then an unused part, then the USB drive from 0x290000. Below, an installation writes only the first fifth, a 2 MB backup stops before the USB drive, and a full backup reads everything](./img/firmware-image-flash.svg)

_The first 4 MB of the flash chip. Some radios have 8 or 16 MB._

- **Settings and memories** sit inside the range that every installation writes, and the image holds blank bytes there. That is why every installation resets them, even without **Erase all**.
- **The USB drive** lies behind the end of the image. Its files survive, unless you erase the whole chip.
- **A 2 MB backup** ends before the USB drive begins. [Back up the whole chip](./flashing.md#backup-original) instead.

The exact ranges are `0x9000` to `0xDFFF` for settings and memories, and `0x290000` to `0x3EFFFF` for the drive.

## Bandwidths and steps {#bandwidth-steps}

[`setting.txt`](./files.md#setting-values) and the menus count the position in these lists from 0. The number in brackets is the code that the receiver chip gets.

| Bandwidth | Positions in order, kHz                                       |
| --------- | ------------------------------------------------------------- |
| FM        | AUT (0), 110 (1), 84 (2), 60 (3), 40 (4)                      |
| AM        | 1.0 (4), 1.8 (5), 2.0 (3), 2.5 (6), 3.0 (2), 4.0 (1), 6.0 (0) |
| SSB       | 0.5 (4), 1.0 (5), 1.2 (0), 2.2 (1), 3.0 (2), 4.0 (3)          |

| Step | Positions in order                            |
| ---- | --------------------------------------------- |
| FM   | 50, 100, 200, 500, 1000, 10 kHz               |
| AM   | 1, 5, 9, 10, 50, 100, 1000 kHz                |
| SSB  | 0.5, 1, 5, 9, 10 kHz, then 10, 25, 50, 100 Hz |

## Bands {#band-table}

The limits of every band are on [Bands and Presets](./bands.md#presets). In the image each band is a record of 16 bytes: a 4-byte pointer to the name, then six 16-bit numbers for type, lower limit, upper limit, start frequency, step position and bandwidth position. FM counts in units of 10 kHz.

## Built-in lists {#lists}

### Fixed SSB frequencies {#ssb-list}

In LSB and USB, **- ETM -** loads this list instead of scanning. The numbers are the dial settings in USB, with the BFO included. DWD is the German weather service.

| Entries   | What to expect there                  | kHz                                                        |
| --------- | ------------------------------------- | ---------------------------------------------------------- |
| E01 to 06 | Weather text (RTTY) from the DWD      | 146.22, 4581.85, 7644.85, 10099.48, 11037.85, 14465.93     |
| E07 to 09 | Weather charts (fax) from the DWD     | 3853.2, 7878.2, 13880.7                                    |
| E10 to 13 | Weather charts from Northwood, UK     | 2616.68, 4608.15, 8038.2, 11084.7                          |
| E14 to 19 | Volmet, spoken weather for aircraft   | 3413, 5505, 8957, 13264, 5450, 11253                       |
| E20 to 22 | Time signals                          | 4995, 9995, 14995                                          |
| E23       | The Buzzer                            | 4625                                                       |
| E24, E25  | Amateur pictures (SSTV)               | 14230, 14233                                               |
| E26 to 34 | FT8, a digital mode of radio amateurs | 3573, 5357, 7074, 10136, 14074, 18100, 21074, 24915, 28074 |
| E35       | Morse, call sign FAV22                | 6824                                                       |

The February build lacks 14465.93, 13880.7, 2616.68, 11084.7 and 6824 and has another order.

### Beacons {#beacons}

The names shown for the 18 beacons of the [International Beacon Project](./scanning.md#ibp):

| Call sign | Place          | Call sign | Place        |
| --------- | -------------- | --------- | ------------ |
| 4U1UN     | New York       | JA2IGY    | Japan        |
| VE8AT     | Inuvik, Canada | RR9O      | Siberia      |
| W6WX      | California     | VR2HK     | Hong Kong    |
| KH6WO     | Hawaii         | 4S7B      | Sri Lanka    |
| ZL6B      | New Zealand    | ZS6DN     | South Africa |
| VK6RBP    | Australia      | 5Z4B      | Kenya        |
| 4X6TU     | Israel         | OH2B      | Finland      |
| CS3B      | Madeira        | LU4AA     | Argentina    |
| OA4B      | Peru           | YV5B      | Venezuela    |

### Stations and CB channels {#directory}

- **Station names:** 529 AM entries from 147 to 28200 kHz. To see yours, [export `stations.txt`](./quick-start.md#export).
- **CB:** the 40 usual channels from 26965 to 27405 kHz.

## Read an image yourself {#about}

A script in the repository prints the build date, menu texts, band, bandwidth and step tables and the built-in lists of any build. Download the image yourself. The script does not run it and sends nothing anywhere.

```sh
vp run firmware -- path/to/targetX.zip
vp run firmware -- path/to/new.zip --compare path/to/old.bin
```

- `--json` prints JSON, `--strings` adds all texts, and `--out data/raw/firmware` writes the report to files.
- Each section is marked **read**, **inferred** or **uncertain**. A missing section means the table was not found, not that it is gone.
- What to update in this repository after a new build is on [Maintenance](/project/maintenance#firmware).

Behaviour that is not a table, such as hold times and save rules, was read from the program of the November 2026 build. It is described on the page where it matters.

## Sources {#sources}

- H. J. Berndt, [firmware downloads](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download).
- [ATS Mini Berndt Web Flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#image-layout): flash layout.
- Espressif, [erasing before a write](https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html#erasing-flash-before-write).
