# Files and settings

## Choose a file {#short}

**To return to a frequency**, save a [memory](#mem-txt). **To see a name on the AM dial**, use the [station directory](#user-txt). **To find out who may be broadcasting at this hour**, install the [EiBi schedule](#eibi). Each works independently.

For a first transfer, follow [USB drive and backups](./quick-start.md) and [edit one list](./memories-and-stations.md). This page gives the exact file names and contents. You can also edit memories, station names and settings with [Radio Control](/radio-control/using) on a local copy of Wellenplan.

### Which way does a file travel? {#which-file}

![Memories, station names and settings each have a separate input and output file. A scan can only go out.](./img/files-lists.svg)

_Read across a row. At power-on the radio reads `mem.txt` on the left. After you use Store, export a fresh `memo.txt` on the right to see what’s in memory now. A file already on the drive can be out of date._

### What changes at the next start? {#replace}

::: warning Keep a copy off the radio
The radio applies imports **every time you switch it on normally**. [Back up the drive and export current values](./quick-start.md#backup) before changing files. A new export can overwrite your only copy.
:::

| Import                        | Effect                          | If you remove the file and restart                                                                       |
| ----------------------------- | ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [`mem.txt`](#mem-txt)         | Writes only the slots you list  | The new contents stay. To recover old slots, import a saved copy of `memo.txt` under the name `mem.txt`. |
| [`user.txt`](#user-txt)       | Replaces the whole AM directory | The built-in directory returns.                                                                          |
| [`setting.txt`](#setting-txt) | Overrides individual settings   | The overrides stop. Check the values on the radio as it may have saved changes.                          |

## Using the USB drive {#drive}

- **To make an export**, run the radio normally. Use the [Backlight and Freeze procedure](#terminal-view) below.
- **To copy files**, switch off, hold the knob down and switch on. Look for the drive symbol. Connect a USB data cable to your computer or a compatible phone with USB OTG. Work in the top level of the drive.
- **To test an import**, safely eject the drive and restart with the knob released. Check the result on the radio. After importing memories, remove `mem.txt` if you want subsequent changes made with **Store** to stick.

### Files are empty or the drive doesn’t appear {#drive-format}

If the drive is missing, reconnect the cable while the drive symbol shows. If it appears but won’t save, check free space first. For persistent problems follow [drive recovery](./troubleshooting.md#drive-rescue).

### Will my memories survive? {#drive-memories}

Formatting the USB drive deletes its files. The [flash layout](./firmware-image.md#flash-layout) suggests the stored memories should survive formatting. A standard firmware update does the opposite on the builds we checked. It resets the stored memories and settings while normally leaving the files in place. [A clean install](./flashing.md#what-changes) clears both. Before any of these operations, [make fresh exports and copy them off the drive](./quick-start.md#backup).

### A full drive {#drive-full}

One V4 had just **1.328 MB** of space. The schedule took about 630 kB. When the drive filled up, serial `copy` left empty files without warning. The radio’s own `eibi.idx` and `eibi.chk` were empty too. They filled again on the next start after the owner freed space.

1. Check **Free Space** with [`dir` over serial](./remote-control.md#observed) or use your computer’s drive information.
2. Copy your files to a safe place. Remove old screenshots, logs and other unneeded files from the radio. Eject and restart.
3. Read back the file you were trying to save. Compare its size and final lines with the original before relying on it.

::: details On a Mac, Finder shows very little but the drive is full
Finder can keep deleted files in a hidden `.Trashes` folder on the radio itself. Review the Trash and permanently delete only the radio files you no longer need while it’s connected. macOS can also add `._` companion files.

These read-only commands show hidden files and free space. Substitute the actual volume name.

```sh
ls -la "/Volumes/ATS MINI"
df -k "/Volumes/ATS MINI"
```

When copying a new file from a Mac, `cp -X` omits extended attributes. For an existing schedule follow [Berndt’s in-place update](#eibi-edit).
:::

## File names and shortcuts {#overview}

### First-line numbers {#magic-headers}

For memories, AM names and settings, put the number shown below on a line by itself. It tells the radio the file type. Both files of a pair share that first line, regardless of how many records follow.

### Write a file or view the last export {#terminal-view}

1. In normal use, set **07 SoftMute → 1** to write or **0** to view the existing file. Viewing a missing file gives an empty box.
2. Choose **12 Backlight** and the number below. Hold the knob until **Freeze** appears (about 3.5 seconds).
3. Return both settings to your usual values. [Open the drive](./quick-start.md#usb-drive) to copy the result.

| Backlight | With SoftMute above zero                       | File you can view with SoftMute 0 | First line         |
| --------- | ---------------------------------------------- | --------------------------------- | ------------------ |
| 51        | Export [memories](#mem-txt)                    | `memo.txt`                        | `9999`             |
| 52        | Export [AM names](#user-txt)                   | `stations.txt`                    | `9998`             |
| 53        | Export [scan hits](#etm-txt)                   | `etm.txt`                         | Scan date and time |
| 54        | Export [settings](#setting-txt)                | `settings.txt`                    | `9997`             |
| 55        | Switch the [playlist](#playlist-txt) on or off | `playlist.txt`                    | First play time    |

The SoftMute rule applies to **51–55**. [Screenshots](#hardcopy) use **50** and [logs](#logfile) use **66**. The drive can also contain [EiBi files](#eibi), empty [flag files](#flag-files) and `test.txt` from the drive’s initial check. The radio created `eibi.idx` and `eibi.chk` on the November build. They appear to be a schedule index and a checksum. Leave them to the radio.

### Writing plain text {#text-conventions}

For hand-made imports use a plain-text editor, short ASCII labels and one record per line. Start with the header, without blank lines or comments. Save with a final newline. UTF-8 without a byte-order mark and LF line endings are reasonable choices. Berndt does not prescribe a line ending for the drive. Keep downloaded [EiBi files](#eibi) in their original layout.

## AM names in user.txt {#user-txt}

### One station at 6125 kHz {#user-format}

```text
9998
6125,Ankara
```

This is Berndt’s example. A minimal import worked on a V4. **With this file your whole directory has one entry.** To keep other names, [edit a copy of the complete list](./memories-and-stations.md#user-edit).

![AM display tuned to 6125 kHz with the name Ankara above the scale](./img/miniv3ankara.png)

_Check the import by tuning to 6125 kHz. “Ankara” should appear even when there’s no signal. Image by H. J. Berndt._

Each record is `kHz,label`. Use whole kHz, ascending order and one short name per frequency. To note two possible broadcasters on the same channel, join the names with a slash.

### Where the name appears {#station-list}

**21 Station** jumps to a listed frequency in AM on the wide **ALL** preset (also called **SW**). Yellow dial marks show directory entries. Berndt built the original list from his listening in western Europe. A leading apostrophe marks a relay and a trailing one a sporadic station.

![AM on 15520 kHz with TUNE E14 and ExtEspana on separate parts of the display](./img/capture.png)

_`E14` is the scan position. “ExtEspana” comes from the directory. Neither identifies the programme by time. For that, use [EiBi](#eibi) and listen for a spoken name. Image by H. J. Berndt._

A label has no mode or tuning offset. For USB or LSB, save a memory. On FM, names come from RDS. Here `9550` would label 9550 kHz on shortwave.

### Limits and import messages {#user-firmware}

[Reading the November 2026 firmware](./remote-control.md#firmware) gave these limits. Other builds may differ.

- Use **147–30000 kHz** and at most **1000 entries**. The radio skips out-of-range frequencies. If it takes no entries, the built-in directory remains active.
- Keep labels to **17 ASCII characters**. The radio copies up to 18, but a full 18 can leave no end marker. Berndt asks for ascending order even though the reader doesn’t enforce it.
- On serial, `No 9998 found` points to the header. `Userdata found` followed by `<n> user stations ready.` lets you check the count. `no user stations` can indicate a missing file.

[My list](/planner/using-the-planner#my-list) exports broadcast labels in ascending order, converts accents to ASCII where possible and removes commas. It allows 16 characters for one name or 17 for several joined by `/`.

## Tuning memories in mem.txt {#mem-txt}

Use **17 Store** for a single favourite. Use `mem.txt` to [restore or load several slots](./memories-and-stations.md#mem-install). Check a fresh `memo.txt` for available slots first. This example replaces slot 06 with 6160 kHz AM and leaves the other 63 slots alone.

```text
9999
06,06160,19,3,0
```

### Reading a memory record {#record-fields}

![The five fields in AM and FM examples are slot, frequency, band code, mode and BFO.](./img/files-mem-record.svg)

_Read the third field before converting the second. Band `0` means FM, so `09550` is 9550 × 10 kHz or **95.50 MHz**. On AM the same digits mean **9550 kHz**._

| Field     | What to write                                                               |
| --------- | --------------------------------------------------------------------------- |
| Slot      | Two digits from `01` to `64`                                                |
| Frequency | Five digits, in units of 10 kHz for FM or whole kHz for other modes         |
| Band      | [Preset index](#band-codes) containing the frequency                        |
| Mode      | `0` FM, `1` LSB, `2` USB, `3` AM                                            |
| BFO       | Signed fine-tuning offset. Preserve the exported value, especially for SSB. |

For instance, `18,03741,19,1,1800` stores 3741 kHz in ALL, LSB, with a BFO of 1800. Even FM and AM exports can have nonzero values here.

::: warning A frequency of 09999 frees the slot
A line with this frequency can clear a memory. The radio omits it from later exports. That makes 9999 kHz and 99.99 MHz unsuitable for storage. [How to restore a slot](./memories-and-stations.md#mem-change).
:::

### Band codes {#band-codes}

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

Band **19** spans 145–30000 kHz. The [February and November 2026 builds](./bands.md#method) name it ALL and SW respectively. For other builds, store one station and inspect the export before preparing a whole file.

Wellenplan normally uses the narrowest [matching preset](./bands.md#presets). Codes 2, 7 and 9 survived a serial import and read-back on [one V4](./remote-control.md#observed). Recall wasn’t checked. The adapter option `memBand: "all"` assigns 19 to every non-FM record.

### Example from a serial export {#mem-sample}

Here are four lines from [Berndt’s sample](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), with the header. The gap between slots 07 and 09 shows how an empty slot disappears. The last two records use upper sideband with different tuning offsets.

```text
9999
07,10740,0,0,57
09,05195,19,2,-977
30,00490,1,2,-1000
31,00518,1,2,1000
```

Keep the original [serial export](./remote-control.md#serial-files) unchanged for restoring after an update. Work on a separate copy for edits.

## Start-up settings in setting.txt {#setting-txt}

The radio reads **`setting.txt`** (singular) at every normal start and exports **`settings.txt`** (plural) on request. Only include the options you want to force each time.

### Show battery percentage {#setting-minimal}

```text
9997
battery 1
```

### Change one setting {#setting-one}

1. Select the option on the radio. For this example choose percent in **14 Battery**.
2. [Export `settings.txt`](./quick-start.md#export) and save a copy elsewhere. Check whether the drive already contains a `setting.txt` with other overrides you want to keep.
3. Create `setting.txt` with the two lines above, or edit the `battery` line in the existing file. Use **one space** between the key and its value.
4. Eject, restart normally and check the battery display. To let the menu control it again, take the line out and restart.

::: warning Avoid renaming the whole settings export
The November 2026 firmware writes `seek`, `play` and `noise` **inverted**. A saved 0 can turn into a 1 on export and vice versa. Importing the whole file can also reset volume, mode and band at every start. [Radio Control](/radio-control/using#settings) accounts for those three switches when reading the export.
:::

### Examples from Berndt’s notes {#setting-keys}

| Line                        | Effect                                                 |
| --------------------------- | ------------------------------------------------------ |
| `home 48.137200, 11.575600` | Set a location for [transmitter distances](#eibi-home) |
| `battery 1`                 | Show percent                                           |
| `greyscale 1`               | Turn on greyscale                                      |
| `inverse 0`                 | Use normal contrast                                    |
| `tint 55000`                | Colour the greyscale display                           |
| `slow 1`                    | Save power and disable decoders                        |
| `seek 0`                    | Leave SEEK out of the TUNE choices                     |

### Accepted keys and values {#setting-values}

These ranges come from the [November 2026 build](./remote-control.md#firmware) and are **build-specific**. Berndt calls this feature experimental. After `9997` the radio reports `Setting found` on serial. It matches key names exactly, silently ignoring unknown keys and out-of-range values. `home` takes text. The other keys use whole numbers.

**Count menu choices from zero.** To interpret a step or filter, read along its row in the [menu tables](./firmware-image.md#bandwidth-steps). Volume and brightness are ordinary levels.

![The 5 kHz AM step is second in the menu, so the file uses stepAM 1. In FM the same position selects 100 kHz.](./img/files-step-position.svg)

_Follow column 1 down the diagram. A single click of the knob at that setting moves the AM dial by 5 kHz and the FM dial by 100 kHz. The stored step for the starting band can take priority at power-on._

#### Tuning and filters

| Key            | Accepted        | Choice or value                                                                          |
| -------------- | --------------- | ---------------------------------------------------------------------------------------- |
| `band`         | 0 to 20         | [Band codes](#band-codes) plus [20, labelled 292](./bands.md#presets), for 9600–9700 kHz |
| `mode`         | 0 to 3          | FM, LSB, USB, AM                                                                         |
| `stepAM`       | 0 to 6          | 1, 5, 9, 10, 50, 100, 1000 kHz                                                           |
| `stepFM`       | 0 to 5          | 50, 100, 200, 500, 1000, 10 kHz                                                          |
| `stepSSB`      | 0 to 8          | 0.5, 1, 5, 9, 10 kHz, then 10, 25, 50, 100 Hz                                            |
| `bandwidthAM`  | 0 to 6          | 1.0, 1.8, 2.0, 2.5, 3.0, 4.0, 6.0 kHz                                                    |
| `bandwidthFM`  | 0 to 4          | AUT, 110, 84, 60, 40 kHz                                                                 |
| `bandwidthSSB` | 0 to 5          | 0.5, 1.0, 1.2, 2.2, 3.0, 4.0 kHz                                                         |
| `bfo`          | -14000 to 14000 | [SSB fine tuning](./controls.md#ssb-tuning)                                              |
| `seek`         | 0 or 1          | Include SEEK in the TUNE choices when 1                                                  |

#### Sound and decoders

| Key        | Accepted    | Choice or value                                                                      |
| ---------- | ----------- | ------------------------------------------------------------------------------------ |
| `volume`   | 0 to 63     | Start-up volume. Serial `V` stops at 62.                                             |
| `softmute` | 0 to 32     | [Weak-signal behaviour](./controls.md#softmute), AutoMute threshold and file actions |
| `automute` | 0 to 7      | Off, Pop/TA, SNR, RSSI, Pop, News, Time, On                                          |
| `play`     | 0 or 1      | Playlist switch. The presence of `playlist.txt` can activate it.                     |
| `decoder`  | 0 to 8      | Off, Tone/BL, RTTY, RTTY45, RTTY75, Morse, Replay, WeFAX, SSTV                       |
| `noise`    | 0 or 1      | Lower or higher decoder noise threshold, also set by Backlight 68 + Freeze           |
| `detect`   | 1000 or 880 | Detector tone in Hz, also set by Backlight 64 + Freeze                               |

#### Location, screen and start-up

| Key         | Accepted   | Choice or value                                                                             |
| ----------- | ---------- | ------------------------------------------------------------------------------------------- |
| `home`      | Text       | [Latitude, longitude](#eibi-home)                                                           |
| `battery`   | 0 to 4     | Icon, Percent, Voltage, CpuTemp, Off                                                        |
| `backlight` | 1 to 99    | Brightness and [function number](./controls.md#backlight)                                   |
| `greyscale` | 0 or 1     | Colour or greyscale                                                                         |
| `inverse`   | 0 or 1     | Normal or inverted contrast                                                                 |
| `tint`      | 0 to 65535 | 16-bit colour for greyscale mode                                                            |
| `slow`      | 1          | Start at reduced speed. Other values have no effect.                                        |
| `menu`      | 0 to 21    | [Menu position](./controls.md#menu-numbered) starting at 0 for VOLUME, ending at 21 for ETM |
| `store`     | 0 to 63    | Probably the Store menu position, counted from 0                                            |
| `station`   | 0 to 529   | Station position. The last built-in entry is 528. The radio resets this at start.           |

### When an override has no effect {#setting-mistakes}

- **The radio reads a value and then replaces it.** At start, it resets `station` and uses the stored bandwidth for each band. It also replaces the step of the starting mode. Starting in FM replaces the AM step as well.
- **The key only appears in exports.** The import ignores `frequency`, `agcFM`, `agcAM` and `agcSSB`.
- **The file wins over later menu choices.** If the radio keeps reverting to a value, remove that line from `setting.txt`. For a disabled decoder, look for `slow 1`.
- **The serial transfer stopped early.** Check [file commands and timing](./remote-control.md#serial-file-commands). A few lines can be treated as commands even during a transfer.

## Scan results in etm.txt {#etm-txt}

After a scan set **07 SoftMute → 1**, then **12 Backlight → 53**. Hold for **Freeze** before switching off. This saves the temporary list to `etm.txt`. You can [read the columns](./scanning.md#etm-txt) or [import the file into the Planner](/planner/using-the-planner#import).

### Why is the scan missing? {#etm-mistakes}

A restart clears the in-memory list. SoftMute 0 shows an old file or an empty box. The radio has no documented way to load `etm.txt` back into ETM. To keep a favourite on the radio, use **17 Store** while listening. Missing RDS names are common on quick scans. A date of `01.01.1970` means you should [check the clock](#clock).

## Scheduled listening with playlist.txt {#playlist-txt}

Choose a memory with **18 Recall** and check that it plays. On the drive, put one line per programme in `playlist.txt`. Separate the **local start time**, **memory slot** and **duration in minutes** with spaces. No header is needed.

```text
09:00 21 60
```

![The playlist icon looks like three horizontal lines ending in a play triangle.](./img/miniv3playlist.jpg)

_With the playlist active, the radio checks the time once a minute. In this example it tunes slot 21 at 09:00, then mutes at 10:00 even if you changed stations at 09:30. Icon by H. J. Berndt._

### If the radio tunes or mutes unexpectedly {#playlist-mistakes}

The file activates at power-on and needs a [correct local clock](#clock). The end of a playlist entry triggers mute. Use the sleep timer if you want the radio to sleep. To pause or resume the list, set **SoftMute 1**, choose **Backlight 55** and hold for **Freeze**. To stop the schedule across restarts remove the file and restart.

## Look up broadcasts with eibi.txt and README.txt {#eibi}

The [EiBi schedule](http://www.eibispace.de/) by Eike Bierwirth lets you check a frequency away from a computer. The radio can show the broadcaster, time and transmitter site. The schedule you install on the radio stays as it is until **you update it**, even if the Planner is using a newer season.

### Install the schedule {#eibi-download}

1. [Back up the radio](./quick-start.md#backup) and check [free space](#drive-full). If it already has a schedule, follow the [update steps](#eibi-edit).
2. Save the [frequency-sorted schedule](http://www.eibispace.de/dx/eibi.txt) as `eibi.txt` in the top level of the radio drive. The CSV and time-sorted versions have different layouts.
3. For transmitter details, save [EiBi’s README.TXT](http://www.eibispace.de/dx/README.TXT) alongside it as `README.txt`. Reserve that name for the site codes. Add [your approximate location](#eibi-home) for distance.
4. Compare the size and last lines of each saved file with the download. Eject and restart normally. [Set the clock](#clock), tune to a listed AM frequency and pause for the lookup.

![Example schedule headed BC B25 and Frequency Version in a text editor.](./img/miniv3eibi.png)

_Check “Frequency Version” and the season dates near the top. This picture shows a historical winter edition. Image by H. J. Berndt._

### Reading a schedule line {#eibi-line}

Read from left to right. Find the **kHz** frequency, then check the **UTC start and end times** and **days** (1 is Monday). The remaining columns name the country or broadcaster code, station, language and target region. Remarks can include a site code. [How to read a schedule](/learn/reading-a-schedule#schedule-line) explains the abbreviations.

### What appears on the radio {#eibi-behaviour}

![Radio on 6160 kHz AM with SWRadioGold on one line and 0800–1600 Mo–Fr D Shortwave Radio Gold below.](./img/miniv3hardcopy2.png)

_“SWRadioGold” is a directory label. The line underneath gives a weekday transmission from 08:00 to 16:00 UTC. These two lines can disagree because they come from different files. Image by H. J. Berndt._

The clock helps select the right hour, but the firmware ignores the target region. If several stations use a channel, listen for a spoken identification and compare the language with the schedule.

### Update an existing schedule {#eibi-edit}

Berndt [recommends editing in place](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2). Back up the original first.

1. In drive mode, open `eibi.txt` **on the radio** with a plain-text editor.
2. For a full update, open the [new frequency list](http://www.eibispace.de/dx/eibi.txt), select all and copy. Select all in the editor and paste. Preserve spaces, line breaks and frequency order.
3. Save, wait for the write to finish, then check the last lines. Close the editor and file manager. Check that the [site codes](#eibi-download) are current too.
4. Eject, restart normally and try a frequency near the end of the schedule.

### Transmitter site and distance {#eibi-distance}

After the frequency search, look above the dial for the site name and at the top for distance in kilometres. Orange means the clock is unsynchronised. The radio estimates the distance to the **transmitter** from its coordinates. This says little about how strong the signal will be.

![WRMI Miami at 15770 kHz with the Okeechobee FL transmitter site and 7492 km shown on screen.](./img/miniv3TXfl.jpg)

_The station name says Miami, but the transmitter used in the calculation is in Okeechobee. Image by H. J. Berndt._

![A second screen on 13670 kHz showing Mahajanga, 8291 km and 01.01.1970.](./img/miniv3RXmdg.jpg)

_The distance can appear even when you’ve set the time manually and the date still reads 01.01.1970. Image by H. J. Berndt._

#### Set your own location {#eibi-home}

Add a `home` line to [`setting.txt`](#setting-txt) with latitude first and longitude second. Use approximate town coordinates. The example uses central Munich. If the file exists, keep the single header at the top.

```text
9997
home 48.137200, 11.575600
```

If you omit `home`, the November build uses a default position near Düsseldorf (51.198467, 6.879189). An export of `settings.txt` can include your coordinates. Check before sharing it.

### Troubleshoot an EiBi lookup {#eibi-mistakes}

| Symptom                     | Check                                                                                        |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| No matching text            | File name, frequency-sorted layout, normal restart and a listed frequency                    |
| Only lower frequencies work | Compare the last lines of `eibi.txt` with the original. A full drive can cut the file short. |
| Unexpected name             | Check UTC, the season dates and other broadcasters sharing the channel.                      |
| Missing or wrong distance   | Check `README.txt`, the site code, the `home` coordinates and their order.                   |

### Which clock do the files use? {#clock}

Tune a strong [FM station sending RDS time](./everyday-use.md#fm) and wait through a minute change. Verify the date and [both clock readings](./controls.md#time-shown). EiBi and the [beacon display](./scanning.md#ibp) use UTC. The playlist and band monitor use local time with RDS. The scan header and file dates depend on the clock at export.

#### Manual time and date {#clock-numpad}

The [NumPad](./controls.md#time-date) sets local time and UTC to **the same value**. For schedule lookup, we suggest entering UTC. A playlist would then need times in UTC too. For example, 20:00 in Munich in summer is 18:00 UTC. Enter the date separately if you want it on your logs.

## Empty files that switch features on {#flag-files}

<span id="flags"></span>

Create an empty file with the exact name below, **without an extension**, in the top level of the drive. Eject and restart. Remove it and restart to undo the change.

| File        | Effect                                                                                                           |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `greyscale` | Start in black and white                                                                                         |
| `inverse`   | Invert light and dark together with `greyscale`                                                                  |
| `rotate`    | Turn the screen upside down to put the knob on the left                                                          |
| `noserial`  | Suppress much of the automatic serial output, including scan results                                             |
| `ble`       | On the [BLE build](./remote-control.md#ble), enable Bluetooth after about 30 seconds if you leave the knob alone |

**After a Bluetooth install**, check the [Web Flasher result](./flashing.md#berndt-flasher) or look for `ble` and `noserial` in drive mode. If either is missing, create an empty file with that name in the drive root. On Windows, turn on **View → File name extensions** to catch a hidden `.txt`. The [flasher guide](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#ble-files) also gives commands for Windows, macOS and Linux. Eject, restart normally and leave the knob alone for 30 seconds.

### When a flag appears to do nothing {#flag-mistakes}

Show extensions in the file manager and check for a hidden `.txt`. For inverse greyscale, create both `inverse` and `greyscale`. The standard build ignores the BLE shortcut.

### Display and power settings {#greyscale}

#### Tint {#tint}

Use `greyscale 1` with a `tint` value in `setting.txt`. To try the effect without editing files, [use Backlight 60, 61 and 62](./controls.md#display).

#### Slow processor mode {#slow-fast}

`slow 1` saves power but disables decoding. To restore normal operation, remove that line and restart. [Backlight 44](./controls.md#slow-fast) switches speed while running.

## Save a screenshot {#hardcopy}

Set **Backlight 50** and hold for **Freeze**. In drive mode, look for a `.bmp` file in the top level. The [firmware images](./firmware-image.md#files) contain `hardcopy.bmp`, while an older example shows `capture.bmp`. Try a [serial screenshot](./remote-control.md#screenshot) if the image is missing or has shifted lines. Screen capture varies by hardware and build. [Check your unit](./check-on-your-radio.md#check-screenshot).

## Save messages in logfile.txt {#logfile}

Set **Backlight 66** and hold for **Freeze** to save the radio’s recent message history before power-off. The buffer can include RTTY messages, EiBi matches and FM RadioText. To review it without a flash write, use **20 Decoder → Replay** or the serial command `log`. [Read the example log](./scanning.md#log).

## Sources {#sources}

- H. J. Berndt’s [drive and exports](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings), [file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist), [EiBi lookup](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [distance](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km) and [logging](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile) sections.
- [Firmware tables](./firmware-image.md#files), [V4 observations](./remote-control.md#observed) and [source index](./sources.md).
- Wellenplan’s receiver profile in `src/adapters/receivers/ats-mini-berndt/`, especially `export.ts`, `settings.ts` and `serial.ts`.
