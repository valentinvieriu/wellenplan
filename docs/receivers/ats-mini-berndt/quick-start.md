# Quick start and backup

This page covers the first things to do with the radio: how to reach its USB drive, how to back up everything on it before you change anything, and how to export your memories, stations and settings.

## In short {#short}

- The radio has two start modes: **drive mode** (hold the knob at power-on) shows the files to a computer, the **normal start** runs the radio and applies import files ([start modes](#first), [how to reach the drive](#usb-drive)).
- **Back up the whole drive before you change anything** ([back up first](#backup)): copy the files with your file manager.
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
3. Connect a data-capable USB cable to the computer (or use USB OTG with a compatible mobile device). A USB drive symbol should appear on the radio and the computer should show a removable drive (the screenshot below shows it in Windows Explorer). The drive's name is not documented. If not, try unplugging and reconnecting the cable while in drive mode.
   ![The radio start screen in drive mode: USB stick symbol with the text Mini Radio Flash Drive](./img/miniv3flashsplash.png)

   _The screen in drive mode. Image: H. J. Berndt._

4. Copy files to and from the root of this drive. Use a plain-text editor for text files, not a word processor.
5. Safely eject the drive after writes. Switch the radio off and back on **without** holding the knob to run the firmware normally.

![A Windows Explorer window showing the radio drive with six items: capture.bmp, etm.txt, memo.txt, noserial, settings.txt and test.txt](./img/miniv3explore.png)

_The drive on a Windows PC after some exports. Image: H. J. Berndt._

Since December 2025 the radio can act as a USB stick. A phone or tablet reaches the drive through a USB-C to USB-C (OTG) cable. Without the knob pressed at power-on the radio starts as usual and applies any import files it finds. A file written by the radio carries a correct date only when the clock is synchronised (RDS or manual). If the drive misbehaves, see [Troubleshooting](./troubleshooting.md#firmware).

::: warning Flash storage
The drive is ESP32 flash storage, not a conventional USB stick with its own controller. The author rates it at roughly 100,000 write cycles (reads do not count). Always eject after writing, limit unnecessary writes and keep copies elsewhere. See the developer's [USB-Flash-Drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) section.
:::

## Back up first {#backup}

Back up all files on the drive before changing anything, especially `memo.txt`, `stations.txt`, `settings.txt` and any already installed import files. Give the backups dates on your computer. Do not overwrite a working configuration before making a backup.

The simplest method is to copy every file from the radio drive to a dated folder on your computer with your file manager. If you have this repository, its script does the same and keeps dated snapshots:

```sh
vp run backup -- /Volumes/<R>
```

Replace `/Volumes/<R>` with the mounted radio drive (macOS; the script's own example is `"/Volumes/ATS MINI"`, quoted because of the space). The path is required: `vp run backup` without a path only lists existing snapshots. An optional `--label note` adds a note to the snapshot. The script snapshots the radio's files into the gitignored folder `radio-backups/ats-mini-berndt/<YYYY-MM-DD>/`. Put the radio in USB drive mode first (see above). To copy files by hand instead, or to read them from a phone without a drive, see [Remote control](./remote-control.md#serial-file-commands).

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

An export that is missing was either made with SoftMute 0 or never made because the radio was in drive mode. Export in normal mode first, then restart in drive mode and copy the exported files to your computer. See [Files and formats](./files.md) for what each file contains and [Controls](./controls.md#backlight) for the full Backlight table.

## Sources {#sources}

Devlog sections: [#drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [#softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). Pages here: [Files and formats](./files.md), [Controls](./controls.md#backlight), [Concepts](./concepts.md#knob), [Remote control](./remote-control.md#serial-file-commands), [Troubleshooting](./troubleshooting.md). The backup script is `scripts/radio-backup.ts` in this repository.
