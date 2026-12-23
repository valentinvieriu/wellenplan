# Files and Formats

The radio has a small drive with plain text files. Look up here what a file does, how its lines are built and what it can overwrite. For the steps, see [Memories and stations](./memories-and-stations.md); to open the drive on a computer, see [First start](./quick-start.md#usb-drive).

## All files {#which-file}

| File                                       | Holds                                                            | Written by              | Read by the radio |
| ------------------------------------------ | ---------------------------------------------------------------- | ----------------------- | ----------------- |
| [`mem.txt`](#mem-txt)                      | Memories to load, first line `9999`                              | You                     | At every start    |
| [`memo.txt`](#mem-txt)                     | All stored memories, `9999`                                      | Radio, number 51        | No                |
| [`user.txt`](#user-txt)                    | Your station directory: names for the AM dial, first line `9998` | You                     | At every start    |
| [`stations.txt`](#user-txt)                | The built-in station directory, `9998`                           | Radio, number 52        | No                |
| [`setting.txt`](#setting-txt)              | Settings to force, first line `9997`                             | You                     | At every start    |
| [`settings.txt`](#setting-txt)             | The current settings, `9997`                                     | Radio, number 54        | No                |
| [`etm.txt`](#etm-txt)                      | The last scan                                                    | Radio, number 53        | No                |
| [`eibi.txt`, `README.txt`](#eibi)          | Broadcast schedule and its transmitter sites                     | You, from the EiBi site | While you tune AM |
| `eibi.idx`, `eibi.chk`                     | The radio's index of `eibi.txt`, and its size                    | Radio, by itself        | While you tune AM |
| [`playlist.txt`](#playlist-txt)            | Memories to play at set times                                    | You                     | At every start    |
| [`logfile.txt`](#logfile)                  | Decoded text, EiBi hits, RadioText                               | Radio, number 66        | No                |
| [`hardcopy.bmp`](#hardcopy)                | Picture of the screen                                            | Radio, number 50        | No                |
| [`greyscale` and other flags](#flag-files) | Nothing. The name alone switches something on                    | You                     | At every start    |
| `test.txt`                                 | A test from the first start                                      | Radio                   | No                |

The number is a **Backlight** number: the radio writes the file when you set it and hold the knob until **Freeze** appears ([steps](./quick-start.md#export)).

Mind the names. You give the radio `mem.txt` and `setting.txt`; it gives you `memo.txt` and `settings.txt`.

![You write mem.txt, user.txt and setting.txt, which the radio reads at every start into its memories, station directory and settings. The radio writes memo.txt with Backlight 51, stations.txt with 52, settings.txt with 54 and etm.txt with 53. There is no file that loads a scan.](./img/files-lists.svg)

_To load memories the radio wrote, copy `memo.txt` as `mem.txt`. Do not do that with `settings.txt`: [take single lines](#setting-one). A scan cannot be loaded._

All these files are plain text: one entry per line, no comments, no blank line at the top. Use a text editor and save as ASCII, or UTF-8 without BOM. LF and CRLF line ends both work.

## What a file does at start {#replace}

`mem.txt`, `user.txt` and `setting.txt` are applied at **every** normal start for as long as they are on the drive.

| File          | What it changes               | Everything else  | After you delete the file              |
| ------------- | ----------------------------- | ---------------- | -------------------------------------- |
| `mem.txt`     | Overwrites the slots it lists | Other slots stay | The overwritten slots stay as they are |
| `user.txt`    | Replaces the whole directory  | Nothing is kept  | The built-in directory is back         |
| `setting.txt` | Forces the settings it lists  | Unchanged        | The radio uses its own values again    |

::: warning A forgotten file undoes your changes
With `mem.txt` on the drive, a station you put in one of its slots with **Store** is gone after the next start. Delete `mem.txt` once the memories are in.
:::

## Write a file, or only show it {#terminal-view}

The radio writes these files only while it runs normally, not in drive mode. The new file replaces the old one without asking.

**SoftMute** decides what **Freeze** does: 0 only shows the text on the radio's screen, any other number writes the file. Tuning in FM or AM sets SoftMute to 5, and that writes too. So if you only want to look, set 0 last, just before you hold the knob. `etm.txt` needs a scan list; without one nothing is written.

## The drive {#drive}

Hold the knob while you switch the radio on, and the drive appears on the computer ([steps](./quick-start.md#usb-drive)). You can also [move files over USB](./remote-control.md#files-usb) while the radio plays.

::: warning It is flash memory, not a USB stick
The memory wears out after about 100,000 writes. Reading costs nothing. Do not write files over and over, and always eject the drive before you switch the radio off.
:::

A file written by the radio has the right date only when the [clock](#clock) is set.

### Check a file after copying {#drive-check}

The computer and the radio do not always see the same drive. On the radio used for this handbook, `eibi.txt` was copied in drive mode and looked perfect on the computer. The radio saw the same file with 4 kB missing: 53 lines, from 1566 to 1650 kHz. A small file like `mem.txt` can become unreadable that way. The likely reason is that drive mode bypasses the part of the firmware that spreads the writes over the memory.

So check on the radio, not on the computer:

- **`mem.txt`:** look at the new entries in **Recall**. **`user.txt`:** look under **Station**.
- **Any file:** with the radio switched on normally, send [`type` and the file's name](./remote-control.md#files-usb) over USB. It shows what the radio sees.
- **Your backup:** open the copied `memo.txt` on the computer and read it before you rely on it.

If a small file is damaged, [write it over USB](./remote-control.md#serial-file-commands), which never uses drive mode. For `eibi.txt` that would take about 50 minutes and was not tried; the radio still finds the entries that are not missing. Neither formatting the drive nor a clean install cured that radio for good.

### When the drive is full {#drive-full}

The drive holds 1.328 MB on a V4, and `eibi.txt` alone takes about 0.63 MB. There is no room for a second copy. A full drive gives no error, but:

- the serial `copy` command creates empty files;
- `eibi.idx` and `eibi.chk` have a size of 0;
- a text file can contain a piece of another one.

A Mac fills the drive without showing it. A file deleted in the Finder moves to a hidden Trash **on the radio** and keeps its space. For most files macOS also adds a hidden companion file, `._name`, of 4 kB. To clean up:

1. [Back up](./quick-start.md#backup), then connect the radio in drive mode.
2. Empty the Trash in the Finder.
3. In Terminal, remove the companion files and check the free space:

   ```sh
   dot_clean -m /Volumes/<name>
   df -k /Volumes/<name>
   ```

4. Eject the drive.

To keep it clean, delete with `rm` and copy with `cp -X` in Terminal. Over USB, the command `dir` shows the free space.

### Format the drive {#drive-format}

If the drive is still full or untidy after that, format it from the computer. That does not help against [missing pieces in a file](#drive-check). Formatting deletes every file on it. The firmware stays, and the stored memories should stay too, because they are kept elsewhere. Export and copy everything first anyway. If the drive does not appear at all, see [Troubleshooting](./troubleshooting.md#drive-rescue).

## mem.txt and memo.txt: memories {#mem-txt}

`memo.txt` is your backup of the 64 memories. `mem.txt` loads memories: rename a copy of `memo.txt` to restore them, or write only the slots you want to change.

```text
9999
05,09550,0,0,0
22,06000,19,3,0
```

### The five fields {#record-fields}

| Field     | `05,09550,0,0,0` | `22,06000,19,3,0` | Accepted                                |
| --------- | ---------------- | ----------------- | --------------------------------------- |
| Slot      | 05               | 22                | 1 to 64                                 |
| Frequency | 95.50 MHz        | 6000 kHz          | kHz. In FM, units of 10 kHz             |
| Band      | FM               | All-band preset   | A [band code](#band-codes)              |
| Mode      | FM               | AM                | `0` FM, `1` LSB, `2` USB, `3` AM        |
| BFO       | 0                | 0                 | Fine tuning for SSB, for example `-920` |

- **BFO.** Keep the exported number for LSB and USB, or the station is off pitch. In FM and AM an export often has a small number here; write 0 in new lines.
- **9999 frees a slot.** The line `30,09999,19,3,0` empties slot 30. For the same reason 9999 kHz and 99.99 MHz cannot be kept as memories.
- **Not stored:** a name, the step and the bandwidth. FM names come from RDS.
- **A listed slot is overwritten without asking.** Look at a fresh `memo.txt` first. Free slots are missing from it.
- **A firmware update clears the memories.** [Export first](./quick-start.md#export).

### Band codes {#band-codes}

The code is the position in the **BAND** menu, counted from 0. If you are unsure, use 19: it takes every frequency from 145 to 30000 kHz. The ranges are on [Bands and presets](./bands.md#presets).

| Code | Name                    | Code | Name                     |
| ---: | ----------------------- | ---: | ------------------------ |
|    0 | FM                      |   11 | SW6                      |
|    1 | MW1                     |   12 | 20M                      |
|    2 | MW2                     |   13 | SW7                      |
|    3 | MW3                     |   14 | SW8                      |
|    4 | 80M                     |   15 | 15M                      |
|    5 | SW1                     |   16 | SW9                      |
|    6 | SW2, Europa in the menu |   17 | CB                       |
|    7 | 40M                     |   18 | 10M                      |
|    8 | SW3                     |   19 | SW (ALL in older builds) |
|    9 | SW4                     |   20 | 292 (9600 to 9700 kHz)   |
|   10 | SW5                     |      |                          |

## user.txt and stations.txt: station directory {#user-txt}

The station directory gives AM frequencies a name: the large name under the frequency, the yellow marks on the scale and the entries of the **Station** menu. `user.txt` is your own directory.

```text
9998
3955,Ch292
6070,Ch292
6160,SWRadioGold
```

- **Frequency:** whole kHz from 147 to 30000, one line per frequency, in ascending order. Other values are skipped.
- **Name:** at most 17 plain characters.
- **Length:** at most 1000 lines.
- If the first line is not `9998`, or no line is usable, the built-in directory stays.

### What to know about the directory {#station-list}

- **It replaces, it does not add.** With `user.txt` on the drive the 529 built-in names are gone. Delete the file and restart to get them back.
- **`stations.txt` always holds the built-in directory**, even while your own is loaded. It is a template to cut down, not a backup. Your backup is `user.txt`.
- **AM only.** `9550,Charivari` labels 9550 kHz on shortwave, not 95.5 MHz. Put FM stations in [`mem.txt`](#mem-txt).
- **Station tunes in AM.** For an SSB station use a memory.
- **A name is not a reception report.** The built-in directory is the firmware author's own log from western Europe, with some old entries. An apostrophe before a name marks a relay (`'VoA`), one after it a station that is on air only now and then.

## setting.txt and settings.txt: settings {#setting-txt}

`setting.txt` makes the radio start with the settings you list and leaves the others alone. This one shows the battery in percent and sets your position:

```text
9997
battery 1
home 48.1372, 11.5756
```

### Force one setting {#setting-one}

1. Write a text file with the first line `9997`.
2. Add one line per setting: the key, a space and the number from the table below.
3. Save it as `setting.txt` on the drive, eject and restart.

Do not copy a whole `settings.txt` for this. It would reset band, mode, volume and steps at every start.

### Keys and values {#setting-values}

For a choice from a menu, the number is the **position in the list, counted from 0**. `bandwidthAM 4` means 3.0 kHz, not 4. The radio ignores unknown keys and values outside the range, without a message.

| Key            | Accepted        | Meaning                                                                            |
| -------------- | --------------- | ---------------------------------------------------------------------------------- |
| `home`         | `lat, lon`      | Your position in degrees, for the [distance](#eibi-distance)                       |
| `battery`      | 0 to 4          | Icon, Percent, Voltage, CpuTemp, Off                                               |
| `greyscale`    | 0, 1            | 1 = grey tones                                                                     |
| `tint`         | 0 to 65535      | Colour of the grey tones as a 16-bit value, for example 55000. Needs `greyscale 1` |
| `inverse`      | 0, 1            | 1 = light and dark swapped                                                         |
| `backlight`    | 1 to 99         | Brightness. Many numbers also [start a function](./hidden-functions.md#backlight)  |
| `slow`         | 1               | Starts with the slower processor: saves power, no decoders                         |
| `volume`       | 0 to 63         | Volume at start                                                                    |
| `softmute`     | 0 to 32         | See [SoftMute numbers](./hidden-functions.md#softmute)                             |
| `automute`     | 0 to 7          | Off, Pop/TA, SNR, RSSI, Pop, News, Time, On                                        |
| `band`         | 0 to 20         | A [band code](#band-codes)                                                         |
| `mode`         | 0 to 3          | FM, LSB, USB, AM                                                                   |
| `bfo`          | -14000 to 14000 | Fine tuning for SSB                                                                |
| `seek`         | 0, 1            | 1 = **TUNE** also offers SEEK                                                      |
| `play`         | 0, 1            | 1 = [playlist](#playlist-txt) on                                                   |
| `stepFM`       | 0 to 5          | 50, 100, 200, 500, 1000, 10 kHz                                                    |
| `stepAM`       | 0 to 6          | 1, 5, 9, 10, 50, 100, 1000 kHz                                                     |
| `stepSSB`      | 0 to 8          | 0.5, 1, 5, 9, 10 kHz, then 10, 25, 50, 100 Hz                                      |
| `decoder`      | 0 to 8          | Off, Tone/BL, RTTY, RTTY45, RTTY75, Morse, Replay, WeFAX, SSTV                     |
| `detect`       | 1000 or 880     | Decoder tone in Hz                                                                 |
| `noise`        | 0, 1            | Decoder noise threshold: 1 = higher                                                |
| `menu`         | 0 to 21         | Menu item the pointer starts on: 0 is VOLUME, 21 is ETM                            |
| `store`        | 0 to 63         | Slot that **Store** proposes: 0 is slot 1                                          |
| `station`      | 0 to 529        | No effect: the radio replaces it at start                                          |
| `bandwidthFM`  | 0 to 4          | AUT, 110, 84, 60, 40 kHz. No effect, see below                                     |
| `bandwidthAM`  | 0 to 6          | 1.0, 1.8, 2.0, 2.5, 3.0, 4.0, 6.0 kHz. No effect, see below                        |
| `bandwidthSSB` | 0 to 5          | 0.5, 1.0, 1.2, 2.2, 3.0, 4.0 kHz. No effect, see below                             |

- **Bandwidth and step belong to the band.** At start the radio takes each band's stored bandwidth instead of the file's. The same goes for the step of the mode it starts in; a start in FM also replaces `stepAM`.
- **Only in the export:** `frequency`, `agcFM`, `agcAM` and `agcSSB` (gain, 0 = automatic) appear in `settings.txt`. In `setting.txt` they are ignored.
- **Three switches are exported the wrong way round.** `settings.txt` writes `seek`, `play` and `noise` as 1 when they are off. Do not copy these lines into `setting.txt` as they are.
- **Where this comes from.** `home`, `greyscale`, `tint`, `inverse`, `slow` and `seek` are described by the firmware's author. The other keys and all ranges were read from the build of 19 November 2026; another build may differ.

## etm.txt: the last scan {#etm-txt}

A report of the last ETM scan. The scan list itself is lost when you switch off, so export it if you want to keep it. The radio cannot load it again. The [Planner can import it](/planner/using-the-planner#import).

```text
ETM at 23.12.2026 - 18:40 Local

01 D312 Bayern 2  8840  45
02 0000           9550  38
```

The columns are:

- the number of the hit;
- the RDS station code (PI), `0000` if none was received;
- the RDS name, up to eight characters, some builds put it between `+` signs;
- the frequency: units of 10 kHz in FM, kHz in AM;
- the strength.

The date `01.01.1970` means that the [clock](#clock) was not set. Names are often missing, because the scan moves on before RDS arrives. To keep a hit, tune to it and use [**Store**](./memories-and-stations.md#store).

## eibi.txt and README.txt: the schedule {#eibi}

EiBi is a free list of shortwave and mediumwave broadcasts: frequency, times in [UTC](/learn/radio-basics#time), station, language, target. With `eibi.txt` on the drive, the radio shows the entry for the frequency you are on. `README.txt` adds the transmitter site and the distance.

### Get the files {#eibi-download}

1. Start the radio in [drive mode](./quick-start.md#usb-drive).
2. Save [eibi.txt](http://www.eibispace.de/dx/eibi.txt) to the drive. If an older one is there, [replace its text](#eibi-edit) instead.
3. Save [README.TXT](http://www.eibispace.de/dx/README.TXT) to the drive as `README.txt`. Upper and lower case matter.
4. Eject and restart. [Check the file](#drive-check) if entries are missing.

Take exactly this `eibi.txt`: about 0.63 MB, sorted by frequency. The CSV file and the list sorted by time (`bc-b26.txt`) do not work. If the file is much smaller, the copy was cut off. The list changes twice a year, at the end of March and of October.

### What the radio shows {#eibi-behaviour}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/sw-eibi.png"
  alt="6070 kHz in AM. The large name reads GER Ch292. The orange line below reads 0000-2400, CAN CFRX Toronto, CFRB 1010, E, NAm. Yellow marks stand on the scale, and 06:04 UTC at the right"
  caption="Two lists, two answers: both stations use 6070 kHz. The radio cannot tell which one you hear."
  :marks="[
    { x: 0.255, y: 0.58, label: 'Name', text: 'From the station directory. It knows no times.' },
    { x: 0.245, y: 0.70, label: 'EiBi line', text: 'Hours in UTC, country, station, language, target region.' },
    { x: 0.735, y: 0.57, label: 'UTC', text: 'The time the radio compares with the hours.' },
    { x: 0.13, y: 0.86, label: 'Yellow marks', text: 'Other entries of the station directory nearby.' },
  ]"
/>

The radio looks up the frequency a moment after you stop tuning, and again every quarter of an hour. The box at the right reads **SEARCH** meanwhile. This works in AM only, not in SSB or FM.

It shows the **first** line with exactly your frequency whose hours include the current time. So:

- It does not check the days of the week.
- It does not know which region you are in, and it hides other stations on the same frequency and hour, as in the picture. Trust your ears.
- It needs the right time in UTC. With a wrong [clock](#clock) it shows the wrong entry.
- Two dots mean no match.

### Edit or renew the list {#eibi-edit}

There is no room for a second copy, so change the file in place:

1. Start the radio in drive mode and open `eibi.txt` from the drive in a plain text editor.
2. For a new season, open the [new list](http://www.eibispace.de/dx/eibi.txt) in the browser, copy all of it and paste it over the whole old text.
3. Save, wait a few seconds, close the editor and eject the drive.
4. Restart and [check the file on the radio](#drive-check).

Keep the columns, the order and the full length. To switch the lookup off for a while, rename the file to `eibi.tmp`.

### Site and distance {#eibi-distance}

With `README.txt` present the radio shows the transmitter site above the frequency, and at the top the distance in kilometres, as the crow flies. The distance is orange while the clock is not set.

### Your position {#eibi-home}

The distance is measured from `home` in [`setting.txt`](#setting-txt). Without that line the radio uses a built-in place in western Germany. The centre of your town is exact enough; copy the two numbers from a map service.

## playlist.txt: memories at set times {#playlist-txt}

Each line is a start time, a memory slot and the minutes to play. The times are local time.

```text
19:00 01 30
20:00 22 60
```

At 19:00 the radio tunes to memory 01 and mutes after 30 minutes. It mutes even if you have tuned away in the meantime, and it does not switch off.

- The list is active from the next start. The slots must hold memories, and the [clock](#clock) must be set.
- **Backlight 55** + Freeze switches it on or off, or shows it when SoftMute is 0.
- Delete the file and restart to end it for good.

## logfile.txt: decoded text {#logfile}

**Backlight 66** + Freeze saves the latest text the radio has collected: RTTY and Morse, EiBi hits in AM and RadioText in FM. An AM line looks like this:

```text
16:44 13680 1630-1700 ROU Radio Romania Int. A ME 37/17 1593 km Tiganesti
```

It holds time, kHz, broadcast hours, country, station, language, target, signal and SNR, distance and site. To read the log without wearing the drive, use **Replay** in the [Decoder menu](./decoders.md) or `log` [over USB](./remote-control.md#files-usb).

## hardcopy.bmp: a picture of the screen {#hardcopy}

**Backlight 50** + Freeze saves the screen as a bitmap. On some radios the picture has shifted lines. A [screenshot over USB](./remote-control.md#screenshot) is the cleaner way.

## Flag files {#flag-files}

An empty file with the right name switches something on at start. Delete it to switch it off.

| File        | Effect                                                                                       |
| ----------- | -------------------------------------------------------------------------------------------- |
| `greyscale` | Grey tones instead of colours                                                                |
| `inverse`   | Light and dark swapped, together with `greyscale`                                            |
| `rotate`    | Screen upside down, for the knob on the left                                                 |
| `noserial`  | The radio sends far less over USB on its own                                                 |
| `ble`       | Bluetooth build only: Bluetooth starts 30 seconds after power-on if you do not turn the knob |

The name has no extension. Windows likes to add a hidden `.txt`: turn on **View, File name extensions** in the Explorer to see it.

## What the clock has to do with it {#clock}

The clock is lost when you switch the radio off. The best way to set it is a strong FM station with RDS: it sends the time once a minute, and the radio then knows local time **and** UTC. A weak station can send a wrong time.

If you [type the time](./controls.md#numpad) or send it [over USB](./remote-control.md#commands), the radio takes it for both, as long as no RDS time has come in since you switched it on. Then enter **UTC** if you want the EiBi line or the [beacons](./scanning.md#ibp), and local time if you only use the playlist. If RDS has already set the clock, even wrongly, switch the radio off and on first.

## Sources {#sources}

- H. J. Berndt, firmware log: [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [EiBi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist), [replay and log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile).
- Eike Bierwirth: [EiBi schedules](http://www.eibispace.de/).
- [Inside the firmware image](./firmware-image.md): limits, keys and behaviour of the build of 19 November 2026.
