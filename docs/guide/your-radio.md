# Your radio

Wellenplan does not hard-code a radio. One **receiver profile** is configured in `wellenplan.config.ts`, and the planner asks it for everything radio-specific. This page describes what that gives you. The reference setup is the **ATS Mini V4 with H. J. Berndt's firmware**, documented in full under [ATS Mini V4 (Berndt)](/receivers/ats-mini-berndt/). To see the screen itself, read [Using the Planner](./using-the-planner.md).

## In short {#short}

- The planner knows your radio only through a **receiver profile** in `wellenplan.config.ts`. It does not check which radio is configured: it shows what the profile gives it.
- From the profile you get **tuning hints** (step, mode, bandwidth and menu notes for each broadcast), the radio's **band menu** (the planner is grouped by it), **export** files for the radio, **import** of what the radio measured, and tips for the assistant.
- The radio's band names (BAND presets) and the broadcast bands (metre bands) are two different naming systems ([BAND presets and metre bands](/receivers/ats-mini-berndt/concepts#bands)). The same frequency has a name in each, for example 6090 kHz is `SW2` on the ATS Mini and the 49 m band in the schedule. The planner shows both ([below](#grouped)).
- Everything about the ATS Mini itself is in [its own section](/receivers/ats-mini-berndt/).

## What the receiver profile provides {#what-the-receiver-profile-provides}

