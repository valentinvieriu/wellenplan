# Changelog

What changed in H. J. Berndt's firmware, newest first. To see which build you have, [look for its date on the screen](./troubleshooting.md#build).

::: info Development is paused
Since December 2026 the firmware rests. Berndt says it now does most of what he needs. The latest build is from 19 November 2026.
:::

## 2026 {#y2026}

### November {#nov-2026}

- **tinySA link:** the radio and a tinySA analyser [tune each other](./tinysa.md) over three wires.

### October {#oct-2026}

- **Remote control:** [short commands over USB](./remote-control.md#commands) work the radio without the knob. They appear at the top right of the screen.
- **Bluetooth build:** a separate firmware accepts the same commands by radio. It has no picture decoders.
- **MemScan for scan hits:** with Backlight 36 the radio now also [plays through the hits](./scanning.md#etm) of the last scan, not only the memories.

### July {#jul-2026}

- **EiBi lookup** is now a matter of milliseconds. It needs a drive without errors.
- **SSTV:** the radio recognises the picture format by itself. Scottie 1 and 2 are new, Martin 2 has better colours, and a black-and-white mode shows many other formats.
- **Distances** to transmitters are right south of the equator too.

### June {#jun-2026}

- **Pictures on the radio's own screen:** [SSTV and weather fax](./image-decoders.md), with an added microphone.
- **PeakWater:** a fast audio waterfall with Backlight 22, 52 or 92. It needs the same microphone.
- **Gain/AGC** replaces AGC/Att in the menu, and its scale runs the other way.

### April {#apr-2026}

- **Easier Morse and RTTY:** in a locked [decoder](./decoders.md) the knob tunes in 10 Hz steps, and a hold lets it change the volume.
- **Noise threshold** for the decoders: Backlight 68 and Freeze.

### March {#mar-2026}

- **Recall** stays open until you click.
- **Files on the screen:** with SoftMute 0, Backlight 51 to 54 shows a file instead of writing it.
- **Save mark:** a colon after **SIGNAL** means your settings are saved.
- **Log:** stations found in the EiBi schedule are recorded and can be replayed.
- **Beacons:** the radio names the [IBP beacon](./scanning.md#ibp) on the air now.
- **Playlist:** `playlist.txt` switches to memories at set times.
- **File commands** over USB: copy, type, remove and rename.

### February {#feb-2026}

- **Time and date** can be typed on the NumPad.
- **Transmitter site and distance** appear with the EiBi entry.
- **Slow mode** for longer battery life: Backlight 44 and Freeze. In Berndt's one short test the battery voltage took 62 % longer to fall. The decoders do not work in it.
- **Seek Up** and **Seek Dn** find the next station with the scanner's own method.

### January {#jan-2026}

- **NumPad:** type a frequency directly.
- **Band monitor:** Backlight 38 and a scan record [400 kHz over up to five hours](./scanning.md#band-monitor).

## 2025 {#y2025}

### December {#dec-2025}

- **USB drive:** the radio shows its [files](./quick-start.md#usb-drive) to a computer.
- **EiBi schedule** on the radio, from `eibi.txt`.
- **MemScan:** Backlight 36 plays through the memories one after another.
- **Greyscale, inverse, rotated** and tinted display.
- **Replay** of decoded text.

### October {#oct-2025}

- **Waterfalls** for FM, AM and SSB: Backlight 32 and a scan.
- **Scanner:** with Backlight 34 a scan stops at each station so that you can listen.

### September {#sep-2025}

- **Stations, memories and scan lists** can be sent and received over USB.
- **Decoded text** has its own screen in three sizes.

### August {#aug-2025}

- **Stereo:** the box shows how much stereo is left. Backlight 46 or 47 forces mono, and 48 or 49 mutes one channel, so two radios make a stereo pair.
- **Fine tuning arrows** under the signal bar.

### May: the first public build {#may-2025}

This build is still [on Berndt's old page](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html). If your radio runs it, expect these differences:

- It has no USB drive, no EiBi schedule, no NumPad and no picture decoders.
- You choose **Info** in the menu to see numbers for the signal, RadioText and RDS time.
- Backlight 0 switches the screen off, and you may have to switch the radio off and on to get it back.
- A scan of the whole AM range in 5 kHz steps takes about three and a half minutes.

To replace it, [install the current build](./flashing.md).

## Sources {#sources}

- H. J. Berndt, [firmware development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), and the [page of the May 2025 build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoderOld.html).
