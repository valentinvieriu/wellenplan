# Your radio

Wellenplan does not hard-code a radio. One **receiver profile** is configured in `wellenplan.config.ts`, and the planner asks it for everything radio-specific. This page describes what that gives you. The reference setup is the **ATS Mini V4 with H. J. Berndt's firmware**, documented in full under [ATS Mini V4 (Berndt)](/receivers/ats-mini-berndt/).

## What the receiver profile provides

| Part               | What you see in the planner                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| **Capabilities**   | Frequency ranges, modes and the number of memory slots the radio has.                                                             |
| **Tuning hints**   | In the detail view of a broadcast: step, mode, bandwidth and notes for the radio's menu (for example "Band SW2 (5500–6500 kHz)"). |
| **Band presets**   | The radio's own band menu, if the profile lists it: the planner is grouped by it (see below).                                     |
| **Exporters**      | One button per export format on "My list", for example the files the radio reads from its USB drive.                              |
| **Importers**      | One button per import format, for example the scan file the radio writes, to show measured FM stations.                           |
| **Assistant tips** | Short radio-specific hints the assistant may quote.                                                                               |
| **Backup files**   | Which files `vp run backup` copies from the radio's drive.                                                                        |

The planner never checks which receiver is configured: it renders whatever the profile offers. A different radio means a different profile, nothing else. See [Fork & adapt](./fork-and-adapt.md#write-a-receiver-adapter).

## Tuning a broadcast

Open any block in the schedule. The drawer shows frequency, mode, step and bandwidth from the profile's tuning hint, plus the reasons behind the score. Amateur bands and the DWD weather RTTY show _activity, not a schedule_: you find them by searching.

## Grouped like the radio

The planner's band chips and sections follow the radio's own band menu, if the receiver profile lists one (on the ATS Mini: FM, MW1, MW2, MW3, 80M, SW1 to SW9, 40M, 20M, 15M, CB, 10M, ALL). What you see on a chip is what you select on the radio's BAND menu.

- **What a chip shows:** everything inside that band's range, as on the radio. Bands overlap, so the same station can be listed under several chips: `MW1` (150 to 1720 kHz) shows longwave and all of mediumwave including what `MW2` shows, and 7200 to 7300 kHz appears under both `40M` and `SW3`. The count on a chip is the number of frequencies in its range.
- **What ALL shows:** the full range (145 to 30000 kHz), so everything except FM. It is the radio's "all bands" entry, so there is no separate "All bands" chip. (Newer firmware builds call this entry "SW".) A profile with presets but no catch-all entry keeps an "All bands" chip that lists each frequency once.
- **Where the broadcast band shows:** inside a group, the international meter band is the second label. When all rows share one band, the group header names it (`SW6 13000–14000 kHz 22 m`). Otherwise a slim line marks each change (`49 m · 5900–6200 kHz · 12 on air`, `between bands · 4 on air`).
- **By frequency:** the dial keeps its columns (meter bands dense, the stretches between them folded). The chips jump to the first column of a preset, the highlighted chip is the narrowest band that holds the frequency at the left edge, and the scale line reads `SW2 · 49 m · on air at 20:47`.
- **Tune dock:** names the narrowest band that holds the frequency, the best one to select on the radio (`ALL` only for frequencies nothing narrower reaches). Example: `6090 kHz · Radio band [SW2] · 49 m · at 20:47`. On a phone only the tag follows the frequency.
- **Drawer:** the tuning hint names the same preset, for example `Band SW2 (5500–6500 kHz)`.

To group by the broadcast bands instead (49 m, 41 m and so on, with the radio's preset as the secondary label), set `planner: { groupBy: "bands" }` in `wellenplan.config.ts`. A profile without presets always uses the broadcast bands. If the radio's firmware regroups its bands, only the preset table changes: see [Fork & adapt](./fork-and-adapt.md#write-a-receiver-adapter). The ATS Mini table is described in [Bands](/receivers/ats-mini-berndt/bands).

## Plan to radio: My list

Pick broadcasts and FM stations into "My list". The profile's exporters turn the list into files for your radio and report warnings (for example a label that is too long). Copy the files to the radio as its own documentation describes.

For the ATS Mini this means `user.txt` and `mem.txt`; the exact formats, the slots to keep free and the safe copy procedure are in [Files on the radio](/receivers/ats-mini-berndt/files).

The `mem.txt` export writes, for each AM or SSB memory, the band code of the radio's BAND menu entry that holds the frequency (1755 kHz gets `3` for MW3, 6090 kHz gets `6` for SW2), and the dialog lists the codes it used. FM entries keep band `0`. The radio writes such narrow codes itself when it exports memories, but importing them through `mem.txt` has not been confirmed on a device. If a file does not load, set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts`: every non-FM memory then gets the all-band code (`19`), the documented safe value.

## Radio to plan: scan import

Importers read what the radio measured. On the ATS Mini, an ETM scan (`etm.txt`) adds the stations your radio really heard to the FM lane, marked as measured and stored per place. Measured stations also tell you how well the model fits your location; see [calibrating the model](./how-we-calculate.md#how-to-calibrate-it-yourself).

## Backups

Before you change anything on the radio, back it up:

```sh
vp run backup -- /Volumes/<RADIO>
```

The script copies the files named by the profile into `radio-backups/<receiver>/<YYYY-MM-DD>/` and writes a `manifest.json`. A snapshot identical to the previous one is skipped. `radio-backups/` is git-ignored personal data and is never committed.

## Device details

Everything specific to the ATS Mini lives in its own section: [overview](/receivers/ats-mini-berndt/), [quick start](/receivers/ats-mini-berndt/quick-start), [files](/receivers/ats-mini-berndt/files), [controls](/receivers/ats-mini-berndt/controls), [scanning](/receivers/ats-mini-berndt/scanning), [decoders](/receivers/ats-mini-berndt/decoders), [image decoders](/receivers/ats-mini-berndt/image-decoders), [remote control](/receivers/ats-mini-berndt/remote-control) and [troubleshooting](/receivers/ats-mini-berndt/troubleshooting).
