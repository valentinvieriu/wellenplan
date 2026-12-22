# USB and Bluetooth control

## How do you want to connect? {#short}

- **Copy files only.** Use the [USB drive](./quick-start.md#usb-drive). Hold the knob while switching on.
- **Operate the radio while listening.** Switch on with the knob released. A [USB terminal](#serial) lets you tune, scan, read lists and take a screenshot. [Radio Control](#radio-page) offers buttons and list editors on a local copy of this site.
- **Control it wirelessly.** [Bluetooth Low Energy (BLE)](#ble) requires a separate experimental build. Check the trade-offs before changing firmware.

### What the link carries {#why}

![Send a question mark from the terminal to the ATS Mini. The radio sends a status line back.](./img/remote-control-link.svg)

_Green is your command. Yellow is the radio’s reply. The directions are the same over USB and Bluetooth. You may see song titles or signal readings before you send anything._

Berndt added the [knob and menu commands](#commands) in October 2026 so owners could keep using radios with worn knobs. Older builds can have some [list and file commands](#serial-files) without the newer controls.

## Connect over USB and try one station {#serial}

1. Switch on **normally** and connect a USB **data** cable. Close any other program using the radio’s port, including Radio Control.
2. Open the port in [CoolTerm](https://freeware.the-meiers.org/) on a computer or [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) on Android with a USB OTG adapter. Start at **9600 baud**. Disable hardware handshaking and automatic RTS/DTR switching. Those control lines can reset the radio and lose an unsaved scan.
3. Set the outgoing line ending to **None**. Send just `?` without pressing Enter. Look for a [comma-separated status line](#status) that agrees with the radio.
4. Wait about **7 seconds after the reply**. Send `B0`. When FM appears, wait another 7 seconds, then send `F10280`. The display should show **102.80 MHz**. Use a known local station if you prefer.
5. For manual tuning select `TUNE FREQ`. Try `R` to tune up one step and `r` to go back, leaving the same gap between commands.

![Send B0, wait for the band change and leave a quiet gap before sending F10280. The display then reads FM 102.80 MHz.](./img/remote-tuning.svg)

_The pause matters. On the V4 tested here, sending the second command too soon left the radio in FM on the wrong frequency. Another immediate attempt could start the wait all over again._

::: tip If you get no reply
Leave the port quiet for at least 7 seconds and try `?` once. Check for an extra carriage return (CR), a charge-only cable or the drive symbol. If necessary, disconnect and try a [different baud rate](/radio-control/using#needs). Berndt reports 19200 for a file-copy test. An older build may lack `?`.
:::

### Read the status line {#status}

Here is one reply from a V4. The last two signal readings are the same pair shown next to [SIGNAL](./signal.md#numbers).

```text
400,6400,84,FM ,FM ,5,10,16,6,4.70
```

| Field | Example  | How to read it                                                                                 |
| ----- | -------- | ---------------------------------------------------------------------------------------------- |
| 1     | `400`    | Fixed text in this image. [Check the menus](./firmware-image.md#builds) to distinguish builds. |
| 2     | `6400`   | 64.00 MHz in FM. In other bands the unit is kHz.                                               |
| 3     | `84`     | Used for the BFO offset in SSB. Its meaning here in FM is uncertain.                           |
| 4, 5  | `FM ,FM` | Band and mode                                                                                  |
| 6     | `5`      | Gain position from 0 to 35, with 0 for automatic gain                                          |
| 7     | `10`     | Volume                                                                                         |
| 8, 9  | `16,6`   | Signal strength (RSSI), then signal-to-noise ratio (SNR)                                       |
| 10    | `4.70`   | Reported battery voltage                                                                       |

### Use Wellenplan’s Radio Control {#radio-page}

On a local copy (`vp run dev`), open [Radio Control](/radio-control/) with Chrome, Edge or Opera. Choose the baud rate, press **Connect** and select the radio’s port. The page handles pauses between commands. Press **Disconnect** before switching to another program. The public website has no live connection.

Under **Overview** you can refresh the status, tune FM or AM, adjust volume, set the clock, capture the display and run a scan. Check the mode on the radio. The tune control changes band and frequency without explicitly switching between AM, USB and LSB. Clock sync from the computer sends local time without a UTC offset. For schedules, [check UTC](./files.md#clock).

| Editor                                             | How it talks to the radio                                                                                                                                                                      |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Settings](/radio-control/using#settings)          | Writes `setting.txt` with `copy`. Restart normally to apply it.                                                                                                                                |
| [Memories](/radio-control/using#memories)          | Reads with `4` and sends changed slots in a `9999` block. A cleared slot uses `09999`. Names stay in the browser. The page warns if an existing `mem.txt` would override a change at start-up. |
| [Station directory](/radio-control/using#stations) | Reads `user.txt` with `type`, writes it with `copy` and checks the reported station count.                                                                                                     |

[Back up first](./quick-start.md#backup) and start small. The editor keeps a browser draft, checks differences before sync and reads back the result. A mismatch leaves your draft available for comparison. [What was tested on a radio](/radio-control/using#tested) distinguishes the commands tried on one V4 from the browser’s simulated tests.

## Knob, menu and tuning commands {#commands}

Send **one** command at a time. Letter case matters. A lowercase `x` clicks the knob. An uppercase `X` is labelled Freeze in Berndt’s button files. [Check Backlight](./controls.md#backlight) first because Freeze can write a file or change a setting.

| Command   | Action                                                                                      |
| --------- | ------------------------------------------------------------------------------------------- |
| `R` / `r` | Turn right / left. The result depends on the [TUNE state](./controls.md#tune) or open menu. |
| `x`       | Click                                                                                       |
| `t`       | Change TUNE state                                                                           |
| `.20`     | Select menu 20 (Decoder). Use `.1` to `.22` for [other items](./controls.md#menu-numbered). |
| `B` / `b` | Next / previous band                                                                        |
| `M` / `m` | Next / previous mode outside FM                                                             |
| `S` / `s` | Next / previous step                                                                        |
| `W` / `w` | Next / previous bandwidth                                                                   |
| `o`       | Open BFO fine adjustment                                                                    |
| `N` / `n` | Seek up / down                                                                              |
| `e`       | Start [ETM](./scanning.md#etm-lookup), according to mode and Backlight                      |
| `A` / `a` | Increase / decrease Gain/AGC position                                                       |
| `V` / `v` | Raise / lower volume. This can unmute the speaker.                                          |
| `D` / `d` | Next / previous AutoMute setting                                                            |
| `L` / `l` | Raise / lower Backlight                                                                     |
| `p`       | Cycle battery display                                                                       |
| `?`       | Read status                                                                                 |
| `ram`     | Report available memory                                                                     |

### Set a value directly {#values}

These ranges come from the [November 2026 firmware](#firmware). Out-of-range values may be ignored silently. Send numbers without spaces.

| Example       | Meaning                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------ |
| `B0` or `B19` | FM or the wide **ALL** range (also called **SW**). `B` accepts [codes 0–20](./bands.md#presets). |
| `F9550`       | 95.50 MHz on FM or 9550 kHz on AM. Select a band containing the frequency first.                 |
| `V10`         | Volume 10. Serial accepts 0–62. Start low with headphones.                                       |
| `L50`         | Backlight 50. Serial accepts 0–98. This value also enables the plotter when decoding is off.     |
| `SM1`         | SoftMute 1. Accepts 0–32.                                                                        |
| `T12.45.23`   | Set time to 12:45:23                                                                             |
| `D21.04.2026` | Set date to 21 April 2026                                                                        |

On the November build `M` cycles AM → LSB → USB → AM. `m` goes in reverse. Both leave FM unchanged. After switching bands with `B`, send the frequency explicitly. The station you last tuned by hand may differ from the one the radio returns to.

## Read and restore lists {#serial-files}

| Send   | Result                                                                                              |
| ------ | --------------------------------------------------------------------------------------------------- |
| `1`    | [Screenshot](#screenshot) as a binary bitmap                                                        |
| `3`    | Toggle automatic output. Look for `off` or `on`.                                                    |
| `4`    | Occupied [memory slots](./files.md#mem-txt), beginning with `9999`                                  |
| `5`    | Active [AM directory](./files.md#user-txt), beginning with `9998`. Allow for several hundred lines. |
| `user` | Number of user station entries                                                                      |
| `log`  | Latest text in the [replay buffer](./scanning.md#log)                                               |
| `!`    | Repeat the last scan on the tested V4, if results exist and serial output is enabled                |

::: warning Avoid sending arbitrary characters
Early notes say any character can retrieve a scan. Later builds assign actions to many keys. In particular, **avoid `2`**. The November firmware suggests a restart, but its effect hasn’t been tested. To keep the scan without experimenting, [export `etm.txt`](./quick-start.md#export) before power-off.
:::

### Transfer a list with CoolTerm {#terminal-settings}

1. If automatic output is on, toggle it off with `3` and wait. Choose **Connection → File Capture → Start**. Send `4` for memories or `5` for station names, then select **End** when output stops.
2. Check the first line for the expected number. Preserve an unedited copy of the complete file off the radio. Restore automatic output if you want scan data.
3. **Only to restore a list**, choose **Connection → Send Files → Raw**. Send the header and records together. A [`9999` import](./files.md#record-fields) writes the slots it lists (01–64). A [`9998` import](./files.md#user-format) replaces the AM directory.
4. Let the transfer finish. Look for `Done.` after a memory import or check the reported station count after a directory import. Export again and compare with what you sent. A `mem.txt` still on the drive can [undo memory changes](./files.md#replace) at the next start.

For other terminals Berndt recommends at least 1 ms between characters. In Serial USB Terminal use **Settings → Send → Character delay**. In RealTerm look under **Dump File to Port → Delays**. This delay is **within** a transfer. Long pauses between records can end it prematurely.

The [serial directory instructions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serialstation) say `erase` or `del` removes the uploaded station list and restores the built-in one. Save your list first. For a drive import, [remove `user.txt` and restart](./files.md#replace).

## Work with individual files {#serial-file-commands}

Use these commands when it’s easier to stay in normal radio mode. Start with a read.

| Command                    | Result                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `dir`                      | List files, sizes and free space on the tested V4                                                             |
| `type setting.txt`         | Read a text file                                                                                              |
| `rename eibi.txt eibi.tmp` | Change a filename. In this example, the next start skips the EiBi schedule. Rename it back to restore lookup. |
| `remove setting.txt`       | Permanently delete a file. Back it up first.                                                                  |

**Leave the knob and terminal alone during a read.** A turn or an incoming character can interrupt `type`. Even an incomplete response can end in `Done.` Compare the file content length with `dir`. The reply itself includes extra lines.

### Write a small file {#copy}

::: warning Check space and keep the original
On the November build `copy` deletes an existing file of the same name before writing. A [full drive](./files.md#drive-full) can leave an empty file even when the line count looks right. Use drive mode for fixed-width files such as `eibi.txt` because `copy` strips spaces from the ends of lines.

Omit lines containing only `erase`, `del`, `dir`, `user` or `ram` and any beginning with `show`. The November build can run these as commands even during a transfer.
:::

This example replaces the **entire** `setting.txt` with a single battery-display override. Preserve any other settings you need. [See the settings format](./files.md#setting-txt).

1. Send `dir` and check free space. Save any existing `setting.txt`.
2. Prepare the following three lines in CoolTerm’s **Send String → Plain** or send a text file. Send all three as **one block**, with line feeds between lines. Keep the 7-second pauses for separate commands only.

```text
copy setting.txt
9997
battery 2
```

![CoolTerm Send String window with the copy command followed by 9997 and battery 2](./img/minv3copysetting.jpg)

_The first line names the file. Only the next two belong in it. The expected result after restart is a voltage reading. Image by H. J. Berndt._

3. Wait for `2 entries found.`, then wait for the port to settle and send `type setting.txt`. Compare both lines and check the file size. Restart normally to apply the setting.

## Capture the screen {#screenshot}

1. Connect CoolTerm with handshaking disabled. If automatic output is on, send `3` and check for `off`. Wait for the pause between commands.
2. Press **Ctrl+R** to start a binary capture and choose a new file.
3. Type `1`. When the transfer finishes, press **Ctrl+R** again. Save or rename the result with a `.bmp` extension.
4. Open it as an image. If it’s incomplete, check for extra terminal text or a reset. The [drive method](./files.md#hardcopy) is another option.

![RealTerm Capture panel with Start Overwrite, Start Append and Stop Capture.](./img/miniV3bmp.png)

_In RealTerm on Windows, start with a new capture file. Appending to an earlier file would mix the two images. Image by H. J. Berndt._

![Completed screen capture with SW, 5955 kHz and SIGNAL 48/17.](./img/capture-bmp.png)

_The result is a 320 × 170 bitmap. On one V4 the 24-bit file was 163,254 bytes and took about 3.5 seconds to transfer. Image by H. J. Berndt._

## Automatic output and interference {#serial-details}

The radio sends RadioText on FM and signal readings on AM. `3` toggles that output. An empty [`noserial` file](./files.md#flag-files) suppresses much of it at start-up. With output off, scan hits won’t stream to the terminal on the November build.

### If plugging in spoils reception {#usb-isolation}

Listen on battery, then reconnect USB without changing the radio’s position. If the buzz returns, compare [another cable](./signal.md#usb-cable). A power bank and data cable can also make the screen stutter and disrupt decoding. For charging alone, try a charge-only cable.

![Small USB-A plug and socket adapter for isolating the USB connection.](./img/miniv4USB2USB.jpg)

_When he needed a live data connection, Berndt used an ADuM3160 USB isolator between the computer and radio. It reduced interference on his setup. Image by H. J. Berndt._

## Bluetooth Low Energy {#ble}

The [BLE test firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) allows small commands without a USB cable. It draws more power, has a smaller replay buffer (about 2000 characters), can be unstable and **lacks I2S** for image decoding. Berndt tested it on V1 and V3 hardware. Check [compatibility and backup options](./flashing.md) before considering it for a V4.

**V4 report, 15 December 2026.** The [Web Flasher maintainer](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#ble-on-v4) reported Bluetooth working on one V4 with the two flags in place. The other features were not tested individually. Treat the build as experimental.

1. In [drive mode](./quick-start.md#usb-drive), check for the empty files [`ble` and `noserial`](./files.md#flag-files). The [Web Flasher](./flashing.md#berndt-flasher) tries to add them for catalogued Bluetooth builds. Create either missing file without an extension.
2. Eject and restart. Leave the knob alone for about 30 seconds for automatic activation. To switch manually from USB, use **Backlight 43 + Freeze**.
3. In a compatible terminal, look for `MiniRadio-` followed by digits. Connect and watch the grey BLE symbol turn blue. Try `?`. Use USB for long transfers.
4. Backlight 43 + Freeze switches back to USB. Remove the `ble` flag to prevent automatic activation next time.

![The Android Bluetooth device list with a MiniRadio entry.](./img/miniv4BLEterm2.jpg)

_Look for the numbered radio in the app’s BLE list. Berndt specifies a terminal supporting the Nordic Semiconductor nRF51822 GATT profile. Image by H. J. Berndt._

### Android buttons {#android}

Kai Morich’s [Serial Bluetooth Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_bluetooth_terminal) and [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) support custom buttons. Set outgoing line endings to **None**. Start with `r`, `x` and `R` to replace the knob. You can also review [Berndt’s example configuration](http://www.hjberndt.de/dvb/serial_bluetooth_terminal_cfg.txt) and import it under **Configuration → Import**.

![Android terminal with a panel of labelled macro buttons and an input line.](./img/miniv4BLEbuttons.jpg)

_The buttons are shortcuts. The same command works from the input field below, here `L50` for the plotter. Image by H. J. Berndt._

### Windows buttons {#windows}

[BLE-Serial-Terminal](https://github.com/healthywalk/BLE-Serial-Terminal) and its USB counterpart [Serial Terminal Plus](https://github.com/healthywalk/Serial_Terminal_plus) share a [button configuration format](http://www.hjberndt.de/dvb/BLESerialTerminal_buttons.txt). The BLE tool in Berndt’s example supports single commands per button.

![Windows terminal with a Bluetooth device selector, send field and grid of buttons.](./img/BLE_serial_WIN.jpg)

_With one command per button, select the band first and wait before pressing a frequency button. Image by H. J. Berndt._

## Make a station button {#macros}

In the Android terminal, create a **Multiline Text** macro. Put `B0` on the first line and `F10280` on the next. Set the line delay in the editor. Berndt’s examples use 2–3 seconds on his setup. On USB with the V4 below, start with a longer pause, around **7 seconds**. The `#` in his written examples stands for a delay. Omit it from the commands.

![DLF macro editor with B0 on the first line and F10280 on the next.](./img/miniv4BLEdlf.jpg)

_The editor pictured uses a 2000 ms delay. If the second command goes missing, increase the delay and test the two commands individually. Image by H. J. Berndt._

### A weather decoder macro {#dwd-macro}

Berndt’s V3 example opens German weather service (DWD) radioteletype in the terminal. First [check that your radio decodes it by hand](./decoders.md#hardware). Test each stage before assigning a button. Each command below goes on its own line.

| Commands in order | What to check                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------------ |
| `B0`, `V44`       | FM resets the sideband and decoder. Replace the author’s volume 44 with a low level suitable for your radio. |
| `B19`, `L68`, `m` | ALL, medium terminal font, then upper sideband                                                               |
| `e`, `R`          | The fixed SSB list opens on DWD longwave. One step right selects the next DWD entry.                         |
| `.20`, `x`        | Decoder menu, starting at Off                                                                                |
| `R`, `R`, `x`     | Move past Tone/BL to RTTY and lock the terminal view.                                                        |
| `r`, `r`, `r`     | Optional 10 Hz corrections used on his unit. Adjust by ear and decoder response on yours.                    |

Berndt gives 4581.820 kHz for the second station. The [November table](./firmware-image.md#ssb-list) gives 4581.850 kHz before fine adjustment. Press `x` to leave the terminal view.

## What one V4 actually did {#observed}

These December 2026 measurements used a Mac, USB and the **19 November 2026** build. Other builds and BLE may behave differently.

| Test               | Result                                                                                                                                                                                               |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Two `?` commands   | Without line endings, the first answer took 1.2 s. A second request after 5.9 s got no answer. After 6.7 s it worked. An early request restarted the wait.                                           |
| Line endings       | A line feed (LF) brought `?`, `ram` and `user` replies down to 0.2 s. Sending `user` with CRLF produced no reply.                                                                                    |
| Open port          | No reset when opened normally. A deliberate reset lost the clock and ETM list.                                                                                                                       |
| Automatic output   | AM sent RSSI and SNR about once a second with a tab between them. FM sent changes in RadioText. Buffered lines could be several minutes old.                                                         |
| Scan               | `e` streamed hits in [ETM format](./scanning.md#etm-txt). Other controls could repeat the list.                                                                                                      |
| Memory import      | A `9999` block worked with LF or CRLF and no character delay. `Receiving Memories...` was followed by `Done.` after roughly 5 seconds plus 0.4 seconds per record. Frequency `09999` freed its slot. |
| Band and frequency | `B19` and `B0` switched bands. On return to FM the last serial frequency reappeared instead of the hand-tuned station. `F`, `V10`, `T` and `D` worked.                                               |
| `dir`              | Each folder could add another `Total Space` and `Free Space` pair. Names ending in `/` were folders. Indentation marked contents. A folder two levels deep gave `Failed to open directory`.          |
| `type`             | Another command cut off a 631,991-byte file after 51,255 bytes, yet `Done.` still appeared. A complete read took about 30 s.                                                                         |
| File writes        | `copy` worked for a short file sent as one block, as did `rename` and `remove`. A full drive left an empty file. `9998` and long uploads remain untested.                                            |

### Timing and limits in the November code {#firmware}

The following details come from reading the command handler in `targetRemoteNoBLE.bin`. They explain the tests above. The firmware author hasn’t confirmed this interpretation.

- **Commands.** A line ends at LF or after 1 second of silence. Processing starts about 200 ms later. A 5-second wait follows each line. `ram`, `user`, `dir`, `show`, `erase` and `del` bypass that wait but restart it for other commands.
- **Transfers.** Inactivity for 5 seconds closes a `9999` or `copy` transfer. The latter counts lines received, even if a write fails. The firmware then reloads `user.txt`. `9998` appears to write the same file with its header. A slot outside 1–64 in a memory import produces `Error in line:`.
- **Extra commands.** The code treats `f` like `F`. `show` prints `SHOW` and reloads `user.txt`. `X` has its own handler. The likely restart on `2` is an inference. None of these four was tried on the radio.
- **File parsing.** See the [accepted settings](./files.md#setting-values), [station limits](./files.md#user-firmware) and [memory format](./files.md#record-fields) for the corresponding start-up rules.

[Wellenplan’s transfer code](/radio-control/using#flow) waits 6.5 seconds between separate commands. Within a transfer it spaces file lines by 0.35 seconds and memory records by 0.45 seconds. It stops if a line is delayed by over 4 seconds. The browser’s paced writes, long lists and `copy user.txt` still need on-device verification.

## Sources {#sources}

H. J. Berndt’s notes cover [USB serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [screenshots](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#capture), [file commands](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [remote control](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote) and [BLE](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble). For build identification see [firmware evidence](./sources.md#firmware-images).
