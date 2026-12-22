# Install or update Berndt’s firmware

## Do you need to flash the radio? {#short}

**Flashing replaces the program that runs the radio.** If the menu already contains **19 TUNE** and **22 ETM** and you want to listen, [start on FM](./index.md#local-fm). For a new list of stations or different startup settings, use the [USB drive](./quick-start.md).

::: warning A standard update resets stored memories and settings
[Copy your files and make fresh exports](./quick-start.md#backup) before updating. For a full rollback, [back up the entire flash chip](#backup-original). The USB drive holds only part of the radio’s data.
:::

Before switching firmware, check that you have a compatible image for your hardware and a way to restore the previous one. Berndt tested mainly on V1 and V3 boards. Display and audio connections can differ on [V4 revisions](./check-on-your-radio.md#check-revision).

![Back up the original firmware and files, program the new image at 0x0, restart, test reception and restore compatible data.](./img/flashing-sequence.svg)

_Test the radio before putting back a custom configuration. Check for surviving import files first. The radio reads them at startup._

## What changes on the radio {#what-changes}

When updating between the [builds checked here](./firmware-image.md#flash-layout), the stored memories and settings occupy a different part of the chip from the files you see on the computer.

| Action                                                          | Stored memories and settings                             | USB drive files                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Standard install at `0x0`                                       | Reset                                                    | Normally kept. The Web Flasher may add [two Bluetooth flags](#berndt-flasher). |
| Clean install or **Erase all** before programming               | Reset                                                    | Deleted                                                                        |
| [Format the USB drive](./files.md#drive-format) on the computer | Expected to survive, based on the separate storage areas | Deleted. The firmware stays installed.                                         |

Use a standard install first. A [clean install](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#standard-vs-clean) is a recovery option if a previous layout causes problems. When switching from other firmware, the layout may be different, so assume you could lose all files.

**Why old settings can reappear.** At the first normal start, the radio reads any remaining `mem.txt`, `setting.txt` and `user.txt` again. Check these files before deciding that an update failed. See [restore your lists](./quick-start.md#restore).

## Keep a way back {#backup-original}

Record your board revision, firmware and date. Label your backups with these details. If another firmware is installed, check its own export procedure first.

Keep a backup from your own radio, especially if a replacement firmware has trouble with its display. For a complete rollback, read the **whole chip**. Check the detected size on your unit. The Web Flasher guide reports 4, 8 and 16 MB radios. Keep the backup private and save a second copy elsewhere.

- **In the [Web Flasher](#berndt-flasher)**, connect to the radio and choose **Advanced → Back up the whole flash**. Allow both downloads and keep the `.bin` and its matching `.sha256` checksum file together. The [browser backup](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#web-backup) is marked experimental. The maintainers recommend the command line for a reference copy.
- **With [Espressif's esptool](https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html)**, use `flash-id` to check capacity and `read-flash 0 ALL` to read that full size. The [command-line walkthrough](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#cli-backup) includes port selection, file size and verification for Windows, macOS and Linux. Check the saved size against the detected capacity and verify it before installing.

### Berndt's 2 MB example on Windows {#partial-backup}

The [devlog example](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis) reads only the first 2 MiB. On the [Berndt builds checked here](./firmware-image.md#flash-layout), this stops before the USB drive even begins. On a larger chip it is a partial backup.

In Espressif's **Flash Download Tool V3.9.8**:

1. Start the tool, choose **ESP32-S3** and mode **Developer**.
2. Open the new tab **chipInfoDump**.
3. Choose the right serial **port**. **Chip Info** shows details of the connected ESP.
4. The example uses **Read Flash** with address `0x0` and size `0x200000`. The tool saves that range as a `.bin` in a folder `flash_dump`.

The [ESPTool page by jason2866](https://jason2866.github.io/) can also read firmware from the radio. Espressif's [ESP Tool](#esptool-js) browser page has no read function.

## Choose the image {#builds}

Start at [Berndt’s download section](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download). File links can change. He announced a [pause in development in December 2026](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest).

| Build                                     | When to use it                                                                                                                                                        |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| November 2026, `targetTinySA.zip`         | The normal build described here. Contains `targetRemoteNoBLE.bin`. No tinySA required.                                                                                |
| February 2026, `targetSEEK.zip`           | Earlier fallback. Some [menu items and commands](./changelog.md) differ.                                                                                              |
| [BLE test build](./remote-control.md#ble) | [`targetBLEtest.zip`](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) has Bluetooth control, a smaller log buffer and no I2S image decoding. |
| [May 2025](./legacy-2025.md)              | Historical version with different controls.                                                                                                                           |
| `targetDRIVE.bin`                         | Only for [drive rescue](./troubleshooting.md#drive-rescue).                                                                                                           |

For a guided installation, the [Web Flasher](#berndt-flasher) handles the download. For a manual installation, extract the ZIP. Select the **single `.bin`** for the intended build. Compare with [the two recorded images](./bands.md#method) if you have the same release. The separate [scripting firmware](./mini-radio-script.md) replaces the normal interface.

## Program from a PC browser {#browser}

Use a stable power source, a USB **data** cable and a desktop browser with Web Serial such as Chrome or Edge. Eject the radio drive, close any serial terminal and disconnect Radio Control first. Start the radio normally.

::: warning Check the address before pressing Program
Berndt’s single-file images start at **`0x0`**. Espressif’s tool may prefill **`0x1000`**. Change it. Leave **Erase all** unticked for the normal procedure and keep the cable connected throughout the write.
:::

### ATS Mini Berndt Web Flasher {#berndt-flasher}

Berndt links to this independent tool in his [December update](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest). These steps come from the [flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#install).

1. Open the [Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/), choose the build and continue. It downloads the archive, checks it against its catalogue and sets the write address to `0x0`. Wait for **File verified**, then choose **Continue**.
2. Choose **Connect** and select the radio's port, often labelled **USB JTAG/serial debug unit** (`303a:1001`). The screen goes dark in download mode. Check the detected flash size and [save a full backup](#backup-original) before writing.
3. Leave **Clean install** off for a standard update. Choose **Install**, confirm the reset and choose **Install now**. Keep the cable connected through verification.
4. Read the result before switching the radio off and on. For a Bluetooth build in its catalogue, the tool tries to add empty `ble` and `noserial` files to the drive. If it reports that it could not, for example after a clean install, [create the files yourself](./files.md#flag-files).

### Espressif ESP Tool {#esptool-js}

1. Open [ESP Tool](https://espressif.github.io/esptool-js/). Connect the radio by USB. Under **Program**, leave **WebUSB (CH340)** unticked and try **Baudrate 921600**.
2. Click **Connect** and choose the radio’s serial port. Check that the page identifies an **ESP32-S3**. The radio’s screen went black at this point on the V4 tested here. It connected without a manual boot sequence.
3. In the file row set **Flash Address** to **`0x0`** and select the extracted **`.bin`** under **File**. Keep Flash Mode and Flash Frequency at **keep**, Flash Size at **detect** and **Erase all** off.
4. Click **Program**. Wait for the log to confirm completion and check for errors. Click **Disconnect**.
5. Switch the radio **off and on** with the knob released. The tested V4 needed this step. [Check reception and the menus](#first-start).

### Adafruit WebSerial ESP Tool {#webserial}

Berndt uses the [Adafruit tool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/). Click **Connect**, choose the radio port and check that the log identifies an ESP32-S3 and reaches `Stub running`. Choose the file in the **row marked `0x0`**. Click **Program**, wait for completion and power-cycle. Pick one tool for the job.

## Program from Android {#android}

Berndt describes using [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) and [ESP32_Flash](https://play.google.com/store/apps/details?id=com.esp_flash.esp_flash_app&hl=en-US) with a USB host connection. The screenshots are from his setup.

1. Unpack the download to a folder you can open from the flasher. In Serial USB Terminal, while disconnected, choose DTR/DSR or RTS/CTS flow control.
2. Connect to the radio and use the RTS and DTR buttons to enter download mode. Check for `waiting for download` before proceeding.

![Serial USB Terminal highlighting the waiting for download message](./img/miniV3serial.png)

_The arrow points to the bootloader prompt. Image by H. J. Berndt._

3. Disconnect the terminal. In ESP32_Flash select **ESP32-S3**, **Bootloader Auto OFF**, your extracted file and **`0x0000`** (the same address as `0x0`).
4. Tap **Flash**, wait for completion and power-cycle.

![Android ESP32_Flash settings during an upload at 0x0000](./img/miniV3flash.png)

_Check the chip and address. The filename in this picture belongs to an older build. Image by H. J. Berndt._

## First start and problems {#first-start}

Check that the Info menu opens, [tune a local FM station](./index.md#local-fm) and compare [build clues](./firmware-image.md#builds). [Restore compatible lists](./quick-start.md#restore) one at a time. [Check your memories](./memories-and-stations.md#mem-install) after a restart.

- **Write interrupted.** Check the cable and image, reconnect and try a lower baud rate, such as 115200.
- **Radio starts but behaves strangely.** Check for [old import files](./troubleshooting.md#routine). Berndt reports leftover flash layouts after firmware changes. A full erase and reprogram at `0x0` is a last resort. **Erase Flash** removes the firmware and can destroy all personal data. Verify your backup first.

### Can’t connect without Boot or Reset buttons? {#no-buttons}

Check port ownership and the cable first. The DTR and RTS control lines can reset the processor or put it in download mode using a [serial terminal](#android). Avoid enabling these lines for [ordinary monitoring](./remote-control.md#terminal-settings), where a reset can lose a scan.

## Return to an earlier build {#going-back}

For a previous Berndt single-file release, follow the [browser procedure](#browser) with its matching image. An older release won’t recover personal data.

To roll back **everything**, use only a full backup from this same radio. A [full restore](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#restore) replaces the firmware, settings, memories and files, including changes made since the backup. In the Web Flasher choose **Restore a backup** and select the `.bin` and matching `.sha256` together. Check the radio and the file before confirming. Wait for verification to finish before cycling power.

## Sources {#sources}

Berndt’s [download and upload instructions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), [Android procedure](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#android) and [backup notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis). The [Web Flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/) describes the guided installation, backup and restore. Espressif’s browser controls were checked on 1 December 2026. The connection and restart observations come from [one V4](./sources.md#confidence).
