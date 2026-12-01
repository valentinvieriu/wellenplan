# Legacy May 2025 build

The first public version of the firmware (May 2025, about 264 kB) is documented on an older devlog page, [pocketSI4735DualCoreDecoderOld](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html), titled "Mini-Radio firmware with RTTY and CW decoder". Most of its content lives on in the current devlog. This page lists what the older page says that the current page does not, plus a few differences. Use the [current firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) unless you want the legacy build.

## In short {#short}

The firmware you flash today grew out of a first public build from May 2025. This page keeps what the older devlog says and the current one no longer does: the original reasoning, the early decoder checklist and the author's power measurements. Almost no one needs it. If your radio runs a current build, read [Quick start](./quick-start.md) and [Controls](./controls.md) instead. Most readers come for:

- [what the May 2025 build changed](#changes) compared with the stock firmware,
- the [decoder checklist and the DWD example](#decoder), which [Decoders](./decoders.md) has since replaced with a simpler procedure,
- [battery and sleep-mode measurements](#power) on the author's unit,
- [how the build was flashed](#flash) (the current procedure is on [Flashing](./flashing.md)).

![Logo: Mini-Radio custom firmware www.hjberndt.de](./img/miniradio.png)

_The firmware's logo. Image: H. J. Berndt._

## Starting point {#start}

- Radio: SI4732 chip, ESP32-S3, colour display 320x170, delivered with a well-designed graphical interface. Reasons for buying: the look, the size, the components and price of a built unit, and above all the chance to change the firmware.
- The source code of the **official firmware** (not the ats-mini firmware by G8PtN) was compiled with the Arduino IDE after some research. The look of the original was to be kept; the Info menu entry switches to the information-rich display.
- Aim: use as a Shortwave Listener (SWL) and FM DXer tool. It is **not** meant for radio amateurs, who have different interests; there are enough licensed amateurs working on other firmware for this radio.
- Status in 2025: provisional intermediate version, offered only for testing. The author advised backing up the original firmware first (see [Flashing](./flashing.md)).

![The radio showing FM 96.5 with the station name cut off as Dlf Kult, RDS text, date 10.02.25 12:43, stereo, signal and VOL 62](./img/pocket_fm.png)

_Info mode on FM: 96.5 MHz Dlf Kultur (the name is cut off on screen as "Dlf Kult") with the RDS programme-type line ("Current Affairs"), a scrolling radio text line, RDS date and time, stereo frame, signal and volume. Image: H. J. Berndt._

## Changes in the May 2025 build {#changes}

Appearance and operation stay mostly the same, with these additions. All new displays are visible only in Info mode.

| Item              | Detail                                                                                                                                                                                                                                                                                                                                             |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Menu time         | Raised from 2 to 5 seconds                                                                                                                                                                                                                                                                                                                         |
| Info              | Switches between old and new display/operation (double click / single click). Double click is disabled in Info mode because the author's encoder is worn out and partly broken. Band changes then work only with a single click and the menu.                                                                                                      |
| Signal display    | Numeric RSSI and SNR (Info), plus a fast "magic band" signal bar                                                                                                                                                                                                                                                                                   |
| Backlight default | Raised from 20 to 90 of 100 ("summer")                                                                                                                                                                                                                                                                                                             |
| Backlight menu    | Brightness 0-99, a temporary value, not in EEPROM (the small memory that keeps settings when the radio is off). At 0 the display goes dark and after the 5 s menu timeout it can only be lit again by switching off and on. Odd values dim to level 1 after one minute without use of the knob to save energy; turning it restores the brightness. |
| Band name         | VHF was renamed FM because RDS information needs more room                                                                                                                                                                                                                                                                                         |
| Band 292          | Added for fun: Channel 292 is often the only strong station by day at the author's location, which brought him back to shortwave                                                                                                                                                                                                                   |

### RDS (Info mode) {#rds}

- **RDS text:** added; the lower frequency scale was moved slightly.
- **RDS time and date:** RDS sends time with date at every full minute. Local time is shown. The date disappears on a station change; the time is kept by an ESP32 clock synchronised with it until power-off. A clean signal from a strong RDS station for a few minutes is needed to get the time.
- **Traffic programme (TP):** the frame around the stereo indicator turns orange for a station with traffic announcements; during a traffic announcement the mode shows TRAFFIC in yellow.
- **Programme type:** shown in plain English. Some stations (WDR2, DLF) change it during news and other programmes. Swedish public stations use this code exemplarily.
- **Alternative frequencies (AF):** shown top right if available. They share the place with the RDS date and are visible only until the time has been updated. They usually appear only when no better frequencies are available.

### AutoMute {#automute-2025}

Mutes at RDS programme type Pop. News (type News) and traffic announcements (TA) are released. The author uses it to suppress unwanted presenters on WDR2 so only world and regional news remain: "a nerve-saving anti-dudelfunk filter". The setting `SNR` lets only stations with a usable signal-to-noise ratio be heard. See [AutoMute](./controls.md#automute) for the current options.

### Sleep timer and power {#power}

- The Timer menu sets a sleep time in minutes: amplifier, display and radio switch off and the ESP32 goes into sleep mode. Switching off and on returns to normal.
- Measurements on the author's unit (750 mAh battery): normal operation about **120 mA**; mute lowers the amplifier current by about 10 to 20 mA; high brightness adds only a few mA; **sleep mode 5.4 mA** for the whole radio on battery. Theoretical sleep time with a full battery is about **138 hours**. So you can sleep without fear of an ESP32 brown-out, as happened with an early Heltec board.
- Battery menu: voltage, percentage or off; the original icon can still be chosen. The ESP32 core temperature can also be shown (Info).

### Memories and stations {#memories}

The four lists of today's firmware are explained on [How the radio is organised](./concepts.md#lists). Below, the 2025 wording.

- **Store:** saves the current frequency with its parameters in the selected slot (the permanent memories live in EEPROM). Storing 9999 kHz frees the slot, which then appears as unused.
- **Recall:** shows the stored frequencies and tunes them while turning; the list disappears after the menu time.
- **Memory:** switches between frequency tuning and memory selection. In TUNE Memory the knob steps through the stored stations without the menu, and the slot appears in the left status window as a two-digit number after TUNE, for example `M05`. On FM the amplifier is briefly muted between stations to avoid clicks.
- **AM stations:** FM names come from RDS; in the other bands the built-in [station directory](./concepts.md#stations) is shown as yellow rectangles in the band scale, like old dials, together with the fast signal bar ("wave-riding" retro feeling, especially with fading). The name shows in the usual place.
- **Stations menu:** tunes an AM station from the station directory directly, using band ALL.
- The directory was compiled in at build time from band scans between 9:00 and 22:00 CET in western Europe with a Sony Wide Range Antenna AN-1. Not every entered station is on air at all times (time of day and propagation matter). A leading apostrophe marks a relay broadcast (for example `'VoA`), a trailing apostrophe a sporadic station (for example `Casanova'`).

### ETM {#etm-2025}

Easy Tuning Mode, adapted from Tecsun radios, scans the band for stations with enough field strength and SNR. Found stations go temporarily into the [ETM list](./concepts.md#etm) (the 2025 page says "memories"), ascending. Your own memories (via Store, in EEPROM) stay unchanged after power-off; they change only through Store plus click.

| Mode    | Behaviour                                                                                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ETM-FM  | 87-108 MHz in 100 kHz steps in 30 s, then memory mode                                                                                                                  |
| ETM-AM  | About 3.5 minutes (at step 5) for the full AM band (ALL); other bands and steps give other times                                                                       |
| ETM-SSB | A scan under USB/LSB does not work. In the AM position, fixed frequencies with such signals are preset temporarily: RTTY, WFAX, Volmet, time, SSTV, FT8 and the buzzer |

Experimental: with Backlight 99 a fast graphical scan of the visible scale range runs.

## Decoder notes specific to this page {#decoder}

- The firmware also runs without the hardware change. The wire is needed only so that the ESP32 can process the tone for decoding. The checklist for decoding, in order: wire IO11 (a GPIO, a general-purpose pin of the ESP32-S3) to pin 8 of the amplifier chip or the speaker connection; firmware installed; good antenna; radio on an AM band; **volume 35 to 45**; a digital signal received in USB or LSB with an audible tone; then Decoder Tune/BL and RTTY or Morse. Tones near 1 kHz are recognised from volume 30.
- Decoder menu options: Off, Tune/BL, RTTY, RTTY45 (amateur RTTY), RTTY75 (rare 75 baud) and Morse (with WPM detection).
- Alternative to Tune/BL: use a smartphone spectrum-analyser app to set the right frequency. In USB the lower of the two RTTY tones counts, in LSB the reverse.
- Example in western Europe in the afternoon: DWD RTTY on 10100 or 4582 kHz. In band SW1 set 4582, mode USB, watch Decoder Tone, set BFO to about +180 until the brightness follows the rhythm, then choose Decoder RTTY. Store keeps frequency, mode USB and BFO. On longwave (band MW1, the firmware receives down to 149 kHz), use LSB; remove interference sources near a long antenna.
- The author used a [hamqsl.com](https://www.hamqsl.com/solar.html) solar-conditions widget on the page.
- Morse on amateur bands is hard to decode; NDB stations at 280-420 kHz in AM are regular (still use USB or LSB to get a 1 kHz tone). RWM on 9995 kHz USB sends "RWM RWM RWM..." for 55 s from minutes :09 and :39. Even with good conditions decoding can be a challenge.
- LOCKED: when a decoder choice is finished with a click, `LOCKED` appears in the mode window and screen updates stop, so no random refresh interrupts. In normal mode the text sometimes turns orange, showing a screen update and possible decoding errors. In locked mode everything but the scrolling text is frozen (battery, time, timer, field strength); any operation of the knob releases the lock (the older page says "beliebige Betätigung", any actuation, not only a turn). Both decoders also send their text to the serial port (the USB data link; see [Remote control](./remote-control.md)).
- Core use: one ESP32-S3 core runs radio, display and encoder; the second core (idle in the original firmware) runs a Goertzel tone detector (a method that checks for one tone frequency), preset to 1 kHz at the amplifier output.

## Download and flashing as described in 2025 {#flash}

Firmware zip of about 264 kB with one `.bin` (the binary firmware file). Flashing means writing it into the radio's flash memory. The 2025 page uses the WebSerial [ESPTool](https://jason2866.github.io/WebSerial_ESPTool/) (for Espressif's ESP Tool, where you set the address `0x0` yourself, see [Flashing](./flashing.md#esptool-js)): Connect, pick the serial port (vendor ID 0x303a, product ID 0x1001), wait for the stub to run. The tool reports roughly `Chip is ESP32-S3 (QFN56) (revision v0.1)`, `Features: Wi-Fi, BLE, Embedded PSRAM 8MB (AP_3v3)`, `Crystal is 40MHz`. The radio switches off. Choose the `.bin` at offset `0x0` (the address in flash where the file starts), click Program (at your own risk), then power-cycle. If the firmware behaves oddly, erase the whole flash first. The back-up with Espressif's Flash Download Tool and the DTR/RTS reset trick are described on [Flashing](./flashing.md); recovery steps are in [Troubleshooting](./troubleshooting.md).

The older page also links the author's ESP32-S3 + SI4732 pocket receiver description at [xtronic.org](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/), the source of the hardware.

## See also {#see-also}

- [Changelog](./changelog.md) for what changed after May 2025.
- [Decoders](./decoders.md) for the current decoder tuning, which replaced the Tune/BL-first procedure described above.
- [Controls](./controls.md#automute) for the current AutoMute options.

## Sources {#sources}

- The older devlog page [pocketSI4735DualCoreDecoderOld](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html) (May 2025), for everything on this page.
- The current [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), for what changed since.
- [Mini-Radio hardware description at xtronic.org](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/) and the [hamqsl.com solar widget](https://www.hamqsl.com/solar.html), both named on the older page.
