# Mini Radio Script (ESP32 Basic firmware)

Mini Radio Script, also called RadioScript or `espRadioScript32`, is a second firmware for the same ATS Mini hardware (SI4732 receiver chip, ESP32-S3 LILYGO board, 320x170 colour display). H. J. Berndt built it as a tool. It does not replace the [Berndt radio firmware](./index.md) for everyday listening. It lets you write your own radio programs in a small Basic-like language, in a browser, over Wi-Fi, and run them on the radio itself.

The source page is dated October 2025 and the software is described as preliminary. Original: [Mini Radio Scripting](http://www.hjberndt.de/soft/espbasic/espRadioScript.html).

## In short {#short}

Mini Radio Script is a different firmware for the same hardware: instead of a ready-made radio it gives you a small programming language with which you write your own radio programs in a web browser over Wi-Fi. **Most owners never need it, and installing it removes the Berndt radio firmware until you flash that back.** It is for people who want to experiment, for example to build a browser control panel for the radio or to test chip functions. Most readers come for:

- the [warning about what flashing it does](#going-back) and how to return,
- the [one-line program `RX 104.2`](#what-it-is) and a feel for the language,
- the [radio command reference](#radio-command-reference) and the [sample scripts](#sample-scripts), which show what is possible.

Nothing on this page has been tried on a radio; it follows the author's pages and sample scripts.

![Photo of the Mini Radio Script FM radio program on the radio's 320x170 display: big frequency 104.2, programme type POP, station name ANTENNE, date and clock, battery voltage, signal 51/32, volume 9, a 88 to 106 scale with a red position bar, the logo box on the left and a yellow radiotext line at the bottom.](./img/script/FM-Radio-Script.png)

_The complete FM radio program `TFT_FM_RADIO` running on the radio's own display. The whole user interface is a script. Image: H. J. Berndt._

::: warning A separate firmware, not an add-on
Flashing Mini Radio Script **replaces** the Berndt radio firmware (and any other firmware) in the radio's flash. The two do not run side by side. There is no radio menu, no `user.txt`/`mem.txt` handling, no decoders and no USB drive from the radio firmware while Mini Radio Script is installed. To go back, flash the radio firmware again (see [Going back](#going-back)). Use at your own risk, as the author says on every page of this project.
:::

::: tip Contrast with the Berndt radio firmware
The Berndt radio firmware deliberately avoids Wi-Fi ([Overview](./index.md)). Mini Radio Script is the opposite: it needs a good Wi-Fi link to the radio both to program it and for any browser-based radio panel. Programs that only draw on the TFT display and read the knob (a rotary encoder) run on the radio alone, with no browser connected.
:::

## What it is {#what-it-is}

- An **interpreter**. There is no compiler and no toolchain: change a program, save it, run it. The turnaround from edit to result is seconds.
- The language is the author's ESP32 port of the Basic dialect espScript32 (ESP8266 Basic by Michael Moulinari, "mmiscool"; the author's ports also exist for the Raspberry Pi Pico W and for the ESP8266). All variants share one core. The Mini Radio build adds radio commands and functions. See the [espScript32 page](http://www.hjberndt.de/soft/espbasic/espscript32.html) and [esp8266basic.com](https://www.esp8266basic.com/).
- The program lives **in the radio's flash** (the chip memory that keeps files when the power is off). The browser only holds a copy: it asks the radio for the program (EDIT), you change it, and you save it back (SAVE). RUN executes the saved copy in the radio.
- Output can go to the **radio's TFT display**, to the **browser** (HTML elements such as buttons, sliders, meters, text boxes), or to both. Browser pages can use CSS and JavaScript, so the possibilities for a browser radio panel are very wide.
- While no program runs, the whole command set is also available over the serial port.
- The author used it to test and build parts of his RTTY/CW firmware, including the terminal-style decoder output and the AFC display, by examining SI4732 properties directly instead of going through the SI4735 library's presets.
- The firmware needs a **Wi-Fi connection** to program. Some ATS Mini boards use an ESP32-S3 Wroom module that has no Wi-Fi antenna, only an antenna connector. On those boards, attach an antenna, or browser and radio will not talk reliably while you program.

Smallest possible program, one line, switches the radio on and tunes FM 104.2 MHz:

```vb
RX 104.2
```

The same works for AM, for example `RX 6085`. `Volume 60` makes it loud.

### How the language works in short {#how-the-language-works-in-short}

- Lines run top to bottom. Labels end with a colon (`label:`) or sit in brackets (`[label]`); both styles work in the ESP32 version.
- `Timer ms,label` runs a branch repeatedly; the branch ends with `wait`. `Timer 0` switches it off. `TimerCB ms,label` calls a subroutine that ends with `return` and works even while the program sits in a loop.
- `Interrupt pin,label` runs a branch when a pin changes. It is only checked while the program is waiting (`wait`). `io(laststat,pin)` gives the last state of that pin.
- GUI commands (`Button`, `Textbox`, `Slider`, `Meter`, ...) are collected and sent to the browser when the program reaches `wait`. A button works like a `goto` to its label. A variable shown in a text box, meter, checkbox, radio element or slider is kept in sync with the page.
- `OnChange label` runs a branch when a browser element changed; `getchange()` returns a comma-separated string `name,value,id` of what changed (see `NumericComplete`).
- `Wait` hands control to the browser and the interrupts. Programs that never call `wait` show no browser output.
- `html |...|`: inside a string, the `|` character acts like a double quote, so HTML attributes can contain quotes.
- Comments start with `'`.
- With **too many HTML elements** the program can run poorly. A **poor Wi-Fi connection while programming** causes unpredictable hangs.
- Many libraries from the general espScript32 are left out in the radio build (see [Not available](#not-available-in-the-radio-build)).

## Hardware and pins used by the sample scripts {#hardware-and-pins-used-by-the-sample-scripts}

The scripts talk to the board directly. These pins appear in the author's examples (ESP32-S3 GPIO numbers; a GPIO is a general-purpose pin of the controller chip that a program can switch or read). PWM is a rapid on/off pattern used here to dim the backlight, I2C a two-wire bus to the radio chip, and an ADC an analogue-to-digital converter that reads a voltage.

| Function                | Pin     | Where it is used                                                                                                      |
| ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| Display backlight (PWM) | 38      | `pwmOut 38,value` (for example `Blink*`, `BacklightSlider`)                                                           |
| Encoder push button     | 21      | `pinIn(21)` is 0 when pressed                                                                                         |
| Encoder A / B           | 1 / 2   | Polling (`Encoder1`, `Encoder2PollCounter`) or interrupts (`Encoder2TFTCounter`)                                      |
| Radio power on          | 15      | `LowLevel1RadioAmpI2c` (`PIN_POWER_ON`)                                                                               |
| SI4732 reset            | 16      | `LowLevel1RadioAmpI2c` (`RESET_PIN`)                                                                                  |
| Audio amplifier enable  | 10      | `AMP_EN`; `BrowserRadio` and the SSB scripts pull it low before a frequency change between AM and FM, to avoid clicks |
| I2C SDA / SCL           | 18 / 17 | `i2c.Setup(18,17)`                                                                                                    |
| ADC: battery            | 4       | `io(adc,4)`; scripts convert it to volts (see below)                                                                  |
| ADC: audio level        | 11      | `io(adc,11)`, shown on a meter                                                                                        |

Details taken from the scripts:

- PWM frequency for the backlight is set with `pwmfreq` (15625 and 32000 Hz appear; the full FM script uses 32132 Hz).
- Battery voltage in `TFT_FM_RADIO`: `io(adc,4)/1023*3.3*2` (formatted `%04.2fV`); text turns yellow below 3.80 V and red below 3.45 V. In the browser scripts the same pin is shown on a meter with range 26 to 42 using `io(adc,4)/1023*66` (tenths of a volt). These are the author's conversions; treat them as indicative.
- The encoder is described in the reference as "the mechanically worst encoder in the world". Because of that, the examples include two ways of reading it (polling and interrupts) and a plausibility decode (a step counts only when A and B pass the idle state in sequence). A good encoder is a precondition for the full FM program.
- If the display or the encoder is damaged, the author suggests using the radio as a photo frame (`TFT_FOTO`).

## Download and flash {#download-and-flash}

The binary (the firmware `.bin` file) is a single file for offset `0x0` (the start address in flash). Files are not rehosted here, and the download link (a Dropbox link) may change; use the original page.

Source: [Down- und Upload](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#download) and the [downloads page](http://www.hjberndt.de/soft/espbasic/downloads.html).

1. Download the **MiniRadioScript** zip from the author's Dropbox link on the [Mini Radio Scripting page](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#download). About 850 KB, dated 1 October 2025. The ZIP contains the `target*.bin` file; the downloads table gives 866,500 bytes for the ZIP itself (the "ESP32-S3 Mini Radio" row, tested on SI4732A/ESP32-S3 Mini Radio LilyGo T-Display). The size of the `.bin` inside is not stated. The author's other builds (ESP32, S2, C3, S3) are for different boards; do not use them on the radio.
2. Unpack the archive to any folder.
3. Open the web flasher [WebSerial ESPTool (jason2866.github.io)](https://jason2866.github.io/WebSerial_ESPTool/) in a Chromium-based browser (Chrome or Edge; the page expects WebSerial). This is the tool the author's page names. Espressif's [ESP Tool](./flashing.md#esptool-js), the first choice on the Flashing page, works for this `.bin` in the same way if you set its Flash Address to `0x0` yourself (inferred: both write one file at the offset the author gives).
4. Switch the radio on, connect it with a USB cable, click **Connect** and choose its serial port. The tool reports something like: WebSerial VendorID 0x303a ProductID 0x1001, chip ESP32-S3 (QFN56) revision v0.1, Wi-Fi, BLE, embedded PSRAM 8 MB, crystal 40 MHz, MAC, then "Uploading stub... Stub running". The radio switches off.
5. Under **Choose a file**, in one of the rows with offset **`0x0`**, select the `.bin` from the archive.
6. Click **Program** (at your own risk). The upload is short.
7. Switch the radio off and on once.

![The serial log of a radio in download mode, shown in the Android Serial USB Terminal app, with RTS and DTR buttons and the line "waiting for download".](./img/miniV3serial.png)

_The serial terminal of a radio that waits in download mode (Android procedure below). Image: H. J. Berndt (first published in the devlog)._

### Erase first if it behaves oddly {#erase-first-if-it-behaves-oddly}

If the firmware behaves strangely, the usual cause is leftover memory contents from a previous firmware. Before flashing, erase the whole flash with the ESP tool (Erase), then flash again. Erase is a different step from Program and removes all files on the flash.

### Back up the original firmware first {#back-up-the-original-firmware-first}

Newer radios sometimes have problems with the display that is built in, so the author recommends backing up the firmware that came with the radio. On Windows, use the manufacturer's **Flash Download Tool V3.9.8**:

1. Start the tool, set the chip to ESP32-S3 and the mode to Developer.
2. Open the tab **chipInfoDump**.
3. Select the right serial port. **Chip Info** shows details of the connected ESP.
4. **Read Flash** with address `0x0` and size `0x200000`.
5. The tool saves the 2 MB flash image as a `*.bin` file in a folder `flash_dump`.

You can write that file back in the browser flasher at `0x0` to restore the original state.

### Going back {#going-back}

To return to the Berndt radio firmware or the original firmware, flash its `.bin` at offset `0x0` the same way. The firmware zips are described in the [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) and in [Quick start](./quick-start.md). Files stored in the script firmware's flash file system (programs, uploads) are lost when you erase.

### Flash from an Android phone {#flash-from-an-android-phone}

No Linux, macOS or Windows machine is needed. Source: [Mobiler Down- und Upload](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#android).

You need two apps from the Play Store: [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal) and [ESP32_Flash](https://play.google.com/store/apps/details?id=com.esp_flash.esp_flash_app&hl=en-US).

1. Copy the unpacked zip contents to a folder the terminal app created (the author uses a file manager, Total Commander, and the Serial USB Terminal "Downloads" folder).
2. In Serial USB Terminal, under Settings, set flow control to **DTR/DSR** or **RTS/CTS** (with nothing connected).
3. Connect to the radio and use the two buttons (RTS and DTR) to toggle the lines until the radio waits in download mode. Alternative: open the radio and press the boot button.
4. Close the connection and switch to ESP32_Flash.
5. Choose chip **ESP32-S3**, set **Bootloader Auto** to **OFF** (the bootloader is the chip's built-in loader that accepts new firmware), select the file (`targetxxxx.bin`), enter address **`0x0000`**, press **Flash** and read the messages patiently.

![The ESP32 Flash app on Android: chip ESP32-S3, Bootloader Auto off, file targetTERM.bin at address 0x0000, 2 MB flash, "Writing data with filesize 658720", progress 25 %.](./img/miniV3flash.png)

_ESP32_Flash on Android during a flash. The file name shown here is from the author's RTTY/CW firmware; for Mini Radio Script it is the `target*.bin` of the zip. Image: H. J. Berndt._

An ESP32-S3 has no separate hardware UART chip, so the connection can fail when the system does not start. If the boot and reset buttons are missing, a serial terminal can toggle the DTR and RTS lines to reset the ESP or force it into download mode without opening the device.

## First start and Wi-Fi {#first-start-and-wi-fi}

At the first start the radio looks for a known Wi-Fi network for about 20 seconds. If none is known, the ESP32-S3 opens its **own unencrypted access point** named `ESPxx:xx:xx:xx` (the end of its MAC address), and the display says so and shows the IP.

![The radio display at first start: "Creating WiFi access point: ESP...", "IP: 192.168.4.1", "Ready."](./img/script/APIP.png)

_Display after the first start: access point created, IP 192.168.4.1. Image: H. J. Berndt._

1. Connect the PC, tablet or phone to that Wi-Fi network.
2. Enter **`192.168.4.1`** in the browser's address bar. The programming environment opens. No router and no internet are needed.
3. To use the home router, put its name and password into **Options** (see below), or use the built-in default program. Click **Edit**; it shows a ready-made script:

```vb
easy:
wifiapsta
wifi.connect("FRITZ!Box 7530 RY","XXXXXXXXXXXXXX")
wprint "RE-Connect to your router, then click the link.<br>"
wprint "<a href=http://" & ip() & "/settings>New Router IP: " & ip() & "  </a>"
wait
```

4. Enter your own router name and password, **Save**, then **Run**. After a while the browser shows a link with the new local IP.
5. Reconnect the PC to the router, then follow the link. The browser now reaches the radio through the router, and the radio can reach the internet too.

This helper script is saved as `default.bas` and is no longer needed after you configured the router. The boot can be followed on the serial port, where the local IP is also printed. On the radio display, the router connection looks like this:

![The radio display showing "Connecting to WiFi network: FRITZ!Box Fon WLAN 71700 ... IP: 192.168.178.76" and a countdown for the default.bas autostart.](./img/script/RouterIP.png)

_With a router entered in Options: the display shows the Wi-Fi name and the local IP, then the autostart countdown. Image: H. J. Berndt._

- If a router with a password is stored in Options, Mini Radio Script looks for that network first.
- If **autostart** is enabled in Options, the program saved as `default.bas` starts **30 seconds** after switching on, so you can still intervene (the display counts down; "Push Button to abort").
- The command `wifiapsta` lets the ESP be an access point and a station at the same time.
- To reach the radio from the internet, forward ports **80 and 81** in the router. The author notes the ESP can report its external IP by messenger. Think about security before you do this; use the Login Key option.
- The Wi-Fi switch example on the author's [WiFi page](http://www.hjberndt.de/soft/espbasic/WiFiAnAus.html) shows the style of the base language; it is a general espScript32 example (LED on a pin, buttons, CSS).

A script to judge Wi-Fi strength (router should be at least in the 60s according to the author; values are in dB-like units as returned by `wifi.rssi`). It scans every 5 seconds and prints to the browser:

```vb
Timer 5000,[tm] wPrint "Scanning Wifi..."
[tm] n = wifi.scan() Cls Print "Networks found: " & n For i = 1 To n Print i & ". " & wifi.ssid(i) & " and " & wifi.rssi(i) & " dB" Next i Wait
```

The TFT version prints to the display, strongest last, three seconds per entry:

```vb
' WiFi-Scanner Mini Radio ' Strongest is last
LF = chr(10)
[tm] Timer 0
tty "Scanne Wifi..." & LF
n = wifi.scan()
tty "Netzwerke im Bereich: " & n & LF
for i = n to 1 step -1
  tty i & ". " & wifi.ssid(i) & " mit " & wifi.rssi(i) & " dB" & LF
  delay 3
next i
tty "------------------------------------------" & LF
tty n & " Netzwerke gefunden."
tty LF & "------------------------------------------" & LF
Timer 5000,[tm]
Wait
```

(Line breaks restored from the page for readability; the page shows both listings run together.)

## The browser programming environment {#the-browser-programming-environment}

Source: [Programmierumgebung](http://www.hjberndt.de/soft/espbasic/Programmierumgebung.htm). Requirements for the language in general: an ESP32/S2/S3/C3, a browser, the interpreter binary, a microcontroller with Wi-Fi and at least 4 MB flash.

Two ways to connect:

- **Access point mode:** the ESP builds its own network; the PC joins it. Internet is not available to either side.
- **Station mode:** the ESP joins your router and gets a local IP. PC and ESP can reach the internet, and the PC reaches the ESP through the router.

### Main menu {#main-menu}

| Item    | Does                                             |
| ------- | ------------------------------------------------ |
| Run     | Starts the currently saved program in the radio. |
| File    | File manager.                                    |
| Edit    | Editor.                                          |
| Options | Settings.                                        |
| Vars    | Overview of used variables and pin states.       |
| Debug   | Debugger.                                        |
| Stop    | Stops the running program (calls `end`).         |

**Stop** only works from the browser when the program leaves enough time for the browser to talk to the radio. A `Delay` or `Timer` below **20 ms** effectively locks the browser out, and stopping this way fails.

### Hello world {#hello-world}

Open Edit, delete any lines, enter `Print "Hallo Welt"`, press **Save** (this uploads the program to the radio; a progress bar runs and the status changes from "opened" to "saved"), then **Run**. The browser shows `Hallo Welt` and `Done.`.

### Working routine from the radio page {#working-routine-from-the-radio-page}

1. Open **Edit** to show the current program.
2. Save it under a new name with **Save**.
3. Select everything (Ctrl+A) and delete.
4. Write or paste the new program.
5. **Save** stores the changes in the radio.
6. **Run** executes the saved program.

The browser then shows a page with the program output (if any). As long as this window is active, browser and radio exchange data quickly through **WebSockets** (a standing two-way connection between a web page and a device); this needs a stable Wi-Fi link. If no browser output is required, close the window and the program keeps running alone in the radio.

To try a sample script: click its link (the listing opens as plain text), select all and copy, open **Edit**, open a name that does not exist yet (for example `test`), paste, **Save** (important) and **Run**.

### File menu {#file-menu}

- **Load to Edit**: loads the selected file into the editor.
- **View**: shows the selected file as plain text; with no file selected, it shows the program output.
- **Rename**, **Delete**: not possible while the file is loaded in the editor.
- **Upload a File**: choose a local file and press **Upload**. Pictures, text, JavaScript and CSS files go to the radio's flash (the `/uploads` folder) and can be used by programs. Example: `esp320x170.jpg` becomes `/uploads/esp320x170.jpg`.
- `/uploads/skin.css` sets the colours of the browser environment. Overwrite it to restyle; upload an empty file named `skin.css` for no skin; delete it and it is recreated with the default at the next start.

### Edit menu {#edit-menu}

The top shows the file name. **Open** loads the listing from the radio, **Save** writes it back. The interpreter analyses the program during the transfer, so error messages can already appear on a serial monitor. At the first start there are no line numbers or syntax highlighting; they can be switched on later. The file name **`default.bas`** is special: a program saved under this name can be configured as autostart. The delay between ESP start and autostart is normally 30 seconds.

### Options {#options}

- Router name and password (station mode). Can also be set from a program.
- AP mode: name and optional password of the access point the ESP opens. An ESP can be AP and station at the same time (`wifiapsta`).
- **Login Key**: password that protects most menu items.
- **Run default.bas at Startup**: autostart on/off.
- **Local Time Zone**: shows the time-zone string set with the `timezone` command; after a restart the time follows it.
- **Menubar Disable**: hides the main menu and limits the file view to one level.
- **Save**: stores changed settings for the next restart.
- **Format**: formats the whole flash. All data is lost unless backed up.
- **Restart**: resets the ESP.

### Vars {#vars}

Shows variables and their values, the state of each pin (GPIO) and the last pin operation. Jump labels of pin interrupts also show here. `io(laststat,pin)` uses this pin information. `memclear` deletes the variables.

### Debugger {#debugger}

Follows a program while it runs. Breakpoints can be set from the program; variables and the output screen are visible. A program can be started, paused and continued, and the wait between lines is adjustable. Save the program before opening the debugger.

## Radio command reference {#radio-command-reference}

Source: [Reference, section "Radio Interface (Si4732 ESP32-S3 LILYGO 320x170)"](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm#miniradio). In the original, `*` marks calls that behave differently from the ESP8266Basic original or are new, and `**` marks functions that may still count as experimental. Short forms are shown in the second column.

### Hardware supported {#hardware-supported}

| Part             | Details                                                                              |
| ---------------- | ------------------------------------------------------------------------------------ |
| SI4732 DSP radio | FM stereo 64 to 108 MHz with RDS; AM/SSB 150 to 30000 kHz                            |
| TFT display      | very fast colour display, 320x170 pixels                                             |
| Rotary encoder   | with push button; the reference calls it the mechanically worst encoder in the world |
| Backlight        | LED behind the display (the samples dim it with PWM on pin 38)                       |

### Commands {#commands}

| Command (short form)                             | What it does                                                                                                                                                                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RadioON [freq]` (`Rx [freq]`)                   | Switches the radio on, once. Without a frequency a preset applies. With a frequency, its value decides AM or FM: `RX 88.8` or `RX 5955`. Also activates RDS. There is **no off command**; use `PinOut` on the GPIO to control hardware.                                   |
| `Frequency x` (`Freq x`)                         | Tunes. If the SI chip is off, it switches the radio on. The value decides FM or AM: `Freq 88.8`, `Freq 5955`. Almost the same as `RadioON`, but it does not activate RDS.                                                                                                 |
| `FrequencyUP` (`FreqUp`)                         | Raises the frequency by the preset step (what the preset is: not documented).                                                                                                                                                                                             |
| `FrequencyDn` (`FreqDn`)                         | Lowers the frequency by the preset step (what the preset is: not documented).                                                                                                                                                                                             |
| `Volume x` (`Vol x`)                             | Volume 0 to 63: `Volume 50`.                                                                                                                                                                                                                                              |
| `VolumeUp` (`VolUp`)                             | Raises the volume.                                                                                                                                                                                                                                                        |
| `VolumeDn` (`VolDn`)                             | Lowers the volume.                                                                                                                                                                                                                                                        |
| `Seek` (`SeekUP`)                                | Seeks the next station with the SI4732 seek function and its property settings.                                                                                                                                                                                           |
| `SeekDown` (`SeekDn`)                            | Seeks the previous station.                                                                                                                                                                                                                                               |
| `AM`                                             | Switches to AM.                                                                                                                                                                                                                                                           |
| `USB`, `LSB`                                     | Switches to upper or lower sideband. Loads the SSB patch if needed. Tune to a frequency in the AM range first.                                                                                                                                                            |
| `BFO x`                                          | Sets the SSB beat frequency offset in USB/LSB mode, from -16383 to +16383 Hz.                                                                                                                                                                                             |
| `Poke Property,Value` (`rx.set(Property,value)`) | Writes a system property of the SI4732: `Poke Val("0x4000"),50` equals `Vol 50`. See Silicon Labs application note AN332. `Peek` reads one.                                                                                                                               |
| `TTY string`                                     | Prints text in terminal mode on the display; scrolls vertically. `Chr(13)` and `Chr(10)` break lines: `TTY "Hallo Welt "`.                                                                                                                                                |
| `TTY.CLS`                                        | Clears the terminal area.                                                                                                                                                                                                                                                 |
| `TTY.SIZE font,x,y,w,h` **                       | Sets the terminal window. `font` is 1, 2 or 4 (default 1). The next four values give origin, width and height; `-1` means "leave unchanged". `TTY.SIZE 2,-1,-1,-1,-1` changes only the font. `tty.size 1,0,0,320,170` gives the maximum amount of text. At your own risk. |

Notes from the sample scripts, not listed in the reference table: `SSB` (used in `SSBTestBFO`), `rx.usb()`, `rx.lsb()` (used in `SSBRadioBigStore` to save the mode) and `rx.vol()` (used to read the volume back). In the sample `TFT_TTY_RADIOTEXT3`, `tty.size 4,-1,-2,320,-1` uses `-2` for a value; this is not explained in the reference.

### Reception functions {#reception-functions}

| Function                           | Returns                                                        |
| ---------------------------------- | -------------------------------------------------------------- |
| `Rx.Freq()`                        | Current frequency as a number.                                 |
| `Rx.RSSI()`                        | Signal strength as a number, 0 to 127 dBuV.                    |
| `Rx.SNR()`                         | Reception quality as a number (reference text: 0 to 127 dBuV). |
| `Rx.FM()`                          | 1 when receiving FM.                                           |
| `Rx.AM()`                          | 1 when receiving AM.                                           |
| `Rx.SSB()`, `Rx.LSB()`, `Rx.USB()` | 1 when receiving the respective SSB mode.                      |

### RDS functions (FM) {#rds-functions-fm}

| Function        | Returns                                          |
| --------------- | ------------------------------------------------ |
| `Rx.TP()`       | Detects an RDS traffic programme station.        |
| `Rx.TA()`       | Detects a running RDS traffic announcement.      |
| `Rx.PI()`       | Programme identification as hexadecimal value.   |
| `Rx.AF()`       | Alternative frequencies of an RDS station.       |
| `Rx.PTY()`      | Programme type of an RDS station as a number.    |
| `Rx.Stereo()`   | 1 on reception of the 19 kHz pilot tone.         |
| `Rx.Station()`  | Station name, at most 8 characters, as a string. |
| `Rx.Text()`     | RDS radiotext, up to 64 characters, as a string. |
| `Rx.time()`     | RDS time as a string.                            |
| `Rx.date()`     | RDS date.                                        |
| `Rx.datetime()` | Date and time in HTML5 time-picker format.       |

`rx.TP()` and `rx.TA()` appear in the samples as: announcement active only counts when the station is a traffic station (`ta = rx.ta() and tp`).

### Low-level support (SI4732 application note AN332) {#low-level-support-si4732-application-note-an332}

| Function                              | Does                                                                                                                                                                              |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Rx.cmd(parameters)`                  | Calls the library's `SendCommand`: `rx.cmd(val("0x23"),0,0,0,0)`.                                                                                                                 |
| `Rx.rsp()`                            | Result of the library's `GetCommandResponse` as a string of 8 numbers separated by spaces. Split with `word`: `sr = rx.rsp()`, `rssi = val(word(sr,5))`.                          |
| `Rx.rspbin()` **                      | Same, with up to 13 numbers: `sr = rx.rspbin()`, `rssi = val(word(sr,5))`.                                                                                                        |
| `Rx.set(Property,Value)`              | Writes a system property (same as `Poke`). The reference text here repeats a wrong description ("returns the reception quality"); the example scripts use it as a property write. |
| `Rx.get(Property)` (`Peek(Property)`) | Reads a system property: `v = rx.get(val("0x4000"))` returns the volume.                                                                                                          |

### Properties used in the sample scripts {#properties-used-in-the-sample-scripts}

| Property (hex) | Used for                                                                                    | Script                          |
| -------------- | ------------------------------------------------------------------------------------------- | ------------------------------- |
| `0x4000`       | `RX_VOLUME`, range 0 to 63 (peek and poke).                                                 | `LowLevel3PeekPokeVolume`       |
| `0x3102`       | `AM_CHANNEL_FILTER`, bandwidth value 0 to 6 (see table below).                              | `SSBRadio*`, `BrowserRadioLogo` |
| `0x0101`       | SSB setting, written as `0x9010 + value` for the SSB bandwidth (bits 0 to 3). Not in AN332. | `SSBRadio*`, `BrowserRadioLogo` |
| `0x1102`       | `FM_CHANNEL_FILTER` (the FM list is commented out in the samples).                          | `SSBRadio*`, `BrowserRadioLogo` |

Checked against AN332: `0x4000` (RX_VOLUME, 0 to 63), `0x3102` (AM_CHANNEL_FILTER) and `0x1102` (FM_CHANNEL_FILTER) match in number and name, and the AM and FM value lists in the table below match AN332 (AN332 says the 1 kHz and 1.8 kHz options need newer chip firmware, the 2.5 kHz option needs AM_SW_LW component 5.0 or later, and the AM default is 2 kHz, value 3). `0x0101` and the SSB list are **not** in AN332, which has no SSB section; they are as the author's samples use them, not verified here. The `0x9010` base probably also sets other bits of the same property (inferred; their meaning is not documented).

| AM bandwidth value | Width   |     | SSB bandwidth value | Width   |     | FM bandwidth value (commented) | Width   |
| ------------------ | ------- | --- | ------------------- | ------- | --- | ------------------------------ | ------- |
| 0                  | 6 kHz   |     | 0                   | 1.2 kHz |     | 0                              | Auto    |
| 1                  | 4 kHz   |     | 1                   | 2.2 kHz |     | 1                              | 110 kHz |
| 2                  | 3 kHz   |     | 2                   | 3.0 kHz |     | 2                              | 84 kHz  |
| 3                  | 2 kHz   |     | 3                   | 4.0 kHz |     | 3                              | 60 kHz  |
| 4                  | 1 kHz   |     | 4                   | 0.5 kHz |     | 4                              | 40 kHz  |
| 5                  | 1.8 kHz |     | 5                   | 1.0 kHz |     |                                |         |
| 6                  | 2.5 kHz |     |                     |         |     |                                |         |

### Radio-specific TFT calls {#radio-specific-tft-calls}

These exist so that the original radio firmware's look can be reproduced on the display. Colours are 16-bit values from `tft.rgb(r,g,b)`; a smoothed ("s") shape takes a foreground and a background colour.

| Call                                            | Draws                                                                                              |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `tft.srect.round(x,y,r,ir,w,h,fcolor,bcolor)`   | Smoothed rounded rectangle from point (x,y), width `w`, height `h`, radius `r`, inner radius `ir`. |
| `tft.srect.round.fill(x,y,w,h,r,fcolor,bcolor)` | Smoothed, filled rounded rectangle.                                                                |
| `tft.scircle(x,y,r,fcolor,bcolor)`              | Smoothed circle.                                                                                   |
| `tft.scircle.fill(x,y,r,fcolor,bcolor)`         | Smoothed filled circle (the reference describes both the same way).                                |
| `tft.sline(ax,ay,bx,by,wd,fcolor,bcolor)`       | Smoothed line of width `wd`.                                                                       |

(The original parameter order of `tft.srect.round` and `.fill` differs between the two entries; the sample scripts use the `.fill` form as `tft.srect.round.fill(x,y,w,h,r,fcolor,bcolor)`.)

### Not available in the radio build {#not-available-in-the-radio-build}

Not included: the espScript32 libraries Thingspeak, Openweather, Mail, MQTT; and the hardware libraries Dallas temperature, DHT, stepper, OLED, LCD, BME, ADS1115, MCP4725, BH1750, SD, SX12xx LoRa. Not all libraries that an ESP32-S3 could support are linked in.

## General language and display commands used by the samples {#general-language-and-display-commands-used-by-the-samples}

This is a selection from the [espScript32 reference](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm), enough to read the sample scripts. Names marked `*` in the reference behave differently from the original or are new in the ESP32 version.

### Flow, timing, memory {#flow-timing-memory}

| Command                                                                                                                                                                                                           | Does                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Print`, `Input`, `For...Next`, `Do...Loop`, `While...Wend`, `If...Then...Else...Endif`, `Let`, `Gosub...Return`, `Goto`                                                                                          | Base language.                                                                                                                                                                                                                                                                             |
| `Delay ms` / `Pause ms`                                                                                                                                                                                           | Waits. `Pause` also lets the browser show new GUI elements and stay responsive, and cannot be combined with `Timer`. The reference has an entry for `Pause` only; `Delay ms` is used in its examples and the samples.                                                                      |
| `Timer ms,label`                                                                                                                                                                                                  | Runs the branch periodically; ends with `wait`. `Timer 0` stops it. Under 20 ms the browser is locked out, so the Stop button no longer gets through (Programming environment page, "Stop"; the same holds for `Delay`).                                                                   |
| `TimerCB ms,label`                                                                                                                                                                                                | Calls a subroutine periodically, even in a loop; ends with `return`. `TimerCB 0` stops it.                                                                                                                                                                                                 |
| `Interrupt pin,label`                                                                                                                                                                                             | Branch on pin change. Only checked while waiting. Ends with `wait`.                                                                                                                                                                                                                        |
| `Wait`                                                                                                                                                                                                            | Sends GUI output to the browser and waits for events.                                                                                                                                                                                                                                      |
| `End`                                                                                                                                                                                                             | Ends the program.                                                                                                                                                                                                                                                                          |
| `MemClear` (`Clear`)                                                                                                                                                                                              | Deletes all variables.                                                                                                                                                                                                                                                                     |
| `Data a,b,...`, `Read v`, `Restore`                                                                                                                                                                               | Built-in data list (the samples end their station list with 0).                                                                                                                                                                                                                            |
| `Dim name(n)`                                                                                                                                                                                                     | Array (for example `Dim st(30)` in the scan sample).                                                                                                                                                                                                                                       |
| `Inc v`, `Dec v`                                                                                                                                                                                                  | Add or subtract 1.                                                                                                                                                                                                                                                                         |
| `Watchdog t`, `Watchdog`, `Watchdog 0`                                                                                                                                                                            | `Watchdog t` activates the watchdog (up to 60 s); the system restarts if `Watchdog` is not called within t. It stays active after a program stop. `Watchdog 0` switches it off. The programmer must switch it off after interrupting a run.                                                |
| `Read(name)`, `Read.Val(name)`, `Write(name,text)`                                                                                                                                                                | Persistent small data in flash (`/data`). Used by `SSBRadioBigStore` to store the last frequency (`write("store",store)`).                                                                                                                                                                 |
| `time.setup(zone,dst[,server])`                                                                                                                                                                                   | Sets the time zone and daylight saving (the samples use `time.setup(2,1)`, "CEST"). `time("time")`, `time("MIN:SEC")`, `time("hour:min")` give the time (the reference shows `time("time")` and `time("hour:min:sec")`; the other format strings are as the samples use them).             |
| `Reboot`, `status()`, `ramfree()`, `reason()`, `Format()`, `Map(v,min,max,newmin,newmax)`, `Word(s,n[,sep])`, `Val`, `Str`, `Hex`, `Mid`, `Left`, `Trim`, `Upper`, `Instr`, `Replace`, `Len`, `Chr`, `Min`, `Max` | String, number and system functions used by the samples. `format("%5.1f",x)` formats a number. `status()` is the network connection status as a number (the samples reboot if it is not 3). `Reboot` is used by the samples but has no entry of its own in the reference (not documented). |
| `dir`, `list`, `serialdir`, `remove file`                                                                                                                                                                         | `dir` shows the files in flash, `list` the current program with line numbers (direct mode), `serialdir` prints all root files and their contents over the serial port, `remove file` deletes a file that is not being edited.                                                              |

### Pins {#pins}

| Command                            | Does                                                                                                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pinOut pin,value`                 | Sets a pin high or low (same as `io(po,pin,value)`).                                                                                                          |
| `pinIn(pin)`                       | Reads a pin as 0 or 1 (`io(pu,pin)`, with pull-up; the reference heads `pu` "pulldown" but describes a pull-up resistor).                                     |
| `pwmOut pin,value`                 | PWM output (`io(pwo,pin,value)`). Default 8 bit (0 to 255), frequency 1 kHz; change with `pwmFreq`, `pwmRange`, `pwmRes`.                                     |
| `io(laststat,pin)`                 | Last state of a pin (for interrupts), or last value written.                                                                                                  |
| `io(adc,pin)`                      | Analog read (battery pin 4, audio pin 11 in the samples). This form is not in the reference, which lists `io(ai)`, `io(an)` and `adc.info()`; not documented. |
| `i2c.Setup(sda,scl)`, `i2c.scan()` | Sets the I2C pins; `scan()` returns the decimal addresses of attached devices as a string.                                                                    |

### Wi-Fi {#wi-fi}

| Function / command                              | Does                                                                                                                                                                                                                       |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `wifi.connect(ssid,password)`                   | Joins a router (the password is optional; a static IP can be given as `ip,gateway,netmask` after it).                                                                                                                      |
| `wifiapsta`                                     | Access point and station at the same time.                                                                                                                                                                                 |
| `ip()`                                          | Own IP address.                                                                                                                                                                                                            |
| `wifi.scan()`                                   | Number of networks found.                                                                                                                                                                                                  |
| `wifi.ssid(n)`, `wifi.rssi(n)`, `wifi.bssid(n)` | Name, signal strength and MAC address of network n (scan first).                                                                                                                                                           |
| `wifi.rssi()`                                   | Strength of the connected network. The samples map it: `map(wifi.rssi(),-90,-30,0,100)`. The reference describes only `wifi.rssi(n)` for scanned networks; the no-argument form is used by the samples but not documented. |

### Browser (GUI) elements {#browser-gui-elements}

| Command                                                     | Does                                                                                                                                                                                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button text,label`                                         | Button; acts like `goto label`.                                                                                                                                                                                             |
| `Textbox var`                                               | Text field showing and editing a variable.                                                                                                                                                                                  |
| `Slider var,min,max`                                        | Slider.                                                                                                                                                                                                                     |
| `Dropdown var,"a,b,c"`                                      | Drop-down list; selected text goes into the variable. `Listbox var,"list",height` shows a list. Some samples give `Dropdown` a third argument (a height, as `dropdown item,liste,6`); the reference does not document that. |
| `Meter var,min,max[,low,high,optimum]`                      | HTML meter bar.                                                                                                                                                                                                             |
| `Checkbox var`, `Radio var`                                 | Checkbox, or a radio element used as an indicator light.                                                                                                                                                                    |
| `Timepicker`, `Datetimepicker`, `Colorpicker`, `Filepicker` | Further HTML input elements.                                                                                                                                                                                                |
| `OnChange label`                                            | Branch when a browser element changes (WebSocket change branch).                                                                                                                                                            |
| `getchange()` (`debug.getchange()`)                         | CSV string `name,value,id` of the changed element. The branch ends with `return`.                                                                                                                                           |
| `html text`, `wprint text`                                  | Writes HTML to the browser (after `wait`). `<br>` breaks a line, `<hr>` adds a rule. `\|` replaces `"` in strings.                                                                                                          |
| `htmlvar(var)`                                              | Inserts a variable's current value in a page.                                                                                                                                                                               |
| `htmlid()`                                                  | ID of the last created GUI element.                                                                                                                                                                                         |
| `cssid id,"style"`                                          | CSS for one element, right after it is created (`cssID htmlid(),"width:50px"`).                                                                                                                                             |
| `cssclass "class","style"`                                  | CSS for a whole class (`cssclass "button","width:60px"`).                                                                                                                                                                   |
| `javascript "file.js"`, `css "file.css"`                    | Includes an uploaded JavaScript or CSS file in the page.                                                                                                                                                                    |
| `jscall "function()"`                                       | Calls a function from that JavaScript file in the browser.                                                                                                                                                                  |
| `cls`, `returngui`, `guioff`, `guion`, `onload`             | Clear the browser screen; send GUI now and continue; switch GUI and WebSockets off or on (for fast interrupt response); branch on every page load.                                                                          |
| `image file`, `imagebutton file,label`                      | Pictures (uploaded file or URL).                                                                                                                                                                                            |

### TFT display (general) {#tft-display-general}

| Call                                                                                                                                  | Does                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tft.rgb(r,g,b)`                                                                                                                      | 16-bit colour from 0 to 255 values.                                                                                                                                                                              |
| `tft.cls()`, `tft.fill(color)`                                                                                                        | Clear / fill the screen.                                                                                                                                                                                         |
| `tft.line`, `tft.rect`, `tft.rect.fill`, `tft.rect.round`, `tft.rect.round.fill`, `tft.circle`, `tft.circle.fill`                     | Shapes (colour last parameter).                                                                                                                                                                                  |
| `tft.text.color(col[,back])`, `tft.text.cursor(x,y)`, `tft.text.size(1..8)`, `tft.text.font(n)`                                       | Text state. Fonts: 0 and 1 fixed 5x7; 2 standard 12 pt; 3 smooth 15 pt (needs `/uploads/NotoSansBold15.vlw`); 4 FreeSerif Bold 24 pt; 5 smooth 36 pt (needs `/uploads/NotoSansBold36.vlw`).                      |
| `tft.print(text)`, `tft.println(text)`                                                                                                | Prints at the text cursor.                                                                                                                                                                                       |
| `tft.text.width(s)`, `tft.text.height()`                                                                                              | Text size in pixels.                                                                                                                                                                                             |
| `tft.bmp(file,x,y,background)`                                                                                                        | Shows an uploaded `.bmp` or `.jpg` (not gif or png) no larger than the screen (the reference also names 320 x 240 as the maximum). Upload via File menu first.                                                   |
| `tft.copy()`                                                                                                                          | Saves the screen to `/screenshot.bmp`.                                                                                                                                                                           |
| `tft.readcolor(x,y)`                                                                                                                  | Colour at a point.                                                                                                                                                                                               |
| `tft.rotation(n)`, `tft.text.datum(n)`, `tft.text.draw(text,x,y,font)`, `tft.hline`, `tft.vline`, `tft.triangle`, `tft.triangle.fill` | Used by the sample scripts (screen rotation, text alignment point, text at a position, lines, triangles). They are not in the part of the reference captured here; `tft.text.datum(4)` is used for centred text. |

The reference also describes touch screen and GUI-object functions (`tft.obj.*`, touch). It marks the touch section "CYD only" (CYD: the ESP32 "Cheap Yellow Display" board), and the radio has no touch screen.

## Sample scripts {#sample-scripts}

Source: [Mini Radio Scripting, "RadioScript - Beispiele im Klartext"](http://www.hjberndt.de/soft/espbasic/espRadioScript.html). Every link below points to the plain-text listing at the author's site (`http://www.hjberndt.de/soft/espbasic/espRadioScript32/<file>`); nothing is copied here. How to use one: open the link, select all and copy, open **Edit**, open a program name that does not exist (for example `test`), paste, **Save** in the radio (important), **Run**.

### Hardware only, no radio chip needed (LILY board) {#hardware-only-no-radio-chip-needed-lily-board}

| Script                                                                                               | What it does                                                                                                                                                                                                                                               | Key commands                                                                                   |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Blink1Loop](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Blink1Loop.txt)                   | Blinks the display backlight (pin 38) in a loop until the encoder is pressed.                                                                                                                                                                              | `Do...Loop until pinIn(21)=0`, `pinout`, `delay`                                               |
| [Blink2Goto](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Blink2Goto.txt)                   | Same blinking with `goto`.                                                                                                                                                                                                                                 | `Goto`, label, `if pinIn(21)=0 then end`                                                       |
| [Blink3Timer](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Blink3Timer.txt)                 | Same blinking with a 500 ms timer.                                                                                                                                                                                                                         | `Timer 500,blink`, `wait`, `not`                                                               |
| [BacklightSlider](http://www.hjberndt.de/soft/espbasic/espRadioScript32/BacklightSlider.txt)         | Browser slider 0 to 255 controls backlight brightness.                                                                                                                                                                                                     | `slider`, `onchange`, `pwmOut 38,...`                                                          |
| [Encoder0Push](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Encoder0Push.txt)               | Scroll test: counts on the display until the encoder button is pressed.                                                                                                                                                                                    | `tty`, `tty.size 1,-1,-1,-1,-1`, `while pinIn(21)=1`, `inc`                                    |
| [Encoder1PollTimer](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Encoder1PollTimer.txt)     | Shows states of encoder A (pin 1), B (pin 2) and the button (pin 21) in the browser, polling every 20 ms; the button also drives the backlight. Turn slowly.                                                                                               | `timer 20`, `pinIn`, `textbox`                                                                 |
| [Encoder2PollCounter](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Encoder2PollCounter.txt) | Decodes the rotation direction by polling (idle/stop states, "links"/"rechts" = left/right) and counts in `x`.                                                                                                                                             | `timer 20`, `meter`, state table in comments                                                   |
| [Encoder2TFTCounter](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Encoder2TFTCounter.txt)   | Rotation counter shown large on the display, with interrupts on A, B and the button (button resets the count).                                                                                                                                             | `interrupt`, `io(laststat,...)`, `tft.text.draw`                                               |
| [TFT_DOT](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_DOT.txt)                         | A yellow circle blinks ten times at the display centre.                                                                                                                                                                                                    | `tft.rgb`, `tft.circle.fill`                                                                   |
| [TFT_GRAPH_DEMO](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_GRAPH_DEMO.txt)           | The well-known display demo (lines, rectangles, triangles, circles, rounded boxes, text in all rotations), ported to this language, ending in the Mini Radio Scripting logo. Starts with a short script that sends the browser back so the socket is free. | `guioff`, `tft.rotation`, `tft.line`, `tft.triangle`, `tft.rect.round`, `tft.srect.round.fill` |
| [TFT_FOTO](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_FOTO.txt)                       | One line shows an uploaded picture. Photo frame if the radio itself no longer works.                                                                                                                                                                       | `tft.bmp("/uploads/esp320x170.jpg",0,0,0)`                                                     |
| [esp320x170.jpg](http://www.hjberndt.de/soft/espbasic/espRadioScript32/esp320x170.jpg)               | Sample 320x170 picture for `TFT_FOTO`. Upload it via File menu first; it appears as `/uploads/esp320x170.jpg`.                                                                                                                                             |                                                                                                |
| [WiFiTest](http://www.hjberndt.de/soft/espbasic/espRadioScript32/WiFiTest.txt)                       | Shows Wi-Fi strength between router and radio on a meter, mapped from -90..-30 to 0..100 percent.                                                                                                                                                          | `meter`, `wifi.rssi()`, `map`                                                                  |

![A photo of the radio in its black case with the silver encoder knob on the right; the display shows a close-up picture of a small module on a circuit board.](./img/script/foto.png)

_`TFT_FOTO`: the radio as a photo frame, showing the uploaded 320x170 picture. Image: H. J. Berndt._

### Simple radio in the browser {#simple-radio-in-the-browser}

| Script                                                                                       | What it does                                                                                                                                                                                       | Key commands                                                                       |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Simple1Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple1Radio.txt)       | Radio on, 88.8 MHz, volume 60. Two commands.                                                                                                                                                       | `rx 88.8`, `volume 60`                                                             |
| [Simple2Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple2Radio.txt)       | Switches 88.8 MHz, 15340 kHz, 104.2 MHz with 2 s pauses, changes volume.                                                                                                                           | `delay`, `frequency`, `freq`, `vol`, `end`                                         |
| [Simple3Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple3Radio.txt)       | Buttons and input boxes for frequency and volume: minus, plus, set.                                                                                                                                | `button`, `textbox`, `freqUp`, `freqdn`, `volUp`, `volDn`, `rx.freq()`, `rx.vol()` |
| [NumericSimple](http://www.hjberndt.de/soft/espbasic/espRadioScript32/NumericSimple.txt)     | Numeric keypad in the browser for touch or keyboard, on PC or phone. Controls the whole radio (FM/AM/SSB) wirelessly, also from several devices at once. Simple version without sliders or events. | `button`, `cssclass "button"`, `frequency val(fs)`                                 |
| [NumericComplete](http://www.hjberndt.de/soft/espbasic/espRadioScript32/NumericComplete.txt) | Complete keypad version with USB/LSB/AM buttons, BFO slider (-1600 to 1600), volume slider (0 to 63), RSSI meter, and `OnChange` handling for several elements.                                    | `getchange()`, `word(change,4)`, `bfo`, `vol`, `usb`, `lsb`, `am`, `rx.rssi()`     |
| [Simple4Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple4Radio.txt)       | Scanner radio with DX tick box. Steps 0.1 MHz below 109, 5 kHz above; preset buttons 88.8 MHz, 13635, 15340, 17650 kHz. The scan stops when SNR is above 15 (above 0 when DX is ticked).           | `for ... step`, `rx.snr()`, `rx.rssi()`, `tty`                                     |
| [Simple5Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple5Radio.txt)       | As Simple4, plus RDS station name and radiotext in browser text boxes, refreshed every second.                                                                                                     | `rx.station()`, `rx.text()`, `rx.fm()`, `trim`, `timer 1000`                       |
| [Simple6Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple6Radio.txt)       | Shows stereo, traffic programme (TP) and traffic announcement (TA) as lamps while on a local traffic station (104.2 MHz in the sample).                                                            | `radio`, `rx.stereo()`, `rx.tp()`, `rx.ta()`, `timer 200`                          |
| [CSSrssiBAND](http://www.hjberndt.de/soft/espbasic/espRadioScript32/CSSrssiBAND.txt)         | "Magic band": two RSSI meters (one mirrored with `direction: rtl`) around a centre, updated every 100 ms, on 13635 kHz. A comment lists "DayTime: 13635 or 17650".                                 | `meter`, `cssID`, `direction: rtl`, `rx.rssi()`                                    |
| [CSSvertSLIDER](http://www.hjberndt.de/soft/espbasic/espRadioScript32/CSSvertSLIDER.txt)     | Vertical volume slider made by rotating a normal slider with CSS.                                                                                                                                  | `cssclass "body"`, `transform: rotate(-90deg)`, `vol slide`                        |

![A phone browser showing the NumericComplete keypad: frequency 88.8 with a progress bar, digits 0 to 9, a dot and ENTER, buttons USB, LSB, AM, and BFO and VOL sliders.](./img/script/numeric.png)

_The numeric Wi-Fi keypad (`NumericComplete`) in a smartphone browser. Image: H. J. Berndt._

### Browser scanner radio for FM/AM {#browser-scanner-radio-for-fm-am}

| Script                                                                                                                                                                                       | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Key commands                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| [BrowserRadio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/BrowserRadio.txt)                                                                                                       | Scanner radio for FM and AM with displays and keys. Clock, RDS station name and text, frequency box, minus/plus/scan, volume slider, meters for RSSI, SNR, audio level, Wi-Fi strength and battery, indicators for stereo/TP/TA, preset buttons for 5955, 13635, 15340, 17650 kHz and German FM stations (WDR 2 to 5, DLF, DLF Kultur, Antenne). The big frequency is also drawn on the radio display. Pulls the amplifier-enable pin low before a frequency change that switches between AM and FM, and high again afterwards, to avoid a click. | `time.setup`, `meter`, `rx.snr()`, `io(adc,11)`, `io(adc,4)`, `pinout 10`, `tft.text.draw`, scan jumping from above 108 (MHz) to 150 (kHz) |
| [BrowserRadioLogo](http://www.hjberndt.de/soft/espbasic/espRadioScript32/BrowserRadioLogo.txt)                                                                                               | Same with the Mini Radio Scripting logo drawn by JavaScript on an HTML canvas, drop-downs for FM, AM and SSB stations and for AM and SSB bandwidth, BFO buttons and LSB/AM/USB.                                                                                                                                                                                                                                                                                                                                                                   | `html`, `dropdown`, `bfo`, `watchdog 60`                                                                                                   |
| [FM-Radio-Script.png](http://www.hjberndt.de/soft/espbasic/espRadioScript32/FM-Radio-Script.png), [BrowserRadio.png](http://www.hjberndt.de/soft/espbasic/espRadioScript32/BrowserRadio.png) | Photo of the `TFT_FM_RADIO` display (the first image on this page) and a screenshot of the browser panel. The panel shows BFO buttons and bandwidth drop-downs, so it matches `BrowserRadioLogo` rather than plain `BrowserRadio` (inferred).                                                                                                                                                                                                                                                                                                     |                                                                                                                                            |

![The BrowserRadio panel in a web browser: frequency 14265 kHz, buttons Set f, Set Bfo with -160, LSB/AM/USB, SCAN up, a volume slider, logo, meters for RSSI, SNR, audio, Wi-Fi and battery, and drop-downs for FM, AM and SSB stations and bandwidths.](./img/script/BrowserRadio.png)

_The browser radio panel: the SSB variant with BFO, station lists and bandwidth drop-downs. Image: H. J. Berndt._

![A small screenshot of a browser radio page with a big "6160" and the station name "SW Radio", above the same kind of controls and meters.](./img/script/swradio.png)

_A browser radio page with a large frequency display, tuned to 6160 (station name "SW Radio"). Image: H. J. Berndt._

### Fast RSSI plotter (browser JavaScript inside the program) {#fast-rssi-plotter-browser-javascript-inside-the-program}

| Script                                                                                                                             | What it does                                                                                                                                                                                                                                                                                                                              | Key commands                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [JavaScriptFastPlotterRSSIonline](http://www.hjberndt.de/soft/espbasic/espRadioScript32/JavaScriptFastPlotterRSSIonline.txt)       | Very fast RSSI plot ("200 ms/DIV" axis) drawn by JavaScript in the browser. Reads RSSI every 20 ms; includes frequency box, preset buttons (13635, 9670, 88.8, 102.8, 95.1, 104.2), Wi-Fi and battery meters. Loads the chart library `bt93.js` from the author's site, so the browser needs internet.                                    | `timer 20`, `timercb`, `html` with a script tag, `htmlvar`, `canvas` |
| [JavaScriptFastLogPlotterRSSIonline](http://www.hjberndt.de/soft/espbasic/espRadioScript32/JavaScriptFastLogPlotterRSSIonline.txt) | Same with a logarithmic vertical axis (`max(1,rx.rssi())`, 100 ms), a shorter canvas (400 instead of 480 pixels), watchdog off. Despite the file name and the author's link text ("with internet"), the listing already loads `bt93.js` from the radio's own files (`/file?file=bt93.js`), so upload that file first, as described below. | `max`, `watchdog 0`, `timer 100`                                     |
| [JavaScriptFastPlotterRSSIoffline](http://www.hjberndt.de/soft/espbasic/espRadioScript32/JavaScriptFastPlotterRSSIoffline.txt)     | Not a script: instructions to run the plot without internet.                                                                                                                                                                                                                                                                              | see below                                                            |

Offline plot: once, enter `http://hjberndt.de/soft/bt93.js` in the browser address bar, select all (Ctrl+A), copy (Ctrl+C), paste into a new text file and save it as `bt93.js`. In the radio's File menu choose the file and **Upload**. In the program's source change the first line to the second:

```text
src="http://hjberndt.de/soft/bt93.js"
src="/file?file=bt93.js"
```

Then the plot works without internet.

### Radio and TFT display, no browser output {#radio-and-tft-display-no-browser-output}

| Script                                                                                                     | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Key commands                                                                                                       |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [TFT_TTY_RADIOTEXT](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_TTY_RADIOTEXT.txt)           | Radiotext of one RDS station (96.5 MHz) as a ticker on the TFT display, in a blue bar, with the station name in yellow.                                                                                                                                                                                                                                                                                                                                                                                                                   | `tty`, `tty.size 4,...`, `rx.text()`, `rx.station()`, `tft.rect.fill`, `tft.text.draw`                             |
| [TFT_TTY_RADIOTEXT2](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_TTY_RADIOTEXT2.txt)         | Radiotext ticker; the encoder button steps through a station list (99.2, 101.3, 95.1, 96.5, 88.8, 104.2, 106.7, 102.8 MHz) stored with `data`.                                                                                                                                                                                                                                                                                                                                                                                            | `data`, `read`, `restore`, `pinIn(21)`                                                                             |
| [TFT_TTY_RADIOTEXT3](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_TTY_RADIOTEXT3.txt)         | Interrupt version: push changes station, rotation changes volume (shown at the corner).                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `interrupt 21`, `interrupt 1`, `interrupt 2`, `format`, `pwmfreq 15625`                                            |
| [TFT_TTY_RADIOTEXT_SCAN](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_TTY_RADIOTEXT_SCAN.txt) | Mobile use: scans 87.5 to 108 MHz in 0.1 MHz steps at start (volume muted), keeps up to 30 stations with SNR above 30 (`scansnr`), then uses that list instead of fixed data. Button pushes to the next station. The listing sets volume 0 for the scan and does not set it back, so you raise it with the encoder (inferred from reading the script).                                                                                                                                                                                    | `Dim st(30)`, `rx.snr()`, `do...loop until`                                                                        |
| [TFT_FM_RADIO](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_FM_RADIO.txt)                     | The complete FM radio display (see the first image): big frequency, scale 88 to 106 MHz with a red position bar, station name, radiotext, RDS date and time, signal bar, battery voltage, stereo/TP/TA marks, programme-type text (RDS PTY), AFC marks. The encoder button cycles through five modes, VOLUME, FREQ, SEEK, LIGHT and TUNE (the list also names TEST, but the listing wraps back to VOLUME before it). TUNE steps by 0.1 MHz until SNR is above 3. Can be saved as `default.bas` for autostart. A good encoder is required. | `radioon`, `seekup`, `seekdn`, `interrupt`, `timer`, `timercb`, `tft.srect.round.fill`, `rx.datetime()`, `timeset` |

### Low-level radio {#low-level-radio}

| Script                                                                                                       | What it does                                                                                                                                                         | Key commands                                                |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [LowLevel1RadioAmpI2c](http://www.hjberndt.de/soft/espbasic/espRadioScript32/LowLevel1RadioAmpI2c.txt)       | Switches the audio amplifier on and finds the radio chip: reset pin 16, power-on pin 15, backlight 38, amplifier enable 10, I2C 18/17, prints the I2C address found. | `pinOut`, `pwmOut`, `i2c.Setup(18,17)`, `i2c.scan()`, `hex` |
| [LowLevel2ChipInfoCMD](http://www.hjberndt.de/soft/espbasic/espRadioScript32/LowLevel2ChipInfoCMD.txt)       | Queries chip info with command `0x10` (GET_REV): chip type, firmware, patch ID, component version and revision. The radio has to be switched on first.               | `rx.cmd(16,0,0,0,0)`, `rx.rspbin()`, `word`, `chr`          |
| [LowLevel3PeekPokeVolume](http://www.hjberndt.de/soft/espbasic/espRadioScript32/LowLevel3PeekPokeVolume.txt) | Volume slider that peeks and pokes property `0x4000` directly. Marked "use this with care".                                                                          | `peek`, `poke`, `rx.get`, `rx.set`, `slider`                |

### SSB {#ssb}

| Script                                                                                         | What it does                                                                                                                                                                                                                                                                                                                                                                                                       | Key commands                                                   |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| [SSB1Test](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSB1Test.txt)                 | Tunes 14074 kHz, with LSB, AM, USB buttons.                                                                                                                                                                                                                                                                                                                                                                        | `am`, `lsb`, `usb`                                             |
| [SSBTestBFO](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSBTestBFO.txt)             | Same plus a BFO text box and Set BFO button. Switches the watchdog off first.                                                                                                                                                                                                                                                                                                                                      | `ssb`, `bfo`, `watchdog 0`                                     |
| [SSBRadio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSBRadio.txt)                 | Large browser radio for FM, AM and SSB with properties and drop-down lists: station lists (including utility/ham examples for SSB such as 4955u Time, 5505u Volmet, 7200.LSB Ham, 4582u RTTY, 10081u HFDL, 14075.usb FT8, 14230u SSTV), AM and SSB bandwidth lists, BFO steps of 10 Hz, meters. Uses CSS and HTML, so it needs a fast browser. Uses the `watchdog 60` command so the radio restarts after a crash. | `dropdown`, `poke`, `instr`, `watchdog`, `word`                |
| [SSBRadioBigStore](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSBRadioBigStore.txt) | Large-font version with a **program memory**: STORE writes frequency, BFO and mode to flash, RECALL restores them (also at boot).                                                                                                                                                                                                                                                                                  | `write("store",...)`, `read("store")`, `instr`, 72 px CSS font |

![A browser window with a large "10000" frequency box and an info line above: ItalCable, I Viareggio, Toscana, Time Signal Station, Southern Europe, 00:00, 24:00, with STORE, Station RECALL, AM Broadcast Info buttons and an Auto tick box.](./img/script/Info-Station-Interner.png)

_The big-font radio with the internet station info line (here for 10000 kHz). Image: H. J. Berndt._

### Internet and JavaScript {#internet-and-javascript}

If the radio is also connected to the internet through your router, scripts can combine the radio with JavaScript and HTML. The sample extends the big-font browser radio with an ad hoc internet lookup.

On AM, instead of the RDS radiotext, the page shows information about the broadcaster for the tuned frequency, on a button press (**AM Broadcast Info**), or automatically after every frequency change (tick **Auto**), which makes a scan of the broadcast bands more fun. While the radio sets the frequency, a JavaScript routine in the browser searches the web, and the result goes back into the RadioScript page elements.

| File                                                                                                           | What it does                                                                                                                                                                                                                                    | Key commands                                                                                                 |
| -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [SSBRadioBigStoreInternet](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSBRadioBigStoreInternet.txt) | Big-font browser radio with STORE/RECALL and the internet lookup.                                                                                                                                                                               | `javascript "loadFreq.js"`, `jscall "loadFrequency()"`, `jscall "s2d()"`, `jscall "s2d2()"`, `checkbox auto` |
| [loadFreq.js](http://www.hjberndt.de/soft/espbasic/espRadioScript32/loadFreq.js)                               | JavaScript helper: reads the frequency from an input, queries `shortwave.live` (through the `allorigins.win` proxy), reads the table and keeps the last table row that contains "Europe" as the target region, and writes the text to the page. | `fetch`, `DOMParser`                                                                                         |

To use it, save `loadFreq.js` (use "save link as") and upload it from the File menu, **Upload a File**; it lands in `/uploads`. The program includes it with `javascript "loadFreq.js"` (without `/uploads`) and calls `jscall "loadFrequency()"` later. The author notes that including it with `html` statements probably fails because of a syntax conflict with the function body and the html command. The search term "Europe" is the preset target environment. The lookup runs in your browser and queries third-party web services; if you change the region, edit the JavaScript. `javascript` and `jscall` are otherwise rarely used.

## Representative listings {#representative-listings}

The sample listings are the author's and are not copied here (see the note at the end). These few lines use only one-line examples from the author's reference, to show what the language looks like:

```vb
RX 88.8              ' radio on, FM 88.8 MHz
Volume 50
Freq 5955            ' the value decides: 5955 means AM, kHz
Poke Val("0x4000"),50   ' same as Vol 50 (property RX_VOLUME)
TTY "Hallo Welt "    ' terminal text on the display
```

After `rx.cmd(...)`, `rx.rsp()` returns a string of numbers separated by spaces; split it with `word`, for example `sr = rx.rsp()` and `rssi = val(word(sr,5))`.

Where to look in the samples for a pattern:

- Buttons and text boxes that change frequency and volume: `Simple3Radio`.
- A timer that reads RDS station name and radiotext: `Simple5Radio`.
- Reading the chip identity with command `0x10` (GET_REV): `LowLevel2ChipInfoCMD`.
- Encoder rotation and push by interrupt: `Encoder2TFTCounter`, `TFT_TTY_RADIOTEXT3`.
- SSB with a BFO box: `SSBTestBFO`.

## Limits and known issues {#limits-and-known-issues}

- The author calls the software preliminary and says the usage is at your own risk. There are inadequacies that can only be fixed over time by reproducing them; until then "every bug is a feature".
- Good Wi-Fi is needed while programming. Bad Wi-Fi causes uncontrolled hangs.
- Many GUI elements can make a program run poorly.
- RAM is limited because many libraries are linked in; heavy use of variables and functions can cause crashes or restarts. A `watchdog` in the program restarts the radio after a crash.
- A `Delay` or `Timer` below 20 ms blocks the browser, including the Stop button.
- Newer ATS Mini revisions sometimes have display problems; back up the original firmware first.

## Original pages {#links}

- [Mini Radio Scripting](http://www.hjberndt.de/soft/espbasic/espRadioScript.html) (anchors `#download`, `#android`, `#source`)
- [Language reference with the radio section](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm#miniradio)
- [Programming environment](http://www.hjberndt.de/soft/espbasic/Programmierumgebung.htm)
- [espScript32 downloads](http://www.hjberndt.de/soft/espbasic/downloads.html), [overview](http://www.hjberndt.de/soft/espbasic/espscript32.html) and [Wi-Fi switch example](http://www.hjberndt.de/soft/espbasic/WiFiAnAus.html)
- [ESP8266Basic](https://www.esp8266basic.com/), the original of the language
- [WebSerial ESPTool](https://jason2866.github.io/WebSerial_ESPTool/), the web flasher
- The page also links an [xtronic.org article](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/) about the hardware.

The sample scripts have no licence statement on the author's page, so this page links them and does not copy them. The same applies to the firmware zip.

## Sources {#sources}

The original pages are listed under [Original pages](#links). How the tables on this page were checked:

- The radio command, function and TFT tables: the radio section of the language reference (`#miniradio`), row by row. The general language tables: the matching entries of the same reference. Where the reference has no entry (for example `io(adc,pin)`, `Reboot`, `tft.rotation`), the table says so.
- The sample tables: the page "Mini Radio Scripting" for names and order, and the listings themselves for what each script does, which pins it uses and which commands it calls.
- Chip property numbers and command `0x10`: Silicon Labs application note AN332 (property names and value lists for `0x4000`, `0x3102`, `0x1102`; command GET_REV). AN332 has no SSB section, so `0x0101` could not be checked.
- Nothing on this page has been run on a radio.
