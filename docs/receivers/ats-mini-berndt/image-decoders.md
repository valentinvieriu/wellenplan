# Pictures: SSTV and WeFax

Two kinds of pictures travel as sound on shortwave: **WeFax** (weather fax), grey weather charts from the German weather service DWD, and **SSTV** (slow-scan television), colour pictures from radio amateurs. A phone can draw the weather charts from the sound of any ATS Mini. For the radio to draw pictures itself, you have to build in a microphone.

## What can your radio do? {#hardware}

| Way                                                     | What it needs                              | Which radios            |
| ------------------------------------------------------- | ------------------------------------------ | ----------------------- |
| [WeFax on a phone](#wefax-phone)                        | An Android phone or tablet                 | All, without any change |
| [SSTV](#sstv) and [WeFax](#wefax) on the radio's screen | An INMP441 microphone, [soldered in](#i2s) | None from the factory   |

The audio link that text needs does not help here: the microphone hears the loudspeaker and feeds other pins ([drawing](./decoders.md#hardware)). Without the microphone, a click on **SSTV** or **WeFAX** in the menu only closes the list. The Bluetooth (BLE) build of the firmware has no picture decoders at all.

## WeFax with a phone {#wefax-phone}

The radio supplies the sound, the phone draws and keeps the chart. A phone also shows much more detail: a chart is far larger than the radio's 320 x 170 pixels.

1. Install the app **HF WeatherFax** on the phone.
2. On the radio, choose **Station** and click any name, then **Mode** and **USB**.
3. Choose **ETM**: the fixed frequencies load.
4. Turn right to **TUNE E08**, 7878.200 kHz, by day, or to **E07**, 3853.200 kHz, in the evening.
5. Listen. A steady high tone means a pause between charts. A rhythmic scratching, two beats a second, is a chart.
6. Turn the volume up and hold the phone near the loudspeaker. Keep the room quiet.

![A section of a black and white weather chart with coastlines, temperature lines, a compass rose and a date stamp](./img/wfax01.jpg)

_Part of a DWD chart received this way. Image: H. J. Berndt._

**Cleaner with a cable.** A jack cable from the radio's headphone socket to the phone is silent and keeps out the noise of the room. The phone needs a TRRS splitter: one four-pole plug for the phone, two sockets for headphones and microphone.

1. Plug the cable into the radio.
2. Plug the other end into the splitter's **microphone** socket.
3. Only now plug the splitter into the phone. The phone tests for a microphone at that moment.
4. If the app hears nothing, start it again with the cable connected.

On a V4 or V4a the headphone cable is part of the [antenna](./antennas.md), so reception can change when you plug it in.

## SSTV on the radio {#sstv}

Amateurs send pictures mostly on **14230 kHz in USB**, above all at weekends and by day.

### First picture {#sstv-quick}

1. Choose **Station** and click any name, then **Mode** and **USB**.
2. Choose **ETM**, then turn 12 steps to the left to **TUNE E24**, 14230 kHz.
3. Set **VOLUME** so that you hear the signal clearly.
4. Choose **Decoder**, turn to **SSTV** and click. **DETECT** in the box at the top right means the radio waits for a picture to start.
5. Wait. When the start of a picture is clean, the radio names the format and draws at once. Afterwards it waits for the next one.
6. Hold the knob for a second to leave. A short click does nothing.

![The radio on 14230 kHz with the Decoder list on SSTV and the word DETECT in the box at the top right, marked by a red arrow](./img/miniv4detect.jpg)

_DETECT: the decoder is waiting. Image: H. J. Berndt._

**No picture on the air?** Play a recording on a phone next to the radio, for example [this one](https://youtu.be/-aU4XdEeMHM), [this one](https://youtu.be/XhVAwVRLhIs) or the [SSTV Radio channel](https://www.youtube.com/@SSTVRadio/videos).

![A bright orange strawberry on the radio's screen, with the label Martin 1](./img/miniv3_sstvr.jpg)

_A picture in the format Martin 1, drawn by the radio. Image: H. J. Berndt._

### Formats {#sstv-modes}

Each SSTV format has its own timing and colour order. Turning right switches by hand, in this order: Detect, Martin 1, Martin 2, Scottie 1, Scottie 2, Raw B/W, and Detect again.

| Format                                       | Result                                          |
| -------------------------------------------- | ----------------------------------------------- |
| Martin 1 and 2, Scottie 1 and 2              | Full colour picture                             |
| Scottie DX, Robot 36 and 72, PD 50 to PD 290 | Only the name is shown; try **Raw B/W**         |
| **Raw B/W**                                  | A rough black and white picture of most formats |

A picture has 256 lines, the screen 170. After line 170 the picture moves up, so you also see the last 85 lines. If wrong colours disturb you, switch the screen to [grey](./hidden-functions.md#backlight).

## WeFax on the radio {#wefax}

### First chart {#wefax-quick}

1. Choose **Station** and click any name, then **Mode** and **USB**.
2. Choose **ETM** and turn right to **E08**, 7878.200 kHz, by day, or **E07**, 3853.200 kHz, in the evening.
3. Set **VOLUME** so that you hear the signal clearly.
4. Wait until you hear a chart. Then choose **Decoder**, turn to **WeFAX** and click. The decoder fills the screen.
5. Click twice more, straight away. This skips the search and the synchronising, and drawing starts.
6. Turn the knob to shift the chart sideways until its edge is in the right place.
7. Hold the knob for more than a second to leave.

![A grey DWD chart on the radio's screen with the title SEA SURFACE TEMPERATURES and the call signs DDH3, DDK6 and DDK3](./img/miniv3faxdwd.jpg)

_The DWD chart of sea surface temperatures, sent at 09:45 UTC. Image: H. J. Berndt._

- With a very good signal you need no clicks: the decoder hears the start signal, a 300 Hz rattle, and begins by itself. Do not click then, or it can fall back a stage.
- A white screen is normal between charts. DWD then sends the tone for white, 2250 Hz.
- WeFax from a web receiver on the internet does not give stable pictures.

## DWD charts: frequencies and times {#wefax-dwd}

The three transmitters in Pinneberg send the same charts at the same time, with 10 kW each. In USB the dial stands 1.8 kHz below the published frequency. On older firmware the preset numbers differ: go by the frequency.

| Frequency (kHz) | Preset (kHz)      | Best from Central Europe    |
| --------------: | ----------------- | --------------------------- |
|            3855 | **E07** 3853.200  | Evening, night, winter days |
|            7880 | **E08** 7878.200  | Day                         |
|         13882.5 | **E09** 13880.700 | Around midday               |

Times are in UTC: add one hour in winter, two in summer. A chart takes about 10 to 20 minutes.

| UTC            | Chart                                                  |
| -------------- | ------------------------------------------------------ |
| 04:30          | Surface analysis, North Atlantic and Europe            |
| 05:12, 05:25   | Pressure forecast for 36 hours; analysis with movement |
| 06:51 to 08:17 | Upper air; pressure forecasts for 48 to 108 hours      |
| 08:30 to 09:06 | Waves and wind for 24 to 96 hours                      |
| 09:45          | Sea surface temperature, North Sea                     |
| 10:50          | Surface analysis                                       |
| 12:36 to 13:56 | Repeats of the morning charts                          |
| 14:25, 14:45   | The timetable itself                                   |
| 15:08 to 15:40 | Ice charts                                             |
| 16:36, 18:00   | Surface analysis; the same with weather and movement   |
| 18:34 to 19:00 | Pressure forecasts for 48, 60 and 84 hours             |
| 19:13 to 19:39 | Waves and wind for 24 to 72 hours                      |
| 21:00 to 21:36 | Ice charts, wave forecast                              |
| 22:00          | Surface analysis, the last chart of the day            |

There are no charts while the spoken report runs: 05:55 to 06:35, 11:55 to 12:35, 15:55 to 16:35 and 19:55 to 20:35. A good first try on a winter evening is **E07** between 18:00 and 19:50 UTC. Other stations, such as Northwood in the United Kingdom, are in the [worldwide radiofax schedule](https://www.weather.gov/media/marine/rfax.pdf).

## Sound spectrum and waterfall {#spectrum}

With the microphone the radio can also draw which pitches are in the sound: peaks at the top, a waterfall over time below. It helps you recognise an unknown signal by its shape, for example with the [Signal Identification Wiki](https://www.sigidwiki.com/wiki/Signal_Identification_Guide). It does not decode FT8 or FT4.

![The radio on 14080 kHz in USB with a small blue spectrum and waterfall at the left](./img/miniv4_i2sFall.jpg)

_The spectrum on an FT4 frequency. Image: H. J. Berndt._

- Set **Backlight** to 22, 52 or 92 and click. If you wait until the menu closes by itself, the spectrum does not start. After SSTV or WeFax, set it again.
- **SoftMute** sets the microphone's sensitivity: 15 is normal, 30 is double.

## Build in the microphone {#i2s}

::: warning Soldering inside the radio
This is an experimental change, made by the firmware author on a **V1**. There is no official V4 circuit diagram. Do not copy the V1 placement to a V4: use the [V4 notes](#i2s-v4), which come from one builder and were not tested here. Without the change, everything but SSTV, WeFax and the sound spectrum works.
:::

The part is an **INMP441**, a tiny microphone board that delivers digital sound over three wires (I2S). On a V1 the round 14 mm board fits behind the loudspeaker.

| INMP441 | ESP32-S3 |
| ------- | -------- |
| VDD     | 3.3 V    |
| GND     | GND      |
| L/R     | GND      |
| SCK     | IO12     |
| WS      | IO13     |
| SD      | IO14     |

![The circuit board of a V1 with arrows to three pins at the top of the ESP32 module for SD, WS and SCK, and to 3.3 V and ground at the right, next to the round microphone board with its pin names](./img/miniv3I2S.jpg)

_Where the wires go on a V1. Image: H. J. Berndt._

**Test.** The radio looks for the microphone only when you switch it on. Switch it off and on, tune an AM station, then choose **Decoder**, turn to **WeFAX** and click. If the full picture screen opens, the radio has found the microphone. If the normal screen comes back, check the wires.

**Interference.** The three data wires radiate inside the case and disturb reception while a picture decoder or the spectrum runs. Keep them short. The cleanest pictures come from two radios: a normal one receives, and the one with the microphone listens to its loudspeaker with its own volume at zero.

### On a V4 {#i2s-v4}

Peter Neufeld's [description with photos](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/) uses the same pins:

- **Microphone:** a rectangular INMP441 or MS4030 board, trimmed from 10 to 8 mm. It stands at the edge of the board beside the loudspeaker, with its sound hole facing the loudspeaker. It does not fit on top, because the V4 loudspeaker is taller.
- **Power:** 3.3 V from the regulator of the ESP32, ground and L/R at the corner of its metal shield.
- **Wires:** at most about 35 mm, away from the antenna socket.
- **Before you close the case:** tune an FM station, set **Backlight** to 52 and click. The [spectrum](#spectrum) shows whether the microphone hears the loudspeaker.

## Sources {#sources}

- H. J. Berndt: development log on [SSTV](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [WeFax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax) and the [sound spectrum](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater); [WeFax with a phone](http://www.hjberndt.de/dvb/wfax.html).
- Peter Neufeld: [WeFax and SSTV on V1 to V4b](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/) and the [V4 microphone](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/).
- DWD: [fax schedule](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_fax_092023.pdf?__blob=publicationFile), September 2023 (PDF).
- Components101: [INMP441 pins and data](https://components101.com/modules/inmp441-mems-omnidirectional-microphone).
