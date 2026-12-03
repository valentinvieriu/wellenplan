# Controls

How to operate the firmware: the menu, the long-press shortcuts, the TUNE modes, direct frequency entry, and the many settings that hide behind the Backlight and SoftMute numbers. This page is the complete reference. For the mental model (what memories, ETM hits and stations are, and what the knob does) read [Concepts](./concepts.md) first. Everything here comes from the [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) and describes the author's current build; check your installed build, because the firmware is still in development.

## In short {#short}

What an owner uses daily:

1. **Click** the knob to open the menu (turn to the item, click again; the [one-knob overview](./concepts.md#knob) explains it; in Classic mode a double click, see [Menu behaviour notes](#menu-notes)). The full list is in the [menu reference](#menu), grouped by purpose in [the menu by purpose](#menu-purpose).
2. **Hold** the knob: about 0.5 s gives volume, 1.5 s locks the knob, 2.5 s switches Fast Tune, 3.5 s is Freeze. See [Knob long press](#long-press).
3. **TUNE** (menu 19) decides what turning the knob does: frequency, memories, scan hits, seek, or nothing. See [TUNE states](#tune). Hold the TUNE item a little over 350 ms for the [NumPad](#numpad).
4. **Store** (menu 17) saves the current tuning in a memory slot. **Recall** (menu 18) or TUNE MEM walks through them. See [Store and Recall](#store-recall).
5. **Backlight** (menu 12) is brightness, and also selects a function. For the signal plotter set **90**. See [Backlight functions](#backlight).
6. **Two numbers have a second job.** Backlight picks the action that a Freeze hold runs, and SoftMute (menu 07) decides whether file actions show or write. Check both before a Freeze, and set them back afterwards ([SoftMute](#softmute), [running a file action](#freeze-steps)).
7. **Gain/AGC, SoftMute and Bandwidth** change signal and noise, not only convenience: see [Signal and noise](./signal.md#settings).
8. **Reading the screen**: what each part of the display means, with a real FM screenshot ([Reading the screen](#reading-the-screen)).

![ATS Mini in Info mode on FM 104.2 MHz: large clock 11:21, station name ANTENNE with RadioText below it, signal plot and TUNE E50 at the left, a red STEREO box, the date 15.06.25 in red at the top right and a scale from 103 to 106 MHz with a red pointer](./img/miniV3.png)

_Info mode on FM 104.2 MHz at 11:21, with stereo indicator, RadioText and the signal plot. The status window reads TUNE E50. Image: H. J. Berndt._

After a short splash screen the Info mode shows as much information as possible. Date and time come from RDS; on Sundays and public holidays the time at the top right is red. RadioText (umlauts included) changes while you listen. Some stations appear as yellow boxes on the scale, depending on their strength, and the signal history is drawn as a plot.

## Reading the screen {#reading-the-screen}

![ATS Mini screen on FM 94.5 MHz: TUNE FREQ and VOL 20 at the top left, a green signal plot below it, PI D319 and AF 94.5 at the top, FM and Rock under them, the clock 8:09 and a green battery at the top right, a large 94.5 in the centre, the name ROCKANBY with the line Bad Wolves - Jolene below it, a red STEREO box, SIGNAL:52/29 with bars and an arrow row on the right, and a scale from 93.0 to 96.0 with a red needle at 94.5](/receivers/ats-mini-berndt/screen-fm-94-5-stereo.png)

_FM 94.5 MHz, Rock Antenne Bayern, 3 December 2026, 08:09, Munich. The owner's radio, screenshot taken over USB._

The nine parts of this screen, left to right and top to bottom:

1. **Status window, top left.** `TUNE FREQ` is what the knob does now: here it changes the frequency (see [TUNE states](#tune) and [Concepts](./concepts.md#tune)). `VOL 20` is the volume.
2. **Green signal plot, under the status window.** A minute of signal history, strength in green and quality in yellow ([Reading the signal plotter](./signal.md#plotter)).
3. **`PI D319` and `AF 94.5`, at the top.** RDS data the station sends: its programme identification code (PI) and an alternative frequency (AF). What the firmware shows under AF is not documented. The strip is not always the same: in the [08:00 screenshot](./signal.md#usb-cable) the same place shows `94.5` and the date `03.12.26`, and no PI.
4. **`FM` and `Rock`, under it.** The band, and the programme type the station sends with RDS.
5. **Clock and battery, top right.** The time (8:09) and the battery symbol. Date and time come from RDS, as described under the first picture on this page.
6. **The large `94.5` in the centre.** The tuned frequency. In the screenshot at 08:00 the centre shows a large clock (`08:00`) instead; that is the other layout. Which setting switches between them is not documented here.
7. **`ROCKANBY` and the line under it.** The station name that the station sends itself with RDS, up to eight characters. The line below, `Bad Wolves - Jolene`, is the RadioText.
8. **Stereo box and `SIGNAL:52/29`, right.** The full word `STEREO` appears only above 95 % channel separation; otherwise a blend percentage is shown, such as `0% STEREO` at 08:00 ([Stereo blend](#stereo-blend)). `SIGNAL` is the strength in dBµV, then the signal-to-noise ratio in dB ([The two numbers](./signal.md#numbers)). Below are the bars and the row of AFC arrows ([Fine tuning and AFC](#afc)). The same station read 52/29 here at 08:09 and 26/12 at 08:00, with a different USB cable in between ([The USB cable](./signal.md#usb-cable)).
9. **Scale, at the bottom.** A window from 93 to 96 MHz with the red needle at the tuned frequency.

## Menu reference {#menu}

A single click opens the menu in Info mode. In Classic mode a single click switches the band and a double click opens the menu. The author labels the menu "11+11": items 01-11 come from the original firmware he started from, items 12-22 were added by his extension. Because the firmware is still in development, the order mostly follows the time at which functions were added, not a functional hierarchy ([devlog #menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu)).

### The menu by purpose {#menu-purpose}

The numbered table below is the full reference. This table groups the same items by what you want to do.

| Purpose           | Items                                             | When you need them                                                                       |
| ----------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Tuning            | Step, Mode, Bfo, Bandwidth, BAND, TUNE, SeekUp/Dn | Moving around a band, changing band or mode, narrowing the filter, entering a frequency. |
| Finding stations  | ETM, Station, Recall                              | You do not know where to listen: scan, pick a directory entry, or walk your memories.    |
| Saving            | Store                                             | You found something worth keeping.                                                       |
| Sound             | VOLUME, Mute, AutoMute, SoftMute, Gain/AGC        | Level, muting rules, weak-signal behaviour and receiver gain.                            |
| Display and power | Backlight, Battery, Timer, Classic/Info           | Brightness (and the function numbers), battery readout, sleep timer, display style.      |
| Decoding          | Decoder                                           | CW, RTTY, Replay and the I2S image decoders.                                             |

### The numbered menu {#menu-numbered}

|   # | Menu                        | Origin   | Function                                                                                                                    |
| --: | --------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
|  01 | VOLUME                      | original | Audio level; changing it cancels any muting                                                                                 |
|  02 | Step                        | original | Tuning increment; mode-dependent (SSB steps below 1 kHz, see [SSB tuning](#ssb-tuning))                                     |
|  03 | Mode                        | original | FM, AM, USB, LSB as applicable                                                                                              |
|  04 | Bfo                         | original | Beat-frequency / SSB fine adjustment                                                                                        |
|  05 | Bandwidth                   | original | Reception filter width                                                                                                      |
|  06 | Gain/AGC (formerly AGC/Att) | original | Gain slider or automatic gain, see [Gain/AGC](#gain-agc)                                                                    |
|  07 | SoftMute\*                  | original | Weak-signal behaviour; also threshold and parameter for other functions, see [SoftMute](#softmute)                          |
|  08 | SeekUp                      | original | Seek upwards; in Info mode an ETM-style search since February 2026 (experimental), see [Seek](#seek)                        |
|  09 | SeekDn                      | original | Seek downwards; Classic mode keeps the original behaviour                                                                   |
|  10 | BAND                        | original | Select radio band; ALL is useful for wide AM/SW coverage; MW2 with 9 kHz spacing is reachable here; see [Bands](./bands.md) |
|  11 | Mute                        | original | Mute output                                                                                                                 |
|  12 | Backlight\*                 | added    | Brightness 0-99 and function switches, see [Backlight](#backlight)                                                          |
|  13 | Timer                       | added    | Sleep timer in minutes; power cycle to resume                                                                               |
|  14 | Battery                     | added    | Voltage, percent or off; the original icon stays selectable; ESP32 core temperature in Info mode                            |
|  15 | AutoMute                    | added    | Automatic mute logic, see [AutoMute](#automute)                                                                             |
|  16 | Classic/Info                | added    | Original or enriched display and operation                                                                                  |
|  17 | Store                       | added    | Save current frequency with its parameters in a permanent slot, see [Store and Recall](#store-recall)                       |
|  18 | Recall                      | added    | Browse permanent memories; changed March 2026, must be left with a click                                                    |
|  19 | TUNE                        | added    | Change what turning the knob does; NumPad access, see [TUNE states](#tune)                                                  |
|  20 | Decoder                     | added    | CW/RTTY/Replay and the I2S image decoders, see [Decoders](./decoders.md)                                                    |
|  21 | Station                     | added    | Pick a station from the built-in directory; tunes it using band ALL                                                         |
|  22 | ETM                         | added    | Scan, preview scanner, waterfall, monitor or memory scan depending on context, see [Scanning](./scanning.md)                |

The on-screen strings in the firmware differ slightly from the devlog names used in this table: the image stores `Seek Up`, `Seek Dn`, `= TUNE =`, `- ETM -` and `Info`, and in the February 2026 build item 6 reads `AGC/Att`. See [Inside the firmware image](./firmware-image.md#menu).

The asterisks on SoftMute and Backlight are the author's own. Both items carry extra functions on top of their classic meaning (see their sections below); the devlog does not say more about the asterisk.

## Knob long press {#long-press}

The knob is the only control, so holding it for different lengths gives quick access to settings that would otherwise cost several menu steps. The hold time is what selects the function ([devlog #longpress](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress)):

![A time line from 0 to 4 seconds with marks at 0.5, 1.5, 2.5 and 3.5 seconds: Volume, TuneLock, TuneFast and Freeze, followed by the places where a long press means something else](./img/controls-knob-hold.svg)

_The reference version of the hold drawing on [Concepts](./concepts.md#knob): the same four marks, plus the places where a long press means something else (NumPad, decoders, waterfalls). Illustration._

| Approximate hold | Function      | Details                                                                                                                                                                                                                      |
| ---------------: | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|            0.5 s | Volume        | The volume setting appears without going through the menu. Changing the volume also cancels muting.                                                                                                                          |
|            1.5 s | TuneLock      | Locks the knob's tuning function against accidental detuning. The menu stays reachable; unlock through menu TUNE (see [TUNE states](#tune)).                                                                                 |
|            2.5 s | TuneFast      | Toggles between Fast Tune and the old tuning (see [Fast Tune](#fast-tune)).                                                                                                                                                  |
|            3.5 s | Freeze/Frozen | Freezes the (second) screen so a bitmap can be saved. The same trigger is reused for every Backlight-selected action: USB drive file export or display, display settings such as tint, Slow/Fast CPU mode, and the playlist. |

The "Freeze" entry also has a small side use: with headphones, a sensitive listener may hear faint crackling from the processor. Choosing Freeze sends the processor into an empty loop and stops its switching activity ([devlog #mono](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#mono)).

The context matters. In NumPad, a long press deletes the last character. In a locked decoder, it activates volume adjustment (Instant Level, see [Decoders](./decoders.md)). During the ETM waterfalls a long press adjusts the volume as well, and in the FM waterfall "long press and release" leaves it ([devlog #fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater)). Do not assume the normal long-press actions apply within every submenu.

The hold times are approximate. The TuneLock hold is given as "about 1.5 s" in the long-press list but as "slightly more than one second" in the TUNE section of the same devlog; the lower figure is the one stated for the lock itself.

## TUNE states {#tune}

The knob is the only control, and tuning by hand with it is unsteady (see [Fast Tune](#fast-tune)). TUNE (menu 19) therefore changes what the knob does. By default it sets the frequency. The other modes switch between memory slots to reach stations quickly, or lock the knob against accidental turning. For what the lists behind MEM and ETM are, see [Concepts](./concepts.md#tune) ([devlog #tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune)).

![TUNE reached from the menu with a click: the states FREQ, MEM, ETM, SEEK and LOCK; below, the NumPad path by holding the TUNE item and the lock path by holding the knob](./img/controls-tune-paths.svg)

_Each click on TUNE moves to another state; the order is not documented. The NumPad is reached by holding the TUNE item, and the quick lock by holding the knob; LOCK is also listed as a state in the menu. Illustration._

| State         | Behaviour                                                                                                                                                                                                                                                                                     |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FREQ`        | Basic state, classic behaviour: rotation sets the frequency.                                                                                                                                                                                                                                  |
| `MEM` / `Mnn` | As in Recall, rotation switches between stored stations without going through the menu. The slot appears in the left status window after TUNE as a two-digit number, for example `M05` for slot 5. When switching between FM stations the amplifier is briefly switched off to avoid a click. |
| `ETM` / `Enn` | Appears only after an ETM scan has been run (the list is empty after power-on). Rotation walks the temporary ETM slots like MEM does, shown as `TUNE E05`. With Backlight 36 a preview scan of the temporary slots runs.                                                                      |
| `SEEK`        | Optional. If enabled, the rotation direction decides in which direction a seek starts. See [Seek](#seek).                                                                                                                                                                                     |
| `LOCK`        | Stops unintended tuning. Press the knob for slightly more than one second. Only the tune function is disabled, the menu stays reachable, and TUNE restores the other modes.                                                                                                                   |
| `LONG PRESS`  | Shows the [NumPad](#numpad) for entering a frequency as the main function. An invalid entry leaves the pad without change. If the entered frequency lies in the current band, it is set.                                                                                                      |

### TuneLock {#tunelock}

The long-press shortcut (about 1.5 s) and the TUNE LOCK state do the same thing: the knob no longer tunes, but the menu works. To unlock, open menu TUNE and choose another state ([devlog #lock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#lock)).

### NumPad: direct frequency entry {#numpad}

![On-screen NumPad with keys 7 8 9, 4 5 6, 1 2 3, 0, a decimal point and an Enter key outlined at the bottom right](./img/miniv3NumPad.jpg)

_The NumPad (experimental, January 2026). Image: H. J. Berndt._

The knob (a rotary encoder) often "has a life of its own", and going from 198 kHz to 28500 kHz took tactics. The NumPad is a classic numeric keypad for jumping across large frequency ranges ([devlog #numpad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#numpad), [#tunepad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tunepad)).

- Open it from the TUNE menu item with a long press: hold the knob slightly longer than 350 ms ([devlog #time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time)).
- It has twelve keys. Exactly one key has focus. Turning the knob moves the focus, and a click enters that character into the input field.
- The Enter key at the bottom right accepts the typed frequency and closes the NumPad. The frequency is interpreted in the currently selected band. It is applied only if it lies inside that band; an invalid entry leaves the NumPad without change ([devlog #tunepad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tunepad)). The devlog does not mention an error message; none is documented.
- A long press deletes the last character entered.
- The decimal point works only in the FM range.
- Entry does not take SSB tuning into account. In USB/LSB you may have to adjust the BFO afterwards. A displayed frequency that looks different from what you typed after accepting in SSB is expected behaviour of the system.
- The same NumPad takes [time and date](#time-date).

### Manual time and date {#time-date}

Since February 2026 (experimental) the NumPad also accepts time and date. If the time cannot be synchronised by RDS, enter it by hand: EiBi data then become fully usable and the band monitor shows the time ([devlog #time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time)). For the use of the clock with schedules see [Correct the clock before logging](./files.md#clock).

1. Click to open the menu and turn to **TUNE (19)**.
2. Hold the click a little over 350 ms. The NumPad opens, the same pad as for frequencies ([devlog #time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time): "einem etwas länger als 350 ms gedrückten Taster").
3. Turn the knob to a key and click to type it. A long press deletes the last character.
4. Type the time, for example `11.55`, and choose the Enter key at the bottom right.
5. Read the clock on the screen ([where it is shown](#time-shown)). Not documented: whether a 24-hour entry such as `21.30` works.

**How the NumPad knows a time is meant.** Not documented. The devlog gives no switch, no key and no rule about the decimal point or the number of digits. It says only that examples of the input format appear grey on grey below the input field ("Grau auf Grau erscheinen Beispiele zum Format der Eingaben unterhalb des Eingabefeldes"), and its own examples are `11.55` for a time and `21.02.1989` for a date. The devlog says "Uhrzeit und/oder Datum" (time and/or date), so each can be set alone. Follow the grey examples; if in doubt, type `11.55`-style, press Enter and read the clock.

- **What to enter.** The firmware does not distinguish between world time ([UTC](/learn/radio-basics#time)) and local time ("Es wird nicht zwischen Welt- und Lokalzeit unterschieden", [devlog #time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time)): you type one clock time, and after a manual entry the radio shows the same value as UTC and as local time. The functions that use the clock expect different things. The EiBi lookup compares with the UTC times in the schedule ("Mit aktiver Zeitsynchronisation über RDS werden die in der Liste hinterlegten UTC-Angaben berücksichtigt", [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi); the devlog states this for RDS time). The IBP beacon display works from UTC ("bestimmt anhand der UTC-Zeit und des Bandes", [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp)). The playlist runs on local time ("um 9:00 Ortszeit", [#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist)). Inferred: enter UTC if you use the EiBi line or IBP, and shift the playlist times by your offset from UTC. The devlog gives no recommendation of its own.
- **Converting for central Europe.** UTC is local time minus 1 hour in winter (CET) and minus 2 hours in summer (CEST); for example 21:00 local in summer is 19:00 UTC ([Radio basics: Time](/learn/radio-basics#time)).
- **Entering `11.55`** sets five to twelve, and the radio then counts as synchronised. This is the only time example in the devlog.
- **The red clock is the expected result, not an error.** Afterwards a red clock and an equal UTC value appear, with the start date of the Unix epoch (1 January 1970): the date was not entered, so it shows the epoch. The author explains the red with "wegen des Feiertags" (because of the holiday) and the equal UTC value with "da manuelle Eingabe" (manual entry). The devlog does not say more about the "holiday"; inferred: red is the firmware's marking for Sundays and public holidays, and 1 January counts as one.
- <span id="time-shown"></span>**Where the UTC value is shown.** In the author's screenshots of the EiBi distance tests (both shown on [Files and formats](./files.md#eibi-distance)) the red local clock is at the top right, next to the battery. The UTC time, with the word UTC after it and the date `01.01.1970-5` under it, sits to the right of the frequency, below the clock and above the scale. The devlog text does not name these places; this is read from the pictures.
- **Does the hand-set clock survive power-off?** Not documented. The devlog says only that the internal clock, once set by RDS, "runs on without RDS" ("läuft auch ohne RDS weiter"; [#zeit](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit)). Assume you have to set it again after every power-off (inferred) and check the clock after switching on.
- The date matters less for the extra functions. It can be set the same way in the central European format, for example `21.02.1989`.
- **A wrong clock gives wrong answers.** If you enter local time where UTC is expected, the EiBi line or IBP can be one or two hours off; see the warning on [Files and formats](./files.md#clock).
- **Does your build have it?** The feature is marked experimental and dated February 2026. How to tell which build you have: [Bands and presets](./bands.md#method), [check it on your radio](./check-on-your-radio.md#check-build).

#### What needs the clock {#clock-needs}

- The **EiBi line**: the match for the hour, with a clock set ([EiBi behaviour](./files.md#eibi-behaviour)).
- The **IBP beacon display** ([Scanning](./scanning.md#ibp)).
- The **band monitor**, which shows the time (Backlight 38 or 39 in ETM, [Backlight](#backlight)).
- The **playlist**, which runs on local time ([playlist.txt](./files.md#playlist-txt)).
- **Dates in `etm.txt`** (a header date of `01.01.1970` means an unset clock, [etm.txt](./files.md#etm-txt)) and the **creation date of files** the radio writes ([the flash drive](./files.md#drive)).

### Seek {#seek}

Since February 2026 (experimental), seek in Info mode uses the same algorithm as the ETM scanner instead of the chip's classic seek ([devlog #seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#seek)). Differences from classic seek:

- It is not limited to the visible scale range.
- It stops when it finds a usable signal or reaches the end of the band.
- Turning or clicking the knob stops the search.

You reach it in two ways:

1. Menu items **SeekUp** and **SeekDn**. In Classic mode they behave like the original firmware.
2. **TUNE SEEK**, if you have enabled it.

TUNE SEEK is off by default, because it adds one more TUNE mode, which can cause confusion ([devlog #tuneseek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek)). Toggle it while running with Backlight 63 + Freeze. To start without the mode, put `seek 0` in [`setting.txt`](./files.md#setting-keys); the current state appears in the `settings.txt` export in the same way.

## Fast Tune and SSB tuning {#fast-tune}

### Fast Tune {#fast-tune-detail}

Fast Tune exists because the scale display redraws too slowly to follow quick knob turns.

The first units of this receiver already tuned unsteadily, partly because of the cheap rotary encoder and partly because of the software. The author first added memories and ETM as ways around it. A comfortable manual search with the knob was still not possible, because the attractive scale display redraws slowly.

Fast Tune decouples the knob from that slow scale. When you turn the knob quickly, the frequency jumps multiply and you get direct feedback: the frequency readout follows at once, shown in yellow. The full scale is redrawn only when you turn slowly or stop. When you turn slowly, as you had to before, nothing changes. Manual station searching is no longer a test of patience ([devlog #fasttune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fasttune)).

Fast Tune is the default in current builds. To return to the old tuning, hold the knob for about 2.5 s (TuneFast, see [Knob long press](#long-press)) to toggle between the two.

### SSB tuning {#ssb-tuning}

Since version 3 the firmware supports SSB tuning as other small SI4732 receivers do ([devlog #ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb)). It replaces tuning with the BFO by allowing steps below 1 kHz. When a step is smaller than 1 kHz, the frequency display grows by a few decimal places. BFO tuning remains available as an option.

| Possible SSB steps (kHz)                 |
| ---------------------------------------- |
| 0.5, 1, 5, 9, 10, 0.01, 0.025, 0.05, 0.1 |

Worked example from the author: you listen to an amateur on the 40 m band with the SSB step set to 1 kHz. Fast Tune lets you sweep the band by hand quickly. If you meet another amateur whose voice pitch sounds off, use the quick BFO correction instead of changing the step. Spare one memory slot for that band, because, in the author's words, "all settings are stored with it" ([devlog #ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb)). The exported record holds frequency, band, mode and BFO ([`mem.txt`](./files.md#record-fields)); whether step and bandwidth are kept too is not documented.

The NumPad ignores SSB tuning (see above), and the ETM scanners and waterfalls in SSB work best with BFO at 0 Hz (see [Scanning](./scanning.md)).

## Band marks on the AM scale {#band-marks}

In AM, coloured lines along the bottom edge of the screen mark the type of band you are in. Green means a broadcast band. The frequency you have set in band ALL influences how an ETM run proceeds (see [ETM scans](./scanning.md#etm), [devlog #band](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#band)).

## Store and Recall {#store-recall}

Store and Recall keep your tunings across power-off. For how memories differ from ETM hits and the station directory, see [Concepts](./concepts.md#memories).

**Store (17)** writes the current frequency with its parameters ("mit Parametern", devlog) to the selected memory slot (EEPROM area, memory inside the radio that keeps its content without power) when you press the knob. What a memory holds, as the exported record shows: frequency, band, mode and BFO ([record fields](./files.md#record-fields)). The record has no field for bandwidth or step, and whether Store keeps them anyway is not documented. Storing the frequency 9999 (kHz) frees the slot, which then shows as unoccupied. Memories survive power-off. The data can be read out and read in over the [serial connection](./remote-control.md), and since December 2025 a [USB flash drive](./files.md#mem-txt) is supported as well ([devlog #store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store)). An ETM result can be moved to permanent memory through Store. A `mem.txt` left on the drive overwrites the slots it lists at every start, which undoes a Store into those slots ([what can change or remove a memory](./memories-and-stations.md#mem-change)). To find a free slot first, export `memo.txt` ([Quick start](./quick-start.md#export)).

**Recall (18)** shows the stored frequencies and tunes each one immediately as you turn the knob. Since March 2026 the item must be left with a click. Field strength, clock and battery are not refreshed while Recall is open ([devlog #recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall)). TUNE MEM gives the same walk through the memories without the menu.

## Menu behaviour notes {#menu-notes}

From the devlog ([#timer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#timer), [#battery](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#battery), [#classic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#classic)):

- **Timer:** switches off amplifier, display and radio and puts the ESP32 to sleep, which needs less energy. Power cycling resumes normal operation.
- **Battery:** shown as voltage, as percent or switched off. The original icon is still selectable. In Info mode the ESP32 core temperature can be shown as additional information.
- **Classic/Info:** Classic restores the operation and display of the original version: single click for band, double click for menu. The author states this is the original March 2025 official firmware, not the ats-mini firmware.
- **Hardcopy and Freeze:** Backlight 50 + Freeze (long press, 3.5 s) saves the current screen as a bitmap on the radio's flash drive. The author notes it captures the second screen buffer and that it works on the V1 to V3 units he owns, depending on display and radio version. Some units occasionally produce offset lines in the upper part of the picture or other faulty behaviour. Formatting the drive can cure this (see [Troubleshooting](./troubleshooting.md#firmware)). Use at your own risk. The file is a `.bmp`; the devlog does not name it in text, and the author's Explorer screenshot shows `capture.bmp`.
- **Station:** the built-in station directory is drawn on the scale as yellow rectangles; the menu item lists the stations and tunes the chosen one using band ALL. See [Files](./files.md) for the list format.

### Gain/AGC {#gain-agc}

Gain/AGC sets how much the chip amplifies the antenna signal, either by hand (a slider) or automatically (AGC). What this does to signal and noise is explained in [Signal and noise](./signal.md#settings). The rest of this section is about the name: renamed in June 2026 (formerly AGC/Att). A reference shortwave receiver, the Sony ICF-2001D, has a side slider for RF gain; other receivers in this field often use a knob for it, and a DX switch is sometimes labelled ATT. Gain and attenuation are reciprocal, which on a logarithmic scale is a sign flip. That is confusing for shortwave listeners used to the gain convention, so the author turned the control around for this target group, although nothing changed in how the chip is driven. Gain shows as a thin green line above the word Signal. With **AGC On** you can watch the chip react when you change station or flip an external antenna switch ([devlog #agc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc)).

![AM display with the Signal bar, the green gain line above it and AFC arrows with a centre dot below, battery 3.90 V at the top](./img/miniv4_agc.jpg)

_V4 display in AM: the thin green gain line sits above "SIGNAL 22/13"; AFC arrows and the centre dot are below. Image: H. J. Berndt._

Reference pictures of the Sony ICF-2001D, not hosted here: [controls](https://www.cryptomuseum.com/spy/icf2001d/img/icf2001d_controls.png) and the [side slider](https://rigreference.com/storage/uploads/rigs/64/4011/sony-icf-2001d--5e775a6c03f436.55139980.jpg).

## SoftMute {#softmute}

SoftMute (menu 07) is the classic weak-signal item (what it does to the sound is on [Signal and noise](./signal.md#settings)), and the firmware has also made it a general-purpose number: it is the setting other functions read as a parameter. The author describes the firmware as in an intermediate state: the value set here serves as the AutoMute threshold for SNR and RSSI, and other functions use it as a parameter too, so check it before calling them ([devlog #softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute)).

| SoftMute | Function                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|        0 | With Backlight 51-55 + Freeze, the file is shown in the terminal (the text view on the radio's display, the one RTTY and replay data use) instead of being written to the USB drive ("Ist SoftMute = 0, erfolgt die Anzeige der Datei im Terminal", [devlog #tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight); see [Backlight](#backlight)). |
|  nonzero | With Backlight 51-55 + Freeze, the file is written or overwritten, or at 55 the playlist is toggled. The developer calls SoftMute 1 the default in this context.                                                                                                                                                                                                                                                                                             |
|    value | Threshold for the AutoMute options `SNR` and `RSSI` (see [AutoMute](#automute)).                                                                                                                                                                                                                                                                                                                                                                             |
|    value | Microphone gain of the I2S spectrum/waterfall (Backlight 22, 52, 92): gain = SoftMute / 15. The preset gain is 1.0, meant for external sources; the change is volatile. Call Backlight again after the WeFax and SSTV decoders.                                                                                                                                                                                                                              |
|        3 | TinySA link: the radio sends its current AM frequency to the tinySA as centre frequency (not in FM yet).                                                                                                                                                                                                                                                                                                                                                     |
|        4 | TinySA link: the radio follows the AM frequency of marker 1 on the tinySA (not in FM yet).                                                                                                                                                                                                                                                                                                                                                                   |
|        5 | TinySA link: set by turning the knob in AM; the tracking is interrupted.                                                                                                                                                                                                                                                                                                                                                                                     |

For the TinySA values see [TinySA link](./tinysa.md). The serial remote-control command `SMnn` sets SoftMute directly; `SM4` switches it to 4 at once over BLE or USB serial ([devlog TinySA page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html)). Restore your preferred listening value after using these functions.

## AutoMute {#automute}

AutoMute keeps the sound off until a condition is met (a programme type, a time of day, or a signal level), for example to block pop programmes or to wait for a carrier. AutoMute (menu 15) mutes the output when certain conditions occur ([devlog #automute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#automute)). As soon as any option other than OFF is selected, the word VOL turns grey and the first letter of the option is appended to the volume value. When mute is active, VOL is shown in red. Changing the volume cancels any mute.

| Option   | Behaviour                                                                                                                                                                                                                                                                                                                                       |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `OFF`    | Audio stays on. Changing the volume also invokes this state.                                                                                                                                                                                                                                                                                    |
| `ON`     | Mutes, as in the classic menu.                                                                                                                                                                                                                                                                                                                  |
| `POP/TP` | Mutes stations whose RDS programme type is Pop. News (type News) and traffic announcements (TA) are released. The author uses it on a pop station such as WDR2 to suppress unwanted presenters while keeping world and regional news audible, a "pop-music blocker" for sparing your nerves.                                                    |
| `POP`    | Mutes stations with programme type Pop.                                                                                                                                                                                                                                                                                                         |
| `NEWS`   | Opens audio for stations with programme type News.                                                                                                                                                                                                                                                                                              |
| `TIME`   | Lets private local stations be used with the blocker. They do not switch to News via RDS, so audio opens by clock at the full hour or half hour (Sundays and public holidays are taken into account). The end of the traffic announcement mutes again. If no announcement comes, or the presenter fell asleep, silence returns after 5 minutes. |
| `SNR`    | Opens audio when SNR exceeds a threshold (the second SIGNAL value, the yellow curve). Suited to quietly watching for stations that will soon get stronger. The threshold is the [SoftMute](#softmute) setting.                                                                                                                                  |
| `RSSI`   | Opens audio when RSSI exceeds a threshold (the first SIGNAL value, the green curve). The threshold is the [SoftMute](#softmute) setting. The author finds it useful in the CB band.                                                                                                                                                             |

These are experimental or RDS-dependent behaviours, not universal squelch settings. For uncomplicated listening select OFF. Together with the continuous ETM-AM run (Backlight 30), AutoMute can act as a squelch while the radio waits for a carrier, for example in the CB range of band ALL.

## Backlight functions {#backlight}

Backlight is a brightness setting that the author also uses as a function selector: the same number sets the brightness and picks a function. Backlight (menu 12) sets the brightness from 0 to 99. Odd values dim the display to level 1 after a minute without any use of the knob, to save energy; rotation restores brightness. A brightness of 0 is not saved. During development the number also switches functions ([devlog #backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight)). Rows marked Freeze need the long press that shows Freeze (3.5 s, see [long press](#long-press)). The table follows the devlog list, in the author's order, plus Backlight 56 from his tinySA page. Check your installed build.

![A number line from 0 to 99 with the Backlight values the devlog lists marked as blocks: plotter at 20, 50, 90; I2S spectrum at 22, 52, 92; ETM scans 30 and 32 to 39; serial and CPU mode at 43 and 44; FM mono and channel mute 46 to 49; file actions 50 to 56; display 60 to 63; decoder and terminal at 64, 66, 68, 70; and experiments at 20, 44, 69, 82, 83](./img/controls-backlight-map.svg)

_Colour shows how the number acts: on its own (blue), on a Freeze hold (yellow) or both (green). Grey marks numbers the devlog names but gives no function. A value without a block has no listed function. Illustration._

|          Backlight | Context / trigger           | Action                                                                                                     |
| -----------------: | --------------------------- | ---------------------------------------------------------------------------------------------------------- |
|         20, 50, 90 | Normal display, no decoder  | Signal plotter (one minute of strength and quality)                                                        |
|         22, 52, 92 | I2S-equipped normal display | I2S spectrum/waterfall with peaks; SoftMute sets the microphone gain                                       |
|                 30 | ETM AM                      | Continuous ETM run: rescan until a station is found                                                        |
|             32, 33 | ETM                         | AM/SSB waterfall and FM waterfall                                                                          |
|             34, 35 | ETM                         | Preview (listening) ETM scanner in FM/AM/USB/LSB over the displayed scale range                            |
|             36, 37 | ETM in TUNE MEM or ETM      | Preview memory scan in FM/AM/USB/LSB, or of the temporary ETM memories                                     |
|             38, 39 | ETM in AM/SSB               | Mini Radio Band Monitor (up to five hours)                                                                 |
|                 43 | Freeze                      | Toggle USB serial / BLE serial (BLE test firmware only)                                                    |
|                 44 | Freeze                      | Slow/Fast CPU mode toggle                                                                                  |
|             46, 47 | FM                          | Force mono (temporary 0 % stereo)                                                                          |
|                 48 | FM                          | Mute right stereo channel                                                                                  |
|                 49 | FM                          | Mute left stereo channel                                                                                   |
|                 50 | Freeze                      | Save a screen copy as a bitmap (`.bmp`) on the USB flash drive (experimental)                              |
|                 51 | Freeze                      | Save or show the memory list (`memo.txt`)                                                                  |
|                 52 | Freeze                      | Save or show the station directory (`stations.txt`)                                                        |
|                 53 | Freeze                      | Save or show the ETM list (`etm.txt`)                                                                      |
|                 54 | Freeze                      | Save or show some settings (`settings.txt`)                                                                |
|                 55 | Freeze                      | Activate/deactivate or show the playlist                                                                   |
|                 56 | Freeze                      | tinySA link: pause/sweep toggle (tinySA page only, not in the devlog list; see [TinySA link](./tinysa.md)) |
|                 60 | Freeze                      | Tint setting, using the AM frequency as colour value                                                       |
|                 61 | Freeze                      | Toggle inverse                                                                                             |
|                 62 | Freeze                      | Toggle greyscale / colour                                                                                  |
|                 63 | Freeze                      | Toggle TUNE SEEK                                                                                           |
|                 64 | Freeze                      | Change decoder detector tone (1000 / 880 Hz)                                                               |
|                 66 | Freeze                      | Save RTTY messages as a file (`logfile.txt`)                                                               |
|                 66 | FM ETM                      | Scan starts at 65 MHz instead of the usual FM band                                                         |
|                 66 | Locked decoder / Replay     | Terminal with small monospace font                                                                         |
|                 68 | Locked decoder / Replay     | Terminal with medium proportional font                                                                     |
|                 68 | Freeze                      | Toggle the detector noise threshold                                                                        |
|                 70 | Locked decoder / Replay     | Terminal with large proportional font (four lines)                                                         |
| 20, 44, 69, 82, 83 | Various                     | "Currently serve other experimental extensions"; no mapping given                                          |

Notes on the table:

- Some numbers appear twice in the author's list because they are also reserved for experiments: 20 (plotter and "other experiments") and 44 (Slow/Fast on Freeze and "other experiments").
- The devlog gives two opposite assignments for the stereo channel mute. The Backlight list says 49 mutes the left and 48 the right channel (used in the table); the [stereo section](#stereo-channels) says 49 mutes the right and 48 the left. Test on your unit.
- Backlight 32/33 in SSB sets the BFO to 0 Hz automatically, to avoid unwanted frequency jumps.
- Details of the scanning, waterfall, monitor, terminal and logging functions are on [Scanning](./scanning.md) and [Decoders](./decoders.md); the file functions 50-55 and 66 on [Files](./files.md).

::: warning A Backlight number is not a standalone command
Backlight 50 can be the plotter during listening and the screenshot command when Freeze is triggered. Backlight 52 can select the I2S spectral display during normal operation and export station labels on Freeze. Backlight 66 does several different things depending on mode and action.
:::

### Running a file action {#freeze-steps}

File and display actions need the Freeze hold, and the file actions also depend on SoftMute.

![Four steps: set SoftMute (0 shows the file, anything else writes it); set Backlight to the function number; hold the knob 3.5 s until Freeze appears; set both back to your listening values](./img/controls-freeze-steps.svg)

_Check both numbers before you hold. Illustration._

::: warning SoftMute 0 displays, nonzero exports
With **SoftMute 0**, Backlight 51-55 + Freeze displays the existing file in the terminal; if the file does not exist, an empty info box appears. Any other SoftMute value exports or overwrites 51-54, or toggles the playlist at 55 (the playlist lives only on the USB drive, not in RAM). This is a common reason an expected export does not appear on the drive. Restore your preferred listening settings afterwards, otherwise a later Freeze can overwrite a file you only meant to view.
:::

Sources: [Backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [terminal/file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile).

## Display options: greyscale, inverse, tint {#display}

For when the colour display causes problems or distracts (December 2025, [devlog #greyscale](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#greyscale)). The start-up mode comes from empty flag files (`greyscale`, `inverse`, `rotate`) on the drive, see [Files](./files.md#flag-files). While running, three Freeze actions change it:

| Backlight + Freeze | Effect                                                    |
| -----------------: | --------------------------------------------------------- |
|                 62 | Toggle between greyscale (black-and-white) and colour     |
|                 61 | Toggle inverse                                            |
|                 60 | Toggle the tint, set through the AM frequency (150-30000) |

![Greyscale display, white text on dark grey: band ALL, 6160 kHz, SWRadioGold, AM](./img/miniv3hardcopy2bw.png)

_Greyscale mode. Image: H. J. Berndt._

![Inverse greyscale display, dark text on white: FM 104.2 ANTENNE, TUNE M06, 5% STEREO](./img/miniv3hardcopy2bwi.png)

_Greyscale with inverse. Image: H. J. Berndt._

**Tint** (December 2025, experimental) colours the greyscale display. It uses the display colour as a 16-bit value that you set through the radio's AM frequency. Together with inverse, about 60,000 shades are available. Tint only works while greyscale is active; reception does not change. Tint, inverse and greyscale are included in the `settings.txt` export and read from `setting.txt`. The devlog's example `setting.txt` has `tint 55000`, which is above the stated 150-30000 range of the AM-frequency entry; the devlog does not explain this (possibly the setting file allows the full 16-bit range). The example file also sets `battery 1`, so the radio starts with a grey tone and the battery in percent.

## Slow/Fast CPU mode {#slow-fast}

Since February 2026 (experimental), the ESP32-S3 can run at a lower clock while radio control continues, at lower current draw ([devlog #slowfast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast)). There are three states: the normal state after power-on (as before), SLOW (reduced speed, comparable to a lower CPU clock) and FAST (the SLOW setting reset). Backlight 44 + Freeze toggles between SLOW and FAST.

The author's measurement used AM at 6000 kHz, volume 46, Backlight 50, no antenna (noise only), and a battery charged and then discharged to 3.9 V first. His devlog lists the radio setup as "AMNVOLT Rot" without explaining the term.

| Mode   | Time from 3.90 V to 3.85 V |
| ------ | -------------------------- |
| Normal | 13:10 min                  |
| SLOW   | 21:25 min                  |

That is about 62 % more runtime. Mute (amplifier off) and lower brightness can improve it further. This is one measurement on one unit.

While SLOW is active, the `settings.txt` export contains `slow 1`. A `setting.txt` with `slow 1` starts the radio in SLOW and saves power from the beginning, with no decoding. The decoders only work in the classic state, that is after normal power-on without `slow 1`.

## FM display indicators {#fm-indicators}

### Stereo blend {#stereo-blend}

![Radio display fragment: 46% STEREO in red, SIGNAL 39/20 bars and a row of AFC arrows with a centre dot](./img/miniV3AFC.png)

_Blend display (August 2025): "46% STEREO", with the colon after SIGNAL and the AFC row below. Image: H. J. Berndt._

The Si4732 reduces the separation of the two stereo channels when reception is poor, to suppress hiss. The firmware shows the full-size word STEREO only from 95 % separation. Below that the word is smaller and has the blend percentage in front of it. With very good reception nothing changes. A red label only means that a stereo pilot tone is present ([devlog #blend](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#blend)). What the percentage depends on and how to raise it: [Signal and noise](./signal.md#fm-stereo).

### Mute one stereo channel {#stereo-channels}

Many owners have several of these radios, each with one speaker. Since August 2025 the firmware can mute one of the two stereo channels (Backlight 48 and 49), so two radios tuned to the same station can reproduce stereo, one per side. With 100 % stereo, a single radio set this way plays only one channel. The assignment of 48 and 49 is contradictory in the devlog, see the [Backlight notes](#backlight) ([devlog #stereo](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#stereo)).

### Forced mono {#forced-mono}

On speech or quiet music, residual hiss can still be annoying despite the chip's blend behaviour. Backlight 47 or 46 sets a temporary 0 % stereo setting, which removes the hiss. With headphones you may then notice faint crackling from the processor's activity (probably hardware-dependent); the Freeze trick in [Knob long press](#long-press) can stop it ([devlog #mono](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#mono)).

### Fine tuning and AFC {#afc}

Below the fast signal display there is a fine-tuning indicator (August 2025). Arrows show the direction of the frequency error from the automatic frequency control (AFC). When a station is correctly tuned and strong, the middle dot lights like an LED. This matters most after the very fast ETM scan, which can miss a carrier slightly because AM conditions fluctuate: you can now see when a manual fine adjustment in TUNE/Freq is needed. The design follows consumer receivers of the 1970s and 80s, which used triangular LEDs or centre-zero meters ([devlog #afc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#afc)).

### Save-status indicator {#save-indicator}

Experimental (March 2026). A colon after the word **Signal** (`SIGNAL:`) means the current firmware state has been saved. No colon means the state has changed and is not yet stored. Saving is deliberately delayed to reduce flash writes ([devlog #status](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#status)).

RadioText, the large FM clock and the signal plotter are covered in [Decoders](./decoders.md) and [Scanning](./scanning.md).

## Sources {#sources}

Devlog sections ([devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html)): [#menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu), [#longpress](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [#tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [#tuneseek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek), [#lock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#lock), [#tunepad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tunepad), [#zeit](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit), [#numpad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#numpad), [#time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time), [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [#playlist](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#playlist), [#seek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#seek), [#fasttune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fasttune), [#ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb), [#store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [#recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [#classic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#classic), [#timer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#timer), [#battery](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#battery), [#softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute), [#automute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#automute), [#agc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [#tyfile](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile), [#greyscale](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#greyscale), [#slowfast](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast), [#blend](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#blend), [#stereo](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#stereo), [#mono](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#mono), [#afc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#afc), [#status](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#status), [#band](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#band), [#fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater).

Other sources: the author's [tinySA page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html). Pages here: [Concepts](./concepts.md), [Files and formats](./files.md), [Bands and presets](./bands.md), [Signal and noise](./signal.md), [Decoders](./decoders.md), [Scanning](./scanning.md), [Remote control](./remote-control.md), [TinySA link](./tinysa.md), [Check it on your radio](./check-on-your-radio.md). The band tables come from the firmware image ([Firmware image](./firmware-image.md)), not from the author.
