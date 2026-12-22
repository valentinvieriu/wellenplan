# USB drive and backups

## What do you need to save? {#short}

**Copying the drive saves only the files already on it.** A station you just stored in a memory slot may be missing from the last export. Make a fresh export to capture what the radio holds now.

- **A scan you just finished?** [Export it now](#export) with Backlight 53. Switching off to inspect the drive loses the live list. Exporting replaces an older `etm.txt`.
- **Your setup before an edit or update?** [Copy the existing files](#usb-drive), [export the current lists](#export), then [copy and check the new files](#verify).
- **Before flashing?** A [standard update](./flashing.md#what-changes) resets stored memories and settings on the builds checked here. Make fresh exports and [back up the whole chip](./flashing.md#backup-original) for a complete rollback. [How to restore individual lists](#restore).

## Two ways to switch on {#first}

![Hold the knob at switch-on to copy files. Release it for normal operation and exports. The radio reads mem.txt, user.txt and setting.txt and writes memo.txt, stations.txt and settings.txt.](./img/quick-start-modes-files.svg)

_Compare the file names in the lower half. The extra “o” in `memo.txt` means it came **out** of the radio._

Every normal start reapplies `mem.txt`, `user.txt` and `setting.txt` if present. If you have an older import waiting on the drive, [check what it will change](./files.md#replace) before restarting.

## Open the drive {#usb-drive}

1. Switch off. Press the knob in and hold it while switching on.
2. Look for the drive symbol. Connect a **USB data cable** to the computer. A phone or tablet with USB OTG support can also read the drive.
3. Look for a new removable drive of about **1.3–1.4 MB**. The [Web Flasher guide](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#usb-drive) notes that the label is often **NO NAME**. Check which drive just appeared and open it. The folder you see first is the **root**. Keep the radio’s files there.

![The Mini Radio Flash Drive symbol at startup](./img/miniv3flashsplash.png)

_If you see the tuning scale instead, switch off and try holding the knob a little earlier. Image by H. J. Berndt._

See the symbol but no drive? Reconnect the cable while still in drive mode, try a known data cable and close any program using the serial port. [More USB checks](./troubleshooting.md#symptoms-drive).

## Keep the original files {#backup}

Copy everything on the drive into a dated folder on your computer, for example `2026-12-03/before`. Include any files without extensions. Open a few copies to check that you can read them.

![Windows Explorer showing files including memo.txt, etm.txt, settings.txt and noserial](./img/miniv3explore.png)

_Your file list can be shorter. In this example `noserial` has no extension and controls a startup option. Image by H. J. Berndt._

::: warning Check for imports before you restart
An old `mem.txt` or `setting.txt` could overwrite recent changes before you get to export them. After copying the originals, move any unwanted imports off the drive. Leave `user.txt` in place if you want to export your custom AM directory.
:::

Eject the drive through the operating system. Switch off and restart **without pressing the knob**. You should now see the tuning screen. Check the [clock](./everyday-use.md#fm) if you need accurate timestamps.

## Export the current lists {#export}

From the **listening screen**, note your existing **07 SoftMute** and **12 Backlight** values. If you’re preparing a fresh scan, run it with Backlight 40 first.

1. Choose **07 SoftMute → 1**. With **0** you’ll only see the old file or an empty box.
2. Choose **12 Backlight** and set the number in the table below.
3. Back on the listening screen, hold the knob until **Freeze** appears (about 3.5 seconds). Release. Repeat steps 2 and 3 for each file you want.
4. Restore the original Backlight and SoftMute values. Leaving an export number selected means a later Freeze could overwrite your file.

| Backlight | What you save                        | File to look for |
| --------- | ------------------------------------ | ---------------- |
| 51        | Occupied memory slots                | `memo.txt`       |
| 52        | Active AM station directory          | `stations.txt`   |
| 53        | Completed ETM scan, before power-off | `etm.txt`        |
| 54        | A selection of current settings      | `settings.txt`   |

![Example for memo.txt. Set 07 SoftMute to 1 and 12 Backlight to 51. Hold until Freeze appears and restore both settings.](./img/controls-freeze-steps.svg)

_Only 51–54 are list exports. With SoftMute 1, Backlight 55 and Freeze switch the playlist on or off._

## Check the backup {#verify}

Return to [drive mode](#usb-drive). Copy the fresh exports into a second folder such as `2026-12-03/current`, then eject. Open each copy in a plain-text editor. Look for a slot you know in `memo.txt` or a frequency you just received in `etm.txt`. A date in 1970 can mean the clock was unset. [Missing file?](./troubleshooting.md#symptoms-files)

## Restore your lists after a firmware update {#restore}

Check the drive before the first normal start. An older `mem.txt` can reload old slots even when a newer `memo.txt` sits beside it.

1. Keep the originals on your computer. Prepare a working copy of each file you want to restore and check its first line.

   | Saved file     | Import name   | First line | What to check after restarting                                                                         |
   | -------------- | ------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
   | `memo.txt`     | `mem.txt`     | `9999`     | Check each [listed slot](./memories-and-stations.md#mem-install) with **18 Recall**.                   |
   | `stations.txt` | `user.txt`    | `9998`     | Check **21 Station**. Only use this for a [custom AM directory](./memories-and-stations.md#user-edit). |
   | `settings.txt` | `setting.txt` | `9997`     | Restore only [settings you’ve checked](./files.md#setting-one).                                        |

2. Copy the imports into the root of the drive, eject it and restart with the knob released. Check the result on the radio.
3. Once the slots are right, remove `mem.txt` in drive mode so **Store** changes survive a restart. Leave `user.txt` for your own labels and `setting.txt` for any intentional overrides. Eject and restart. [What happens if I remove a file?](./files.md#replace)

::: warning Check each setting before restoring it
In the November build the export reverses the flags `seek`, `play` and `noise`. [Check the values](./files.md#setting-values) and copy just the overrides you need into `setting.txt`. Keep the original export intact.
:::

The [Web Flasher restore guide](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#import-memories) covers the same file pairs. Keep [`etm.txt`](./scanning.md#etm-txt) as a scan report. The radio has no matching import.

### Alternatives on a computer {#computer}

A local copy of [Radio Control](/radio-control/using) can read lists over USB serial while the radio is running. The public website can’t connect to a radio.

If you have the repository, this command saves a dated snapshot of the files **matched by the receiver profile**. Replace the example path with your mounted drive.

```sh
vp run backup -- "/Volumes/NO NAME"
```

Snapshots go under `radio-backups/ats-mini-berndt/`. An unchanged set is skipped. Use `--label before-update` to label a snapshot or `vp run backup` to list snapshots. The script can miss other files, including screenshots with unexpected names. Use your file manager for a complete copy.

## Sources {#sources}

Berndt’s [drive instructions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [Backlight table](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight) and [settings](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#settings). The snapshot command runs `scripts/radio-backup.ts`.
