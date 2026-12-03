# Image decoders: SSTV, WeFax and I2S

This page covers the picture decoders of the firmware (SSTV and WeFax), the I2S spectrum and waterfall, and the INMP441 microphone, with what each needs in hardware.

## In short {#short}

**What this is.** **SSTV** (slow-scan television) is how radio amateurs send still colour pictures: the picture is turned into a long series of audio tones, line by line, and the receiver turns the tones back into lines. **WeatherFax** (WeFax) does the same for grey weather charts, which the German weather service **DWD** sends on shortwave. The firmware can decode both on the radio itself and draw them on its 320x170 display, with no PC, phone or tablet. A third feature, the audio spectrum and waterfall, draws which pitches are in the sound.

The devlog calls the work experimental. It was developed mostly on a modified ATS Mini **V1**, and the devlog gives no V4 wiring. See the [overview](./index.md) for the V4 warning before you open a V4.

**What it needs.** Not the GPIO11 wire of the [text decoders](./decoders.md#short), but a small digital microphone (INMP441) wired to the processor over **I2S** (a three-wire digital audio link between chips). It hears the radio's loudspeaker, or the speaker of a second radio or a phone.

| Revision     | Microphone from the factory | What is documented                                                                                                                                                                                                                                                                           |
| ------------ | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V1           | No                          | The devlog: wiring table and tests on a V1 ([below](#i2s))                                                                                                                                                                                                                                   |
| V3           | No                          | Devlog statements are for V1; Neufeld says his V4 fitting also suits a V3                                                                                                                                                                                                                    |
| V4, V4a, V4b | No                          | Neufeld, July 2026: placement and wiring for a V4 ([below](#i2s-v4)). His posts give one modification for "V4 to V4B" and do not say that the wiring differs between V4, V4a and V4b; a difference is not stated. One third-party source, not tested here. There is no official V4 schematic |

So **your V4 needs a modification for SSTV, WeFax and the spectrum**, on any revision. Without it, the radio works as usual and these three features are not available. Nothing was measured on your unit. The one picture route that needs no modification is WeFax with a phone ([below](#wefax-phone)).

![Signal chain for pictures: the SI4732 chip and amplifier feed the loudspeaker, a microphone with a converter hears it through the air, and three I2S wires carry the digital audio to the ESP32-S3, which draws the picture. A second radio, phone or tablet can play into the microphone instead.](./img/image-decoders-signal-chain.svg)

_The microphone replaces the wire of the text decoders: sound goes out of a speaker and back in through the microphone. That is why a muted radio can decode a second radio. Illustration._

**Shortest path to a first picture.**

- Without modifying the radio: [WeFax with a phone or tablet](#wefax-phone). Tune a DWD fax frequency in USB ([times](#wefax-dwd)), let the HF WeatherFax app listen, or connect it through a TRRS splitter. On V4 and V4a a plug in the headphone socket is part of the antenna path; see [Signal and noise](./signal.md#antenna).
- With the microphone fitted: [Quickest route to SSTV](#sstv-quick) (seven steps, best at weekends) or [Quickest route to a weather picture](#wefax-quick). With no live signal, play the [practice recordings](#sstv-practice) from a phone held near the radio.

### Terms used on this page {#terms}

| Term                | Meaning                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| SSTV                | Slow-scan television: still pictures as audio tones, mostly sent by radio amateurs.                                               |
| Martin, Scottie     | Families of SSTV formats ("modes"), with numbers for the variants. Each mode has its own timing and colour order.                 |
| WeFax, rpm          | Weather facsimile. 120 rpm means 120 lines per minute.                                                                            |
| IOC 576             | The fax's index of cooperation, a number that fixes the picture width relative to its height.                                     |
| I2S                 | A three-wire digital audio link between chips: clock (SCK), word select (WS) and data (SD).                                       |
| INMP441             | A tiny digital microphone module: microphone and analogue-to-digital converter in one, delivering I2S.                            |
| Spectrum, waterfall | A spectrum shows how strong each pitch is. A waterfall is a spectrum over time: pitch across, time down, brightness for strength. |
| USB, LSB, AM, FM    | Reception modes. See [radio basics](/learn/radio-basics#modes).                                                                   |
| FT4, FT8            | Weak-signal digital modes of radio amateurs, in short bursts at fixed times. The firmware displays them but does not decode them. |
| Sigidwiki           | A public reference of pictures and sound samples of radio signals, for identifying an unknown one.                                |
| DWD, ETM            | The German weather service (Pinneberg site). ETM is the radio's preset and scan list; see [Controls](./controls.md).              |

::: warning Experimental and hardware dependent
Without the I2S microphone the radio works as usual, but SSTV, WeFax and the audio spectrum display are not available. The devlog lists them as firmware "version 4" features that need the extended hardware (do not confuse this with ATS Mini V4 hardware). The BLE test build has no I2S at all. The author states that WeFax via web SDR does not give stable pictures ([devlog #wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax)).
:::

![Radio screen with the Decoder menu listing Martin 1, Martin 2, WeFAX, Off and Tone/BL, tuned to 7878 kHz with the station name Pinneberg](./img/miniv3faxmenu.jpg)

_Decoder menu of the June 2026 layout (separate Martin entries) with the Pinneberg WeFax frequency on the display. Image: H. J. Berndt._

![Black radio case with a rod antenna, showing a grey satellite weather picture on its screen](./img/miniv3faxant.jpg)

_A satellite weather picture from Boston, received through the rod antenna and drawn on the radio's screen. Image: H. J. Berndt._

## SSTV: colour pictures {#sstv}

Radio amateurs send still pictures by SSTV, mostly on **14230 kHz in USB**, and especially at weekends. The pictures are usually 320x256 pixels. The screen shows 170 lines. After line 170 the picture is shifted so that the last 85 lines can be received. Source: [devlog #sstv](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv).

![Radio screen showing a decoded orange flower picture, labelled Martin 1](./img/miniv3_sstvr.jpg)

_A colour picture decoded in Martin 1. The author finds Martin 1 and Scottie 1 surprisingly sharp on the tiny screen. Image: H. J. Berndt._

### Supported modes {#sstv-modes}

| Mode                                                                           | Result                                                                  |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Martin 1, Martin 2, Scottie 1, Scottie 2                                       | Decoded in colour, full screen                                          |
| Scottie DX, Robot 36 (colour), Robot 72 (colour), PD 50/90/120/160/180/240/290 | Recognised only (mode shown)                                            |
| Raw B/W                                                                        | Tones of many unsupported formats turned into a black-and-white picture |

Because of how the audio is evaluated, pictures in other modes are often still half recognisable when decoded as Martin, but with strongly shifted colours or shadows. The author notes known compromises in the faster modes. If the colours distract you, switch the radio to [greyscale](./files.md#flag-files).

### Detect and the Decoder menu {#detect}

Since the July 2026 update ([devlog #detect](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect)) the Decoder menu has a single **SSTV** entry for all SSTV modes. The older June layout (image above) still lists the Martin modes separately.

![Radio on 14230 kHz with the Decoder menu (Replay, WeFAX, SSTV, Off, Tone/BL) on SSTV, the mode label reading SSTV, and the word DETECT in a yellow frame at the top right, marked by a red arrow](./img/miniv4detect.jpg)

_SSTV mode locked: the DETECT frame at top right shows that the automatic mode detection is waiting for a transmission. Image: H. J. Berndt._

- **DETECT** on screen means SSTV mode is active (locked). Only a **long press** leaves it.
- If the microphone hears the start of a transmission cleanly, the radio shows the detected mode. When a decoder for that mode exists, it starts drawing the picture at once.
- Turning the knob steps to the next built-in decoder, so you can change the decoding by hand at any time. The order is Martin 1, Martin 2, Scottie 1, Scottie 2, Detect, Raw B/W.
- After a picture is decoded, Detect is active again.

July 2026 changes in short: automatic format detection, the Raw B/W decoder, Scottie 1 and 2 with good colour decoding, and Martin 2 with improved colour reproduction.

### Quickest route to SSTV {#sstv-quick}

The devlog's seven steps, usually worth trying at weekends:

1. Menu **Stations**, entry **swRadioGold**: switches to band ALL in AM.
2. Menu **Mode**, **USB**: upper sideband.
3. Menu **ETM**, click: loads the preset SSB stations.
4. Turn the knob **12 clicks to the left**: this sets the SSTV preset at **14230 kHz**. A signal tone is audible, and it also works with YouTube or a web SDR.
5. Menu **Volume**: set a clearly audible level.
6. Menu **Decoder**, **SSTV**, click: the detector waits for the start of a transmission.
7. Rotate to switch between the decoders.

The click counts depend on the author's preset list. Check the frequency on the display. Neufeld's June 2026 post lists 11 clicks left and an older "Decoder/Martin 1" entry, so the list and menu have changed since.

### Practice material {#sstv-practice}

Without a live signal, hold the radio near a phone or tablet speaker. The author lists YouTube recordings that decode and suit practice for live use:

- <https://youtu.be/-aU4XdEeMHM>
- <https://youtu.be/XhVAwVRLhIs>
- <https://youtu.be/u9VzqjBd0TU>
- <https://youtu.be/OFlcEfgawKI>

For a whole "SSTV evening", put the radio at the phone's speaker and play all videos of the [SSTV Radio channel](https://www.youtube.com/@SSTVRadio/videos) without picture. No remote control needed, as the author remarks.

## WeFax: grey weather charts {#wefax}

With the I2S extension, weather charts from the German weather service DWD (Pinneberg) or from Northwood (UK) reach the 320x170 screen straight from the air. The decoder shows 120 lines per minute in greyscale, full screen. In USB the frequencies are quick to call through ETM. Source: [devlog #wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax).

![Radio screen showing a grey weather chart with the title SEA SURFACE TEMPERATURES and the callsigns DDH3, DDK6 and DDK3](./img/miniv3faxdwd.jpg)

_A DWD sea-surface-temperature chart drawn directly on the radio's display. Image: H. J. Berndt._

The microphone can also listen to the speaker of a **second radio** that has no hardware modification and so adds no interference. This is how the author made the pictures.

### Decoder states and controls {#wefax-states}

The decoder has three states: **search**, **phasing** and **decoding**.

- In search it waits for the start of a transmission, which sounds like a 300 Hz rattle. In extremely good conditions the decoder starts by itself, then synchronises (phasing) and draws the picture from the detected start.
- Each click of the knob moves to the next state by hand.
- In practice you click **twice** in a row and picture building starts at once.
- While a picture arrives, turning the knob shifts the start of the chart on the screen.
- A **long press** leaves the full-screen WeFax decoder.
- A tone of **2250 Hz** is white. DWD also sends it when idle, so a white page while idle is normal.

### Quickest route to a weather picture {#wefax-quick}

The devlog's route for daytime in central Europe:

1. Menu **Stations**, **swRadioGold**: band ALL in AM.
2. Menu **Mode**, **USB**.
3. Menu **ETM**, click: preset SSB stations.
4. Turn the knob **6 clicks to the right**: sets **Pinneberg WeFax at 3853.200 kHz** with a signal tone.
5. Menu **Volume**: clearly audible level.
6. Menu **Decoder**, **WeFAX**, click: full-screen decoder.
7. Click twice in a row: the sound is decoded into a picture.

If no source is reachable, these YouTube recordings can be decoded: <https://youtu.be/aZU3Wp9451M>, <https://youtu.be/EBw_vSE73Gw>, <https://youtu.be/otP6r4Q9xzM>.

### Frequencies and a discrepancy {#wefax-frequencies}

The author's material gives two different Pinneberg frequencies for the same ETM slot (`TUNE E07`, six clicks right of the first entry, 146.220 kHz):

| Source                                                                              | Frequency    | Context                                                                                                    |
| ----------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------- |
| [Devlog #wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax)  | 3853.200 kHz | "Daytime" route above                                                                                      |
| [WeatherFax subpage](http://www.hjberndt.de/dvb/wfax.html), screenshot `wefax2.jpg` | 7878.200 kHz | Daytime route for the phone method; the devlog menu screenshot also shows 7878 kHz with the name Pinneberg |

Both values fit the DWD fax list. DWD sends the same charts on 3855 (DDH3), 7880 (DDK3) and 13882.5 kHz (DDK6). With white at 2250 Hz in USB the dial sits 1.825 kHz below the nominal frequency, which gives 3853.175 and 7878.175 kHz. So the author's two settings are two of the three DWD fax frequencies, and the ETM slot probably changed between firmware versions. That is our inference; the source does not say. Take the frequency and slot from your own radio's ETM list. See [DWD weather fax](#wefax-dwd) for all three.

The author's material has no DWD Pinneberg transmission schedule; [DWD weather fax](#wefax-dwd) below has one. The page also calls the daytime UK station "Northwich", while the devlog says Northwood. Northwood is the likely intended name.

### DWD weather fax {#wefax-dwd}

DWD sends the same charts at the same times on three frequencies from Pinneberg, near Hamburg (about 600 km from southern Bavaria). Signal: F1C, 120 rpm (matches the decoder's 120 lines per minute), IOC 576, black at −425 Hz and white at +425 Hz around the nominal frequency, 10 kW each. Source: [DWD fax schedule, September 2023](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_fax_092023.pdf?__blob=publicationFile) (PDF).

| Nominal (kHz) | Call sign | Dial in USB (kHz), our arithmetic | Author's preset (kHz) | When it usually works (rule of thumb, ~600 km) |
| ------------: | --------- | --------------------------------: | --------------------: | ---------------------------------------------- |
|          3855 | DDH3      |                          3853.175 |              3853.200 | Evening, night, winter days                    |
|          7880 | DDK3      |                          7878.175 |              7878.200 | Daytime                                        |
|       13882.5 | DDK6      |                         13880.675 |                       | Around midday                                  |

The dial value is nominal + 425 Hz − 2250 Hz, so the white tone lands on the decoder's 2250 Hz. That matches the author's presets within 25 Hz. The "when" column is general shortwave behaviour, not a measurement.

Chart times (UTC; add one hour in winter, two in summer):

| UTC         | Chart                                                                    |
| ----------- | ------------------------------------------------------------------------ |
| 04:30       | Surface analysis, North Atlantic and Europe                              |
| 05:12       | 36 h surface pressure forecast                                           |
| 05:25       | Surface pressure analysis with movement arrows, significant weather, ice |
| 06:51-07:43 | 500 hPa and 850 hPa forecasts, 48 h and 60 h surface pressure            |
| 08:04-08:17 | 84 h and 108 h surface pressure forecasts                                |
| 08:30-09:06 | Wave height and 10 m wind, 24 to 96 h                                    |
| 09:45       | Sea surface temperature, North Sea (the chart in the photo above)        |
| 10:07       | Ice, western Baltic (when the ice situation needs it)                    |
| 10:29       | 48 h wave prediction, North Atlantic                                     |
| 10:50       | Surface analysis                                                         |
| 12:36-13:56 | Repeats of the morning charts                                            |
| 14:25/14:45 | The fax schedule itself, parts 1 and 2                                   |
| 15:08-15:40 | Ice: northwest Atlantic, Baltic, European Arctic                         |
| 16:36       | Surface analysis                                                         |
| 18:00       | Surface pressure analysis with significant weather                       |
| 18:21       | Tropical storms, North Atlantic (in season)                              |
| 18:34-19:00 | 48, 60 and 84 h surface pressure forecasts                               |
| 19:13-19:39 | Wave height and 10 m wind, 24 to 72 h                                    |
| 21:00-21:36 | Ice (northwest Atlantic, Baltic), 48 h wave prediction                   |
| 22:00       | Surface analysis, last chart of the day                                  |

Each chart takes roughly 10 to 20 minutes. The schedule pauses for the spoken sea weather report on 5905 and 6180 kHz (05:55-06:35, 11:55-12:35, 15:55-16:35, 19:55-20:35). For a winter evening in Bavaria, 3855 kHz between 18:00 and 19:40 UTC (19:00 to 20:40 CET) is a good first try. Between charts DWD sends the white idle tone (see [Decoder states](#wefax-states)). Other fax stations worldwide, including Northwood: [NWS Worldwide Marine Radiofacsimile Broadcast Schedules](https://www.weather.gov/media/marine/rfax.pdf) (PDF). DWD's RTTY, NAVTEX and voice broadcasts: [Everything Pinneberg sends](./decoders.md#pinneberg).

### WeFax with a phone or tablet {#wefax-phone}

The [WeatherFax page](http://www.hjberndt.de/dvb/wfax.html) (part of the devlog's WeFax topic) describes a simpler route that needs no I2S microphone and no on-radio decoding. The radio only supplies audio, and an Android phone or tablet decodes, shows and keeps the pictures.

![Part of a black-and-white weather chart with a compass-rose logo and a date stamp](./img/wfax01.jpg)

_A fax chart received with this method (a section; the original page links the full picture at 1:1). Image: H. J. Berndt._

Why a phone: the radio display is 320x170 pixels, while the native fax resolution is usually 576x720. The two do not fit, and the author says the small display "can hardly even convince as a toy" for weather fax. On shortwave in central Europe the stations Pinneberg (DWD) and "Northwich" (UK) are usually received clearly in the daytime.

Tune the radio to **7878.200 kHz USB**:

1. Switch the radio on.
2. Menu Stations, click, to put a station on in AM.
3. Menu Mode, click to switch to USB (or LSB).
4. Menu ETM, click: loads some preset SSB frequencies and switches to TUNE ETM.
5. Turn the knob to 7878 (the display shows `TUNE E07`).

You may now hear a tone (the page says 2000, probably Hz), or a transmission may be running.

![Radio screen in USB on 7878.200 kHz with the name Pinneberg, TUNE E07 and volume 50](./img/wefax2.jpg)

_The radio tuned to 7878.200 kHz USB (TUNE E07, volume 50), station name Pinneberg. Image: H. J. Berndt._

**Through loudspeaker and microphone.** Install the Android app **HF WeatherFax**. Version 1.11 met all of the author's needs. Hold the phone near the radio's loudspeaker. The drawbacks are the loud data tones in mostly unpleasant pitches and sensitivity to other noise in the room. Sound insulation would help a little.

**Directly through the headphone socket.** Use a TRRS splitter so that an external microphone can be used on the phone or tablet. A 3.5 mm jack cable joins the radio's ear socket to the splitter's microphone input.

![A black and a white TRRS 3.5 mm Y-splitter](./img/wfaxtrss.jpg)

_A TRRS splitter: one plug for the phone, two sockets (headphones and microphone). Image: H. J. Berndt._

- The path is direct, so there are no room noises, and decoding is silent. Pictures come out clean, even large ones with few disturbances.
- The phone detects an external microphone by electrically checking the socket. Connect the phone to the splitter only **after** the radio is already connected at the other end of the cable.
- It can also matter whether the app is started before or after the connection is made.

![A Baltic Sea ice chart decoded in the HF WeatherFax app](./img/wefax3.jpg)

_An ice chart decoded in HF WeatherFax from the radio's audio. Image: H. J. Berndt._

## Audio spectrum, waterfall and peaks {#spectrum}

The June 2026 devlog update ([#peakwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater)) adds an experimental audio spectrum: a waterfall at 24 pixels per second plus a peak diagram. It needs the I2S microphone, so foreign sources such as old portable radios or web browsers can serve as input.

![Radio screen on 14080 kHz USB labelled FT4 with a small blue waterfall and peak diagram at the left](./img/miniv4_i2sFall.jpg)

_The audio waterfall and peak diagram on the FT4 frequency 14080 kHz. Image: H. J. Berndt._

This is not an FT4 decoder. It helps you identify unknown signals by their spectrum. The images and audio samples on [sigidwiki.com](https://www.sigidwiki.com/wiki/Signal_Identification_Guide) are a good reference.

- Activate it like the signal plotter, with [Backlight](./controls.md#backlight) **22, 52 or 92**.
- The microphone gain preset is 1.0 (for external sources). Change the **SoftMute** value to adjust it temporarily: gain = SoftMute / 15.
- After the WeFax or SSTV decoder you may have to select the Backlight value again.
- From this release the I2S source of interference is switched off whenever no I2S function is active.
- Same release: menu 6 is renamed **Gain/AGC** (formerly AGC/Att), and a note on editing `eibi.txt` was added ([#eibi2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2)).

The TinySA-based spectrum is a separate topic, see [TinySA](./tinysa.md).

## I2S microphone hardware {#i2s}

::: warning Hardware modification, V1 evidence in the devlog
The author built and tested this on the ATS Mini V1. He ships no V4 schematic and the devlog says nothing verified about V4. Do not copy the V1 wiring onto a V4 without V4-specific guidance; the only one found is Neufeld's, described [below](#i2s-v4). Defaults in the firmware are tuned for this extension; other sound paths may need other parameters.
:::

![Round INMP441 microphone board mounted behind the speaker inside the open radio case, with red and black wires](./img/miniv3I2Smike.jpg)

_INMP441 board behind the speaker in a V1 case. Image: H. J. Berndt._

- In May 2026 the author test-fitted the radio with an **INMP441** I2S MEMS microphone to process incoming audio faster. A module costs about 1.50 euro and contains a microphone and an A/D converter. It delivers digital audio over its I2S pins at up to **48000 samples per second** at 14 bit resolution (as given in the devlog; we did not check this against the datasheet, see the [component page](https://components101.com/modules/inmp441-mems-omnidirectional-microphone)).
- The board is 14 mm in diameter and fits closely behind the speaker of the V1 case ([V1 description](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/)).
- Five wires join the microphone and the ESP32-S3: three data lines plus 3.3 V and ground.
- GPIO11 is already wired to the speaker, so the internal ADC can feed RTTY and Morse ([decoders](./decoders.md#hardware)). The three I2S lines GPIO12, 13 and 14 go to the microphone.

| ESP32-S3 | INMP441 |
| -------- | ------- |
| 3.3 V    | VDD     |
| GND      | GND     |
| GND      | L/R     |
| GPIO 12  | SCK     |
| GPIO 13  | WS      |
| GPIO 14  | SD      |

![Board layout of the ESP32-S3 radio with arrows for SD, WS and SCK at the top and 3.3 V and GND/L-R at the bottom, plus the microphone pin layout](./img/miniv3I2S.jpg)

_Test set-up overview on the V1 board. The original schematic is on [xtronic](https://xtronic.org/wp-content/uploads/2025/01/ESP32-S3-SI4732-pocket-multiband-receiver.png). Image: H. J. Berndt._

![Connection table from ESP32-S3 to INMP441, the microphone board seen from the back, and a pin diagram with GPIO12, 13 and 14 marked SCK, WS and SD](./img/miniv3_i2s_esptab.jpg)

_Connection summary of the hardware extension. Image: H. J. Berndt._

### Fitting on a V4 {#i2s-v4}

Peter Neufeld's [MiniRadio V4 I2S Mic Mod](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/) (15 July 2026) describes a V4 fitting. It is one third-party source, not tested here, and the devlog does not mention it.

- **Same pins, different place.** He uses the same GPIO12, 13 and 14 as the devlog and says GPIO11 stays in use for the RTTY and Morse link. VCC comes from the 3.3 V regulator of the ESP32, ground and L/R go to the corner of the ESP32 shielding can, which also holds the module.
- **Microphone shape.** A rectangular INMP441 or MS4030 module trimmed from 10 mm to 8 mm, standing at the board edge beside the speaker-jack area with its sound port facing the speaker. The V4 speaker is taller than in earlier versions, so the module cannot lie on top. His text says the same fitting suits a V3 and that on a V1 it depends on the speaker size.
- **Short wires.** He keeps the I2S wires very short (about 35 mm at most) and well away from the antenna input and the SMA socket, because the unshielded digital lines cause interference.
- **Test.** Before closing the case, set Backlight to 52 with an FM station tuned: the [audio spectrum](#spectrum) shows at once whether the microphone works.
- **Alternative.** In his [June 2026 post](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/) he notes that an I2S converter chip fed directly from the audio output could replace the microphone, at the cost of a more invasive change. The microphone has the advantage that test signals from a phone can be fed in easily.

### Interference and I2S lifetime {#i2s-interference}

- The unshielded digital lines on GPIO12/13/14 cause considerable interference fields inside the radio (tested on V1). They appear only after one of the I2S decoders is used for the first time and I2S data flows. Circuit measures can reduce or remove the interference.
- The original text says that once activated, I2S stays on until power-off, and that without a call it is not initialised and causes no interference. The newer June 2026 note says I2S is now switched off when no I2S function is active. The newer statement presumably supersedes the old one, but the devlog does not say so.
- In the author's lab set-up the thin insulated copper wires lay loose in the case. He therefore mostly used the modified V1 as a **muted decoder**, fed acoustically from the speaker of a second mini radio, which gave clean signals. All pictures in the devlog were made this way.
- The BLE test build removes I2S completely (about 20 kB of RAM) and cannot run I2S at the same time. See [remote control](./remote-control.md).

## Sources {#sources}

- Devlog of H. J. Berndt: [#sstv](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [#detect](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect), [#wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax), [#eibi2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi2) and [#peakwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater); the author's [WeFax page](http://www.hjberndt.de/dvb/wfax.html).
- Peter Neufeld: [WeFax and SSTV for the MiniRadio](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/) and the [V4 I2S microphone mod](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/).
- Charts and pictures to practise on: the [DWD fax schedule](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_fax_092023.pdf?__blob=publicationFile), the [NWS radiofax guide](https://www.weather.gov/media/marine/rfax.pdf), the [Signal Identification Wiki](https://www.sigidwiki.com/wiki/Signal_Identification_Guide) and the [SSTV videos](https://www.youtube.com/@SSTVRadio/videos).
- Parts: [INMP441 microphone](https://components101.com/modules/inmp441-mems-omnidirectional-microphone) and the [V3 build description](https://xtronic.org/circuit/rf/radio-receiver/esp32-s3-si4732-pocket-multiband-receiver/).
- Other pages: [Decoders](./decoders.md), [Controls](./controls.md) and [TinySA](./tinysa.md).
