# Decoders

The text decoders (RTTY and Morse), the terminal display, the tone detector and the FM RDS text and clock. Image decoders (SSTV, WeFax), the I2S spectrum and the TinySA link have their own pages: [Image decoders](./image-decoders.md) and [TinySA](./tinysa.md).

## In short {#short}

**What this is.** Some stations send text as sound. **RTTY** (radio teletype) sends it as two alternating audio tones, one for each of the two states of a bit, at a fixed speed. The German weather service **DWD** sends weather reports for ships this way on long wave and shortwave. The firmware listens to the radio's own audio, turns the tones into letters and prints them on the radio's screen, with no computer or phone. **Morse** (CW) is the same idea with a single tone switched on and off. On FM, the station's **RadioText** is different: it is data inside the FM signal, which the radio chip decodes and the screen shows under the station name.

**What it needs.** RTTY and Morse need the audio signal to reach the ESP32-S3 processor (the radio's main chip), through one of its input pins, **IO11**. That path is not there on every revision. On the V1 to V3 it is a wire; on the V4a and V4b it is a decoding resistor (the part that feeds the audio to that pin), and the processor measures the voltage on the pin with its **ADC** (analogue-to-digital converter). RadioText needs nothing extra (the radio chip decodes RDS; our reading, the devlog lists no hardware for it).

| Revision            | Audio path to the processor                                          | Source                                                                               |
| ------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| V1 to V3            | None from the factory. A wire from pin 8 of the amplifier IC to IO11 | [devlog #gpio11](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#gpio11) |
| V4                  | None. The speaker signal reaches pads, but nothing is connected      | Neufeld's table (all crosses) and V4 text                                            |
| V4a (December 2025) | A decoding resistor, no capacitor. Whether it decodes is not stated  | Neufeld's table                                                                      |
| V4b (January 2026)  | Resistor and capacitor: IO11 connected at the factory                | Neufeld's table and June 2026 post                                                   |

![Signal chain for decoding: antenna, SI4732 radio chip, audio amplifier, an audio link that differs by revision, the ESP32-S3 tone detector on IO11, and the text on the screen. A list below gives the link for V1 to V3, V4, V4a and V4b.](./img/decoders-signal-chain.svg)

_The decoder only sees what arrives on IO11. Everything left of the audio link is the normal radio. Illustration._

- **Known.** The firmware author tests on V1 and V3 and makes no statement about V4. Peter Neufeld, who reverse engineered the boards, states that the V1 to V4 radios needed the manual wire and that V4b has it built in ([V4XXL post](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/), [WeFax and SSTV post](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/)). A third-party guide to this firmware (1c3d, see [Sources](./sources.md#primary)) says V4 and V4b both decode out of the box; for V4 that contradicts Neufeld's table.
- **Not known.** Which revision your V4 is ([check it on your radio](./check-on-your-radio.md#check-revision)): Neufeld notes that sellers claim there is no difference between the three, and his table identifies them only by parts on the board. Whether a V4a with only the resistor decodes. Whether the decoder works on your unit: nothing was measured on it ([the 1 kHz check](./check-on-your-radio.md#check-tone)).
- **If your V4 has no audio path.** The radio works as usual and everything except the decoders is unaffected. Neufeld describes his own fix for the V4 in the V4XXL post: the two speaker-output pads go to the ESP32 ADC through 1 kΩ in series and 100 nF to ground. That is one third-party source, not tested here, and there is no official V4 schematic. Do not open the case on the strength of this page.
- **The image decoders** (SSTV, WeFax) need a second modification, a microphone, on every revision: see [Image decoders](./image-decoders.md#short).

**Shortest path to a first success** (the page's own steps, in [RTTY: a first decode](#rtty-quickstart)):

1. Check that the audio path exists. Do the [1 kHz check](#tone-check): with a strong 1 kHz tone at volume 30 or more, the backlight should react in Decoder, Tune/BL. If it never does, there is probably no audio link (our inference).
2. Click for the menu. Station: pick any station. Mode: USB. ETM: click. The first entry, E01, is DWD on long wave at 146.220 kHz. Turn right for more DWD frequencies.
3. Set the volume to about 37 to 47.
4. Decoder, Tune/BL: the backlight blinks in time with the tone. If it does not, change the frequency in 10 Hz steps until it does ([the 1000 Hz tone](#tone-1000)).
5. Decoder, RTTY: text builds up. Click RTTY again: the display shows LOCKED and the errors fall.
6. For a larger multi-line text window, set Backlight to 66, 68 or 70 ([terminal](#terminal)). A click leaves LOCKED.

### Terms used on this page {#terms}

| Term           | Meaning                                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| RTTY           | Radio teletype: text sent as two alternating audio tones.                                                                                              |
| Baud           | Signalling speed in elements per second. RTTY runs at 45.45 (radio amateurs), 50 (DWD) or 75 baud.                                                     |
| Shift          | The distance between the two RTTY tones in Hz. DWD uses 450 Hz on shortwave and 85 Hz on 147.3 kHz.                                                    |
| Mark and space | The names of the two tones. The 1c3d guide and Neufeld say to tune the mark onto the detector tone; the devlog says the lower of the two in USB.       |
| CW             | Continuous wave, the radio amateurs' name for Morse code: one tone keyed on and off.                                                                   |
| WPM            | Words per minute, the Morse speed. The decoder works it out by itself.                                                                                 |
| BFO            | Beat frequency oscillator: on this radio the fine pitch shift for SSB signals, set in Hz in the BFO menu.                                              |
| USB, LSB       | Upper and lower sideband, the two ways to receive single-sideband signals. See [radio basics](/guide/radio-basics#modes), which also covers AM and FM. |
| Tone detector  | Software on the processor's second core that checks whether one chosen pitch (1000 Hz or 880 Hz) is present. It is of the Goertzel type.               |
| LOCKED         | A decoder state in which screen updates are switched off so that redraws cannot disturb decoding.                                                      |
| DWD            | Deutscher Wetterdienst, the German weather service. Its Pinneberg site sends RTTY, weather fax and NAVTEX.                                             |
| NAVTEX         | Automatic text warnings and forecasts for ships, on 490 and 518 kHz. It uses a different system from RTTY, which the decoders cannot read.             |
| NDB            | Non-directional beacon: an aviation beacon between 280 and 420 kHz that repeats its call sign in Morse.                                                |
| FT8            | A weak-signal digital mode of radio amateurs, sent in short bursts at fixed times in each minute. The firmware does not decode it.                     |
| RDS            | Radio Data System: a slow data stream inside FM stations with the station name, the time, a text line and codes.                                       |
| RadioText      | The free text line of RDS, for example artist and title.                                                                                               |
| PI, AF         | Programme identification (a code for the station) and alternative frequencies (other transmitters of the same programme).                              |

## Hardware and build limitations {#hardware}

::: warning Check your hardware before expecting decoding
The firmware is built for shortwave listening. The author tests the RTTY and CW audio path on V1/V3 boards with a plain wire bridge (GPIO11). Without a suitable audio connection the firmware still works as a radio, but it cannot decode. The image decoders and the fast audio FFT need the experimental I2S audio path (an INMP441 microphone in the devlog, see [Image decoders](./image-decoders.md)). Do **not** modify V4 hardware based on V1/V3 wiring assumptions; there is no official V4 schematic, so use V4-specific guidance only (see [In short](#short)). The BLE test build removes the I2S-related features to save RAM. Slow CPU mode disables decoding.
:::

- **Test hardware.** The devlog is a development log, not a manual. The author tests on an [ATS-Mini V1/V3](https://atsmini.github.io/) with the wire bridge, and added a temporary I2S microphone to a V1 for the newer decoders. Defaults are tuned for that setup; other audio paths may need other parameters ([devlog #Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start)).
- **V4.** The author had no V4 and no official schematic when he wrote the devlog, so he makes no statement about V4. The statements about V4, V4a and V4b in this documentation come from Neufeld's table and posts (see [In short](#short)).
- **Checklist.** The older devlog page lists: wire IO11 to pin 8 (or the speaker connection), firmware installed, good antenna, an AM band selected, volume about 35 to 45, a digital signal in USB or LSB with an audible tone, then Decoder Tune/BL and RTTY or Morse. In good conditions the April 2026 notes decode from volume 37 (see [Morse walkthrough](#morse)). This checklist is not in the current devlog text; it is not verified here.

::: info Where the 1c3d guide and the devlog differ

- **V4 hardware:** the 1c3d guide says V4 and V4B decode RTTY and CW out of the box, and that the V1-V3 "one-wire" mod became part of the V4B design. The devlog makes no such statement. Neufeld's table agrees for V4B and contradicts the guide for V4 and V4a, which lack the connection. Neufeld's table wins; the guide's V4 claim is wrong for the original V4.
- **Backlight and terminal size:** the guide says "above 66" gives a 12-line terminal. The devlog assigns 66 = small monospace, 68 = medium proportional, 70 = large proportional with only four lines ([#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term)).
- **Not in the devlog:** the guide's 1 kHz minimum bandwidth (0.5 kHz on mainline), "tune to the mark tone" and the 45.45 baud remark. Neufeld repeats the last two ("tune to the mark and not the neighbouring space frequency", ham radio uses 45.45 baud) and, for Morse, also says to set the bandwidth to 1 kHz, which he notes is actually 1.5 kHz. The devlog says only that RTTY45 decodes "radio amateur teleprinter signals". The devlog's LF DWD reference is 146.220 kHz (the guide rounds to 147 kHz).
- **Confirmed by both:** the I2S microphone requirement for the image decoders, RDS clock sync and the `greyscale`/`inverse` flag files.

:::

### Wire mod and dual-core design {#gpio11}

The firmware also runs without a hardware modification, but it then cannot decode. For the ESP32 to process the tone, an analogue input must be connected to the loudspeaker or amplifier output. A simple wire from pin 8 of the amplifier IC to IO11 (GPIO11) of the ESP32-S3 is needed so the extended firmware can detect the signals. From volume 30 upwards, tones around 1 kHz are then recognised. The author refers to a [V3 build description on xtronic.org](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/) for the board. Neufeld adds that a resistor and a capacitor in this link (a low-pass filter against the high-frequency noise of the class-D amplifier) make the detection more sensitive ([V3XXL post](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/)); on V4b they are part of the board. For the revisions, see [In short](#short).

![Render of the ATS Mini circuit board with an orange line drawn from the amplifier area at the top right to the ESP32 module](./img/ESP32IO11.png)
_Hardware modification with a single wire: pin 8 of the amplifier IC to IO11 of the ESP32-S3. Image: H. J. Berndt._

The ESP32-S3 has two cores. One runs the radio, the display and the knob (a rotary encoder). In the original firmware the second core idles. This firmware uses it for a software tone detector of the Goertzel type. By default the detector reacts to a 1 kHz tone at the amplifier output with the loudspeaker connected. It runs on the second core, independent of the radio core. The author's earlier Arduino projects on his homepage already decoded tones, Morse and RTTY this way. Source: [devlog #gpio11](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#gpio11).

The three I2S lines for the microphone (GPIO12, 13 and 14) are a separate path; see [Image decoders](./image-decoders.md).

## Decoder menu {#decoder-menu}

Menu entry: [devlog #decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder). Both text decoders (RTTY and Morse) also send their text to the serial port.

| Decoder menu | Purpose                                                                                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Off          | Tone detection and decoding inactive                                                                                                                                                                               |
| Tune/BL      | Tone detection on. The backlight gets brighter when the tone frequency is recognised; helps to set BFO/tuning. The screenshot shows the entry as "Tone/BL"; the devlog text uses both spellings for the same entry |
| RTTY         | 50 baud decoder; recognised characters appear as running text (DWD weather)                                                                                                                                        |
| RTTY45       | Decodes radio-amateur teleprinter signals                                                                                                                                                                          |
| RTTY75       | Decodes the rare 75 baud signals                                                                                                                                                                                   |
| Morse        | Built-in CW decoder with automatic speed (WPM) recognition                                                                                                                                                         |
| Replay       | Plays the stored messages in the terminal. The ring buffer holds DWD messages between ZCZC and NNNN, Morse, EiBi hits (AM) and RDS text (FM); it needs Backlight 66, 68 or 70 (see [Scanning](./scanning.md))      |
| SSTV Detect  | I2S image decoder (since July 2026 the entry is called SSTV), see [Image decoders](./image-decoders.md)                                                                                                            |
| WeFAX        | I2S image decoder, see [Image decoders](./image-decoders.md)                                                                                                                                                       |

SSTV Detect and WeFAX need firmware version 4 and the extended hardware. The author found that matching smartphone Morse software works better than the built-in decoder on sporadic CW such as beacon callsigns (see the IBP section in [Scanning](./scanning.md)).

## RTTY: a first decode {#rtty-quickstart}

RTTY and CW decoding exist from firmware version 2. In western Europe the DWD signal on long wave is audible in daylight with a 76 cm rod antenna if you stand near a window or outdoors. Depending on conditions, 4582 kHz and 10100 kHz on shortwave can also be heard.

Starting with the radio on FM, these steps lead quickly to a result (the audio path must exist, see [In short](#short)):

1. Menu Station: pick any station.
2. Menu Mode: switch to USB or LSB.
3. Menu ETM: load the preset SSB stations.
4. Menu Decoder, entry Tune/BL: the backlight blinks in time with the tone. The author says this is the step that is easy to miss.
5. Menu Decoder, entry RTTY: the text builds up on screen.
6. Press at the RTTY entry again: the display shows LOCKED and decoding errors decrease.

Use Store to save this frequency (with its decimal places) and mode USB. Switching to FM turns the decoder off.

![ATS Mini V3 in a hand showing the Decoder menu (Off, Tone/BL, RTTY, RTTY45, RTTY75) with RTTY selected, a decoded DWD Pinneberg broadcast on 7644.850 kHz and the LOCKED indicator](./img/minV3.ry.png)
_A successful DWD RTTY decode on a V3. The scale carries the labels 4583, 7646 and 10100.8 kHz. Image: H. J. Berndt._

First success: on 20.05.2025, with a plain 76 cm telescopic antenna on the SMA socket, the indoor signal on 7646 kHz USB was decoded without errors at the time shown on screen. The receiver was a V3 with a modified, high-impedance (hi-Z) input stage.

![RTTY from DWD Pinneberg on 10100 kHz USB: the station name and yellow scrolling text of a sea weather report](./img/RTTY.png)
_RTTY from DWD Pinneberg on 10100 kHz, USB, BFO +0460, volume 47, with the decoded text running in yellow below the name (Info mode). At 50 baud the text is easy to follow. Image: H. J. Berndt (older devlog version)._

Source: [devlog #rtty](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty).

### DWD frequencies and the preset list {#dwd}

The DWD (German weather service) sends public weather RTTY from Pinneberg in two programmes, each on three frequencies: programme 1 (mostly English) on 4583, 7646 and 10100.8 kHz, programme 2 (mostly German) on 147.3, 11039 and 14467.3 kHz, all at 50 baud. [Everything Pinneberg sends](#pinneberg) below lists all frequencies, including fax, NAVTEX and voice.

- **Long wave:** the firmware tunes down to 146.220 kHz (ETM SSB entry E01). Find it by hand in band MW1. In USB the RTTY signal is usually loud and clear, but remove every noise source near a long antenna.
- **Shortwave:** the devlog names 4582 and 10100 kHz as audible; the scale in the author's screenshot carries 4583, 7646 and 10100.8 kHz. The devlog mixes 4582/4583 and 10100/10100.8. The author's own settings use offset tuning points such as 4581.820 kHz (the "next DWD frequency" in his macro) and 7644.850 kHz (as displayed in the screenshot), tuned slightly below the nominal carrier so the audio tone lands near the detector frequency. The offset can differ per radio. Station labels in a typical directory include 4582, 7645 and 10100 kHz; treat all of these as starting points.
- **Preset order.** With firmware that has the preset SSB list: from FM, click for the menu, click TUNE and turn left to M64 (a local FM station the author stored for date and time), choose Station and click into the ALL range (SWRadioGold), choose Mode and click USB (SSB is loaded), then ETM and click to activate the presets. The first entry is Pinneberg on 146.220 kHz in USB, audible depending on conditions. Turning right gives more DWD frequencies, which let you judge propagation by ear. More SSB stations follow, then several FT8 frequencies spread across the band, normally active 24/7. On the author's unit the frequencies usually sit so the 1 kHz tone decodes immediately.
- **One-button start over serial or BLE:** a macro in the terminal app can run the whole sequence; see [Remote control](./remote-control.md).

### Everything Pinneberg sends {#pinneberg}

The DWD site in Pinneberg, about 20 km northwest of Hamburg and about 600 km from southern Bavaria, sends weather for shipping around the clock. Frequencies and times are from the DWD schedules of September 2023; times are UTC (add one hour in winter, two in summer).

| kHz                                         | What                                                                                  | On this radio                                                                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4583 (DDK2), 7646 (DDH7), 10100.8 (DDK9)    | RTTY programme 1, mostly English, 50 baud, 450 Hz shift, 24 h                         | Decoder RTTY                                                                                                                                               |
| 147.3 (DDH47), 11039 (DDH9), 14467.3 (DDH8) | RTTY programme 2, mostly German, 50 baud (85 Hz shift on 147.3), 24 h                 | Decoder RTTY                                                                                                                                               |
| 3855 (DDH3), 7880 (DDK3), 13882.5 (DDK6)    | Weather fax, 120 rpm, IOC 576, same charts on all three                               | Decoder WeFAX with the I2S microphone, or a phone app ([Image decoders](./image-decoders.md#wefax))                                                        |
| 490 (L, German), 518 (S, English)           | NAVTEX (automatic text for ships): gale and nautical warnings, forecasts, ice reports | Audible in USB, not decodable: NAVTEX is SITOR-B at 100 baud, outside the 45/50/75 baud decoders. Use a PC program such as [fldigi](http://www.w1hkj.com/) |
| 5905, 6180                                  | Spoken sea weather report in German, AM, "technical test"                             | Listen in AM ([Band notes](./band-notes.md#scan-2024))                                                                                                     |

- **RTTY content.** Gale warnings (`WODL45`) every three hours on the hour; North Sea and Baltic reports with a 12 h forecast and outlook (`FQEN70` in English, `FQEN50` in German) several times a day, for example 17:35 and 20:35 on programme 1; five-day forecasts for the Baltic, North Sea, Mediterranean and eastern Atlantic; navigational warnings at 05:15 and 17:15. Coded SYNOP, SHIP and BUOY reports are five-figure number groups: they decode, but use the plain-text reports and the `RYRY` loops to judge your tuning.
- **Fax charts.** Chart times, signal format and dial settings are in [DWD weather fax](./image-decoders.md#wefax-dwd).
- **NAVTEX times.** 490 kHz: Baltic 01:50, 09:50, 17:50, North Sea 05:50, 13:50, 21:50. 518 kHz: 03:00, 07:00, 11:00, 15:00, 19:00, 23:00. The stated range is about 300 nautical miles (550 km), so Bavaria is at the edge.
- **Voice times.** North Sea, Baltic and German coasts 06:00-06:30, 12:00-12:30, 20:00-20:15; Mediterranean 16:00-16:30 and 20:15-20:30. The recording repeats throughout the slot.
- **Starting points for the dial (our arithmetic).** In USB: nominal minus half the shift minus 1 kHz, so the lower tone lands on the 1000 Hz detector. That gives 4581.775, 7644.775 and 10099.575 kHz (the author uses 4581.820 and 7644.850), and 146.2575 kHz on long wave (preset 146.220). Fine-tune in 10 Hz steps.
- **Not on air.** Wikipedia also lists 11638 and 15988 kHz. They are not in the DWD schedules; EiBi lists them as transmissions for the research vessel Polarstern, sent only when needed.

More: [DWD radio broadcast](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/_node.html) with the RTTY schedules for [programme 1](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_rtty_1_092023.pdf?__blob=publicationFile), [programme 2](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_rtty_2_092023.pdf?__blob=publicationFile) (PDF); [DWD NAVTEX](https://www.dwd.de/DE/fachnutzer/schifffahrt/funkausstrahlung/navtex/_node.html) and [Seewetter aktuell](https://www.dwd.de/DE/fachnutzer/schifffahrt/seewetter/seewetter_node.html) (German); [Sendeanlage Pinneberg](https://de.wikipedia.org/wiki/Sendeanlage_Pinneberg) (German Wikipedia, site and full frequency table); [The one-wire wireless weather report](https://peterneufeld.wordpress.com/2025/09/19/the-one-wire-wireless-weather-report/) (DWD RTTY on an ATS Mini with this firmware, 2025).

### Worked example: DWD RTTY on long wave {#dwd-longwave-example}

The [1c3d guide](https://1c3d.com/howtos/hjberndt-firmware-ats-mini-v4-indepth-guide) suggests the DWD long-wave broadcast from Pinneberg as a low-stakes first test of the decoder. Its recipe, with the devlog's figures alongside:

1. **Tune to the long-wave signal in USB, starting slightly below it.** The guide says "147 kHz"; the devlog's preset is **146.220 kHz USB** (ETM SSB entry E01, or by hand in band MW1). The preset sits below the nominal frequency so the audio tone lands near the decoder's detector tone (see [Setting the 1000 Hz detector tone](#tone-1000)).
2. **Switch on the multi-line terminal.** The guide says to set Backlight "above 66" for a larger 12-line terminal. The devlog lists three fixed values instead: 66, 68 and 70, each with its own font, and only four large lines at 70 (see [the font table](#terminal)). Use those values.
3. **Tune upward slowly in 10 Hz steps** until the screen changes from random characters to readable text. Menu Decoder, Tune/BL makes the backlight blink in time with the tone and helps here.
4. **Fine-tune within about ±20 Hz** of that point for the cleanest copy, then select RTTY and click again for LOCKED.

You don't need to dial it in each time. The built-in SSB preset list starts with Pinneberg long wave: Mode USB, then ETM, and the first entry is E01 at 146.220 kHz. The guide calls it "ETM01" or a "PINNEBERG" preset. Save your own fine-tuned point with Store.

Other tips from the same guide, not stated in the devlog:

- Watch for repeating "RYRY" test loops. R and Y have the most distinctive bit patterns, so a clean RYRY confirms you are tuned correctly before real traffic starts. The devlog's display does show when RYRY loops are running (see [LOCKED and terminal display](#terminal)).
- DWD sends at 50 baud, the firmware default (menu RTTY). Amateur RTTY usually runs at 45.45 baud; use RTTY45 for it.
- When hunting a signal in a crowded band, set step and bandwidth to their minimum. The guide gives the minimum bandwidth as 1 kHz, against 0.5 kHz on the mainline ats-mini firmware.
- CW copy depends on the sender's timing and a strong, clean signal. CW and RTTY use the same tone detector.
- Use ETM around sunrise and sunset (greyline) to see which stations appear as conditions change.

Long-wave reception needs a quiet location. The devlog stresses removing every noise source near a long antenna.

## LOCKED and terminal display {#terminal}

When you finish the decoder selection (for example RTTY) with a click, the mode window shows LOCKED. Screen updates are then switched off so a random redraw cannot interrupt decoding. In normal mode the decoded text sometimes turns orange. That marks a screen update and may cause decoding errors. In LOCKED the screen is frozen except for the running text: battery, clock, timer and signal strength are not updated. A click of the knob lifts the lock. The top right shows whether RYRY test loops are running and whether a message is being decoded and recorded.

With a suitable [Backlight](./controls.md#backlight) value the text appears in terminal mode. At Backlight 66, 68 and 70 a multi-line terminal shows incoming RTTY and Morse while LOCKED. It reuses the three fonts already in the firmware; only the smallest has equal character spacing.

| Backlight | Terminal font                          |
| --------: | -------------------------------------- |
|        66 | Smallest, monospace                    |
|        68 | Medium, proportional                   |
|        70 | Largest, proportional, only four lines |

At 70 the large font lets you read the longer weather forecasts from some distance. Backlight 66 + Freeze also creates `logfile.txt`; see [Files](./files.md) and [Scanning](./scanning.md).

![Scrolling terminal on the ATS Mini screen in the smallest monospace font, showing lines of a decoded weather report](./img/miniV3term1.png)
_Scrolling terminal with the smallest monospace font. Image: H. J. Berndt._

Caveat from the author: the display has no hardware support for landscape orientation, so this scrolling probably reaches its time limits when tone detection and decoding must run error-free at the same time. The extra scrolling text may disappear in a future version; for now it is a kind of time reserve. Sources: [#rtty](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term).

## Setting the 1000 Hz detector tone {#tone-1000}

The audio coming out of the loudspeaker is what the detector listens to. In USB the lower of the two RTTY tones must be 1000 Hz so the built-in detector can evaluate it. Change the frequency in Decoder, Tune/BL until the backlight flickers in sync with the signal. If that does not work, analyse the loudspeaker tone with a smartphone; for Android the author names [Spectroid](https://play.google.com/store/apps/details?id=org.intoorbit.spectrum&hl=de). Backlight 64 + Freeze switches the detector between 1000 Hz and 880 Hz (the second tone is for people with perfect pitch; you can tune it with a guitar or piano).

![Audio pitch axis from 0 to 2000 Hz in two panels. USB: the lower RTTY tone sits on the 1000 Hz detector line and the higher tone 450 Hz above it. LSB: the higher tone sits on the 1000 Hz line and the other tone 450 Hz below it.](./img/decoders-tones.svg)

_The detector listens at 1000 Hz (or 880 Hz). In USB put the lower tone there; in LSB the higher one. Both are the same transmitted tone, which is our inference from the devlog's two statements. A DWD signal with 450 Hz shift is the example. Illustration._

![Phone spectrum plot of an RTTY audio signal with the lower peak marked at 1008 Hz and about -56 dB](./img/miniV3spec.png)
_Audio spectrum of the RTTY signal, tuned so the lower peak sits at about 1000 Hz (marker 1008 Hz) in USB. Image: H. J. Berndt._

In LSB the right-hand peak must be at 1000 Hz (+/- 20 Hz). Morse signals can be levelled the same way. The author calls it "a feature or a bug" that a mini radio is now and then about 180 Hz off. Do not confuse the detector's audio tone with the RTTY frequency shift.

### Checking 1 kHz without a spectrum analyser {#tone-check}

A strong AM broadcaster serves as frequency reference.

1. Switch the radio on.
2. Use Station to select a broadcast AM station (for example 6160 kHz).
3. Call ETM to find a strong station (for example from China).
4. Tune exactly onto a strong AM station (for example 17490 kHz) so that neither of the two arrows is green.
5. Switch to USB via Mode. The speech should sound roughly like AM, but it is only the upper sideband next to the carrier.
6. If needed, select BFO, adjust slightly, then leave BFO.
7. Turn the knob one step (-1 kHz) to the left, for example to 17489.000 kHz.
8. A strong 1000 Hz tone is audible.
9. Use Decoder, Tune/BL to check that the backlight stays mostly bright. It is not LOCKED, so it still flickers now and then from screen redraws.
10. Adjust with BFO again if necessary.

The method also reveals the individual deviation of your receiver. In theory 17489.000 kHz with BFO -1000 gives exactly 1 kHz. Tune/BL then shows the decoder's own deviation: the decoder reads the ESP's ADC and also deviates now and then. If internal rounding leaves the last decimal of the frequency not 0, opening the USB waterfall forces BFO = 0000 once you leave the waterfall. A phone spectrum app can substitute for all of this.

## Morse (CW) walkthrough {#morse}

Practice sources and results from the author:

- Morse on the amateur bands is usually hard to decode, even with good propagation.
- NDB beacons between 280 and 420 kHz in AM send regular Morse. On 29.06.2025 the beacon NDB LJ was read almost without errors in AM.
- 9995 kHz USB is a practice tone source: the time-signal station RWM sends several patterns, including its own call in Morse. From minutes :09 and :39 it sends "RWM RWM RWM..." for 55 seconds.
- By day, 6825 kHz USB (FAV22) usually gave a reliable CW signal with encrypted five-character groups. Occasionally it sent French military history data in plain text.

![ATS Mini screen decoding Morse from NDB LJ with LOCKED shown, date 29.06.2025 and the Decoder menu open](./img/miniV3cw.png)
_Morse from the beacon NDB LJ, decoded in LOCKED on 29.06.2025. Image: H. J. Berndt._

![The radio screen showing Morse on 7024 kHz USB with decoded text in yellow](./img/MORSE.png)
_The Morse decoder on 7024 kHz USB (BFO -0480, bandwidth 2.2, volume 41) reading amateur CW. Image: H. J. Berndt (older devlog version)._

### April 2026 decoder update {#decoder2}

After almost a year of the custom firmware, the tone detector and especially the Morse decoder were changed in handling and noise level (Backlight 68). Tuning is much simpler, so the Decoder menu entry Tune/BL is rarely needed. You can "turn into" the signal in 10 Hz steps until the matching decoder starts, and adjust volume directly. Several stubborn bugs were fixed too. The second detector tone is A' = 880 Hz (Backlight 64, see above). Source: [devlog #decoder2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2).

![A small clip-on guitar tuner with a row of coloured LEDs](./img/miniv3A.jpg)
_The author's illustration for the second detector tone: tuning aids such as a guitar tuner. Image: H. J. Berndt._

| Feature                                                                                                   | What it does                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instant Tuning ([#decoder2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2))        | In LOCKED the decoder can only be left with a click. Rotating changes the frequency in 10 Hz steps so you can tune the signal onto the detector frequency (1000 or 880 Hz). The backlight shows whether a tone was found. When tuning is right, the detected dots and dashes also appear at the top right. After 5 s without turning the knob the backlight stays steady. |
| Instant Level ([#instantlevel](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#instantlevel)) | In LOCKED or terminal mode a long press adjusts the volume without leaving the mode. A colour bar at the top shows the knob now changes the volume. A click returns to Instant Tuning. The CW decoder is paused while you change the volume, until the click.                                                                                                             |
| Advanced Noise Level ([#noise](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#noise))        | A second, higher noise threshold. At Backlight 68, long press Freeze switches it on or off. It usually needs about ten volume steps more (37 to 47) to detect signals more clearly.                                                                                                                                                                                       |

### Short procedure {#morse-procedure}

1. Assess by ear. Noise: soft hiss or hard crackle, occupied neighbouring channels? Signal: clear and strong, or fluctuating and quiet? Sender: continuous or repeated character sequences?
2. In good conditions you can decode from volume 37. Set Backlight 68 so the text appears in the terminal in medium font.
3. With a continuous signal, start the decoder at once without pre-tuning: Menu, Decoder, Morse. One more click turns on LOCKED/terminal mode.
4. Instant Tuning: turn the knob to match the signal's frequency until the decoder starts and the yellow text moves. At the top right compare the audio with the detected dash-dot sequences. Fine-tune if needed so the tone sits at the sweet spot in the middle.
5. Instant Level: set the volume with a long press. The colour bar shows that volume mode is active. A click returns to tuning.
6. Noise Level: if volume alone fails, at Backlight 68 use long press Freeze to turn the noise threshold on, then set the volume again. On an ATS V3 the value is usually about 10 higher, so volume 47 and up. A louder signal gives the software more room to separate wanted signal from interference.
7. Tune until the screen flickers in time with the signal. Wait while characters arrive until the automatic speed (WPM) settles, usually at 17 to 32 (for NDBs around 7). The flicker ends when the knob has been untouched for five seconds.
8. Messages should now run in plain text or in ham slang and can be read along.

## Amateur radio {#amateur}

- **Voice:** for European evening amateur voice, try public amateur activity around 3650-3750 kHz LSB and 7100-7200 kHz LSB. Use modest bandwidth and fine steps. These are search ranges, not scheduled stations.
- **CW and RTTY:** use the Morse and RTTY45 decoders on suitable public amateur signals; automatic text may be imperfect, particularly for short or weak bursts (see the [Morse walkthrough](#morse)).
- **FT8:** signals at 3573 or 7074 kHz USB can be heard and identified by their audio pattern. A frequency label or a waterfall does not mean this firmware decodes FT8/FT4; the devlog distinguishes the spectrum display from an FT4 decoder. The signal plotter's second-hand line helps to time FT8 (see [Scanning](./scanning.md)).
- **SSTV and WeFax** (for example SSTV on 14230 kHz USB): see [Image decoders](./image-decoders.md).
- **International Beacon Project (IBP):** the firmware can use UTC to indicate the scheduled beacon on 14100, 18110, 21150, 24930 or 28200 kHz. It is a schedule-based prediction of the beacon identity, not proof that the signal was received. [Sync the clock](./files.md#clock) first; details in [Scanning](./scanning.md).
- **SSB tuning:** step sizes and BFO are in [Controls](./controls.md).

## I2S spectrum and TinySA {#i2s}

The I2S peak/waterfall display, the INMP441 microphone and the TinySA UART link are covered in [Image decoders](./image-decoders.md) and [TinySA](./tinysa.md).

## FM: RadioText and large clock {#fm-details}

These come from the RDS (Radio Data System) data of an FM station: a slow data stream with the station name, the time, a text line and codes. Stereo blend, mono, AFC and the save indicator are described in [Controls](./controls.md).

- **RadioText:** the RDS RadioText appears under the station name in one, two or even three centred lines. The screen shows the data as it arrives. The same text is available on the serial port, where it is additionally filtered, so there are usually fewer text errors. Umlauts are handled ([#radiotext](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#radiotext)). The author's first goal for this was RadioText with correct umlauts, shown on Friday 13 June 2025.
- **Large clock in FM:** the time synchronises over RDS at the full minute. This sets the internal ESP clock, which keeps running without RDS. When the time is taken over, the RDS date is received and shown as well. While the date is shown and the knob is idle, the 7-segment display shows the current time instead of the frequency. PI and AF (programme identification, a code for the station, and alternative frequencies of the same programme) disappear, and the frequency appears as a number at the top left ([#zeit](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit)).

## Sources {#sources}

- Devlog of H. J. Berndt, sections cited above: [#gpio11](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#gpio11), [#rtty](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term), [#noise](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#noise), [#decoder2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [#instantlevel](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#instantlevel), [#radiotext](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#radiotext) and [#zeit](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit).
- Peter Neufeld on the hardware revisions: [V4XXL](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/), [V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) and [WeFax and SSTV](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/).
- [1c3d in-depth guide](https://1c3d.com/howtos/hjberndt-firmware-ats-mini-v4-indepth-guide) (third party; its V4 claim is contradicted above) and the [V3 build description](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/).
- DWD broadcast schedules for shipping, linked in the DWD sections.
- Other pages: [Image decoders](./image-decoders.md), [TinySA](./tinysa.md), [Controls](./controls.md) and [Check it on your radio](./check-on-your-radio.md).
