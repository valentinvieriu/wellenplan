# Remote control: USB serial and BLE

The firmware deliberately avoids Wi-Fi and the internet. Besides flashing, the USB serial port (the plain-text data link a computer sees when it is plugged into the radio) exchanges data between the radio and a PC, tablet or phone, and since October 2026 it also accepts text commands. A separate experimental BLE build (Bluetooth Low Energy, the short-range wireless link phones use for small devices) does the same wirelessly. Ordinary firmware does not necessarily have BLE. Do not flash a new build merely to get remote control without checking compatibility and backing up first (see [Flashing](./flashing.md)).

## In short {#short}

You send the radio single characters from a computer, tablet or phone, and it acts as if you had used the knob and menu. The same link carries data back: lists, a screenshot, and some text the radio sends on its own. You need this page if the [knob](./concepts.md#knob) (a rotary encoder) is worn, if you want one-button macros, or if you want to copy lists and screenshots off the radio. If the knob works and you only want to move files, the USB drive in [Quick start](./quick-start.md#usb-drive) is simpler. Most readers come for:

- the [command table](#commands): `R` turns the knob, `x` presses it, `F10280` tunes 102.80 MHz in FM,
- [macros](#macros) and [Android apps](#android) that send several commands at the press of one button,
- [exports and a screenshot](#serial-files) over the cable.

![A computer, tablet or phone on the left and the radio on the right, joined by a USB cable (solid line) and by Bluetooth LE (dashed line). Green: characters sent to the radio. Yellow: text coming back.](./img/remote-control-link.svg)

_One link, two directions. The BLE lane exists only in the separate BLE build. Illustration._

The shortest safe path, using only what this page documents:

1. Connect the radio to the computer with a USB cable that carries data (a charge-only cable does not).
2. Open a terminal program ([CoolTerm](https://freeware.the-meiers.org/) on a desktop, Serial USB Terminal on Android with an OTG cable). Set 9600 baud, hardware handshaking off and the line ending off ([Serial connection](#serial)).
3. Send `?`. The devlog says the radio outputs its version, frequency and similar. This tells you the link works and which build you have.
4. Send `B0`, wait a few seconds, then send `F10280`. The radio switches to FM and tunes 102.80 MHz (the author's Deutschlandfunk example).
5. Try `R` and `r` (turn the knob right and left) and `x` (press it).

The devlog dates the text commands to October 2026. Whether an older build ignores them is not documented, so step 3 is also the check.

## Why remote control exists {#why}

Cheap rotary encoders failed repeatedly in several radios. In October 2026 the author extended the serial interface with text commands, so the essential controls work without touching the knob ([devlog #remote](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote)). Incoming serial data is currently echoed at the top right of the screen, for checking.

## Serial connection {#serial}

You need a terminal program, a program that sends typed characters to a serial port and shows what comes back ([devlog #serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), with entries from September 2025, March 2026 and October 2026).

- **Desktop:** [CoolTerm](https://freeware.the-meiers.org/) by Roger Meier runs on several platforms and needs no character delay. The author found it very useful.
- **Mobile:** the Android app [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) with an OTG cable (USB On-The-Go: an adapter or cable that lets the phone act as the USB host).
- **Speed:** the original section specifies **9600 baud** (9600 bits per second, roughly 1000 characters per second), so that slow devices work too. A later file-copy test used **19200 baud**. These are documented contexts, not a universal setting for all builds.
- **Handshaking:** avoid RTS/DTR hardware handshaking (two extra control wires of the serial link that a terminal can switch). Opening the port with it enabled resets the ESP32-S3 (the radio's controller chip), which also discards a volatile ETM list or a screenshot in progress. The same lines are used on purpose to [reset the chip for flashing](./flashing.md#no-buttons).
- **Character delay:** list transfers may need a delay of at least 1 ms between characters; see [terminal settings](#terminal-settings).
- **Unsolicited output:** with a terminal connected, the radio sends data on its own. FM gives the filtered RadioText, AM gives RSSI and SNR separated by a tab. The `noserial` flag file or command `3` reduces this output.
- **Interference:** a USB connection and its traffic can disturb reception and decoding. Battery operation or a charge-only cable helps when you are not transferring data. See also [USB isolation](#usb-isolation).

## Remote-control commands {#commands}

Documented in the October 2026 remote-control section. The command letters match the author's list entry for entry. Rows with a concrete value (`F9550`, `B0`, `B19`, `V44`) are examples; `F10000`, `B0`/`B19`, `V44` and `L50` are the author's own, `F9550` follows the same rule (inferred).

| Command       | Action                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------- |
| `R` / `r`     | Knob rotation + / -                                                                               |
| `V` / `v`     | Volume + / -                                                                                      |
| `A` / `a`     | Gain/AGC + / -                                                                                    |
| `W` / `w`     | Bandwidth + / -                                                                                   |
| `M` / `m`     | Mode + / -                                                                                        |
| `B` / `b`     | Band + / -                                                                                        |
| `S` / `s`     | Step + / -                                                                                        |
| `L` / `l`     | Backlight + / -                                                                                   |
| `D` / `d`     | AutoMute + / -                                                                                    |
| `p`           | Battery display +                                                                                 |
| `t`           | TUNE +                                                                                            |
| `e`           | ETM                                                                                               |
| `o`           | BFO                                                                                               |
| `N` / `n`     | Seek + / -                                                                                        |
| `x`           | Button press                                                                                      |
| `F9550`       | Tune raw frequency, interpreted by the current band (95.50 MHz in FM; 9550 kHz in AM)             |
| `F10000`      | 100.00 MHz in FM or 10000 kHz in AM                                                               |
| `B0` / `B19`  | Select FM / ALL                                                                                   |
| `Bnn`         | Select band number nn                                                                             |
| `V44`         | Set volume 44 (the devlog's example for hardware V3, not a recommendation for all hardware)       |
| `Lnn`         | Set Backlight nn (`L50` switches the signal plotter on; the DWD macro uses `L68`)                 |
| `T12.45.23`   | Set time                                                                                          |
| `D21.04.2026` | Set date (same formats as the NumPad examples)                                                    |
| `.20`         | Select menu 20                                                                                    |
| `SM1`         | Set SoftMute 1                                                                                    |
| `?`           | Output version, frequency and similar                                                             |
| `ram`         | Available memory (labelled "test" by the author)                                                  |
| `X`           | Freeze. Not in the devlog table; it is in the author's exported button files (see the note below) |

Commands are case-sensitive as documented. Send simple remote-control commands as raw characters, **without CR/LF**. The devlog gives no value ranges and no list of `Bnn` codes. To tune 95.5 MHz from another band, send `B0`, wait, then send `F9550` (the same pattern as the author's DLF example below).

The devlog table lists only lowercase `x` (button press); the uppercase `X` comes from the author's button files, where it is the "Freeze" button. The firmware image has `X` as a command of its own ([read from the code](#firmware)), so the command exists; that it means Freeze rests on the button files. The value ranges the devlog does not give are in the same section.

## Macros {#macros}

Both Android terminal apps below allow several lines per macro button. Lines are sent one after another, with a pause of 2 to 3 seconds between them (a system limitation). Examples: `p` toggles the battery symbol; `F10000` tunes 100.00 MHz in FM or 10000 kHz in AM.

The author's example tunes Deutschlandfunk on FM 102.8 MHz. In his notation `#` stands for a 3000 ms pause; it is not a command for the radio.

```text
B0
#
F10280
```

Band 0 (FM) is selected first, then 102.8 MHz. In the app this is a "Multiline Text" macro. The devlog gives three delay values: 2 to 3 s in the text, `#` = 3000 ms in the notation, and a line delay of 2000 ms in the editor screenshot. Treat them as the author's own settings. Commands can also be typed into the input field below the buttons.

![Android macro editor: name DLF, value B0 then F10280, multiline text, line delay 2000 ms](./img/miniv4BLEdlf.jpg)

_The DLF macro in the macro editor. Image: H. J. Berndt._

### One-button DWD macro {#dwd-macro}

A multi-line button (for example named "DWD") sent every 3 seconds brings the German weather service RTTY bulletins into terminal view with one press ([devlog #downloadble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble)).

| Command     | Effect                                                                          |
| ----------- | ------------------------------------------------------------------------------- |
| `B0`        | Band FM, mode FM; always switches decoder and SSB off                           |
| `V44`       | Volume 44 (hardware V3)                                                         |
| `B19`       | Band ALL, now in AM                                                             |
| `L68`       | Terminal font medium                                                            |
| `m`         | Switch USB on                                                                   |
| `e`         | ETM in SSB loads the preset SSB stations (the devlog quotes "146.220 kHz etc.") |
| `R`         | Next DWD frequency, 4581.820 kHz                                                |
| `.20`       | Preselect menu 20 (Decoder)                                                     |
| `x`         | Press: decoder off                                                              |
| `R`         | Turn right: decoder Tone/BL                                                     |
| `R`         | Turn right: decoder RTTY                                                        |
| `x`         | Press: locked, terminal view                                                    |
| `r` `r` `r` | Frequency adjustment in 10 Hz steps (the DWD frequency drifts here)             |

From `.20` and `x` onward the settings run by themselves, as if by a ghost hand turning the decoder by hand; you can hear the tone rise as the frequency is trimmed. The mode order behind `m` is not documented. Serial character output can be toggled during decoding with `3` and also runs character by character over BLE. A press of `x` ends the terminal view. See [Decoders](./decoders.md) for RTTY and DWD.

## Android apps {#android}

A button panel can be built without any programming in either of two apps by Kai Morich:

- Serial Bluetooth Terminal ([Play Store](https://play.google.com/store/apps/details?id=de.kai_morich.serial_bluetooth_terminal&hl=de-DE)), for BLE
- Serial USB Terminal ([Play Store](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal&hl=de-DE)), for USB

A configuration can be exported and imported (right-hand menu: Configuration, Import). The author built his panel in the Bluetooth app ([exported configuration](http://www.hjberndt.de/dvb/serial_bluetooth_terminal_cfg.txt)), exported it and imported it into the USB app. It is not reproduced here. Any other Bluetooth LE terminal that supports the Nordic Semiconductor nRF51822 GATT profile (the standard way a BLE device offers its data) works, and so does any USB serial terminal whose line ending can be switched off. No Wi-Fi or mobile data is needed.

![Android app toolbar with the Bluetooth connect symbol and the title Terminal](./img/miniv4BLEterm.jpg)

![Bluetooth LE device list showing the radio as MiniRadio plus a number](./img/miniv4BLEterm2.jpg)

_Connecting from the Android app. The radio advertises as "MiniRadio-" plus digits. Image: H. J. Berndt._

![Android button panel with 35 macro buttons such as MiA, SSTV, FT4, DLF, V44, V0, FRZ, Vol-, Vol+, BL-, BL+, Mode, Batt, OK, Seek, Tune, ETM; the input line holds L50](./img/miniv4BLEbuttons.jpg)

_The author's button panel. `L50` in the input line switches the signal plotter on (Backlight 50). Image: H. J. Berndt._

The exported configuration holds these macros. The station buttons are the author's personal examples, not a recommendation.

| Group         | Buttons (command)                                                                             |
| ------------- | --------------------------------------------------------------------------------------------- |
| Control       | `-` r, OK x, `+` R, Seek- n, Seek+ N, Tune t, ETM e                                           |
| Level         | Vol- v, Vol+ V, BL- l, BL+ L, Mode+ M, Mode- m, Batt p                                        |
| Tuning        | Band+ B, Band- b, Agc+ A, Agc- a, Step+ S, Step- s, BW W                                      |
| Stations      | C282 `F9670`, 6000 `F6000`, 6070 `B19` then `F6070`, Mute D                                   |
| More stations | MiA `B19` then `F6085`, SSTV `F14230`, FT4 `F14080`, DLF `B0` then `F10280`, V44, V0, FRZ `X` |

## Windows terminals {#windows}

- **BLE-Serial-Terminal** ([GitHub](https://github.com/healthywalk/BLE-Serial-Terminal)) is a free EXE. The binary sits in the repository at `BLE_Serial_Terminal/bin/Release`. Unpack and run it: no installation and no fixed directory.
- Settings can be exported and imported as text. The author's first attempt, [BLESerialTerminal_buttons.txt](http://www.hjberndt.de/dvb/BLESerialTerminal_buttons.txt), reproduces the Android layout. It is a CSV list of `index,name,command,flag` lines, for example `4,DLF,F10280,no`, `10,SW,B19,no`, `28,Freeze,X,no`. The fourth column is `no` for used buttons and `yes` for the empty `undefined` ones; its meaning is not documented.
- The ESP's weak antenna shows on a laptop: it can take a while before the radio appears in the scan.
- There are no multi-line macros here, but the program can replace the knob.
- **Serial Terminal Plus** ([GitHub](https://github.com/healthywalk/Serial_Terminal_plus)) by the same author is the USB serial version. It reads the same configuration file and also needs no installation, so it can run from an SD card or stick.

![Windows program BLE_Serial_Terminal with device selection, send field, options for local echo, time stamp and auto scroll, a Disconnect button and a grid of custom buttons](./img/BLE_serial_WIN.jpg)

_BLE-Serial-Terminal on Windows with the author's buttons. Image: H. J. Berndt._

## Older serial export and file commands {#serial-files}

These react to single characters or words, typed without Enter.

| Command                            | Behaviour                                                                                                                                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `1`                                | Screenshot as an uncompressed BMP (see [below](#screenshot)); capture as binary                                                                                                                         |
| `3`                                | Toggle unsolicited serial output                                                                                                                                                                        |
| `4`                                | Export permanent memories as CSV text: memory, frequency, band, mode, BFO                                                                                                                               |
| `5`                                | Export the AM station directory as text; several hundred lines, so the terminal buffer must be large                                                                                                    |
| `9999` + memory records            | Import permanent memory records (up to 64). At your own risk                                                                                                                                            |
| `9998` + station records           | Import an AM station directory. At your own risk                                                                                                                                                        |
| `user`                             | Report the number of user station entries                                                                                                                                                               |
| `erase` / `del`                    | Remove the serially imported station directory and restore the built-in one                                                                                                                             |
| `log`                              | Export the internal ring buffer (a fixed-size store of the latest characters, for example recorded RTTY messages; [devlog #replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay)) |
| `copy`, `type`, `remove`, `rename` | See [serial file commands](#serial-file-commands)                                                                                                                                                       |
| any other character                | Historically exported the ETM list, depending on mode and stations found (see the caveat below)                                                                                                         |

Details:

- **Capturing a list:** `4` and `5` give plain text. In CoolTerm use Connection > File Capture > Start, and End when the output stops. The exported lists can be sent back as a pure text file. For `9999` and `9998` use Connection > Send Files... > Raw. A file whose first line is `9999` or `9998`, as in the export, is read as an import and may overwrite memories or stations. Formats: [Files and formats](./files.md).
- **Do not edit** the serially saved memory text if it is meant for re-upload, for example after a firmware update.
- **After `9998`** the terminal echoes the entries of the text file for checking, reports the number of entries, prepares the list and activates it. An active user list shows its station markers mirrored on the scale.
- **Persistence:** an uploaded list stays in the radio until it is overwritten or removed with `erase`.
- Since October 2026 the radio also takes the [text commands above](#commands).

The devlog historically described any unspecified character as triggering the ETM export. That may conflict with the newly assigned remote-control commands. Prefer the explicit actions documented for your installed version, or export ETM with Backlight 53 ([Quick start](./quick-start.md#export)).

### Terminal settings for list transfers {#terminal-settings}

Error-free transfer needs a character delay of at least 1 ms (not needed in CoolTerm). In Serial USB Terminal it is under Settings / Send / Character delay. In RealTerm it is the Delays field of Dump File to Port.

![RealTerm Dump File to Port panel: file c:\temp\capture.txt, Send File and Stop buttons, Delays fields, progress bar showing Done, Repeats 1](./img/miniV3store.png)

_RealTerm's "Dump File to Port" panel with the Delays setting. Image: H. J. Berndt._

## Serial file commands {#serial-file-commands}

A phone cannot always use the radio as a USB drive, and USB mass storage is not always reliable. For those cases the serial interface got four file commands in March 2026 ([devlog #serial2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2)).

| Command  | Effect                                                        |
| -------- | ------------------------------------------------------------- |
| `copy`   | Send serial data into a drive file, for example `setting.txt` |
| `type`   | Show the content of a drive file in the terminal              |
| `remove` | Delete a drive file                                           |
| `rename` | Rename a drive file                                           |

A serial file-copy payload is a multiline text transfer, not a single raw command.

**copy.** The first line of the transmitted text decides. To create `setting.txt` on the drive, send:

```text
copy setting.txt
9997
battery 2
```

Put these lines in a file and send it with CoolTerm (Connection > Send Files), or paste them into Send String as plain text. The firmware reads the first line, then stores everything below it as `setting.txt`, as if you had copied the file onto the drive. The author's own example uses `battery 2`; earlier versions of our notes showed `battery 1`, which is just another value. As a test he transferred `eibi.txt` at 19200 baud, error-free, several times.

![CoolTerm Send String window in Plain mode with the three lines copy setting.txt, 9997 and battery 2](./img/minv3copysetting.jpg)

_Send String in CoolTerm. Image: H. J. Berndt._

**type.** `type setting.txt` shows the text file in the terminal of the connected tablet or phone.

**remove.** `remove setting.txt` deletes the named file from the drive. It works on any file and cannot be undone; use it carefully.

**rename.** Renaming changes start-up behaviour. To pause the EiBi lookup temporarily: `rename eibi.txt eibi.tmp`.

## Serial details from the devlog {#serial-details}

- **Cable and power banks:** a connected USB-C data cable (for example to a power bank that also wants to talk) can flood the firmware so badly that decoders give useless results and the screen stutters ([devlog #usbc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#usbc)). The cure is a plain charging cable.
- A `#` is not part of the protocol; in the author's apps it stands for a 3000 ms pause between macro lines.
- Single raw characters work without Enter.

### Isolating the USB connection {#usb-isolation}

A normal USB serial link usually disturbs shortwave reception while a PC or laptop is connected and data flows. The author's remedy is galvanic isolation with optocouplers, for example a USB-to-USB adapter with an ADUM3160 chip (sold as "1500 V ADUM3160 digital signal audio power isolator USB-to-USB, 12 Mbit/s 1.5 Mbit/s"). With it, shortwave is received without large losses and mostly without interference, and CW and RTTY work unchanged. It also makes a screenshot possible without freezing the radio, which is handy for documentation.

![A small plastic-cased USB stick-shaped adapter with a USB-A plug on one end and a USB-A socket on the other](./img/miniv4USB2USB.jpg)

_USB-to-USB isolator (ADUM3160 type). Image: H. J. Berndt._

### Screenshot over serial {#screenshot}

The command `1` sends the secondary screen as a ready-made uncompressed BMP: a bitmap header plus 320x170x2 bytes of image data, 163,254 bytes in total (the devlog summary calls it "160k"). Turn the unsolicited output off with `3` first. Hardware handshaking must be off, because opening the port with RTS/DTR resets the ESP32-S3 and the picture is lost ([devlog #capture](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#capture)).

With CoolTerm:

1. Connect CoolTerm to the radio over serial.
2. Send `3`.
3. Press Ctrl+R. A file selection appears; confirm it.
4. Type `1` in the terminal to start the transfer.
5. When the transfer ends, press Ctrl+R again.
6. Rename the file from `*.txt` to `*.bmp`.

On Windows, RealTerm can also save a binary file of this size (Capture tab: Start Overwrite, Start Append, Stop Capture, and a file name).

![RealTerm Capture panel with the buttons Start: Overwrite, Start: Append, Stop Capture and the file name c:\temp\capture.bmp](./img/miniV3bmp.png)

_RealTerm's Capture panel, set to write `capture.bmp`. Image: H. J. Berndt._

![Screenshot of the radio: SW 5955 kHz, station label Softrock, Overslag (Westdorpe), 210 km, time 10:30, mode AM, signal bars 48 and 17, scale from 5.800 to 6.100 MHz with yellow station markers](./img/capture-bmp.png)

_A screenshot taken over USB serial (5955 kHz), the author's last-screenshot example. Image: H. J. Berndt._

## BLE variant {#ble}

The BLE test build was added ad hoc for radios whose encoder fails, so remote control works wirelessly ([devlog #ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble); download at [#downloadble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble)).

::: warning Not equivalent to the standard build
The experimental BLE build has low RAM (working memory), a small ring buffer and no I2S (the digital audio link used by the microphone extension for image decoders); BLE has higher power usage and can become unstable. For a working V4, ordinary USB drive transfers (see [Quick start](./quick-start.md#usb-drive)) are the simplest reliable route unless remote control is specifically needed.
:::

| Disadvantages                                                                                      | Advantages                                                   |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Higher power draw while BLE is on (Slow mode still works)                                          | No interference with reception during the connection         |
| Very little spare RAM (unstable), because the BLE stack runs without PSRAM (the extra memory chip) | Free-moving, flexible controller (usually a phone or tablet) |
| Very small ring buffer (about 2000 characters); I2S cannot run at the same time                    | Own control sequences possible (multi-line macros)           |

Internals and variants:

- Memory was optimised so that one binary with no OPI/SPI distinction is still enough.
- In the September 2026 version a further 20 kB of RAM was saved by removing I2S (SSTV and related) completely. The 3 kB saved in August looked extremely unstable.
- The October variants differ only in that the BLE build lacks I2S and the main firmware lacks BLE.
- BLE and possible future extensions may exclude each other. The author expects the BLE build not to be developed further and calls it an emergency program for radios with weak encoders.

Using it:

- Backlight 43 + Freeze switches the serial streams between USB and BLE. A grey BLE symbol appears in the background and turns blue when connected, if all goes well.
- BLE then also accepts the old serial commands. A received `3` toggles the automatic output.
- A file named `noserial` in the USB directory (strongly recommended) suppresses many automatic serial outputs.
- BLE serial suits only small amounts of data, unlike USB serial. BLE is radio and is easily disturbed with small antennas.
- A file named `ble` makes BLE start automatically about 30 seconds after power-on, if the knob was not turned in between.
- With very little RAM, BLE could no longer be activated after a freshly flashed firmware, even after several attempts. It worked again, automatically and manually, once the files `noserial` and `ble` were on the drive (tested on an AMNVOLT V3 with a defective encoder).
- The more stable BLE test version is about 525 kB zipped, without I2S. It installs from `0x0` (the start address, called the offset, in the flasher; see [Flashing](./flashing.md#browser)) like earlier `targetxxx.bin` files (the firmware file) and was developed and tested on and for hardware V1 and V3 only. The author warns that ignoring his notes leads to frustration or wrong conclusions.

## Observed on a V4 unit {#observed}

Measured in December 2026 on one V4 with the build of 19 November 2026, over USB from a Mac. The devlog does not state these points; other units and builds may differ.

- **One command about every 6 to 7 seconds.** The radio takes the next command 5 s after it has finished the previous one. Sent without a line ending, a `?` is answered after 1.2 s, so the next one is accepted about 6.2 s after the first was sent: in the tests a second `?` got no reply and no error after 5.9 s and was answered after 6.7 s. A command that comes too early is dropped and starts the 5 s again. `ram` and `user` are answered at any moment, but they also start the 5 s again for the other commands. The devlog's own macros pause 2 to 3 s. A program that talks to the radio should wait 6 to 7 s after the end of a reply.
- **A line feed at the end is accepted, a carriage return is not.** `?`, `ram` and `user` followed by a line feed (LF) were answered after 0.2 s instead of 1.2 s. `user` followed by CR and LF got no reply: the carriage return stays part of the command. That is the Enter key of most terminals, and why the devlog says to send without it.
- **Opening the port did not restart the radio.** A restart on purpose is DTR off and a short pulse on RTS, the same lines a flasher uses. It clears the clock and the ETM list.
- **`?` returns one line** of ten fields, for example `400,6400,84,FM ,FM ,5,10,16,6,4.70`: the second is the frequency (in FM in units of 10 kHz), the fourth and fifth the band and the mode, the seventh the volume, the eighth and ninth RSSI and SNR as on the screen, the last the battery voltage. The other fields are explained [below](#firmware).
- **`e` streams the ETM hits while it scans**, in the layout of `etm.txt`. Afterwards a character that is no command sends the list again (the tests used `!`), and so do the control commands as a side effect. Do not pick that character at random: the digits `1` to `5` are commands, and `2` [restarts the radio](#firmware).
- **In AM the radio sends RSSI and SNR about once a second** (two numbers with a tab between them), also between and after other replies. `3` answers `off` and `on`.
- **In FM it sends the RadioText** of a station with RDS whenever the text changes, for example one line per song title. The lines wait in the USB buffer until a program opens the port, so the first thing a program reads can be minutes old.
- **`1` sends a complete bitmap** of 320 x 170 pixels with 24 bits per pixel, 163,254 bytes, in about 3.5 s.
- **`9999` with memory records works as one block**, with LF or CRLF line endings and without a delay between characters. The radio answers `Receiving Memories...` and, about 5 s plus 0.4 s per record later, `Done.`. A record with the frequency `09999` frees its slot.
- **`B19` and `B0`** switch to the all-band preset and back to FM; `F` then takes the frequency in that band's unit. `B0` did not bring back the station the radio was on before `B19`: it had been tuned by hand to 94.50 MHz and came back on 64.00 MHz, where an earlier serial session had left the band. Tune again after a band change. `T` and `D` set the clock; `V10` sets the volume.
- **`dir` lists the drive.** It is not in the devlog. The reply names every file with its size, folders included, and gives `Total Space` and `Free Space` in MB (1.328 MB in total on this unit). By the code it is answered at any moment, like `ram`. The two space lines come after every folder it lists, not only at the end (observed, four times on one unit). Folder names end with `/`, the lines of a nested folder start with a tab, and a file line is the name, tabs and `Size: n`. A folder two levels down answers `Failed to open directory` (observed).
- **`type` stops at any incoming byte (observed).** `type eibi.txt` was cut after 51,255 of 631,991 bytes by one more command (`!`), and `Done.` still followed. A turn of the knob stops it too (read, not tried). A cut-off `type` therefore looks complete: compare the length with the size from `dir`. A whole `type` of that 632 kB file took about 30 s (observed), a full reply was the size plus 10 bytes (one file).
- **`type`, `rename`, `remove` and `copy` work.** `copy` takes the file name on its first line and the content on the lines below, sent as one block with line feeds. The radio echoes each line with its number and, 5 s after the last character, answers `2 entries found.` (for two lines) and reads `user.txt` again; `type` then showed the file as sent. On a drive with no free space the same command created the file and left it empty, without an error ([a full drive](./files.md#drive-full)). The `9998` station import was not tested.

### Read from the firmware's code {#firmware}

The devlog gives the commands but no value ranges, no timing rule and no description of the `?` line. To check the points above, the command handler of the same build (`targetRemoteNoBLE.bin`, 19 November 2026) was read with a disassembler. Nothing was changed or run, and none of this comes from the author. "Read" means the code says it directly, "inferred" means deduced from it; another build may differ.

**Timing (read; it matches the measurements above).** A command is complete at a line feed, or when no further character has arrived for 1 s; the radio then waits another 200 ms before it acts. After every received line it notes the time. Only when 5000 ms have passed since then does it accept a command again, and at that same moment it closes a running import: the `Done.` after `9999` and the `entries found.` after `copy` are printed by this timeout, and the radio is ready for the next command as soon as they appear. `erase`, `del`, `show`, `dir`, `user` and `ram` are not held back by the 5 s.

**Commands the devlog does not list.**

| Command | What the code does                                                                                                                                                                | Status                    |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `X`     | A command of its own, next to `x`                                                                                                                                                 | read; not tried           |
| `f`     | The same as `F`                                                                                                                                                                   | read; not tried           |
| `dir`   | Lists the drive with file sizes, then the total and the free space                                                                                                                | read; tried, see above    |
| `show`  | Prints `SHOW` and reads `user.txt` again, as at start-up                                                                                                                          | read; not tried           |
| `2`     | Prints `Radio will destroy in two seconds...`, waits one second and calls a routine that never returns. By its place in the code that routine is the chip's restart, not an erase | inferred; **do not send** |

`2` was not tried on a radio. A restart costs the clock and the ETM list; if the reading is wrong, it costs more. `t`, `e` and `o` are shortcuts to the menu entries 19 (TUNE), 22 (ETM) and 4 (Bfo), which fits the devlog's names for them (read).

**More from the code (read, 2 December 2026).** `M` cycles the mode AM, LSB, USB, AM and `m` goes the other way; neither does anything in FM. `V`, `V<nn>` and `v` switch AutoMute off, so they can unmute a radio that was muted by it. With serial output off (`3`, or a file `noserial`) the results of an ETM scan are not sent. `T` sets no UTC offset, so the EiBi times can be off after the clock was set over serial (inferred). `type` stops at any incoming byte or a turn of the knob and still ends with `Done.`

**Value ranges (read).** A value outside its range is dropped without a message.

| Command  | Accepted                                                                    |
| -------- | --------------------------------------------------------------------------- |
| `B<nn>`  | 0 to 20, the 21 [band presets](./bands.md)                                  |
| `F<nnn>` | the limits of the current band; switch with `B` first                       |
| `V<nn>`  | 0 to 62                                                                     |
| `L<nn>`  | 0 to 98                                                                     |
| `SM<nn>` | 0 to 32                                                                     |
| `.<nn>`  | 1 to 22, the [numbered menu](./controls.md#menu-numbered)                   |
| `9999`   | records for the slots 1 to 64; another slot number answers `Error in line:` |

**The `?` line.** Field 1 is the text `400` in the firmware itself, not a number that changes with the build (read). Field 3 is the variable the firmware uses as the BFO offset in SSB (read); what its value means in FM is not known. Field 6 is the position of the `A` / `a` command, 0 to 35, where 0 shows as "AGC ON" on the radio (read).

**`copy` (read).** The old file is deleted before the new one is opened, so an interrupted copy loses the old file. Each line that follows the file name is stripped of spaces at both ends, echoed with its number and written to the file. When 5 s have passed without a character, the file is closed, the count is printed and `user.txt` is read again. The count is the number of lines received, not of lines written, so a full drive does not show in it (a failed save prints `Failed to save incoming data`). The code has no step that could leave the file empty when the drive has room, and with room the file was written. A line that is only `erase`, `del`, `dir`, `user` or `ram`, or starts with `show`, is run as a command even inside a copy ([files](./files.md#setting-mistakes)). `9998` writes `user.txt` with its header, like `copy user.txt` (read).

**Files read at start (read).** The same build was read for the routines that load `setting.txt` and `user.txt` when the radio starts and for the one that writes `memo.txt`. The accepted keys and values of `setting.txt` are in [Files and formats](./files.md#setting-values), the rules for `user.txt` (header, range, length, count) in [Files and formats](./files.md#user-txt), and the rule that a memory at 9999 kHz is left out of `memo.txt` in [Memories and stations](./memories-and-stations.md#mem-change). The tables are not repeated here.

### Wellenplan's Radio Control {#radio-page}

On a local copy of this site (`vp run dev`) [Radio Control](/radio-control/) (manual: [Using Radio Control](/radio-control/using)) uses these commands straight from the browser, over the same USB cable. It needs Chrome, Edge or Opera, and it keeps the pause between commands by itself. You choose the baud rate before you connect (9600 Bd to start with), and the page holds the port until you press "Disconnect".

Besides reading the status, a scan, files and the drive (`dir`), taking a screenshot, tuning and setting the clock, Radio Control is an editor for three lists. It keeps a draft in the browser, shows what differs from the radio, syncs, then reads the list back and compares.

- **Settings:** writes `setting.txt` with `copy`; it takes effect at the next start. Keys: [Files and formats](./files.md#setting-values).
- **Memories:** reads with `4`, sends only the differing slots as a `9999` block (a freed slot has frequency `09999`), reads back. Names stay in the browser. If `mem.txt` is on the drive, the page warns and offers `remove mem.txt`. See [Files and formats](./files.md#mem-txt).
- **Stations:** reads `user.txt` with `type`, writes it with `copy`, and checks the number of stations the radio says it loaded. Format: [Files and formats](./files.md#user-txt).

`copy` is sent line by line, 0.35 s after each line (0.45 s for a memory record), after a `dir` that checks the free space. What the page does to avoid a wrong result:

- It accepts the reply to `4` and `5` only if it starts with the header (`9999`, `9998`), and skips what comes before it (an RSSI line, RadioText). A reply that never starts is an error, not an empty list.
- It checks the size of each file it reads against `dir`, because `type` can be cut short and still end with `Done.`.
- After a sync it reads the list back and compares it with what it sent. If a sync was cut off or did not match, the next read keeps your draft as it is and marks every difference.
- It stops sending when the radio reports that it could not open the file, or when a line was held up for more than 4 s (the radio closes a transfer after 5 s).
- It keeps a copy in the browser of the list from before the last sync, which you can restore.
- When the radio refuses a record, it does not close the port.
- The tune control offers FM and AM only. The mode stays as it is on the radio.

Verified on the unit: `type`, `dir`, `4`, `5`, the `9999` import, freeing a slot, `remove`, and `copy` of a short file as one block. The device observations behind the checks (the cut-off `type`, the `dir` footers) are under [observed](#observed). **Still untested on a radio:** the page's own writing, that is `copy` and `9999` sent line by line with pauses, and `copy user.txt`; also an empty `user.txt` and long lists. See [Your radio](/radio-control/using).

## Sources {#sources}

- Devlog: [#serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [#serial2 (serial file extensions)](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [#remote](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote), [#ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).
