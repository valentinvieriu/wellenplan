# Memories and stations

This page is the how-to for the two lists you are most likely to change: the **station directory** (`user.txt`, the yellow markers and names on the AM scale) and the **memories** (`mem.txt`, saved tuning states). It shows how to edit and check them, gives examples, and lists what can change or remove a memory and the typical mistakes. The formats, record fields and band codes are on [Files and formats](./files.md).

## In short {#short}

- Both lists have a file going in and a file coming out: `user.txt` / `stations.txt` for the directory, `mem.txt` / `memo.txt` for the memories ([which file belongs to which list](./files.md#which-file)).
- `user.txt` **replaces** the whole AM directory; `mem.txt` **overwrites** only the slots it lists. Both are applied at every normal start while they are on the drive.
- Export first (Backlight 52 or 51 + Freeze, SoftMute not 0), keep that copy as your backup, edit a copy, then rename it to the import name.
- Verify after the restart: Station for the directory, Recall or `TUNE MEM` for memories, and export again to compare.
- A memory can change or vanish for a few reasons: see [what can change or remove a memory](#mem-change).

::: tip Radio Control
On a local copy of this site, [Radio Control](/radio-control/using) reads the memories and the station directory over USB, shows the difference to your draft and syncs it back with a read-back check. It replaces the file steps below. It does not run on the published site.
:::

## The station directory: user.txt {#user-howto}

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

### Editing and verifying {#user-edit}

Export `stations.txt` (Backlight 52 + Freeze), save a backup, edit a copy and rename it `user.txt`; at the next restart the radio uses that list. If a large import fails, try the exact two-line Ankara example, then a small sorted list without leading spaces before the frequency. Leading spaces do appear in some exports, so they are not proven to be the cause of a failure; the simplified format avoids unnecessary uncertainty. On a serial connection the `user` command reports the number of active user entries and `5` exports the AM directory (see [Remote control](./remote-control.md#serial-files)). Verify via Station, not Recall or ETM. See [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).

The rules the firmware applies when it reads the file (header, range, length, order) are in [How the firmware reads it](./files.md#user-firmware).

### Typical mistakes {#user-mistakes}

- **File ignored.** Check the exact name `user.txt` in the drive root, first line exactly `9998` (otherwise the radio prints `No 9998 found` on serial), integer frequencies from 147 to 30000 kHz in ascending order, plain text with no blank first line, and a normal restart (not drive mode). If a large file still fails, test the exact Ankara example above.
- **Expecting an addition.** The file replaces the built-in list. Your list contains only what is in the file.
- **FM labels.** The directory is AM only. `9550,Charivari` is read as 9550 kHz. Use [`mem.txt`](./files.md#mem-txt) and RDS for FM.
- **Expecting a mode.** Picking a label through Station tunes AM, even if the label says USB or LSB. Use a memory for SSB.
- **Frequency out of range, label too long.** A line below 147 or above 30000 kHz is skipped, and a label is cut to 18 characters (read, see [how the firmware reads it](./files.md#user-firmware)). A file in which no line was taken leaves the built-in directory in use.
- **Comma in a label.** The comma separates frequency and label, so a comma inside a label is likely to break the line (inferred from the format; the devlog does not say).
- **Forgetting the file is there.** It stays in force at every start. Delete it and restart to get the built-in list back.

## The memories: mem.txt {#mem-howto}

The format (five fields per line, the band codes and the author's sample export) is in [Files and formats](./files.md#mem-txt).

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
- **Installing a [checked firmware image](./firmware-image.md#flash-layout)** resets the slots even with **Erase all** off. A surviving `mem.txt` can reload some or all of them at the first normal start.
- **Formatting the drive** deletes your export files. The slots are stored separately and should survive formatting ([why](./files.md#drive-memories)).

**The rule:** export `memo.txt` (Backlight 51 + Freeze, SoftMute not 0) before any flash or format, and copy it to your computer ([Quick start](./quick-start.md#export)). To put the memories back afterwards, rename a copy to `mem.txt`.

### Typical mistakes {#mem-mistakes}

- **Import not applied.** Check the first line `9999`, five fields per line, the import name `mem.txt` (not the export name `memo.txt`), a slot between 01 and 64, and a normal restart. Compare with a fresh `memo.txt` export.
- **Memories keep reverting.** The file is read at every start and overwrites the listed slots each time. Remove `mem.txt` once the import is correct. Removing it does not bring old memories back; import a backed-up `memo.txt` (renamed to `mem.txt`) for that.
- **Overwriting a slot you wanted.** Only the listed slots change, but they change without asking. Export `memo.txt` first and pick unused slots.
- **FM frequency off by a factor of ten.** `09550` on an FM line is 95.50 MHz, on an AM line 9550 kHz. The band code decides: `0` is FM.
- **Guessing the band code.** Use the [table above](./files.md#band-codes), or the safe value 19 (ALL), which accepts 145 to 30000 kHz.
- **Editing an exported text for a later re-upload.** The author says exported text should not be edited if you plan to upload it again, for example after a firmware update.
- **Expecting a name.** There is no name field. FM names come from RDS.

## Sources {#sources}

- [Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [serial memory examples](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).
- [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) for the station directory.
- Firmware readings: [Inside the firmware image](./firmware-image.md).
