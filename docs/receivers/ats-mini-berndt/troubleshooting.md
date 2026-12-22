# Troubleshooting and recovery

## Find the symptom {#short}

[Knob or silence](#symptoms-knob) · [Weak signals or decoding](#symptoms-decoders) · [Scanning](#symptoms-scanning) · [Clock or station name](#symptoms-clock) · [USB drive](#symptoms-drive) · [Files and settings](#symptoms-files) · [Undo an import](#routine) · [Firmware recovery](#firmware)

## Get back to listening {#start}

If you need to keep a scan, [export it before switching off](./quick-start.md#export). For an ordinary listening test, use a familiar local FM station, the whip extended and the USB cable unplugged. Try these controls one at a time.

1. Change **01 VOLUME** slightly at a low level. This cancels mute. Check **15 AutoMute → OFF**.
2. Select **12 Backlight → 40** to leave specialised scan settings. Switch **20 Decoder** off.
3. Choose **10 BAND → FM** and select **19 TUNE** until `TUNE FREQ` appears. Turn slowly or [enter the frequency](./controls.md#numpad).

If FM works, you have a useful comparison when you return to a quieter band.

## What went wrong? {#symptoms}

### The knob, sound or screen changed {#symptoms-knob}

| Symptom                                             | Try this                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| One click changes band                              | Double-click for the Classic menu. Select **16 Classic/Info** to return to Info.                                                     |
| Turning does nothing                                | For `TUNE LOCK`, use [19 TUNE](./controls.md#tunelock). For decoder `LOCKED`, [exit the decoder](./decoders.md#decoder2).            |
| It skips frequencies                                | `E` and `M` step through lists. In `FREQ` turn slowly. Hold about 2.5 seconds to toggle [Fast Tune](./controls.md#fast-tune-detail). |
| The keypad closes without tuning                    | Select a [preset covering the frequency](./bands.md#presets) first. Use MHz on FM and whole kHz for AM.                              |
| Display almost dark after a minute                  | Turn the knob. An odd Backlight value dims automatically. Try 40. If the sleep timer expired, switch off and on.                     |
| Time and signal have frozen                         | Click to leave **18 Recall** or check whether a [decoder is locked](./decoders.md#terminal).                                         |
| The station changes or audio cuts out at a set time | Check [`playlist.txt`](./files.md#playlist-mistakes), **13 Timer** and [15 AutoMute](./controls.md#automute).                        |

### Reception is weak or the decoder shows nonsense {#symptoms-decoders}

- **Buzz or hiss.** Compare on battery, away from screens, chargers and LED lamps. Move to a window. Watch the [second SIGNAL number](./signal.md#numbers) and listen for clearer speech. For FM try [mono](./controls.md#forced-mono).
- **Voices sound high or low.** Check [mode and fine tuning](./everyday-use.md#voice). Ordinary shortwave broadcasts usually use AM. Amateur speech often needs LSB or USB.
- **Tones but no readable letters.** Start normally without `slow 1`. Disconnect USB data. Check the [1 kHz audio path](./decoders.md#tone-check) before changing volume or tuning. A plain V4 may lack the connection.
- **No pictures.** [SSTV and WeFax](./image-decoders.md) require an I2S audio input and a compatible build. The BLE build leaves these out.

### The scan is missing or looks wrong {#symptoms-scanning}

| Symptom                                          | Try this                                                                                                                                                 |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Waterfall or continuous search instead of a list | Return Backlight to 40 and choose **22 ETM**. [Check which scan runs](./scanning.md#etm-lookup).                                                         |
| A known station is missing                       | Tune by hand. A brief scan can skip weak signals. For shortwave broadcasts use AM, Step 5 kHz and [start inside the green band](./everyday-use.md#scan). |
| The same list appears instantly                  | Standard ETM in USB/LSB loads presets. Use [Backlight 34 or 35 and ETM](./scanning.md#etm-scanner) for a live search.                                    |
| No `E` numbers after restarting                  | ETM results disappear on reset or power-off. Run a fresh scan. Use [Store](./everyday-use.md#fresh) to keep individual stations.                         |

### Clock, schedule or station name is wrong {#symptoms-clock}

- **1970 on the display or in a file.** The date is unset. Wait through a minute change on a strong [FM station with RDS time](./everyday-use.md#fm), or [enter both time and date](./controls.md#time-date).
- **Wrong EiBi match.** Check the UTC time, season and [frequency-sorted schedule file](./files.md#eibi-download). An unset clock can yield the first entry. The radio ignores target regions.
- **Two different names.** The [directory and schedule](./everyday-use.md#identify) are independent. Compare the language and station announcement with the possible broadcasts.
- **No distance.** Check [`README.txt`, site code and home coordinates](./files.md#eibi-distance).

### No USB drive or no serial connection {#symptoms-drive}

| What you see                                           | Next check                                                                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Normal tuning display                                  | Good for [USB serial](./remote-control.md#serial). For files, switch off and hold the knob while powering on.                              |
| [Drive symbol](./quick-start.md#usb-drive) but no disk | Reconnect a known data cable while in drive mode. Check another port. Confirm the firmware [supports drive mode](./changelog.md#dec-2025). |
| The disk appears but files are empty                   | Copy readable files off first. Check [free space](./files.md#drive-full) before another write.                                             |
| A formatting prompt                                    | Cancel it while you identify the drive and check your backups. [Recovery options](#drive-rescue) can destroy files.                        |

### A file was ignored or an export is missing {#symptoms-files}

For imports, use the exact name in the **root** of the drive. Check for a hidden second `.txt`. Save as plain text with the header on line one, eject, then restart **without** holding the knob.

| Problem                              | Check                                                                                                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AM names missing                     | [`user.txt`](./memories-and-stations.md#user-mistakes) starts with `9998`. Use ascending kHz and check **21 Station**. FM names come from RDS.                |
| Wrong memory or frequency            | [`mem.txt`](./memories-and-stations.md#mem-mistakes) starts with `9999`. Look for five fields per line and slots 01–64. In FM `09550` means 95.50 MHz.        |
| Settings ignored or keep reverting   | [`setting.txt`](./files.md#setting-mistakes) starts with `9997`. The file with the extra “s” is the export.                                                   |
| Text appears instead of a new export | SoftMute 0 shows an existing file. For [exports 51–54](./quick-start.md#export) choose **07 SoftMute → 1**, set Backlight and hold to Freeze while listening. |
| Missing `etm.txt`                    | Scan first, export with **53 + Freeze** in the same session, then switch to drive mode.                                                                       |

## Undo an import {#routine}

Copy the suspect file to your computer, remove it from the drive, eject and restart normally. Then check what remains.

- **`mem.txt`** stops overwriting slots. To get old tunings back, [restore them from `memo.txt`](./memories-and-stations.md#mem-change).
- **`user.txt`** gives way to the built-in directory. If you also used a serial transfer, [check the active list](./remote-control.md#serial-files).
- **`setting.txt`** stops forcing its keys. Check the actual values and [set individual ones again](./files.md#setting-one) if needed.

## Problems after a firmware change {#firmware}

**Files are still there but your memories are gone.** A [standard update](./flashing.md#what-changes) clears the slots on the builds checked here. Protect your saved `memo.txt` before making another export. [Restore a copy as `mem.txt`](./quick-start.md#restore), check with Recall and remove the import once the slots are correct.

**Old stations or settings came back.** Check for [surviving imports](#routine). To identify the build, check the last [BAND entry](./firmware-image.md#builds). It reads `SW` in November 2026 and `ALL` in February.

If programming failed, check the image, offset and cable using the [installation instructions](./flashing.md#browser). If the radio starts, try [ordinary recovery](#routine) before considering any erase.

### Last resort for a damaged drive {#drive-rescue}

::: danger Two different operations can destroy data
Formatting the radio’s **USB drive** deletes its files and leaves the firmware in place. Stored memories should survive formatting because they [live in a separate area](./firmware-image.md#flash-layout). **Erase Flash** in a programming tool removes the firmware, memories, settings and files. [Back up everything readable](./quick-start.md) and check which device is selected.
:::

**If the drive mounts but remains corrupt**, Berndt describes formatting the radio drive from the computer. Check the empty drive and try one small file before restoring your setup. Before any flash repair, [save the whole chip](./flashing.md#backup-original). A 2 MiB backup misses the USB drive on the builds checked here.

**If the drive never appears**, rule out [startup mode and cable problems](#symptoms-drive) first. The following is Berndt’s [special repair sequence](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). Only consider it with a verified compatible repair image, a way back to your normal firmware and a backup. It hasn’t been confirmed here on V4.

::: details Berndt’s targetDRIVE.bin procedure
1. Erase the flash and program `targetDRIVE.bin` at `0x0`.
2. Switch off and on normally. Leave the radio running for more than 10 seconds.
3. Restart holding the knob. Look for `USB DRIVE no files`.
4. Switch off and restart normally.
5. Restart holding the knob again. Look for `USB DRIVE test.txt file present`.

The author’s procedure ends there. If a message differs, stop and check the source. See [returning to your previous firmware](./flashing.md#going-back) before changing the image again.
:::

## Sources {#sources}

Berndt’s [file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [drive recovery](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format) and [firmware notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download). [Hardware and build evidence](./sources.md#confidence).
