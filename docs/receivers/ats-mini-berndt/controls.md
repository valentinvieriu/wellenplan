# Controls and menu numbers

## Find a control {#short}

[Menu 01–22](#menu-numbered) · [Knob holds](#long-press) · [TUNE](#tune) · [Keypad](#numpad) · [Clock](#time-date) · [Mute](#automute) · [Backlight codes](#backlight) · [Screen indicators](#reading-the-screen)

## Menu reference {#menu}

On the listening screen, **click** in Info mode or **double-click** in Classic mode. Turn to the item, click to select, then turn and click to set a value. In Classic mode one click changes bands.

### Find an item by task {#menu-purpose}

| To…                         | Use                                                                     |
| --------------------------- | ----------------------------------------------------------------------- |
| Enter a known frequency     | **10 BAND** first, then hold **19 TUNE**                                |
| Find something new          | **08/09 Seek** for one station, **22 ETM** for a list                   |
| Save or revisit a frequency | **17 Store**, **18 Recall** or **19 TUNE** for memory browsing          |
| Hear a weak station         | **15 AutoMute** off, **06 Gain/AGC** automatic, adjust **05 Bandwidth** |
| Export a file               | **07 SoftMute**, **12 Backlight**, then hold to **Freeze**              |

### The numbered menu {#menu-numbered}

|   # | Label        | Action                                                                             |
| --: | ------------ | ---------------------------------------------------------------------------------- |
|  01 | VOLUME       | Set audio level. A change also cancels muting.                                     |
|  02 | Step         | Set the tuning increment. [SSB](#ssb-tuning) allows steps below 1 kHz.             |
|  03 | Mode         | Choose AM, USB or LSB where available. FM has its own band.                        |
|  04 | Bfo          | Fine-tune the pitch of an SSB signal.                                              |
|  05 | Bandwidth    | Adjust the reception filter. Narrow it to reduce interference.                     |
|  06 | Gain/AGC     | Set [receiver gain](#gain-agc) manually or automatically. Formerly AGC/Att.        |
|  07 | SoftMute     | Adjust weak-signal audio and [other functions](#softmute).                         |
|  08 | Seek Up      | [Search upwards](#seek) until a signal is found.                                   |
|  09 | Seek Dn      | Search downwards.                                                                  |
|  10 | BAND         | Pick a [tuning range](./bands.md#presets), including FM or ALL (SW).               |
|  11 | Mute         | Silence the audio.                                                                 |
|  12 | Backlight    | Set brightness or select a [special function](#backlight).                         |
|  13 | Timer        | Set a sleep time in minutes. Switch off and on to resume.                          |
|  14 | Battery      | Choose voltage, percentage, icon or off. Info can also show processor temperature. |
|  15 | AutoMute     | Open or mute the sound [under selected conditions](#automute).                     |
|  16 | Classic/Info | Change the display and click behaviour.                                            |
|  17 | Store        | [Write the current tuning](#store-recall) to a memory.                             |
|  18 | Recall       | Browse stored tunings. Click to exit.                                              |
|  19 | TUNE         | Choose what turning does. Hold for the [NumPad](#numpad).                          |
|  20 | Decoder      | Select [text](./decoders.md) or [image](./image-decoders.md) decoding, or Replay.  |
|  21 | Station      | Pick an [AM directory entry](./concepts.md#stations). Tunes in ALL.                |
|  22 | ETM          | [Scan, monitor or load fixed SSB frequencies](./scanning.md#etm-lookup).           |

The numbers follow [Berndt’s menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu). Look for `= TUNE =`, `- ETM -` or `Info` on the screen. [Names vary by build](./firmware-image.md#menu).

## Knob holds on the listening screen {#long-press}

![Approximate hold times on the listening screen. Volume at 0.5 seconds, TuneLock at 1.5, TuneFast at 2.5 and Freeze at 3.5.](./img/controls-knob-hold.svg)

_Release when the function appears. These times are approximate. A hold on a menu item or in a decoder has a different meaning._

| Hold    | What appears    | Next action                                                                                                     |
| ------- | --------------- | --------------------------------------------------------------------------------------------------------------- |
| 0.5 s   | Volume          | Turn to adjust.                                                                                                 |
| 1–1.5 s | TuneLock        | Choose **19 TUNE** to resume tuning.                                                                            |
| 2.5 s   | TuneFast        | Toggle [accelerated tuning](#fast-tune-detail).                                                                 |
| 3.5 s   | Freeze / Frozen | Freeze the second screen buffer and run the selected [Backlight action](#backlight). This can overwrite a file. |

## TUNE states {#tune}

![With 19 TUNE highlighted, click to change what turning does. Hold for more than 0.35 seconds to open the NumPad.](./img/controls-tune-paths.svg)

_A click changes how you tune. A hold lets you enter a number directly. After a click, check which of these labels appears at the top left._

| Display | Turning the knob                                                                         |
| ------- | ---------------------------------------------------------------------------------------- |
| `FREQ`  | Tune by the selected step.                                                               |
| `M05`   | Move from permanent slot 05 to another memory. FM audio briefly mutes during the change. |
| `E05`   | Browse temporary ETM entries. Run **22 ETM** first.                                      |
| `SEEK`  | Start a search in the direction you turn. Optional.                                      |
| `LOCK`  | Keep the dial fixed.                                                                     |

### Unlock the knob {#tunelock}

If `TUNE LOCK` appears, click to open the menu. Select **19 TUNE** until `TUNE FREQ` returns. The decoder’s `LOCKED` display has [different controls](./decoders.md).

### Enter a frequency with the NumPad {#numpad}

![On-screen NumPad with keys 7 8 9, 4 5 6, 1 2 3, 0, a decimal point and an Enter key outlined at the bottom right](./img/miniv3NumPad.jpg)

_Turn to highlight a key and click to type it. Enter is at bottom right. Image by H. J. Berndt._

1. Set **10 BAND** first. For example, choose **SW2** for 6160 kHz.
2. Open the menu and highlight **19 TUNE**. Hold for just over **0.35 s** until the keypad opens.
3. Enter `6160` for 6160 kHz. In the FM band use a decimal point, for example `94.5`. Hold to delete the last character.
4. Choose **Enter**. An out-of-band value closes the pad without retuning. On USB or LSB [adjust BFO](#ssb-tuning) afterwards if needed. The pad ignores the SSB offset.

### Enter the time and date {#time-date}

If [FM clock sync](./everyday-use.md#fm) fails, the February 2026 and later builds offer experimental manual entry.

1. Hold **19 TUNE** as above. Check the grey examples below the input field.
2. Use the format `11.55` for 11:55 and choose Enter. Open the pad again to enter the date in day.month.year order, for example `21.02.1989`. Substitute today’s values.
3. <span id="time-shown"></span>Check the time by the battery and the UTC value beside the frequency on the [AM schedule display](./files.md#eibi-distance). Verify after a restart too. Berndt gives no rule for how the pad recognises times or handles late-evening entries.

A date of `01.01.1970` can appear if you entered only the time. A red clock marks Sundays and holidays, including New Year’s Day.

#### Which clock does each function use? {#clock-needs}

**A manual time shows as both local time and UTC.** For schedule lookups or beacons we suggest entering UTC. In central Europe subtract one hour in winter or two in summer. Adjust playlist times to match the clock you actually set.

| Function                                                                        | Time used                                 |
| ------------------------------------------------------------------------------- | ----------------------------------------- |
| [EiBi lookup](./files.md#eibi-behaviour), [IBP beacons](./scanning.md#ibp)      | UTC                                       |
| [Playlist](./files.md#playlist-txt), [band monitor](./scanning.md#band-monitor) | Local time with RDS sync                  |
| [Scan logs](./scanning.md#etm-txt) and file dates                               | Set the clock and date before you export. |

### Seek one station {#seek}

Choose **08 Seek Up** or **09 Seek Dn**. In Info mode the search can go beyond the visible scale. It stops at a usable signal or the band edge. Turn or click to interrupt. Classic mode retains the original chip search.

To start a seek by turning, toggle **Backlight 63 + Freeze** and select `TUNE SEEK`. This option is off by default. A [`setting.txt`](./files.md#setting-values) entry of `seek 0` disables it at startup. The November build’s export reverses this flag.

## Manual and sideband tuning {#fast-tune}

### Fast Tune {#fast-tune-detail}

A quick turn makes larger jumps. The yellow frequency readout follows your hand while the scale catches up when you slow down. For a careful search turn slowly, or hold for about **2.5 s** to switch acceleration off. Repeat to switch it on.

### SSB tuning {#ssb-tuning}

Set **03 Mode** to USB or LSB. Use **02 Step** to search at 1 kHz, then try 0.1 kHz or 0.01 kHz for a natural voice. Below 1 kHz the display gains decimal places. **04 Bfo** adjusts the beat frequency oscillator, changing the pitch in small increments. [Try a conversation on 40 m](./everyday-use.md#voice).

Available steps in kHz are `0.5, 1, 5, 9, 10, 0.01, 0.025, 0.05, 0.1` in table order. For the [SSB waterfall](./scanning.md#ssb-waterfall), the radio resets BFO to zero and uses the AM step.

## Band marks on the AM scale {#band-marks}

A green line at the bottom of the display marks a broadcast band. Start **22 ETM** there in **ALL** to scan only broadcast bands. In a narrower preset, ETM searches the entire preset. [Compare the ranges](./concepts.md#bands).

## Store and Recall {#store-recall}

1. Check for an unused slot in a [fresh `memo.txt` export](./quick-start.md#export). Don’t count on a warning before overwriting a slot.
2. Tune the station. Choose **17 Store**, turn to a slot and click. The exported record contains frequency, band, mode and BFO. Don’t rely on a saved step or bandwidth.
3. Open **18 Recall** and turn to the slot. The frequency tunes immediately. **Click to exit** so signal, time and battery readings refresh. For continuous browsing use `TUNE M…` instead.

[Clear a slot or undo a memory import](./memories-and-stations.md#mem-change) if the wrong station comes back.

## Power and reception settings {#menu-notes}

**13 Timer** puts the amplifier, radio, display and controller to sleep. Switch the radio off and on to resume. For a dim display after one minute, check for an odd [Backlight value](#backlight) first.

### Gain/AGC {#gain-agc}

Start with **06 Gain/AGC** on automatic. The receiver reduces its amplification on strong signals. If a long antenna brings in more noise or distortion, try [lowering gain manually](./signal.md#settings) and listen again. Earlier builds label the control **AGC/Att** and show attenuation, so the scale runs the other way.

![AM display with the Signal bar, the green gain line above it and AFC arrows with a centre dot below, battery 3.90 V at the top](./img/miniv4_agc.jpg)

_The thin green line above SIGNAL shows gain. With AGC on, watch it change as you tune a stronger station. Image by H. J. Berndt._

## SoftMute {#softmute}

**07 SoftMute** can reduce weak-signal audio. [Try a lower value](./signal.md#settings) if speech fades out. Several unrelated functions reuse that number.

| Context                             | What SoftMute does                                                                                  |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| Backlight 51–54 + Freeze            | 0 shows an existing file. Any nonzero value writes or overwrites it.                                |
| Backlight 55 + Freeze               | 0 shows the playlist. Nonzero toggles playback.                                                     |
| AutoMute SNR or RSSI                | Sets the threshold for opening the audio.                                                           |
| [I2S spectrum](./image-decoders.md) | Gain is SoftMute divided by 15. The default gain is 1.0. Reapply via Backlight after WeFax or SSTV. |
| [tinySA link](./tinysa.md) on AM    | 3 sends the radio frequency, 4 follows marker 1, 5 interrupts tracking when you turn the knob.      |

The serial command `SMnn` changes this value too. Restore your listening setting when finished.

## AutoMute {#automute}

**15 AutoMute** decides when you hear sound. Grey `VOL` with a letter means a rule is active. Red `VOL` means the audio is muted. **Change the volume** to cancel muting.

| Option | When you hear audio                                                                                                  |
| ------ | -------------------------------------------------------------------------------------------------------------------- |
| OFF    | Normal listening.                                                                                                    |
| ON     | Muted until released.                                                                                                |
| POP    | Mutes programmes identified as Pop by RDS.                                                                           |
| POP/TP | As above, but passes news and traffic announcements.                                                                 |
| NEWS   | Opens for RDS programme type News.                                                                                   |
| TIME   | Opens at the hour or half-hour, with allowances for Sundays and holidays. Mutes after traffic or after five minutes. |
| SNR    | Opens above the [SoftMute](#softmute) threshold on the second SIGNAL number.                                         |
| RSSI   | Opens above the threshold on the first SIGNAL number. Noise can also trip it.                                        |

The programme options depend on what the station sends. If you’re searching for a weak voice, leave AutoMute off.

## Backlight functions {#backlight}

**12 Backlight** sets brightness from 0 to 99. Odd numbers dim to level 1 after a minute of inactivity. Turn the knob to brighten the display. Zero isn’t saved. Use **40** to get back to ordinary listening or scanning.

![One Backlight setting, three actions. At 66, FM scans start at 65 MHz, a locked decoder uses the small terminal font and Freeze writes logfile.txt.](./img/controls-backlight-map.svg)

_Follow one arrow at a time. If you set **66** to change the font, a later hold to **Freeze** can write a file. Check the middle column for the action that triggers each function._

|          Backlight | Context / trigger           | Action                                                                          |
| -----------------: | --------------------------- | ------------------------------------------------------------------------------- |
|         20, 50, 90 | Normal display, no decoder  | Signal plotter (one minute of strength and quality)                             |
|         22, 52, 92 | I2S-equipped normal display | I2S spectrum or waterfall with peaks. SoftMute sets microphone gain.            |
|                 30 | ETM AM                      | Continue scanning until a station is found                                      |
|             32, 33 | ETM                         | [Band waterfall](./scanning.md#waterfalls), resets BFO in SSB                   |
|             34, 35 | ETM                         | Preview (listening) ETM scanner in FM/AM/USB/LSB over the displayed scale range |
|             36, 37 | ETM in TUNE MEM or ETM      | Preview memory scan in FM/AM/USB/LSB, or of the temporary ETM memories          |
|             38, 39 | ETM in AM/SSB               | Mini Radio Band Monitor (up to five hours)                                      |
|                 43 | Freeze                      | Toggle USB serial / BLE serial (BLE test firmware only)                         |
|                 44 | Freeze                      | Slow/Fast CPU mode toggle                                                       |
|             46, 47 | FM                          | Force mono (temporary 0 % stereo)                                               |
|             48, 49 | FM                          | Mute one stereo channel. [Check which side](#stereo-channels) on your build.    |
|                 50 | Freeze                      | Save a screen copy as a bitmap (`.bmp`) on the USB flash drive (experimental)   |
|                 51 | Freeze                      | Save or show the memory list (`memo.txt`)                                       |
|                 52 | Freeze                      | Save or show the station directory (`stations.txt`)                             |
|                 53 | Freeze                      | Save or show the ETM list (`etm.txt`)                                           |
|                 54 | Freeze                      | Save or show some settings (`settings.txt`)                                     |
|                 55 | Freeze                      | Activate/deactivate or show the playlist                                        |
|                 56 | Freeze                      | Pause or resume the [tinySA sweep](./tinysa.md)                                 |
|                 60 | Freeze                      | Tint setting, using the AM frequency as colour value                            |
|                 61 | Freeze                      | Toggle inverse                                                                  |
|                 62 | Freeze                      | Toggle greyscale / colour                                                       |
|                 63 | Freeze                      | Toggle TUNE SEEK                                                                |
|                 64 | Freeze                      | Change decoder detector tone (1000 / 880 Hz)                                    |
|                 66 | Freeze                      | Save the replay buffer (`logfile.txt`)                                          |
|                 66 | FM ETM                      | Scan starts at 65 MHz instead of the usual FM band                              |
|                 66 | Locked decoder / Replay     | Terminal with small monospace font                                              |
|                 68 | Locked decoder / Replay     | Terminal with medium proportional font                                          |
|                 68 | Freeze                      | Toggle the detector noise threshold                                             |
|                 70 | Locked decoder / Replay     | Terminal with large proportional font (four lines)                              |
| 20, 44, 69, 82, 83 | Various                     | Additional experiments. Berndt gives no details.                                |

### Run a file action {#freeze-steps}

![To export memo.txt, set 07 SoftMute to 1, set 12 Backlight to 51, hold to Freeze for about 3.5 seconds and restore both settings.](./img/controls-freeze-steps.svg)

_For a backup, choose **07 SoftMute → 1**. For a look at an existing file choose **0**. Set **12 Backlight**, return to the listening screen and hold to Freeze. [Copy and check your exports](./quick-start.md#export)._

## Greyscale, inverse and tint {#display}

Use **62 + Freeze** to toggle greyscale, **61 + Freeze** to invert it. For tint, turn on greyscale, set an AM frequency from 150 to 30000 as the colour value and use **60 + Freeze**. Tint changes only the display. See [startup flag files](./files.md#flag-files) for rotation and display settings.

![Greyscale display, white text on dark grey: band ALL, 6160 kHz, SWRadioGold, AM](./img/miniv3hardcopy2bw.png)

_Greyscale on AM. Image by H. J. Berndt._

![Inverse greyscale display, dark text on white: FM 104.2 ANTENNE, TUNE M06, 5% STEREO](./img/miniv3hardcopy2bwi.png)

_Inverse greyscale puts dark text on a light background. Image by H. J. Berndt._

## Slow/Fast CPU mode {#slow-fast}

**44 + Freeze** toggles SLOW and FAST. SLOW reduces processor speed and power consumption. To use decoders, start normally with no `slow 1` override. Switching back to FAST is different from a normal start.

In [Berndt’s battery test](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#slowfast) the voltage fell from 3.90 to 3.85 V in 13 min 10 s in normal mode and 21 min 25 s in SLOW. This was a short test at 6000 kHz, volume 46, Backlight 50 and no antenna. The same small voltage drop took about 62% longer in SLOW. It can’t predict a full charge on your unit.

## Read the FM screen {#reading-the-screen}

![ATS Mini screen on FM 94.5 MHz: TUNE FREQ and VOL 20 at the top left, a green signal plot below it, PI D319 and AF 94.5 at the top, FM and Rock under them, the clock 8:09 and a green battery at the top right, a large 94.5 in the centre, the name ROCKANBY with the line Bad Wolves - Jolene below it, a red STEREO box, SIGNAL:52/29 with bars and an arrow row on the right, and a scale from 93.0 to 96.0 with a red needle at 94.5](/receivers/ats-mini-berndt/screen-fm-94-5-stereo.png)

_Munich, 3 December 2026, 08:09. The radio is tuned to Rock Antenne Bayern. [Compare the earlier readings](./signal.md#usb-cable)._

| Look here  | What you can tell                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Top left   | `TUNE FREQ` means the knob moves the dial. `VOL 20` is the audio level. The [plot](./signal.md#plotter) underneath shows the last minute. |
| Top centre | `PI D319` is the RDS programme identifier. AF refers to alternative frequencies. `Rock` is the programme type.                            |
| Top right  | Time and battery. Red time can indicate a Sunday or holiday.                                                                              |
| Centre     | 94.5 MHz. RDS supplies the short name `ROCKANBY` and the RadioText, here a song title.                                                    |
| Right      | `SIGNAL:52/29` means 52 dBµV strength and 29 dB signal-to-noise ratio. [Read the bars](./signal.md#bars).                                 |
| Bottom     | The red needle marks the tuned frequency on the scale.                                                                                    |

![ATS Mini in Info mode on FM 104.2 MHz: large clock 11:21, station name ANTENNE with RadioText below it, signal plot and TUNE E50 at the left, a red STEREO box, the date 15.06.25 in red at the top right and a scale from 103 to 106 MHz with a red pointer](./img/miniV3.png)

_After an RDS date arrives and the knob sits idle, the clock can fill the centre. Look near the top for the smaller frequency, here 104.2 MHz. Image by H. J. Berndt._

## Stereo, tuning and save indicators {#fm-indicators}

### Stereo blend {#stereo-blend}

![Radio display fragment: 46% STEREO in red, SIGNAL 39/20 bars and a row of AFC arrows with a centre dot](./img/miniV3AFC.png)

_Red indicates a stereo pilot. Here the chip is giving only 46% separation to reduce hiss. The large STEREO label appears from 95%. [Improve stereo reception](./signal.md#fm-stereo). Image by H. J. Berndt._

### Mute one stereo channel {#stereo-channels}

Backlight 48 and 49 each silence one side. Berndt’s [stereo notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#stereo) and [Backlight list](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight) disagree about which is left. Check with headphones at low volume.

### Forced mono {#forced-mono}

For speech with stereo hiss, try Backlight 46 or 47. Look for 0% separation. Return to 40 for normal listening.

### Fine tuning and AFC {#afc}

The arrows beneath the signal bar indicate frequency error. A steady centre dot suggests you’re on the carrier. If an AM scan stops slightly off, select `TUNE FREQ` and adjust slowly towards the centre.

### Save indicator {#save-indicator}

The colon in `SIGNAL:` means the firmware has saved its current state. Saving is delayed to reduce flash writes. This indicator doesn’t confirm a memory slot or a file export. Check with **18 Recall** or on the [USB drive](./quick-start.md#verify).

## Sources {#sources}

[Berndt’s development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu) documents the menu, [holds](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [keypad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#numpad), [manual time](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#time), [large clock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit) and [save indicator](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#status). See [source links by feature](./sources.md#anchors) for individual controls.
