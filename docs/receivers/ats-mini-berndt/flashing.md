# Flashing the firmware

This page covers installing Berndt's firmware on the ATS Mini from a computer or an Android phone, saving the original firmware and restoring your data.

## In short {#short}

A new ATS Mini ships with different firmware. Flashing writes a binary image (`.bin`) to the radio's flash chip over USB. Once Berndt's firmware is installed, you can change settings, memories and station labels through the [USB drive](./quick-start.md#usb-drive) alone.

::: warning Even a standard install resets settings and memories
Before your first install, [back up the whole flash chip](#backup-original) so you can go back. If you already run Berndt's firmware, also [export your current lists and copy the files off the radio](./quick-start.md#backup). A copy of the drive alone can miss your latest changes.
:::

1. Choose a [build](#builds). The version without Bluetooth suits most listeners.
2. Follow the [PC browser steps](#browser) or [Android steps](#android). The [Berndt Web Flasher](#berndt-flasher) handles file selection and the address for you. In [Espressif's ESP Tool](#esptool-js), set the address to **`0x0`** yourself.
3. Switch off and on, [check the build](./troubleshooting.md#firmware) and [restore the lists you want](./quick-start.md#restore).

## What changes on the radio {#what-changes}

When updating between the [builds checked here](./firmware-image.md#flash-layout), the stored memories and settings occupy a different part of the chip from the files you see on the computer.

| Action                                                          | Stored memories and settings                             | USB drive files                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Standard install at `0x0`                                       | Reset                                                    | Normally kept. The Web Flasher may add [two Bluetooth flags](#berndt-flasher). |
| Clean install or **Erase all** before programming               | Reset                                                    | Deleted                                                                        |
| [Format the USB drive](./files.md#drive-format) on the computer | Expected to survive, based on the separate storage areas | Deleted. The firmware stays installed.                                         |

Use a standard install first. A [clean install](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#standard-vs-clean) is a recovery option if a previous layout causes problems. When switching from other firmware, the layout may be different, so assume you could lose all files.

**Why old settings can reappear.** At the first normal start, the radio reads any remaining `mem.txt`, `setting.txt` and `user.txt` again. Check these files before deciding that an update failed. See [restore your lists](./quick-start.md#restore).

## Builds {#builds}

Berndt developed this firmware for his own shortwave listening on the [original V1 receiver](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/). He publishes compiled binaries in ZIP archives. For manual downloads use his [main build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download) or [Bluetooth build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) page links. The archive addresses can change. Wellenplan hosts no binaries.

| Build                                  | What it is                                                                                                                           | Notes                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Current firmware, without BLE          | Zip of about 417 kB with one `.bin` (file name `targetTinySA.zip` at snapshot time)                                                  | The default choice                                   |
| Previous firmware                      | An earlier build (`targetSEEK.zip`), offered as a fallback                                                                           | Use if the current build misbehaves                  |
| Legacy firmware (May 2025)             | Documented on the author's old page [pocketSI4735DualCoreDecoderOld](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html) | Historic                                             |
| BLE test build                         | Experimental `targetBLEtest.zip`, about 525 kB, tested by Berndt on V1/V3. [One V4 report](./remote-control.md#ble)                  | No I2S, small ring buffer                            |
| Drive repair build (`targetDRIVE.bin`) | Used only in the drive recovery sequence                                                                                             | See [Troubleshooting](./troubleshooting.md#firmware) |

File names are those on the devlog at snapshot time and may change. The name "TinySA" is an internal target name; it does not mean the TinySA hardware link is required. Note which build you run before and after flashing (see [Troubleshooting](./troubleshooting.md#firmware)).

## Flashing in the browser (PC) {#browser}

Use desktop Chrome or Edge with a USB data cable. Eject the drive if mounted, switch the radio on without holding the knob and disconnect [Radio Control](/radio-control/using) or any terminal using the port. The browser needs the serial port to itself.

For a guided install, follow the [Berndt Web Flasher steps](#berndt-flasher). For a `.bin` you have already downloaded, the two general-purpose tools below use Web Serial, the browser's connection to the radio's serial port.

|                          | [ESP Tool](https://espressif.github.io/esptool-js/) (esptool-js) | [WebSerial ESP Tool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/)  |
| ------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Made by                  | Espressif, the maker of the radio's ESP32-S3 chip                | Adafruit; jason2866 publishes a variant                                       |
| Used by                  | This guide, as the first choice                                  | The firmware author in the devlog                                             |
| Where the address is set | One row, preset to `0x1000`. **You must change it to `0x0`**     | Several rows with fixed offsets. You pick the row with `0x0`                  |
| Erasing the whole flash  | **Erase Flash**, or tick **Erase all** before **Program**        | **Erase**                                                                     |
| Reading the firmware out | No such function on the page                                     | The jason2866 page can, see [Back up the original firmware](#backup-original) |

Berndt gives the address `0x0` in his [download instructions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download). The Espressif steps below come from its page (1 December 2026) and a V4 installation.

### With the ATS Mini Berndt Web Flasher {#berndt-flasher}

Berndt links to this independent tool in his [December update](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest). These steps come from the [flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#install).

1. Open the [Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/), choose the build and continue. It downloads the archive, checks it against its catalogue and sets the write address to `0x0`. Wait for **File verified**, then choose **Continue**.
2. Choose **Connect** and select the radio's port, often labelled **USB JTAG/serial debug unit** (`303a:1001`). The screen goes dark in download mode. Check the detected flash size and [save a full backup](#backup-original) before writing.
3. Leave **Clean install** off for a standard update. Choose **Install**, confirm the reset and choose **Install now**. Keep the cable connected through verification.
4. Read the result before switching the radio off and on. For a Bluetooth build in its catalogue, the tool tries to add empty `ble` and `noserial` files to the drive. If it reports that it could not, for example after a clean install, [create the files yourself](./files.md#flag-files).

### With Espressif's ESP Tool (first choice) {#esptool-js}

1. Download the current firmware Zip from the devlog page and unpack it into any folder.
2. Open the [ESP Tool](https://espressif.github.io/esptool-js/) in Chrome or Edge. The page has two parts, **Program** and **Console**. Leave **WebUSB (CH340)** unticked: that option is for CH340 USB adapters, and the radio connects through the chip's own USB port (inferred from the vendor ID 0x303a, Espressif's, that the author's tool reports).
3. Switch the radio **on** and connect it with a USB data cable.
4. Under **Program**, leave **Baudrate** at the preset 921600 and click **Connect**. Select the radio's serial port in the browser's list.
5. When the connection stands, the page shows **Connected to device** with the chip type, and the buttons **Disconnect** and **Erase Flash** appear, with a table that has the columns **Flash Address** and **File**. The radio's screen goes black at this point, as it does with the author's tool. That is normal. On a V4 unit **Connect** worked straight away: the radio did not have to be put into download mode first (observed).
6. **Set Flash Address to `0x0`.** The field is preset to `0x1000`, which is wrong for this firmware: the devlog gives offset `0x0` for the `.bin`. This is the one step where this tool needs more care than the author's.
7. Under **File**, choose the unpacked `.bin`. Leave **Flash Mode** and **Flash Frequency** on `keep`, **Flash Size** on `detect`, and **Erase all** unticked. These are the presets.
8. Click **Program** and wait until the log on the page stops. It usually ends with a line that tells you to restart the device (observed; the exact wording was not recorded).
9. Click **Disconnect**, then switch the radio **off and on once**. The radio does not restart by itself after **Program** (observed), so this step is needed. Then check which build is running ([Troubleshooting](./troubleshooting.md#firmware)).

If something goes wrong:

- **Connect finds no chip.** Normally no preparation is needed (see step 5). If it happens anyway, check that the radio is on and the cable is a data cable, then put the radio into download mode by hand: see [DTR and RTS without Boot/Reset buttons](#no-buttons).
- **The write stops part way.** Choose a lower **Baudrate**, for example 115200, connect again and repeat. This is general advice for Espressif's flashers, not from the devlog.
- **The firmware behaves strangely afterwards.** The usual cause is leftover memory layout from an earlier firmware (devlog). Click **Erase Flash** to wipe the whole flash, then program again at `0x0`; or tick **Erase all** and click **Program**, which does both in one go. Erasing removes memories and user data, so back up first ([Quick start](./quick-start.md#backup)).

The **Console** part of the page is a serial monitor with **Start**, **Stop** and **Reset**. It is not needed for flashing.

The statements marked "observed" come from flashing a V4 unit with this tool; the firmware author does not use it, so the devlog says nothing about them.

### With the WebSerial ESP Tool, as the author does {#webserial}

1. Download the current firmware Zip from the devlog page and unpack it into any folder.
2. Open the [WebSerial ESP Tool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/) (Adafruit) in a WebSerial-capable browser such as Chrome or Edge.
3. Click **Connect**. Switch the radio **on** and connect it with a USB data cable. Select the radio's serial port in the browser's list. (The tool works through WebSerial, a browser feature that lets a web page talk to a serial port; a serial port is the data link the radio presents over USB.)
4. When connected, the tool prints details about the chip. This confirms the connection and the chip type. The author's unit reported (abridged, MAC omitted):

   ```text
   Serial port WebSerial VendorID 0x303a ProductID 0x1001
   Connecting... Detecting chip type... ESP32-S3
   Chip is ESP32-S3 (QFN56) (revision v0.1)
   Features: Wi-Fi,BLE,Embedded PSRAM 8MB (AP_3v3)
   Crystal is 40MHz
   Uploading stub...
   Running stub...
   Stub running...
   ```

5. The radio switches itself off at this point. That is normal.
6. Under **Choose a file**, pick the unpacked `.bin` in the row with offset **`0x0`**. The devlog says one of four options has offset 0x0; the tool lists several rows with different offsets.
7. Click **Program**. The short upload starts.
8. When it finishes, switch the radio **off and on once**.

If the firmware behaves strangely, the usual cause is leftover memory layout from an earlier firmware. Use the tool's **Erase** to wipe the whole flash **before** programming, then flash again. Erase removes memories and user data, so back up first ([Quick start](./quick-start.md#backup)).

The 1c3d guide describes the same flasher as a Chrome/WebSerial page taking a single `.bin` and says no address needs configuring. The devlog gives offset `0x0`; the devlog is the authority. The same guide says a failed or seemingly bricked flash is usually fixed by simply rerunning it.

## Flashing from Android {#android}

With Chrome on Android and a USB OTG adapter or USB-C data cable, the [Web Flasher](#berndt-flasher) can use WebUSB directly. Choose the radio when Chrome asks for a USB device. See the [Android instructions](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#android) for reported tests and the offline option.

Berndt's own method uses two Play Store apps:

- [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) (Kai Morich)
- [ESP32_Flash](https://play.google.com/store/apps/details?id=com.esp_flash.esp_flash_app&hl=en-US)

1. With a file manager (the author prefers Total Commander), copy the downloaded Zip into the Serial USB Terminal's folder (it creates a Serial folder under Downloads) and unpack it there.
2. In Serial USB Terminal, open Settings and select flow control **DTR/DSR** or **RTS/CTS** (while not connected).
3. Connect to the radio. Use the **RTS** and **DTR** buttons (two control wires of the serial link) to toggle the lines until the radio waits in **download mode** (the state in which the chip's built-in loader, the bootloader, accepts a new firmware). The terminal then shows lines such as `rst:0x15 (USB_UART_CHIP_RESET),boot:0x0 (DOWNLOAD(USB/UART0))` and `waiting for download`. The alternative is to open the radio and press the boot button.

   ![Serial USB Terminal on Android with the RTS and DTR buttons and the boot message waiting for download highlighted by an arrow](./img/miniV3serial.png)

   _The radio waits in download mode after toggling RTS/DTR. Image: H. J. Berndt._

4. Disconnect in the terminal app and switch to **ESP32_Flash**.
5. Choose chip **ESP32-S3** (the radio's controller chip), set **Bootloader Auto** to **OFF** (the devlog gives no reason for this setting), select the file `targetxxxx.bin` and enter **`0x0000`** as the address.
6. Press **Flash** and read the progress messages patiently.

   ![ESP32_Flash app (window title "Flutter ESP Flash Home") with chip ESP32-S3, Bootloader Auto off, targetTERM.bin at 0x0000 and progress at 25 percent](./img/miniV3flash.png)

   _Flashing in progress (the screenshot shows an earlier build file name). Image: H. J. Berndt._

## DTR and RTS without Boot/Reset buttons {#no-buttons}

The ESP32-S3 here has no separate hardware UART (a dedicated serial-port circuit), so a connection sometimes fails because the system does not boot. If the Boot and Reset buttons are missing or unreachable, use a serial terminal program to toggle the **DTR** and **RTS** lines. That creates a reset or puts the ESP into download mode without opening the device. The same lines cause unwanted resets if a terminal enables handshaking while you only want to monitor ([Remote control](./remote-control.md#serial)).

## Back up the original firmware {#backup-original}

Keep a backup from your own radio, especially if a replacement firmware has trouble with its display. For a complete rollback, read the **whole chip**. Check the detected size on your unit. The Web Flasher guide reports 4, 8 and 16 MB radios. Keep the backup private and save a second copy elsewhere.

- **In the [Web Flasher](#berndt-flasher)**, connect at step 3 and choose **Advanced → Back up the whole flash**. Allow both downloads and keep the `.bin` and its matching `.sha256` checksum file together. The [browser backup](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#web-backup) is marked experimental. The maintainers recommend the command line for a reference copy.
- **With [Espressif's esptool](https://docs.espressif.com/projects/esptool/en/latest/esp32s3/esptool/basic-commands.html)**, use `flash-id` to check capacity and `read-flash 0 ALL` to read that full size. The [command-line walkthrough](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#cli-backup) includes port selection, file size and verification for Windows, macOS and Linux. Check the saved size against the detected capacity and verify it before installing.

### Berndt's 2 MB example on Windows {#partial-backup}

The [devlog example](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis) reads only the first 2 MiB. On the [Berndt builds checked here](./firmware-image.md#flash-layout), this stops before the USB drive even begins. On a larger chip it is a partial backup.

In Espressif's **Flash Download Tool V3.9.8**:

1. Start the tool, choose **ESP32-S3** and mode **Developer**.
2. Open the new tab **chipInfoDump**.
3. Choose the right serial **port**. **Chip Info** shows details of the connected ESP.
4. The example uses **Read Flash** with address `0x0` and size `0x200000`. The tool saves that range as a `.bin` in a folder `flash_dump`.

The [ESPTool page by jason2866](https://jason2866.github.io/) can also read firmware from the radio. Espressif's [ESP Tool](#esptool-js) browser page has no read function.

## Going back {#going-back}

To keep the new firmware and recover your settings or memories, [restore the exported files](./quick-start.md#restore).

To roll back **everything**, use only a full backup from this same radio. A [full restore](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#restore) replaces the firmware, settings, memories and files, including changes made since the backup. In the Web Flasher choose **Restore a backup** and select the `.bin` and matching `.sha256` together. Check the radio and the file before confirming. Wait for verification to finish before cycling power.

The devlog also offers the previous build and the May 2025 legacy build as fallbacks. Installing an older release does not recover your personal data.

## Sources {#sources}

Devlog sections: [#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), [#android](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#android), [#hinweis](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). Pages here: [Quick start](./quick-start.md#backup), [Troubleshooting](./troubleshooting.md#firmware), [Remote control](./remote-control.md). The 1c3d guide is cited under [the author's tool](#webserial). Espressif's [ESP Tool](https://espressif.github.io/esptool-js/) (esptool-js): the labels, presets and options in [its section](#esptool-js) were read from the page on 1 December 2026, and the statements marked "observed" come from flashing a V4 unit with it. Nothing else in that section comes from the devlog except the offset `0x0` and the advice to erase.
