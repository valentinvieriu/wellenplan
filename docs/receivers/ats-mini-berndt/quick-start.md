# Quick start and backup

## Access the internal USB flash drive {#usb-drive}

1. Switch the radio off.
2. Hold the encoder button down while turning the radio on.
3. Connect a data-capable USB cable to the computer (or use USB OTG with a compatible mobile device). A USB drive symbol should appear and the computer should recognise a drive. If not, try unplugging and reconnecting the cable while in drive mode.
4. Copy files to and from the root of this drive. Use a plain-text editor for text files, not a word processor.
5. Safely eject the drive after writes. Switch the radio off and back on **without** holding the button to run the firmware normally.

::: warning Flash storage
The drive is ESP32 flash storage, not a conventional USB stick with its own controller. Limit unnecessary writes and keep copies elsewhere. See the developer's [USB-Flash-Drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive) section.
:::

## Back up first {#backup}

Back up all files on the drive before changing anything, especially `memo.txt`, `stations.txt`, `settings.txt` and any already installed import files. Give the backups dates on your computer. Do not overwrite a working configuration before making a backup.

The recommended method in this project is:

```sh
vp run backup
```

It snapshots the radio's files into the gitignored folder `radio-backups/ats-mini-berndt/<YYYY-MM-DD>/`. Put the radio in USB drive mode first (see above).

## Export your current configuration {#export}

In normal radio operation:

1. Set **SoftMute to 1** (or another nonzero value).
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
