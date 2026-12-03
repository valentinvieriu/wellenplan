# Flashing the firmware

This page is about installing a firmware on the ATS Mini: which file to use, how to write it from a PC browser or an Android phone, how to save the original first, and how to go back.

## In short {#short}

A new ATS Mini does not come with Berndt's firmware: it ships with another build (see [Back up the original firmware](#backup-original)), so installing this one is the first step for this handbook. Flashing means writing a new firmware file (a `.bin`, a raw binary image) into the radio's flash memory (the chip memory that keeps the program when the power is off) over the USB cable. You need this page only to install or change the firmware itself. To change settings, memories or the station directory you edit files on the radio's USB drive instead, and no flashing is needed. Most readers come for:

- the [step list for a PC browser](#browser),
- the [backup of the original firmware](#backup-original), which you make before anything else,
- [what to do when it goes wrong](#going-back) and [when there are no Boot and Reset buttons](#no-buttons).

![Four steps left to right: back up the original firmware and your files, flash the new .bin at offset 0x0, switch off and on and check the version, restore your files if the flash was erased.](./img/flashing-sequence.svg)

_The order that keeps you able to go back. If the new firmware misbehaves, erase the flash and flash again. Illustration._

The shortest safe path, from this page:

1. Back up the original firmware ([Back up the original firmware](#backup-original)) and the files on the radio ([Quick start](./quick-start.md#backup)).
2. Download the current Zip from the devlog page and unpack it.
3. Open Espressif's [ESP Tool](https://espressif.github.io/esptool-js/) in Chrome or Edge, switch the radio on, connect it with a USB data cable, click **Connect** and choose its port.
4. Change **Flash Address** from the preset `0x1000` to `0x0` (the address in flash where the file is written), choose the unpacked `.bin` under **File**, then click **Program**.
5. Switch the radio off and on once and check which build is running ([Troubleshooting](./troubleshooting.md#firmware)).

Flashing is at your own risk. If the firmware then behaves strangely, use the tool's **Erase Flash** and flash again. The firmware author uses a different web flasher; both are described [below](#browser).

::: warning Not needed for routine file editing
Do not reflash the firmware to solve a configuration problem. Flashing is at your own risk. Save the original firmware first (see [Back up the original firmware](#backup-original)).
:::

The author adapted this firmware to his own shortwave interests for [this receiver](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/), originally as version 1. The modified, extended and still preliminary firmware is a binary file inside a Zip archive. It is transferred (flashed) to the radio over a USB cable. The easiest way is a current browser on a PC; on Android it also works [on the phone](#android). The devlog offers binaries only, no source code. The download links are not permanent, but the devlog page address stays the same, so always start from the page. This site hosts no binaries.

## Builds {#builds}

| Build                                  | What it is                                                                                                                           | Notes                                                                    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Current firmware, without BLE          | Zip of about 417 kB with one `.bin` (file name `targetTinySA.zip` at snapshot time)                                                  | The default choice                                                       |
| Previous firmware                      | An earlier build (`targetSEEK.zip`), offered as a fallback                                                                           | Use if the current build misbehaves                                      |
| Legacy firmware (May 2025)             | Documented on the author's old page [pocketSI4735DualCoreDecoderOld](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html) | Historic                                                                 |
| BLE test build                         | Separate experimental build, about 525 kB zipped, installs at `0x0`, tested on V1/V3 only                                            | See [Remote control](./remote-control.md#ble). No I2S, small ring buffer |
| Drive repair build (`targetDRIVE.bin`) | Used only in the drive recovery sequence                                                                                             | See [Troubleshooting](./troubleshooting.md#firmware)                     |

File names are those on the devlog at snapshot time and may change. The name "TinySA" is an internal target name; it does not mean the TinySA hardware link is required. Note which build you run before and after flashing (see [Troubleshooting](./troubleshooting.md#firmware)).

## Flashing in the browser (PC) {#browser}

Two web pages do this job. Both run in the browser, need no installation and work through WebSerial, a browser feature that lets a web page talk to a serial port (a serial port is the data link the radio presents over USB). Use Chrome or Edge; Espressif's page says of itself that it does not work in Safari.

|                          | [ESP Tool](https://espressif.github.io/esptool-js/) (esptool-js) | [WebSerial ESP Tool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/)  |
| ------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Made by                  | Espressif, the maker of the radio's ESP32-S3 chip                | Adafruit; jason2866 publishes a variant                                       |
| Used by                  | This guide, as the first choice                                  | The firmware author in the devlog                                             |
| Where the address is set | One row, preset to `0x1000`. **You must change it to `0x0`**     | Several rows with fixed offsets. You pick the row with `0x0`                  |
| Erasing the whole flash  | **Erase Flash**, or tick **Erase all** before **Program**        | **Erase**                                                                     |
| Reading the firmware out | No such function on the page                                     | The jason2866 page can, see [Back up the original firmware](#backup-original) |

The devlog describes only the second tool. What is said about the first one below is read from its page (1 December 2026) or was observed when flashing a V4 unit with it, and the offset `0x0` is the devlog's.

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

An Android phone or tablet works without a PC. Two Play Store apps are needed:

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

Newer units sometimes have problems with the display built into them, so keep the firmware the radio shipped with. On Windows, Espressif's **Flash Download Tool V3.9.8** does it conveniently:

1. Start the tool, choose **ESP32-S3** and mode **Developer**.
2. Open the new tab **chipInfoDump**.
3. Choose the right serial **port**. **Chip Info** shows details of the connected ESP.
4. Use **Read Flash** with address `0x0` and size `0x200000`. The tool saves the 2 MB flash as a `.bin` in a folder `flash_dump`.
5. To restore the original state, upload this file in the browser at `0x0` as described [above](#browser).

Since the end of 2025 the [ESPTool page by jason2866](https://jason2866.github.io/) can also download the contained firmware (read it out of the radio). Espressif's [ESP Tool](#esptool-js) page has no read function, so it cannot make this backup; it can write the saved file back. The 2 MB size is the author's example for his hardware; it is not a validated full V4 backup.

## Going back {#going-back}

The devlog offers the previous build and the May 2025 legacy build as fallbacks. To restore the original state, flash your saved factory image at `0x0` as described above. Erase first if the layout seems stale.

## Sources {#sources}

Devlog sections: [#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), [#android](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#android), [#hinweis](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). Pages here: [Quick start](./quick-start.md#backup), [Troubleshooting](./troubleshooting.md#firmware), [Remote control](./remote-control.md). The 1c3d guide is cited under [the author's tool](#webserial). Espressif's [ESP Tool](https://espressif.github.io/esptool-js/) (esptool-js): the labels, presets and options in [its section](#esptool-js) were read from the page on 1 December 2026, and the statements marked "observed" come from flashing a V4 unit with it. Nothing else in that section comes from the devlog except the offset `0x0` and the advice to erase.
