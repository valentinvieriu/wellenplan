# Quick start and backup

This page covers the first things to do with the radio: how to reach its USB drive, how to back up everything on it before you change anything, and how to export your memories, stations and settings.

## In short {#short}

- The radio has two start modes: **drive mode** (hold the knob at power-on) shows the files to a computer, the **normal start** runs the radio and applies import files ([start modes](#first), [how to reach the drive](#usb-drive)).
- [Back up the files](#backup) before you change anything. Before a firmware update, [export the current values](#export) too. Even a standard install resets stored settings and memories. [Restore them from the exports](#restore) afterwards.
- An export is written only in **normal use**, never in drive mode: SoftMute not 0, a Backlight number 51 to 54, hold the knob until Freeze appears ([export](#export)). Then restart in drive mode and copy the file out.
- If an expected export is missing, the usual cause is **SoftMute 0** (the file is shown on the screen instead of written) or that you exported while in drive mode ([export](#export), [troubleshooting](./troubleshooting.md#start)).
- What each file contains: [Files and formats](./files.md#which-file). The four lists behind the files: [concepts](./concepts.md#lists).

::: tip Radio Control
On a local copy of this site, [Radio Control](/radio-control/using) can read the radio's files, settings, memories and station directory over USB, so you can take a backup without the drive mode. The steps below still work without a computer program.
:::

## What you need to know first {#first}

The radio has two start modes. In **drive mode** (the knob, a rotary encoder, held down at power-on; see [concepts](./concepts.md#knob)) it acts as a USB stick, so a computer or phone can copy files in and out. In the **normal start** (knob not pressed) it runs as a radio, and at every such start it reads the import files it finds on the drive (`mem.txt`, `user.txt`, `setting.txt`, `eibi.txt`) and applies them. An import file therefore keeps acting on every boot until you remove it. The radio writes the export files (`memo.txt`, `stations.txt`, `etm.txt`, `settings.txt`) itself during normal use, when you set the Backlight number and hold the knob until Freeze appears ([devlog #drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile)). The import and export names are close (`mem.txt` and `memo.txt`, `setting.txt` and `settings.txt`, `user.txt` and `stations.txt`), so check which one you mean.

![A flow from power on to two start modes. Drive mode: knob held, the computer sees the files. Normal start: the radio reads import files. Below, three pairs of files side by side with their first-line numbers: mem.txt with memo.txt (9999), user.txt with stations.txt (9998), setting.txt with settings.txt (9997); then eibi.txt and README.txt as import only and etm.txt as export only](./img/quick-start-modes-files.svg)

_The left column is what you put on the drive, the right column is what the radio writes. Pairs share a first-line number. Illustration._

## Access the internal USB flash drive {#usb-drive}

1. Switch the radio off.
2. Hold the knob down while turning the radio on.
3. Look for the drive symbol on the radio. Connect a USB data cable to the computer or use USB OTG with a compatible mobile device. Look for a new removable drive of about **1.3 to 1.4 MB**. The [Web Flasher guide](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#usb-drive) reports the name **NO NAME** on many systems. The label can vary, so check which drive appeared. If none appears, reconnect the cable with the radio still in drive mode.
   ![The radio start screen in drive mode: USB stick symbol with the text Mini Radio Flash Drive](./img/miniv3flashsplash.png)

   _The screen in drive mode. Image: H. J. Berndt._

4. Copy files to and from the top level of the drive. Use a plain-text editor for text files. If a replacement file will not fit on a Mac, [check the drive's hidden Trash and companion files](./files.md#drive-full).
5. Safely eject the drive after writes. Switch the radio off and back on **without** holding the knob to run the firmware normally.

![A Windows Explorer window showing the radio drive with six items: capture.bmp, etm.txt, memo.txt, noserial, settings.txt and test.txt](./img/miniv3explore.png)

_The drive on a Windows PC after some exports. Image: H. J. Berndt._

Since December 2025 the radio can act as a USB stick. A phone or tablet reaches the drive through a USB-C to USB-C (OTG) cable. Without the knob pressed at power-on the radio starts as usual and applies any import files it finds. A file written by the radio carries a correct date only when the clock is synchronised (RDS or manual). If the drive misbehaves, see [Troubleshooting](./troubleshooting.md#firmware).

::: warning Flash storage
The drive is ESP32 flash storage, not a conventional USB stick with its own controller. The author rates it at roughly 100,000 write cycles (reads do not count). Always eject after writing, limit unnecessary writes and keep copies elsewhere. See the developer's [USB-Flash-Drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) section.
:::

## Back up first {#backup}

**The radio only updates its exports when you ask it to.** A `memo.txt` from last month can be missing every station you stored since then.

1. In drive mode, copy the files to a dated folder on your computer. Keep this copy so you can recover older exports.
2. Before restarting normally, check for an old `mem.txt` or `setting.txt`. Move any unwanted import off the drive now. Otherwise the radio will apply it again before you can export your latest changes.
3. Eject and restart normally. [Export the current values](#export) with Backlight **51** for memories, **52** for the AM directory and **54** for settings. Return to drive mode and copy the fresh exports to a separate folder. Check the [first lines](#restore) and a few entries.

Before flashing, also [back up the whole chip](./flashing.md#backup-original) if you want to be able to roll back the firmware and data together.

If you have this repository, its backup script takes dated snapshots of the files listed in the receiver profile. It only copies files already on the drive. It cannot trigger exports or save the firmware.

```sh
vp run backup -- /Volumes/<R>
```

Replace `/Volumes/<R>` with the mounted radio drive. On a Mac, if Finder shows **NO NAME**, use `vp run backup -- "/Volumes/NO NAME"`. Without a path, `vp run backup` lists existing snapshots. An optional `--label note` adds a note to the snapshot. The script saves the files in the gitignored folder `radio-backups/ats-mini-berndt/<YYYY-MM-DD>/`. For serial access from a phone or computer, see [Remote control](./remote-control.md#serial-file-commands).

## Export your current configuration {#export}

The radio writes exports only in normal use, not in drive mode:

1. Set **SoftMute to 1** (the default, or another nonzero value): click the knob, turn to **07 SoftMute**, click, turn to the value, click ([how the knob works](./concepts.md#knob)).
2. Select Backlight **51, 52, 53 or 54** the same way: click, turn to **12 Backlight**, click, turn to the number, click.
3. While the radio is running normally (not in drive mode), hold the knob until **Freeze** appears (about 3.5 seconds). This is "Backlight n + Freeze" ([Controls](./controls.md#freeze-steps)). The devlog describes Freeze as freezing the second screen and names no other confirmation, so a success message is not documented: check the file on the drive afterwards.
4. Return Backlight and SoftMute to your desired listening settings afterwards.

| Backlight | Exports                                     |
| --------: | ------------------------------------------- |
|        51 | Memories (`memo.txt`)                       |
|        52 | Station directory (`stations.txt`)          |
|        53 | A previously completed ETM scan (`etm.txt`) |
|        54 | Settings (`settings.txt`)                   |

::: warning SoftMute 0 displays instead of exporting
With SoftMute 0, Backlight 51 to 55 + Freeze shows the existing file in the terminal (the text view on the radio's display, the one used for RTTY and Replay data) instead of writing it; if the file does not exist, an empty info box appears ([devlog #tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight)). This is the most common reason an expected export does not appear on the drive. The other common reason is that the radio was in drive mode, where exports are not made.
:::

Backlight 55 is not an export: with SoftMute nonzero it toggles the playlist, with SoftMute 0 it shows the playlist file ([Controls](./controls.md#backlight): "Activate/deactivate or show the playlist"). That is why the warning above says 51 to 55 while the table lists 51 to 54.

The exported file is written to the radio's flash drive, the file system of the firmware (devlog: "Dateisystem der Firmware (Flash-Drive)"), which is the same drive that drive mode shows; the screenshot in [the drive section](#usb-drive) shows `etm.txt` and `memo.txt` on it after exports. Inferred: the file stays there through the restart into drive mode and a switch-off, as files do on a drive.

If an export is still missing or empty after you check SoftMute and the start mode, [check the free space](./files.md#drive-full) before trying again.

## Restore your lists after a firmware update {#restore}

After a [standard install](./flashing.md#what-changes), check what is already on the drive. The radio applies any surviving import files on its first normal start. An old `mem.txt` can therefore bring back an older set of memories even when a newer `memo.txt` sits beside it.

1. In [drive mode](#usb-drive), put a **copy** of each export you want to restore in the drive root under its import name. If you already have your own `user.txt` or `setting.txt`, you can copy those directly. Keep the originals on your computer.

   | Saved export   | Import name   | First line | What to check after restarting                                                                  |
   | -------------- | ------------- | ---------- | ----------------------------------------------------------------------------------------------- |
   | `memo.txt`     | `mem.txt`     | `9999`     | Check the listed slots in **18 Recall**.                                                        |
   | `stations.txt` | `user.txt`    | `9998`     | Check **21 Station**. Only use this for a custom AM directory.                                  |
   | `settings.txt` | `setting.txt` | `9997`     | Check the settings you chose to [override](./files.md#setting-one). The export is experimental. |

2. Check the first line of each file, eject the drive and restart without holding the knob. Verify the result on the radio.
3. Once the slots are correct, remove `mem.txt` in drive mode so a later restart will keep new changes made with **Store**. Leave `user.txt` in place for a custom directory and `setting.txt` for any overrides you want at every start. Eject and restart. See [what happens when you remove each file](./files.md#replace).

The [Web Flasher's restore guide](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#import-memories) covers the same file pairs. The ETM export `etm.txt` is a scan report with no matching import.

## Sources {#sources}

Devlog sections: [#drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [#softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). Pages here: [Files and formats](./files.md), [Controls](./controls.md#backlight), [Concepts](./concepts.md#knob), [Remote control](./remote-control.md#serial-file-commands), [Troubleshooting](./troubleshooting.md). The backup script is `scripts/radio-backup.ts` in this repository.