| Part               | Where it shows                                                                                                                                                                                       |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Capabilities**   | The frequency ranges, modes and number of memory slots the radio has. The profile declares them, but nothing in the planner reads them yet.                                                          |
| **Tuning hints**   | In the detail view of a broadcast: step, mode, bandwidth and notes for the radio's menu (for example "Band SW2 (5500–6500 kHz)").                                                                    |
| **Band presets**   | The radio's own BAND presets (menu 10), if the profile lists it: the planner is grouped by it (see below).                                                                                           |
| **Antenna socket** | In the detail view's Antenna section: whether the socket is high-impedance or matched decides if the tuned size of a rod is the advice ([how it is calculated](./how-we-calculate.md#antenna-size)). |
| **Exporters**      | In "My list": one section per export format with Copy and Download buttons, for example the files the radio reads from its USB drive. The detail view shows the same lines for one broadcast.        |
| **Importers**      | The "Import from radio" button (under "More" on a narrow screen): a choice of file type, for example the scan file or the memories the radio writes.                                                 |
| **Assistant tips** | Short radio-specific hints the assistant may quote.                                                                                                                                                  |
| **Backup files**   | Which files `vp run backup` copies from the radio's drive. This is a command, not part of the planner screen.                                                                                        |
| **USB link**       | The [Radio page](#radio-page), on a local copy of the site: the commands the radio takes over its USB serial port, if the profile lists them.                                                        |

The planner never checks which receiver is configured: it renders whatever the profile offers. A different radio means a different profile, nothing else. See [Fork & adapt](./fork-and-adapt.md#write-a-receiver-adapter).

## Tuning a broadcast {#tuning-a-broadcast}

Open any block in the schedule. The detail view (the drawer) shows the audibility over time and the reasons behind the score, the facts of the broadcast, and under "Tune it on your ..." the frequency, mode, step and bandwidth from the profile's tuning hint with its notes, plus the export line for the radio and a button to add the broadcast to My list. Amateur bands and the DWD weather RTTY are marked _activity, not a schedule_: they have their own rows in the list view and hatched blocks on the dial.

## Grouped like the radio {#grouped}

![One frequency axis from 5000 to 7600 kHz. Top: the radio's presets as blue bars, SW1 ending at 5510, SW2 from 5500 to 6500, 40M from 6500 to 7300, SW3 from 7200, and a thin bar for ALL spanning everything. Below: the broadcast bands as green bars, 60 m at the left edge, 49 m from 5900 to 6200 and 41 m from 7200 to 7450. A yellow dashed line at 6090 kHz crosses SW2, ALL and 49 m. Below the axis, a box lists what the planner shows for 6090 kHz: the chips SW2 and ALL, the dock text, the section line and the drawer line.](./img/your-radio-presets.svg)

_6090 kHz has two names: SW2 on the radio's BAND menu and 49 m in the schedule. The radio's presets overlap each other and ignore the broadcast bands; the planner shows both names. Illustration._

The planner's band chips and sections follow the radio's own band menu, if the receiver profile lists one (on the ATS Mini: FM, MW1, MW2, MW3, 80M, SW1 to SW9, 40M, 20M, 15M, CB, 10M, ALL). What you see on a chip is what you select on the radio's BAND menu.

- **What a chip shows:** everything inside that band's range, as on the radio. Bands overlap, so the same station can be listed under several chips: `MW1` (150 to 1720 kHz) shows longwave and all of mediumwave including what `MW2` shows, and 7200 to 7300 kHz appears under `40M`, `SW3` and `ALL`. Only presets with something to show get a chip. The count on a chip is the number of frequencies on air at the selected time and level, in **On air now**, and the number of audible columns, in **By frequency**.
- **What ALL shows:** the full range (145 to 30000 kHz), so everything except FM. It is the radio's "all bands" entry, so there is no separate "All bands" chip. (Newer firmware builds call this entry "SW".) A profile with presets but no catch-all entry keeps an "All bands" chip that lists each frequency once.
- **Where the broadcast band shows:** inside a group, the international metre band is the second label. When all rows share one band, the group header names it (`SW6 13000–14000 kHz 22 m`). Otherwise a slim line marks each change (`49 m` with its range and `12 on air`, or `between bands` with its count).
- **By frequency:** the dial keeps its columns (metre bands dense, the stretches between them folded). A chip jumps to the first column of that preset that has something audible at the chosen level (or to its first column if nothing is). The highlighted chip is the one you clicked last while the left edge of the view is still inside its range, otherwise the narrowest preset that holds the frequency at the left edge. The scale line reads `SW2 · 49 m · on air at 20:47`.
- **Tune dock:** names the narrowest band that holds the frequency, the best one to select on the radio (`ALL` only for frequencies nothing narrower reaches). Example: `6090 kHz · Radio band [SW2] · 49 m · at 20:47`. On a narrow screen the tag sits right after the frequency, and the words "Radio band" and the time are dropped.
- **Drawer:** the tuning hint names the same preset, for example `Band SW2 (5500–6500 kHz)`.

To group by the broadcast bands instead (49 m, 41 m and so on, with the radio's preset as the secondary label), set `planner: { groupBy: "bands" }` in `wellenplan.config.ts`. A profile without presets always uses the broadcast bands. If the radio's firmware regroups its bands, only the preset table changes: see [Fork & adapt](./fork-and-adapt.md#write-a-receiver-adapter). The ATS Mini table is described in [Bands](/receivers/ats-mini-berndt/bands).

## Plan to radio: My list {#plan-to-radio-my-list}

Pick broadcasts and FM stations into "My list" ("Add to my list" in the detail view). The profile's exporters turn the list into files for your radio, show them as text with Copy and Download buttons, and report warnings (for example a label that is too long). Copy the files to the radio as its own documentation describes.

For the ATS Mini this means `user.txt` and `mem.txt`; the exact formats, the slots to keep free and the safe copy procedure are in [Files on the radio](/receivers/ats-mini-berndt/files).

The `mem.txt` export writes, for each AM or SSB memory, the band code of the radio's BAND menu entry that holds the frequency (1755 kHz gets `3` for MW3, 6090 kHz gets `6` for SW2), and the dialog lists the codes it used. FM entries keep band `0`. The radio writes such narrow codes itself when it exports memories, but importing them through `mem.txt` has not been confirmed on a device. If a file does not load, set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts`: every non-FM memory then gets the all-band code (`19`), the documented safe value.

## Radio to plan: scan import {#radio-to-plan-scan-import}

Importers read what the radio measured. The "Import from radio" button offers the file types the profile knows. On the ATS Mini there are two: an ETM scan (`etm.txt`, the radio's ETM list) and the radio's memories (`memo.txt`). FM stations from a file join the FM band, marked as measured; other stations mark their frequency in the schedule. They are stored in your browser per place, and "Clear imported" removes them. Measured stations also tell you how well the model fits your location; see [calibrating the model](./how-we-calculate.md#how-to-calibrate-it-yourself).

## Straight over USB: the Radio page {#radio-page}

On a local copy of the site (`vp run dev`) the navigation has a [Radio](/tools/radio) page. It talks to the radio over the USB cable from the browser itself, with no extra program. Pick the baud rate (the port speed), press "Connect" and choose the radio's port in the browser's dialog; the browser asks only the first time. It needs Chrome, Edge or Opera on a computer; other browsers cannot reach serial devices.

The page starts with the speed in the receiver profile (9600 Bd for the ATS Mini) and remembers the one you choose. If the port opens but the radio does not answer, press "Disconnect" and try another speed: the reference unit answered at 9600 Bd in every test, while the guide of another browser app, [ATS Mini Controller](https://atsminiradio.com/en/guides/alternative-firmware), reports a radio with this firmware that answered at 115200 Bd and not at 9600 (read 1 December 2026). The bar at the top shows whether the radio is connected and at which speed. The page holds the port from "Connect" to "Disconnect", and no other program can use it in between: disconnect before you open a terminal program or flash firmware. A radio that is unplugged or switched off shows as disconnected.

What it offers comes from the receiver profile, and the page shows a tab only when the profile has the matching part. On the ATS Mini there are four tabs: Overview, Settings, Memories and Stations. The bar at the top shows the connection. The radio takes one command about every 7 seconds, so every button needs a moment, and the bar shows the wait.

**Overview.** "Now on the radio": the frequency, signal and battery as a snapshot (with its age and a Refresh button), tuning, the volume, setting the clock, and the radio's screen with a save link. Below it, where the three lists stand, with "Read all from the radio" (each tile opens its tab). Then a scan whose result you can import for your place, like a scan file, and the drive: its files, the free space, and a View button for text files.

**One way of working for all three lists.** Settings, memories and stations follow the same steps:

1. Read the list from the radio.
2. Change it in the browser. This is a draft. It is kept in the browser's storage together with what the radio held when you last read it, so it survives a reload and you can edit it without the radio connected.
3. Look at what differs. Each tab shows the number of changes and marks the changed rows.
4. Sync it to the radio. Afterwards the page reads the list back and compares it with what it sent. What still differs stays marked. The page also keeps a copy of the list from before the last sync in the browser, which you can restore.

The page accepts the reply to a read only if it starts with the header of the list, and checks the size of each file it reads against `dir`, because the radio can cut a reply short without saying so. When the radio refuses a record, the page says which and keeps the port open. The tune control offers FM and AM only; the mode stays as it is on the radio.

If you read again while the draft has changes, your own changes stay and everything else takes the radio's state. "Discard changes" returns to what the radio held. Each list can also be downloaded as the file it would be on the drive (`setting.txt`, `mem.txt`, `user.txt`).

**Settings.** Every key of `setting.txt` that the firmware reads, in groups. Each has an explanation, its accepted values (as names where the firmware has option names) and where the knowledge comes from: the author's notes, read from the firmware, or inferred. A setting is either "not set" (no line, so the radio keeps its own value) or set to a value (a line). The file should list only what you want forced at every start. If the radio has written its own export (`settings.txt`), the page shows the radio's value beside each setting. Keys the page does not know are carried along unchanged. Sync writes `setting.txt`, and it takes effect when you switch the radio off and on. The keys are described in [Files on the radio](/receivers/ats-mini-berndt/files#setting-values).

**Memories.** The 64 slots. Each occupied slot shows the frequency and mode the radio stores, and what Wellenplan knows about that frequency: the name from My list, the stations the schedule lists there (language, time, transmitter site, and whether one is on air now) and, for FM, the station and transmitter. You can give a slot a name of your own. **Names stay in the browser:** the radio stores only frequency, band code, mode and BFO. Add favourites from My list with a button or by dragging them onto a slot. Reorder by dragging or with the up and down buttons (what lies between shifts by one), remove slots, compact the list or sort it by frequency. A memory keeps the radio's own band code and BFO value when it moves. Sync sends only the slots that differ and reads the memories back; a removed slot is freed. **The `mem.txt` trap:** if `mem.txt` is on the radio's drive, the radio writes its slots again at every start, so your sync would be undone. The page reads that file too, warns, and offers to remove it. Formats: [Files on the radio](/receivers/ats-mini-berndt/files#mem-txt).

**Stations.** Your own station directory, the file `user.txt`. Add entries from My list (AM, mediumwave and shortwave only: FM names come from RDS) or by frequency. Edit the labels (ASCII, at most 17 characters; why, see [Files on the radio](/receivers/ats-mini-berndt/files#user-txt)). Each row shows what the schedule knows about the frequency. The list sorts itself by frequency. "Start from the radio's directory" copies the directory the radio uses now into the draft. Sync writes `user.txt`; the radio loads it at once and reports the count, which the page checks. Syncing an empty list brings the built-in directory back. The radio accepts 147 to 30000 kHz and 1000 entries. Format: [Files on the radio](/receivers/ats-mini-berndt/files#user-txt).

**How files are written.** The radio works through a file slowly and its input buffer is small, so the page sends `copy <file>` and then the content one line at a time, with a pause after each line (0.35 s, and 0.45 s for a memory record). Before it writes a file it asks for `dir` and stops if the drive does not have room, because a full drive stores an empty file without an error ([a full drive](/receivers/ats-mini-berndt/files#drive-full)). Back up first (see below).

**What was tested on a radio.** On the reference unit these worked: reading the status, the lists and files, `dir`, the memory import and freeing a slot, `remove`, and `copy` with a short file sent as one block (including writing `setting.txt` and reading it back). **Not yet tried on a radio:** the page's own writing, that is sending a `copy` or a memory block line by line with pauses, writing `user.txt` with `copy`, an empty `user.txt`, and long lists. The editor was tested in a browser against a stand-in for the radio only. Start with a backup and small changes.

The page is switched off on the published site because it writes to a radio. Details of the commands: [Remote control](/receivers/ats-mini-berndt/remote-control#observed).

## Backups {#backups}

Before you change anything on the radio, back it up:

```sh
vp run backup -- /Volumes/<RADIO>
```

The script copies the files named by the profile into `radio-backups/<receiver>/<YYYY-MM-DD>/` and writes a `manifest.json`. A snapshot identical to the previous one is skipped. `radio-backups/` is git-ignored personal data and is never committed.

## Device details {#device-details}

Everything specific to the ATS Mini lives in its own section: [overview](/receivers/ats-mini-berndt/), [quick start](/receivers/ats-mini-berndt/quick-start), [files](/receivers/ats-mini-berndt/files), [controls](/receivers/ats-mini-berndt/controls), [signal and noise](/receivers/ats-mini-berndt/signal), [antennas](/receivers/ats-mini-berndt/antennas), [scanning](/receivers/ats-mini-berndt/scanning), [decoders](/receivers/ats-mini-berndt/decoders), [image decoders](/receivers/ats-mini-berndt/image-decoders), [remote control](/receivers/ats-mini-berndt/remote-control) and [troubleshooting](/receivers/ats-mini-berndt/troubleshooting).

## Sources {#sources}

- The receiver profile and its parts: `wellenplan.config.ts` and `src/adapters/receivers/ats-mini-berndt/`; the contract is `src/ports/index.ts`. See [Fork and adapt](./fork-and-adapt.md#write-a-receiver-adapter).
- The ATS Mini preset table and the files the radio reads and writes: [Bands and presets](/receivers/ats-mini-berndt/bands) and [Files on the radio](/receivers/ats-mini-berndt/files).
- The score behind the chips: [How we calculate](./how-we-calculate.md).
