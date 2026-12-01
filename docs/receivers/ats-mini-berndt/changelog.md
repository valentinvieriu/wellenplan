# Changelog

Dated changes of H. J. Berndt's firmware, newest first. The dates are the ones the author prints on the matching devlog section heading, so a feature may carry several months (first version, later update). The list covers the snapshot through November 2026. "Experimental" is the author's own label. Each entry links to its place in the [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). Where a section has no anchor of its own, the link points to the nearest one.

For the vocabulary of the lists, the TUNE states and the knob, see [How the radio is organised](./concepts.md#lists). For firmware builds and download notes see [Flashing](./flashing.md). For the May 2025 build see [Legacy May 2025 build](./legacy-2025.md).

## In short {#short}

This page answers two questions: when did a feature appear, and is it still marked experimental? You need it if a menu item, a Backlight number or a file named on another page does not exist on your radio, because your build may be older. Nothing here is required reading. Most readers come for:

- the newest changes: [November 2026, TinySA link](#nov-2026) and [October 2026, serial remote control](#oct-2026),
- the features of [early 2026](#y2026) such as the NumPad, SEEK and the EiBi lookup, which most other pages assume,
- the [2025 features](#y2025) that are in every current build: ETM, memories, serial export, USB drive.

The dates are those of the devlog, not of a version on your radio. [Troubleshooting](./troubleshooting.md#firmware) covers checking the version, and the [firmware image page](./firmware-image.md#builds) lists differences between two builds that a user can notice.

## 2026 {#y2026}

### November 2026: Modification III, TinySA meets Mini Radio {#nov-2026}

- The radio can send serial commands that make a connected TinySA take the radio's current frequency, scan that spectrum on its own and show it on its own screen.
- In the other direction the radio takes the frequency selected on the TinySA by touching marker 1. A TinySA without ULTRA mode can then "listen" through the radio and its loudspeaker.
- Both devices use 3.3 V levels and have compatible serial interfaces. The firmware supports this as a test of the concept; the serial link is required.
- See [TinySA link](./tinysa.md). Devlog: [#Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start) and the separate [TinaSA_MiniRadio page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).

### October 2026: serial remote control and BLE build {#oct-2026}

- New serial text commands operate the essential controls without touching the knob, because the cheap encoders in several radios failed repeatedly. Incoming serial data is echoed at the top right of the screen for checking. See [Remote control](./remote-control.md). Devlog: [#remote](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote).
- A separate BLE build (Bluetooth Low Energy) offers wireless control over BLE serial. The October variants differ only in that the BLE build has no I2S (the digital audio link to the microphone extension, used by SSTV and similar decoders) and the main firmware has no BLE. Devlog: [#ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble), download notes [#downloadble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble).
- [ETM memory scan](./scanning.md#etm-memory-scan) completed (the devlog calls it "ETM-Memory-Scan"): with Backlight 36 the firmware also scans the temporary slots of an ETM search. TUNE must be in the `Enn` state, which only exists once an ETM list exists. After power-on the ETM list is empty, so an ordinary ETM search runs first and switches to TUNE `Enn` by itself when it finds something. See [Scanning](./scanning.md). Devlog: [#etlmem](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem).
- Serial data section updated (dated September 2025 / March 2026 / October 2026): [#serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial).

### August 2026: first BLE memory saving {#aug-2026}

- A first RAM saving of about 3 kB for the BLE build. The author says it looked extremely unstable, which led to the September step below. Devlog: [#ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).

### September 2026: BLE build trimmed {#sep-2026}

- For the BLE build, I2S (SSTV and related functions) was removed completely. That saved a further 20 kB of RAM; the 3 kB saved in August still looked very unstable.
- Memory optimisations keep a single binary without an OPI/SPI distinction (the two ways the extra RAM chip can be wired).
- BLE and possible future extensions may exclude each other, so the BLE build will probably not be developed further. It serves as an emergency program for radios with weak encoders. Devlog: [#ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).

### July 2026: SSTV update and changed EiBi support {#jul-2026}

- SSTV Detect: with a clean signal at the start of a picture, the format is recognised and the matching decoder is switched on. The knob switches between this automatic mode and the individual decoders at any time. Devlog: [#detect](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect).
- SSTV Raw B/W: converts SSTV tones into black-and-white pictures, so many unsupported formats still give recognisable images.
- SSTV Scottie 1 and 2 with good colour decoding; Martin 2 with improved colour.
- EiBi lookup returns a result within milliseconds across the whole spectrum (the old linear search was slow). This requires a completely error-free file system on the USB drive. The earlier EiBi-Fast cache (February 2026, experimental) was removed. Devlog: [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [#eibifast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibifast).
- Coordinates on the southern hemisphere are interpreted correctly now, so distances to transmitter sites are right south of the equator too. Devlog: [#transmitter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#transmitter), [#km](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km).
- The block carries no anchor of its own in the devlog; it sits below [#downloadble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble) and above [#peakwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater).

### June 2026 {#jun-2026}

- **Spectral audio analysis** (experimental): waterfall at 24 px/s and a peak diagram, started with Backlight 22, 52 or 92. It needs the I2S microphone extension and can also use external audio sources. The microphone gain preset 1.0 can be changed temporarily through SoftMute (gain = SoftMute / 15). I2S is now switched off whenever no I2S function is active. See [Image decoders](./image-decoders.md). Devlog: [#peakwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater).
- **Weather maps and more over the rod antenna**: SSTV and WeFax pictures on the radio's own screen, using the I2S microphone extension (see May 2026). Devlog: [#sstv](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [#wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax), [#i2s](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s).
- **Gain/AGC** (menu 6, formerly AGC/Att): renamed and turned around for shortwave listeners; a hint on editing `eibi.txt` was added. Devlog: [#agc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc). See [Controls](./controls.md).

### May 2026: I2S microphone {#may-2026}

- The radio was fitted, as a test, with a tiny INMP441 I2S microphone (about 1.50 euro) behind the loudspeaker, to process incoming audio faster. This is the basis of the SSTV and WeFax decoders and the fast spectrum waterfall. See [Image decoders](./image-decoders.md). Devlog: [#i2s](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s).

### April 2026: decoder update {#apr-2026}

- After almost a year of the custom firmware, the tone detector and especially the Morse decoder were changed in operation and noise handling. Tuning is much simpler, so the Tone/BL menu item is rarely needed.
- **Instant Tuning** ("new tuning while decoding"): in LOCKED mode a rotation changes frequency in 10 Hz steps to match the detector tone (1000 or 880 Hz); a click leaves the decoder. Devlog: [#decoder2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2).
- **Instant Level** ("volume change in locked mode"): a long press in Locked/terminal mode adjusts the volume without leaving the mode; a colour bar at the top of the screen shows it. Devlog: [#instantlevel](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#instantlevel).
- **Second noise threshold** ("Advanced Noise Level"): Backlight 68 switches it; usually the volume must be raised by about ten steps (37 to 47). Devlog: [#noise](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#noise).
- Terminal and ring buffer also marked March / April 2026: [#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term), [#buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer). See [Decoders](./decoders.md).

### March 2026 {#mar-2026}

- **Recall menu** (menu 18) changed: [#recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall).
- **IBP support** (schedule and website of the 18 NCDXF/IARU beacons, experimental): [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp). See [Scanning](./scanning.md).
- **EiBi/RDS logger** (experimental): the ring buffer now also records EiBi hits found in AM mode, like the RTTY replay: [#logger](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#logger), [#log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#log).
- **File view in the terminal** (experimental): exported files on the USB drive can be shown in the terminal like replay data (Backlight with SoftMute 0): [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile). See [Files](./files.md).
- **Save-status indicator** (experimental): a colon after "Signal" means the current state is saved: [#status](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#status).
- **PlayList** (`playlist.txt` on the drive): switches to stored memories at set clock times, for example `09:00 21 60` plays memory 21 for an hour from 9:00 local time, then mutes. The devlog section [#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist) has no date of its own. The author's list of changes puts it between the serial extension and the April decoder update, so March or April 2026 is inferred. See [Files](./files.md#playlist-txt).
- **Serial extension** (when the radio cannot be used as a USB drive): Copy, Remove, Type and Rename for files on the flash: [#serial2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [#copy](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#copy), [#type](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#type), [#remove](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remove), [#rename](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rename). See [Remote control](./remote-control.md).

### February 2026 {#feb-2026}

- **Date and time in the NumPad** (experimental): manual entry of time and/or date when RDS cannot synchronise, so EiBi data and the monitor are usable: [#time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time).
- **Transmitter site and distance** (experimental; updated July 2026): from the EiBi `README.txt` site codes: [#transmitter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#transmitter), [#km](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#km).
- **EiBi-Fast** (experimental): short-term memory of recent lookups. Removed in July 2026: [#eibifast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibifast).
- **SLOW/FAST CPU mode** (experimental): lower ESP32-S3 clock speeds for lower current draw (Backlight 44 + Freeze switches). In the author's one test (6000 kHz AM, no antenna) the battery lasted about 62% longer in SLOW: [#slowfast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast).
- **SEEK Up/Down** (experimental): menu items 8 and 9, using the ETM scanner's own algorithm, not limited to the visible scale: [#seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#seek), [#tuneseek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek).

### January 2026 {#jan-2026}

- **NumPad** (experimental): direct frequency entry: [#numpad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#numpad), [#tunepad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tunepad).
- **ETM monitor / band monitor** (experimental): Backlight 38 or 39 in AM or SSB builds a band-occupancy graph over up to five hours, 300 pixels for 300 minutes. It was first developed in the Mini Radio Script for the 49 m band: [#etmmon](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon), [#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor).
- The author's own band monitor of the 49 m band on 8 January 2026 (12:00 to 17:00) and a Twente WebSDR comparison on 11 January 2026 appear on the [Band notes](./band-notes.md) page.

## 2025 {#y2025}

### December 2025 {#dec-2025}

- **USB flash drive mode**: the radio's flash appears as a drive over USB: [#drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive); known problems under [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format). The ETM and Sporadic-E list can be read this way.
- **EiBi support** through `eibi.txt` on the drive (about 10000 entries, automatic search on frequency change); updated July 2026: [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [#eibi2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2).
- **Greyscale, inverse and rotate** display modes: [#greyscale](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#greyscale).
- **Tint** (experimental): colour tint for greyscale or inverse display: [#tint](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tint).
- **Replay** of the ring buffer (also marked March 2026): [#replay](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#replay).
- **ETM memory scan** (first version; completed October 2026): with Backlight 36 or 37 and TUNE in MEM, the ETM menu item listens through the stored memories one after another, and an `S` replaces the `M` in front of the slot number during the scan. Started from any slot except MEM01 it visits only the memories of the current mode; from MEM01 it visits all occupied memories. [#etlmem](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem).

### October 2025 {#oct-2025}

- **FM, AM and SSB waterfalls**: [#fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater), [#ssbwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssbwater). The FM section names Backlight 32/33 plus ETM; the AM and SSB sections give no keys.
- **ETM scanner** with time to listen, for FM, AM, USB or LSB (experimental; marked October/November/December 2025; Backlight 34/35 scan only the visible scale range of 400 kHz or 4 MHz): [#etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl).
- **Mini Radio Script** page dated October 2025: [script page](http://www.hjberndt.de/soft/espbasic/espRadioScript.html). See [Mini Radio Script](./mini-radio-script.md).

### September 2025 {#sep-2025}

- **Serial export and import** of data (stations, memories, ETM lists), so personalised station directories can be uploaded: [#serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [#serialstation](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serialstation).
- **RTTY and Morse decoders with terminal display** (devlog notes "09/25"): [#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term).

### August 2025 {#aug-2025}

- **Separate stereo channels**: Backlight 49 mutes the right channel, 48 the left. [#stereo](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#stereo)
- **Stereo blend indicator**: the word STEREO appears only above 95% channel separation; red only shows the pilot tone. [#blend](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#blend)
- **Fine tuning and AFC** arrows below the signal bar. [#afc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#afc)
- **Forced mono**: Backlight 47 and 46 give a temporary 0% stereo setting. [#mono](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#mono)

### June 2025 {#jun-2025}

- 29 June: Morse from the NDB beacon LJ read almost without errors in AM (the devlog prints no year; 2025 is inferred from its place among the May 2025 notes). See [Decoders](./decoders.md).
- 21 June 2025: table of 85 FM stations received in the Dusseldorf area, logged as a Sporadic-E example. The 23:00 CEST time earlier notes gave is not in the devlog text and may come from the author's table image. See [Scanning](./scanning.md).
- 13 June 2025 (inferred): RadioText with correct umlauts, the first display goal. The devlog says only "on Friday the 13th"; June has the only Friday the 13th of 2025, the year the work began. See [Overview](./index.md#about).

### May 2025 {#may-2025}

- Legacy build, the first public version (about 264 kB). First RTTY decode on 20 May 2025, on 7646 kHz USB with a V3 and a 76 cm rod. See [Legacy May 2025 build](./legacy-2025.md).

### March 2025 {#mar-2025}

- Source of the original firmware (March 2025 version) compiled with the Arduino IDE; this started the custom firmware. See [Overview](./index.md#about).

## Dated notes on the subpages {#subpages}

| When              | Note                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 2024              | XHDATA D-220 pocket radio bought and tested; Channel 292 heard by day at a lake in autumn 2024 ([Band notes](./band-notes.md)) |
| October 2025      | Mini Radio Script page dated ([Mini Radio Script](./mini-radio-script.md))                                                     |
| 8 and 11 Jan 2026 | 49 m band occupancy measured locally, then compared with the Twente WebSDR ([Band notes](./band-notes.md))                     |
| November 2026     | TinySA link page ([TinySA link](./tinysa.md))                                                                                  |

::: tip Reading dates
Some sections carry several dates, for example "Februar 2026, Juli 2026". The first is when the feature appeared, the later ones are updates. The devlog is the author's working log, so older sections are revised in place.
:::

## Sources {#sources}

- The [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html): every entry above links to its own section.
- [TinaSA_MiniRadio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html), the author's page for the November 2026 entry.
- The other pages of this guide, linked in the entries, for what each feature does.
