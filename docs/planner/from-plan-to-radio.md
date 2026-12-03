# From plan to radio and back

Wellenplan does not hard-code a radio: one **receiver profile** in `wellenplan.config.ts` tells the Planner what your radio offers. This page follows one listening loop, from the Planner to the radio and back. The reference setup is the **ATS Mini V4 with H. J. Berndt's firmware**, documented in the [ATS Mini handbook](/receivers/ats-mini-berndt/). To see the Planner screen itself, read [Using the Planner](/planner/using-the-planner).

## In short {#short}

- The loop has five steps: find something in the [Planner](/planner/), put it in **My list**, take it to the radio (export files, or [Radio Control](/radio-control/) over USB), listen and scan, then import the scan back into the Planner.
- On the radio the list appears beside its memories and its station directory. In Radio Control you can add favourites from My list to a row or drag them onto it ([Using Radio Control](/radio-control/using#my-list)).
- The Planner knows your radio only through the receiver profile. From it you get **tuning hints**, the radio's **band menu** (the Planner is grouped by it), **export** files, **import** of what the radio measured and tips for the assistant. What the profile provides: [Receiver profiles](/project/receiver-profiles#what-the-receiver-profile-provides).
- The radio's band names (BAND presets) and the broadcast bands (metre bands) are two different naming systems ([BAND presets and metre bands](/receivers/ats-mini-berndt/concepts#bands)). 6090 kHz is `SW2` on the ATS Mini and the 49 m band in the schedule. The Planner shows both ([below](#grouped)).

## The loop {#loop}

1. **Find** a broadcast in the [Planner](/planner/) and open its detail view.
2. **Collect** it in My list.
3. **Take it to the radio:** export the files and copy them to the radio, or write them with Radio Control.
4. **Listen and scan** on the radio.
5. **Import** the scan back into the Planner, so the schedule shows what your radio measured.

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

To group by the broadcast bands instead (49 m, 41 m and so on, with the radio's preset as the secondary label), set `planner: { groupBy: "bands" }` in `wellenplan.config.ts`. A profile without presets always uses the broadcast bands. If the radio's firmware regroups its bands, only the preset table changes: see [Fork and adapt](/project/fork-and-adapt#write-a-receiver-adapter). The ATS Mini table is described in [Bands](/receivers/ats-mini-berndt/bands).

## Plan to radio: My list {#plan-to-radio-my-list}

Pick broadcasts and FM stations into "My list" ("Add to my list" in the detail view). The profile's exporters turn the list into files for your radio, show them as text with Copy and Download buttons, and report warnings (for example a label that is too long). Copy the files to the radio as its own documentation describes, or write them with [Radio Control](/radio-control/using) over USB. There the list appears beside the radio's memories and station directory, and you can add favourites to a row or drag them onto it.

For the ATS Mini this means `user.txt` and `mem.txt`; the exact formats, the slots to keep free and the safe copy procedure are in [Files on the radio](/receivers/ats-mini-berndt/files).

The `mem.txt` export writes, for each AM or SSB memory, the band code of the radio's BAND menu entry that holds the frequency (1755 kHz gets `3` for MW3, 6090 kHz gets `6` for SW2), and the dialog lists the codes it used. FM entries keep band `0`. The radio writes such narrow codes itself when it exports memories, but importing them through `mem.txt` has not been confirmed on a device. If a file does not load, set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts`: every non-FM memory then gets the all-band code (`19`), the documented safe value.

## Radio to plan: scan import {#radio-to-plan-scan-import}

Importers read what the radio measured. The "Import from radio" button offers the file types the profile knows. On the ATS Mini there are two: an ETM scan (`etm.txt`, the radio's ETM list) and the radio's memories (`memo.txt`). FM stations from a file join the FM band, marked as measured; other stations mark their frequency in the schedule. They are stored in your browser per place, and "Clear imported" removes them. Measured stations also tell you how well the model fits your location; see [calibrating the model](/planner/how-we-calculate#how-to-calibrate-it-yourself).

## Sources {#sources}

- The receiver profile and its parts: `wellenplan.config.ts` and `src/adapters/receivers/ats-mini-berndt/`; the contract is `src/ports/index.ts`. See [Fork and adapt](/project/fork-and-adapt#write-a-receiver-adapter).
- The ATS Mini preset table and the files the radio reads and writes: [Bands and presets](/receivers/ats-mini-berndt/bands) and [Files on the radio](/receivers/ats-mini-berndt/files).
- The score behind the chips: [How we calculate](/planner/how-we-calculate).
