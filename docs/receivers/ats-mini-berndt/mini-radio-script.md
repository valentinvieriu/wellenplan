# Mini Radio Script (ESP32 Basic firmware)

## In short {#short}

[Mini Radio Script](http://www.hjberndt.de/soft/espbasic/espRadioScript.html) runs BASIC programs on the ATS Mini. You edit them in a browser over Wi-Fi. A script can tune the receiver, read RDS or draw its own controls on the display. Berndt used it to prototype the decoder terminal and tuning indicator.

::: warning Installing RadioScript replaces the radio firmware
[Back up the whole chip](./flashing.md#backup-original) and [export your lists](./quick-start.md#backup) before switching. The regular menus, decoders and USB drive are unavailable while RadioScript is installed. For remote tuning with the regular firmware, use [USB serial or BLE](./remote-control.md).
:::

![Photo of the Mini Radio Script FM radio program on the radio's 320x170 display: big frequency 104.2, programme type POP, station name ANTENNE, date and clock, battery voltage, signal 51/32, volume 9, a 88 to 106 scale with a red position bar, the logo box on the left and a yellow radiotext line at the bottom.](./img/script/FM-Radio-Script.png)

_The complete FM radio program `TFT_FM_RADIO` running on the radio's own display. The whole user interface is a script. Image: H. J. Berndt._

## Tune a station {#what-it-is}

With RadioScript installed, enter this line in the [browser editor](#the-browser-programming-environment) to tune FM 104.2 MHz.

```vb
RX 104.2
```

For AM use kHz, for example `RX 6085`. The interpreter saves and runs the program on the radio. A program that uses only the radio display can keep running after you close the browser. When no program is running, the [radio commands](#radio-command-reference) are also available over serial.

## Hardware and pins used by the sample scripts {#hardware-and-pins-used-by-the-sample-scripts}

The sample scripts use these ESP32-S3 GPIO numbers. Check the wiring on your board before using them.

| Function                | Pin     | Where it is used                                                                                                      |
| ----------------------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| Display backlight (PWM) | 38      | `pwmOut 38,value`                                                                                                     |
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
- The encoder examples read rotation by polling or interrupts. A step counts only when A and B pass the idle state in sequence.

## Download and flash {#download-and-flash}

1. Get the [MiniRadioScript ZIP for the ESP32-S3 Mini Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#download) and extract its `.bin`. The other espScript32 builds target different boards.
2. Follow the [WebSerial ESPTool steps](./flashing.md#webserial) with **the RadioScript binary** at offset **`0x0`**. On Android use [Berndt’s two-app method](./flashing.md#android) with the same file and address.
3. Switch the radio off and on. If an earlier flash layout causes problems, see [what a clean install erases](./flashing.md#what-changes).

### Going back {#going-back}

Save your scripts and uploads first. To return to the exact state you backed up, [restore your full backup](./flashing.md#going-back). To install the regular radio firmware afresh, [choose a build](./flashing.md#builds) and [restore your lists](./quick-start.md#restore).

## First start and Wi-Fi {#first-start-and-wi-fi}

At the first start the radio looks for a known Wi-Fi network for about 20 seconds. If none is known, the ESP32-S3 opens its **own unencrypted access point** named `ESPxx:xx:xx:xx` (the end of its MAC address), and the display says so and shows the IP.

![The radio display at first start: "Creating WiFi access point: ESP...", "IP: 192.168.4.1", "Ready."](./img/script/APIP.png)

_Display after the first start: access point created, IP 192.168.4.1. Image: H. J. Berndt._

1. Connect the PC, tablet or phone to that Wi-Fi network.
2. Enter **`192.168.4.1`** in the browser's address bar. The programming environment opens. No router and no internet are needed.
3. To use your home network, enter its name and password in **Options**, save and restart. Reconnect your computer to that network and open the local address shown on the radio.

Some ESP32-S3 boards have only a Wi-Fi antenna socket. Check that the antenna is connected if the browser keeps losing contact.

![The radio display showing "Connecting to WiFi network: FRITZ!Box Fon WLAN 71700 ... IP: 192.168.178.76" and a countdown for the default.bas autostart.](./img/script/RouterIP.png)

_With a router entered in Options: the display shows the Wi-Fi name and the local IP, then the autostart countdown. Image: H. J. Berndt._

## Run a script in the browser {#the-browser-programming-environment}

1. Choose **Edit** and open a new file, for example `test.bas`. Keep a copy of the old program before making changes.
2. Enter a tuning command or paste one of the [sample scripts](#sample-scripts). Choose **Save**, then **Run**. Run uses the copy saved on the radio.
3. Choose **Stop** before editing again. Keep `Delay` and `Timer` at 20 ms or longer so the browser can still stop the program.

### Files and startup {#file-menu}

- **File → Upload a File** puts JavaScript, styles and pictures in `/uploads` on the radio.
- **Options → Run default.bas at Startup** starts `default.bas` after a 30-second countdown. Press the knob during the countdown to cancel.
- **Options → Format** erases the files on the radio. Save your work elsewhere first.

### Reading a sample {#how-the-language-works-in-short}

- `Timer ms,label` runs a branch repeatedly. End that branch with `wait`. `Timer 0` turns it off.
- `Wait` lets the browser display controls and respond to events. If no controls appear, check that the program reaches `wait`.
- `Interrupt pin,label` handles changes on a pin, such as a turn of the knob. Use `io(laststat,pin)` to read its last state.
- For other BASIC, Wi-Fi and display commands, see the [espScript32 reference](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm).

## Radio command reference {#radio-command-reference}

These commands apply to the [SI4732 radio build](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm#miniradio). It covers FM stereo with RDS from 64 to 108 MHz and AM/SSB from 150 to 30000 kHz.

### Commands {#commands}

| Command (short form)                             | What it does                                                                                                                                                                                                                                                              |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RadioON [freq]` (`Rx [freq]`)                   | Switches the radio on, once. Without a frequency a preset applies. With a frequency, its value decides AM or FM: `RX 88.8` or `RX 5955`. Also activates RDS. There is **no off command**; use `PinOut` on the GPIO to control hardware.                                   |
| `Frequency x` (`Freq x`)                         | Tunes. If the SI chip is off, it switches the radio on. The value decides FM or AM: `Freq 88.8`, `Freq 5955`. Almost the same as `RadioON`, but it does not activate RDS.                                                                                                 |
| `FrequencyUP` (`FreqUp`)                         | Tunes up one step.                                                                                                                                                                                                                                                        |
| `FrequencyDn` (`FreqDn`)                         | Tunes down one step.                                                                                                                                                                                                                                                      |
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
| `TTY.SIZE font,x,y,w,h` (experimental)           | Sets the terminal window. `font` is 1, 2 or 4 (default 1). The next four values give origin, width and height; `-1` means "leave unchanged". `TTY.SIZE 2,-1,-1,-1,-1` changes only the font. `tty.size 1,0,0,320,170` gives the maximum amount of text. At your own risk. |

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
| `Rx.rspbin()` (experimental)          | Same, with up to 13 numbers: `sr = rx.rspbin()`, `rssi = val(word(sr,5))`.                                                                                                        |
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

## Sample scripts {#sample-scripts}

Open a listing and paste it into the [browser editor](#the-browser-programming-environment). Try **Simple3Radio** for tuning and volume or **Simple5Radio** for RDS. Berndt’s [full collection](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#source) includes the encoder and display tests.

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

### Look up an AM broadcaster {#internet-and-javascript}

[SSBRadioBigStoreInternet](http://www.hjberndt.de/soft/espbasic/espRadioScript32/SSBRadioBigStoreInternet.txt) adds station lookup to the browser radio. It needs internet access.

1. Save [loadFreq.js](http://www.hjberndt.de/soft/espbasic/espRadioScript32/loadFreq.js) and use **File → Upload a File** to copy it to the radio.
2. Run the script, tune an AM frequency and select **AM Broadcast Info**. Tick **Auto** to look up each frequency as you tune.

Your browser sends the frequency to `shortwave.live` through `allorigins.win`. The script shows the last matching entry for Europe. To change the target region, edit `Europe` in `loadFreq.js` before uploading it.

## Limits and known issues {#limits-and-known-issues}

- Good Wi-Fi is needed while programming. Bad Wi-Fi causes uncontrolled hangs.
- Many GUI elements can make a program run poorly.
- RAM is limited because many libraries are linked in; heavy use of variables and functions can cause crashes or restarts. A `watchdog` in the program restarts the radio after a crash.
- A `Delay` or `Timer` below 20 ms blocks the browser, including the Stop button.

## Sources {#sources}

These examples come from Berndt’s [radio scripts](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#source), [radio commands](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm#miniradio) and [browser editor guide](http://www.hjberndt.de/soft/espbasic/Programmierumgebung.htm).

- Chip property numbers and command `0x10`: Silicon Labs application note AN332 (property names and value lists for `0x4000`, `0x3102`, `0x1102`; command GET_REV). AN332 has no SSB section, so `0x0101` could not be checked.
- Nothing on this page has been run on a radio.
