# Save tunings and name stations

## Choose what you want to keep {#short}

**To save the station playing now**, use [17 Store and 18 Recall](./everyday-use.md#fresh). For several changes at once, use the USB drive as described here. If you run Wellenplan locally, [Radio Control](/radio-control/using) can also edit the lists and check what the radio read back.

| Goal                                        | Start from     | Give the radio | Effect on restart                   |
| ------------------------------------------- | -------------- | -------------- | ----------------------------------- |
| Return to a frequency in FM, AM, USB or LSB | `memo.txt`     | `mem.txt`      | Writes the slots you list           |
| Show a name at an AM frequency              | `stations.txt` | `user.txt`     | Replaces the **whole** AM directory |

[Export and copy your originals](./quick-start.md#export) before you edit. Keep them intact and make a working copy on your computer. Use a plain-text editor, with the header alone on the first line.

## Add two memories without disturbing the rest {#mem-howto}

### Find two free slots {#mem-fm-example}

Open a fresh `memo.txt`. Each line after `9999` begins with an occupied slot. Suppose you see 01 through 04, then 07. Slots **05 and 06** are available. If your list is different, substitute free numbers from 01 through 64.

To add **95.5 MHz FM** and **6160 kHz AM**, create `mem.txt` containing only these lines.

```text
9999
05,09550,0,0,0
06,06160,19,3,0
```

![Slot 05 holds 95.50 MHz FM. Slot 06 holds 6160 kHz AM. Each row gives the slot, frequency, band, mode and BFO.](./img/files-mem-record.svg)

_Read each record from left to right. Band 0 uses 10 kHz units, so `09550` means 95.50 MHz. With band 19 (ALL or SW), `06160` means 6160 kHz._

The fourth field selects the mode (0 FM, 1 LSB, 2 USB, 3 AM). The final field is the BFO in Hz. Zero is a starting point for the example. Keep the offset from a working sideband memory. [All fields and band codes](./files.md#record-fields).

### Copy, check and remove the import {#mem-install}

1. Enter [drive mode](./quick-start.md#usb-drive). If `mem.txt` is already there, save it on your computer and check which slots it controls before replacing it.
2. Copy the new `mem.txt` to the root, safely eject and switch off. Switch on with the knob released.
3. Choose **18 Recall** and turn to 05 and 06. Check both the frequency and the mode. Click to exit. Export `memo.txt` again and compare it with your backup. The other slots should be unchanged.
4. For a one-time import, remove `mem.txt` from the drive, eject and restart. Check Recall again. The new memories should still be there.

::: warning A file can undo a later Store
Every normal start writes the slots in `mem.txt` again. Removing it stops future writes. To get an overwritten station back, restore its original record from your backup.
:::

### Use a list from the Planner {#planner}

[My list](/planner/using-the-planner#my-list) can generate `mem.txt` for you. Check **First memory slot** before downloading. The exporter sorts by frequency, uses a BFO of 0 and fills consecutive slots up to 64. By default it starts at **50**. It has no way to know which slots are free on your radio.

![A bar showing 15 possible slots from 50 through 64. Entries two to six would overlap beacon slots 51 to 55, and entry fifteen would overwrite a local FM station in slot 64.](./img/memory-slots.svg)

_In this example even a two-station import reaches the first [beacon](./scanning.md#ibp-memories). Pick a clear stretch of slots, or change the slot numbers in a working copy before you import._

### Clear a slot or recover a lost tuning {#mem-change}

- **Clear one slot.** Select ALL in AM, tune to **9999 kHz** and use **17 Store** on the slot you intend to free. Check with a fresh export. The firmware treats a stored frequency of `9999` as empty, including 99.99 MHz in FM units.
- **Restore a slot.** Copy the `9999` header and the missing line from a previous `memo.txt` into `mem.txt`. Follow [the import steps](#mem-install). A backup that omits a slot won’t clear a new entry in that slot.
- **Installing a [checked firmware image](./firmware-image.md#flash-layout)** resets the slots even with **Erase all** off. A surviving `mem.txt` can reload some or all of them at the first normal start.
- **Formatting the drive** deletes your export files. The slots are stored separately and should survive formatting ([why](./files.md#drive-memories)).

### If the memory looks wrong {#mem-mistakes}

| Symptom                 | Check                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| Nothing changed         | `mem.txt` in the root, header `9999`, five fields per line, normal restart. Check for a hidden second `.txt`. |
| Old tuning came back    | A remaining `mem.txt` can reapply that slot on every start.                                                   |
| Wrong frequency or mode | Compare the band and mode fields with [a known record](./files.md#mem-sample).                                |
| No name                 | There is no name field in a memory. FM names arrive over RDS.                                                 |

## Put names on the AM scale {#user-howto}

### What a small directory looks like {#user-example}

```text
9998
6070,Evening
6125,Ankara
6160,Check ID
```

These are example labels. A name appears whenever you tune there, even when the station is off air. **This file would leave only three entries.** To keep the other labels, start from your full export.

### Edit and verify the directory {#user-edit}

1. [Export `stations.txt`](./quick-start.md#export) with Backlight 52. Edit a copy. Keep the `9998` header.
2. Change a label or insert a line in ascending frequency order. Use integer kHz from **147 to 30000**. Keep labels to **17 plain ASCII characters** for safety, with no commas. Keep the list within 1000 entries. [How the firmware reads the list](./files.md#user-firmware).
3. Save as `user.txt`, copy to the drive root, eject and restart normally. A `user.txt` from the Planner is also a complete replacement. Merge any entries you want to keep before copying it.
4. Choose **21 Station**, find your label and click. Check that the radio tunes the expected frequency in **AM**. For several changes, export `stations.txt` again and compare.
5. Leave `user.txt` on the drive to keep the custom directory. Remove it and restart to return to the built-in list, or put your previous `user.txt` back to restore an earlier custom list.

### If a name is missing {#user-mistakes}

Check the exact filename, first line and sort order. Try [Berndt’s two-line example](./files.md#user-format) after backing up. Look in **Station**, not Recall. An entry such as `9550,Local FM` would label **9550 kHz on shortwave**. For time-dependent names use [the EiBi schedule](./files.md#eibi).

## Sources {#sources}

[Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station) and [startup overrides](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logfile) in Berndt’s log. See [file formats](./files.md) for the firmware readings behind the limits.
