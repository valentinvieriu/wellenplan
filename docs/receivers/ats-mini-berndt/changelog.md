# Firmware changes

## Why does my radio work differently? {#short}

Start with [the two builds compared](./firmware-image.md#builds) if you have the February or November 2026 image. For other copies, use the dates below as clues. They’re the dates on Berndt’s development notes. Individual downloads can differ, especially the Bluetooth test build.

| What looks different                                 | Where to check                                      |
| ---------------------------------------------------- | --------------------------------------------------- |
| The radio has no USB drive                           | [December 2025](#dec-2025)                          |
| The keypad accepts frequencies but no time           | [January](#jan-2026) and [February 2026](#feb-2026) |
| Turning the knob exits a locked decoder              | [April 2026](#apr-2026)                             |
| The menu says AGC/Att instead of Gain/AGC            | [June 2026](#jun-2026)                              |
| A serial terminal receives text but `?` doesn’t work | [October 2026](#oct-2026)                           |

## 2026 {#y2026}

### December {#dec-2026}

Berndt [put development on hold](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest). He says the firmware meets most of his needs and gives no date for resuming work. He may still try ideas in [RadioScript](./mini-radio-script.md) and bring them into the listening firmware.

The December note also introduces the independent [ATS Mini Berndt Web Flasher](./flashing.md#berndt-flasher). The latest builds checked here are dated **19 November 2026**. This handbook uses the non-BLE build for the controls.

### November {#nov-2026}

The experimental [tinySA link](./tinysa.md) lets the analyser follow the receiver’s AM frequency, or the radio follow marker 1 on the analyser. It requires a hardware connection. [Berndt’s demonstration](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).

### October {#oct-2026}

- [Serial commands](./remote-control.md#commands) can operate the knob and menu remotely. [USB control](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote) is in the normal build. Bluetooth requires a [separate test build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble).
- [Memory scan](./scanning.md#etm-memory-scan) can now preview the temporary ETM list as well as saved memories.

### September {#sep-2026}

The [BLE build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble) drops I2S to save memory. Choose the non-BLE image if you need SSTV or WeFax.

### August {#aug-2026}

Earlier BLE memory changes were insufficient for reliable operation. See the [limitations of Bluetooth control](./remote-control.md#ble).

### July {#jul-2026}

- [SSTV Detect](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect) can recognise an incoming picture format. Raw monochrome, Scottie 1 and 2, and improved Martin 2 colour are available.
- [EiBi lookup](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi) became faster and replaced the experimental February cache. [Site distances](./files.md#eibi-distance) gained a correction for southern latitudes.

### June {#jun-2026}

- [Audio spectrum and waterfall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater), SSTV and WeFax use the I2S extension. The [ETM waterfall](./scanning.md#waterfalls) still works without it.
- **06 AGC/Att** became **Gain/AGC**. [The slider direction changed](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc).

### May {#may-2026}

Berndt tried an [INMP441 microphone](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s) behind the speaker. This separate audio input is the basis for the [image decoders](./image-decoders.md).

### April {#apr-2026}

In [locked decoding](./decoders.md#decoder2) turn for 10 Hz adjustments, hold for volume and click to exit. Backlight 68 + Freeze toggles a second noise threshold. [Decoder changes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2).

### March {#mar-2026}

- [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall) needs a click to exit. A [colon after SIGNAL](./controls.md#save-indicator) indicates saved state.
- [IBP beacon names](./scanning.md#ibp), [EiBi and RDS logging](./scanning.md#logger), [terminal file display](./files.md#terminal-view) and [serial file operations](./remote-control.md#serial-file-commands) appeared.
- Berndt lists [scheduled playback](./files.md#playlist-txt) between the March and April changes without an exact date.

### February {#feb-2026}

Experimental additions included [keypad time and date](./controls.md#time-date), [transmitter distances](./files.md#eibi-distance), a [short-lived EiBi cache](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibifast), [SLOW mode](./controls.md#slow-fast) and the [Info-mode seek](./controls.md#seek).

### January {#jan-2026}

The [NumPad](./controls.md#numpad) accepts direct frequency entry. The [band monitor](./scanning.md#band-monitor) plots up to five hours of activity.

## 2025 {#y2025}

### December {#dec-2025}

The [USB drive](./quick-start.md#usb-drive) brought file imports, exports and [on-radio EiBi lookup](./files.md#eibi). Other changes included [display options](./controls.md#display), [Replay](./scanning.md#log) and the first memory scanner.

### October {#oct-2025}

[Band waterfalls](./scanning.md#waterfalls) appeared for FM, AM and SSB. Berndt developed the [preview scanner](./scanning.md#etm-scanner) through December.

### September {#sep-2025}

[Serial list transfers](./remote-control.md#serial-files) enabled personalised station directories. RTTY and Morse gained a [terminal view](./decoders.md#terminal).

### August {#aug-2025}

The [FM display](./controls.md#fm-indicators) gained stereo blend, channel selection, mono and tuning arrows. Check channel assignments on your own radio.

### June {#jun-2025}

Early examples include RadioText with umlauts, a [large FM scan](./scanning.md#sporadic) and [decoding a Morse beacon](./decoders.md#morse).

### May {#may-2025}

The [first public build](./legacy-2025.md) featured RTTY and Morse.

### March {#mar-2025}

Berndt built on the early mini-radio.com software. [Archived project page](https://web.archive.org/web/20250319033531/https://oshwhub.com/sunnygold/esp32s3-si4732-shou-yin-ji).

## Related projects {#subpages}

[Mini Radio Script](./mini-radio-script.md) is a different firmware. Berndt used it to prototype features including the 49 m monitor. You can now [run that monitor](./scanning.md#band-monitor) from the listening firmware.

## Sources {#sources}

[Original development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest) and [source links by feature](./sources.md#anchors). For the actual images compared here, see [filenames and checksums](./bands.md#method).
