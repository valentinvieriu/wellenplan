---
search: false
---

# May 2025 firmware

## In short {#short}

This was Berndt’s [first public build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html). Use these notes if your radio still runs it. For newer builds see the [changelog](./changelog.md) and [current controls](./controls.md).

## What differs on this build {#changes}

| Feature   | May 2025 behaviour                                                                                                                                                                                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Display   | Select **Info** for numeric RSSI and SNR, scrolling RadioText and RDS time. In Info mode, use a single click and the menu to change bands.                                                           |
| Backlight | The default was 90. Odd values dim after a minute. Setting 0 turns the display off and may require a power cycle after the five-second menu timeout.                                                 |
| AutoMute  | The Pop filter mutes Pop programmes and lets news and traffic announcements through. `SNR` filters weak signals. See [current AutoMute options](./controls.md#automute).                             |
| Memories  | **Store** writes a slot, **Recall** tunes saved slots and **Memory** changes what the knob selects. The [USB drive](./quick-start.md#usb-drive) arrived in [December 2025](./changelog.md#dec-2025). |
| ETM       | A full ALL-band AM scan at 5 kHz steps took about 3½ minutes. Fixed SSB frequencies were loaded as temporary entries. See [current scan modes](./scanning.md#etm-lookup).                            |

## Early decoder controls {#decoder}

The original decoder menu offered Off, Tune/BL, RTTY, RTTY45, RTTY75 and Morse. On a receiver with a suitable [audio connection](./decoders.md#hardware), Berndt used volume 35–45 and adjusted BFO until **Tune/BL** made the backlight pulse with a tone near 1 kHz. He then selected RTTY or Morse. A click locked the display during decoding.

For the newer firmware follow the [RTTY walkthrough](./decoders.md#rtty-quickstart).

## Sleep timer and power {#power}

Berndt measured about 120 mA in normal use and 5.4 mA in sleep on his unit with a 750 mAh battery. Muting reduced amplifier current by about 10–20 mA. These figures apply to that unit and build.

## Installing or replacing the build {#flash}

[Save a full backup](./flashing.md#backup-original) before switching. The [original download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html) contains one `.bin` for address `0x0`. Follow the [manual flashing instructions](./flashing.md#webserial).
