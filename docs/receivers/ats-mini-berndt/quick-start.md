# Quick start and backup

## What you need to know first {#first}

The radio has two start modes. In **drive mode** (encoder held down at power-on) it acts as a USB stick, so a computer or phone can copy files in and out. In the **normal start** (encoder not pressed) it runs as a radio, and at every such start it reads the import files it finds on the drive (`mem.txt`, `user.txt`, `setting.txt`, `eibi.txt`) and applies them. An import file therefore keeps acting on every boot until you remove it. The radio writes the export files (`memo.txt`, `stations.txt`, `etm.txt`, `settings.txt`) itself during normal use, when you set the Backlight number and hold the knob until Freeze appears ([devlog #drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile)). The import and export names are close (`mem.txt` and `memo.txt`, `setting.txt` and `settings.txt`, `user.txt` and `stations.txt`), so check which one you mean.

![A flow from power on to two start modes. Drive mode: knob held, the computer sees the files. Normal start: the radio reads import files. Below, three pairs of files side by side with their first-line numbers: mem.txt with memo.txt (9999), user.txt with stations.txt (9998), setting.txt with settings.txt (9997); then eibi.txt and README.txt as import only and etm.txt as export only](./img/quick-start-modes-files.svg)

_The left column is what you put on the drive, the right column is what the radio writes. Pairs share a first-line number. Illustration._

## Access the internal USB flash drive {#usb-drive}

1. Switch the radio off.
2. Hold the encoder button down while turning the radio on.
3. Connect a data-capable USB cable to the computer (or use USB OTG with a compatible mobile device). A USB drive symbol should appear and the computer should recognise a drive. If not, try unplugging and reconnecting the cable while in drive mode.
   ![The radio start screen in drive mode: USB stick symbol with the text Mini Radio Flash Drive](./img/miniv3flashsplash.png)

   _The screen in drive mode. Image: H. J. Berndt._

4. Copy files to and from the root of this drive. Use a plain-text editor for text files, not a word processor.
5. Safely eject the drive after writes. Switch the radio off and back on **without** holding the button to run the firmware normally.

![A Windows Explorer window showing the radio drive with six items: capture.bmp, etm.txt, memo.txt, noserial, settings.txt and test.txt](./img/miniv3explore.png)

_The drive on a Windows PC after some exports. Image: H. J. Berndt._

Since December 2025 the radio can act as a USB stick. A phone or tablet reaches the drive through a USB-C to USB-C (OTG) cable. Without the encoder pressed at power-on the radio starts as usual and applies any import files it finds. A file written by the radio carries a correct date only when the clock is synchronised (RDS or manual). If the drive misbehaves, see [Troubleshooting](./troubleshooting.md#firmware).

::: warning Flash storage
The drive is ESP32 flash storage, not a conventional USB stick with its own controller. The author rates it at roughly 100,000 write cycles (reads do not count). Always eject after writing, limit unnecessary writes and keep copies elsewhere. See the developer's [USB-Flash-Drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) section.
:::

## Back up first {#backup}

Back up all files on the drive before changing anything, especially `memo.txt`, `stations.txt`, `settings.txt` and any already installed import files. Give the backups dates on your computer. Do not overwrite a working configuration before making a backup.

The recommended method in this project is:

```sh
vp run backup -- /Volumes/<R>
```

Replace `/Volumes/<R>` with the mounted radio drive (macOS; the script's own example is `"/Volumes/ATS MINI"`, quoted because of the space). The path is required: `vp run backup` without a path only lists existing snapshots. An optional `--label note` adds a note to the snapshot. The script snapshots the radio's files into the gitignored folder `radio-backups/ats-mini-berndt/<YYYY-MM-DD>/`. Put the radio in USB drive mode first (see above). To copy files by hand instead, or to read them from a phone without a drive, see [Remote control](./remote-control.md#serial-file-commands).

## Export your current configuration {#export}

The radio writes exports only in normal use, not in drive mode:

1. Set **SoftMute to 1** (the default, or another nonzero value).
2. Select Backlight **51, 52, 53 or 54**.
3. Hold the encoder until **Freeze** appears (about 3.5 seconds).
4. Return Backlight and SoftMute to your desired listening settings afterwards.

| Backlight | Exports                                     |
| --------: | ------------------------------------------- |
|        51 | Memories (`memo.txt`)                       |
|        52 | Station directory (`stations.txt`)          |
|        53 | A previously completed ETM scan (`etm.txt`) |
|        54 | Settings (`settings.txt`)                   |

::: warning SoftMute 0 displays instead of exporting
With SoftMute 0, these actions may display existing files instead of exporting them on recent firmware. This is the most common reason an expected export does not appear on the drive.
:::

Then enter USB drive mode and copy the exported files to your computer. See [Files and formats](./files.md) for what each file contains and [Controls](./controls.md#backlight) for the full Backlight table.
