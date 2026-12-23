# Text: RTTY and Morse

The radio can turn two kinds of signal into text on its own screen: **RTTY** (radio teletype, two alternating tones), which the German weather service DWD sends day and night, and **Morse**. Weather charts and amateur pictures are on [Pictures: SSTV and WeFax](./image-decoders.md).

## Does your radio have the hardware? {#hardware}

Decoding needs one connection inside the case: the sound from the amplifier has to reach pin **IO11** of the processor. Without it the radio works normally, but the decoders show nothing.

![Signal chain. The radio chip feeds the amplifier. An audio link, missing on many radios, runs from the amplifier to pin IO11 of the processor and gives text from RTTY and Morse. The amplifier also feeds the loudspeaker; a microphone that you add hears it and feeds pins IO12, 13 and 14, which give SSTV and WeFax pictures.](./img/decoders-signal-chain.svg)

| Your radio                   | Audio link to IO11 | Does it decode text?                  |
| ---------------------------- | ------------------ | ------------------------------------- |
| V1, V2, V3                   | None               | After [soldering a wire](#gpio11)     |
| V4, sold until November 2025 | None               | No                                    |
| V4a, December 2025           | Resistor only      | Not confirmed, [test it](#tone-check) |
| V4b, from January 2026       | Built in           | Yes                                   |

**Which V4 is it?** The screen does not say, and some sellers claim there is no difference. The purchase date is only a hint, and the parts that differ are [inside the case](./troubleshooting.md#revision). The test below answers the question that matters without opening it.

### Test it with a 1 kHz tone {#tone-check}

1. Switch the radio on normally. The [slow processor speed](./hidden-functions.md#backlight) turns the decoders off.
2. In **AM**, tune a strong broadcast station exactly: the dot under **SIGNAL** is green and both arrows beside it are grey.
3. Choose **Mode** and **USB**, then **Step** and **1** (kHz).
4. Turn one step to the left. You hear a steady whistle of about 1000 Hz.
5. Set **VOLUME** to 30 or more, and **Step** to **0.01**, which is 10 Hz.
6. Choose **Decoder**, turn to **Tone/BL** and click. BL stands for backlight.
7. Turn slowly, up to 20 steps to each side. A radio can be almost 200 Hz off.

The backlight follows the tone only while you turn and for 5 seconds after. Turn one step to wake it again.

- **The screen gets brighter on the tone:** the link works. Short flickers are only the screen being redrawn.
- **The brightness never changes:** the link is missing. A V4, or a V4a whose resistor is not enough, behaves like this.

### Add the link to a V1, V2 or V3 {#gpio11}

Solder one wire from pin 8 of the amplifier chip to IO11 of the ESP32-S3. A resistor and a capacitor in this line, as a low-pass filter, make the detection more sensitive.

![The circuit board of an ATS Mini with an orange line from the amplifier chip at the top right to a pin at the top of the ESP32 module](./img/ESP32IO11.png)

_The wire on a V3: amplifier pin 8 to IO11. Image: H. J. Berndt._

::: warning Do not copy this wiring to a V4
There is no official V4 circuit diagram, and the firmware author has only tried V1 and V3. Peter Neufeld describes a fix for the V4: the two speaker pads go to the processor's analogue input through 1 kΩ in series, with 100 nF to ground. That is one builder's report, not tested here. If you do not solder, you lose nothing but the decoders.
:::

## First success: the DWD weather report {#rtty-quickstart}

DWD sends sea weather reports from Pinneberg, near Hamburg, around the clock. Take the radio to a window or outdoors, away from chargers and screens, and run it on battery.

1. Click, choose **Station** and click any name. This sets the band to ALL, shown as **SW**, and the mode to AM.
2. Choose **Mode**, turn to **USB** and click.
3. Choose **ETM**. In USB it does not scan: it loads 35 fixed frequencies. The box reads **TUNE E01**, DWD on long wave.
4. Turn right through E02, E03 and E04, the shortwave frequencies. Stay on the one with the clearest fast warble.
5. Set **VOLUME** between 37 and 47. The decoder listens to the amplifier, so the volume matters.
6. Choose **Decoder** and turn to **RTTY**: the decoder starts at once. Click, and the box at the top right reads **LOCKED**.
7. Turn slowly. Each step is now 10 Hz. Close to the right spot the backlight flickers in time with the tones, and the yellow text becomes readable. It stops flickering 5 seconds after the last turn; the decoding goes on.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/station.png', alt: 'The Station list. The highlighted name is Pinneberg, with 147 kHz above the list.', do: 'Station, any name, click', text: 'Band ALL, mode AM. Pinneberg is in this list too.' },
    { src: '/receivers/ats-mini-berndt/screens/ssb-etm.png', alt: 'USB on 146.220 kHz with the name Pinneberg. The status box reads TUNE E01. An orange line says that the SSB presets were copied.', do: 'Mode USB, then ETM', text: 'The first fixed frequency: DWD on long wave.' },
    { src: '/receivers/ats-mini-berndt/screens/decoder-rtty.png', alt: 'The Decoder list with RTTY highlighted. The heading reads RTTY, the frequency 4581.850 kHz, the box at the top right still USB.', do: 'Decoder, turn to RTTY', text: 'The decoder already runs. The box still reads USB: one click turns it into LOCKED.' },
  ]"
/>

![An ATS Mini in a hand. The box at the top right reads LOCKED, the frequency is 7644.850 kHz, the station name is Pinneberg, and a line of yellow decoded text ends in RYRYRYRY](./img/minV3.ry.png)

_This is what it looks like when it works: DWD on 7646 kHz, received indoors with a 76 cm rod. Image: H. J. Berndt._

`RYRYRY` between the messages is a test loop. If it is clean, you are tuned correctly. Groups of five figures are coded station reports, not errors.

Click to leave the decoder. [**Store**](./controls.md#store-recall) keeps the fine-tuned frequency and USB in a memory. Turn to a free slot first: the click replaces what is in it.

### If no text appears {#no-text}

- **Random letters:** the decoder shows them even without a signal. Turn on in single 10 Hz steps: the sweet spot is only about 40 Hz wide.
- **The backlight flickers, but the text is nonsense:** check that the mode is USB, and that you chose **RTTY**, not RTTY45 or RTTY75.
- **The text is orange:** the decoder is not locked, and redrawing the screen causes errors. Choose **RTTY** again and click, so that the box reads **LOCKED**.
- **A noisy signal:** raise the volume, then try the [noise threshold](#noise).
- **The backlight never reacts:** do the [1 kHz test](#tone-check).

## Then Morse {#morse}

Start with a slow, steady sender. Amateur Morse is usually harder to read.

| Practice signal            | Mode | What it sends                                         |
| -------------------------- | ---- | ----------------------------------------------------- |
| 9995 kHz (**E21**)         | USB  | Time station RWM: its call, from minutes 09 and 39    |
| 280 to 420 kHz             | AM   | Aviation beacons: two or three letters, over and over |
| 6824 kHz (**E35**), by day | USB  | FAV22, France: five-letter groups                     |

1. Tune the signal and set **VOLUME** to 37 or more.
2. Set **Backlight** to 68 for a text window of several lines.
3. Choose **Decoder**, turn to **Morse** and click: the box reads **LOCKED**.
4. In USB, turn in 10 Hz steps until the backlight flickers in time with the signal and dots and dashes appear at the top right. In AM, just tune the beacon exactly: its pitch does not change when you turn.
5. Wait a few characters. The decoder finds the speed by itself, usually 17 to 32 words per minute, about 7 for a beacon.
6. If letters are missing, hold the knob for a second, let go, and turn up the volume. A click returns to tuning.

![The radio on 365 kHz with LOCKED in the box at the top right. The decoded line repeats the letters LJ](./img/miniV3cw.png)

_The beacon LJ on 365 kHz in AM: the text line repeats its two letters. Image: H. J. Berndt._

Short, rare calls such as the [amateur beacons](./scanning.md#ibp) are read better by a Morse app on a phone held to the loudspeaker.

## Why everything turns around 1000 Hz {#tone-1000}

The decoder does not look at the radio frequency. It listens for one pitch in the loudspeaker sound: 1000 Hz. In USB, tuning up lowers every pitch you hear, so you turn until the **lower** RTTY tone sits on the detector.

![Two rows on one axis of pitch from 700 to 1800 Hz, with a detector band at 1000 Hz. Tuned right: the lower tone lies on the detector and the upper tone 450 Hz above it. Dial 200 Hz too low: both tones lie 200 Hz too high, and turning right moves both down.](./img/decoders-tones.svg)

- **In LSB** it is the other way round: the upper tone has to sit on 1000 Hz.
- **In Morse** there is only one tone. Put that one on 1000 Hz.
- **The dial reads low on purpose.** In USB it shows the published frequency, minus half the distance between the tones, minus 1 kHz. For 7646 kHz that is 7644.775.
- **To see the pitch,** hold a phone with a spectrum app such as Spectroid to the loudspeaker.
- **Backlight 64 + Freeze** moves the detector to 880 Hz, the musical note A, and back. That helps if you tune by ear with an instrument.

## While a decoder runs {#terminal}

**LOCKED** stops all redrawing so that nothing disturbs the decoding. Clock, battery and signal stand still until you leave.

| Knob in LOCKED            | What it does                                             |
| ------------------------- | -------------------------------------------------------- |
| Turn                      | Tunes in 10 Hz steps in USB and LSB, in AM with **Step** |
| Hold for a second, let go | The knob sets the volume; Morse pauses. Click to go back |
| Click                     | Leaves the decoder                                       |

**A bigger text window.** Set **Backlight** before you start the decoder: 66 for small letters, 68 for medium, 70 for large ones in four lines.

![Several lines of a decoded weather report in small letters on the radio's screen](./img/miniV3term1.png)

_The text window with Backlight 66. Image: H. J. Berndt._

**Read or save it later.** The radio keeps whole messages in memory until you switch it off. With Backlight 66, 68 or 70, **Decoder**, **Replay** shows them again. Backlight 66 + Freeze writes them to [`logfile.txt`](./files.md#logfile). The text also goes out over [USB](./remote-control.md).

### Noise threshold {#noise}

It helps when hiss is read as letters. Set **Backlight** to 68, hold the knob and let go at **Freeze**: this switches it on or off. Then start the decoder and set the volume about 10 higher, to 47 or more.

## The Decoder list {#decoder-menu}

| Entry               | What it decodes                                         |
| ------------------- | ------------------------------------------------------- |
| **Off**             | Nothing. Switching to FM does the same                  |
| **Tone/BL**         | No text: the backlight brightens on the detector's tone |
| **RTTY**            | 50 baud: the DWD weather                                |
| **RTTY45**          | 45.45 baud: radio amateurs                              |
| **RTTY75**          | 75 baud: rare                                           |
| **Morse**           | Morse, with automatic speed                             |
| **Replay**          | Shows the stored text again                             |
| **WeFAX**, **SSTV** | [Pictures](./image-decoders.md), with a microphone only |

FT8 (short amateur data bursts, for example on 7074 kHz) and NAVTEX cannot be decoded.

## DWD frequencies and times {#dwd}

All six run 24 hours a day at 50 baud. The preset is what the radio's own list tunes in USB. On older firmware the numbers differ: go by the frequency.

| Frequency (kHz) | Preset (kHz)      | Language | Best from Central Europe        |
| --------------: | ----------------- | -------- | ------------------------------- |
|           147.3 | **E01** 146.220   | German   | Day and night, in a quiet place |
|            4583 | **E02** 4581.850  | English  | Evening and night               |
|            7646 | **E03** 7644.850  | English  | Day                             |
|         10100.8 | **E04** 10099.480 | English  | Day; the strongest of the three |
|           11039 | **E05** 11037.850 | German   | Day                             |
|         14467.3 | **E06** 14465.930 | German   | Around midday                   |

The tones are 450 Hz apart, on 147.3 kHz only 85 Hz. Reports in plain words, in UTC (add one hour in winter, two in summer):

| Report                        | English frequencies                      | German frequencies                       |
| ----------------------------- | ---------------------------------------- | ---------------------------------------- |
| Gale warnings, both languages | Every three hours from 00:00             | The same                                 |
| North Sea and Baltic          | 05:35, 08:35, 11:35, 14:35, 17:35, 20:35 | 06:05, 09:05, 12:05, 15:05, 18:05, 21:05 |

**Also from Pinneberg:** [weather charts](./image-decoders.md#wefax-dwd); a spoken sea weather report in German on 5905 and 6180 kHz in AM, at about 06:00, 12:00, 16:00 and 20:00 UTC; and NAVTEX, text for ships, on 490 kHz (German) and 518 kHz (English), which needs a computer program such as [fldigi](http://www.w1hkj.com/).

## Sources {#sources}

- H. J. Berndt: [development log of the firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2).
- Peter Neufeld: [the V4 revisions compared](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/), [the V3 with a filter in the audio link](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) and [the one-wire weather report](https://peterneufeld.wordpress.com/2025/09/19/the-one-wire-wireless-weather-report/).
- DWD: [broadcasts for shipping](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/_node.html), RTTY and fax schedules of September 2023.
- 1c3d: [in-depth guide to the firmware on a V4](https://1c3d.com/howtos/hjberndt-firmware-ats-mini-v4-indepth-guide). Its claim that every V4 decodes out of the box is wrong for the first V4.
