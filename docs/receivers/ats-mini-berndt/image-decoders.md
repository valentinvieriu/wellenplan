# Receiving weather charts and SSTV pictures

## Where do you want to see the picture? {#short}

**On a phone, with an unmodified radio.** Start with [a weather chart](#wefax). An Android phone can read the sound from the ATS Mini speaker and show the whole chart at a useful size.

**On the radio’s own screen.** Berndt’s experimental [WeFax](#wefax-states), [SSTV](#sstv) and [audio waterfall](#spectrum) all need an added **INMP441 digital microphone**, even on a V4b that already reads weather text. They also need a version 4 firmware build with I2S support and [normal processor speed](./controls.md#slow-fast). The BLE test build omits I2S.

![One radio speaker can feed a phone microphone and app, or an added INMP441 inside the radio can send digital audio to the radio’s processor.](./img/image-decoders-signal-chain.svg)

_Both microphones hear the room too. A quiet spot helps either way. The [RTTY connection](./decoders.md#hardware) serves a different purpose._

### What the tones carry {#terms}

**Weather fax** (WeFax) sends a grey chart one line at a time. Each change of pitch makes the next part of that line lighter or darker. **Slow-scan television** (SSTV) sends still pictures in colour. Its opening tones tell the receiver which colour sequence and timing to use.

## Receive a DWD weather chart {#wefax}

Try a chart from the German Weather Service (DWD) at Pinneberg, near Hamburg. Allow **10 to 20 minutes** for one chart. Join a few minutes early so the decoder can hear the start.

### Pick a chart {#wefax-dwd}

| Start in UTC    | Local time in Germany, winter / summer | What to look for                         |
| --------------- | -------------------------------------- | ---------------------------------------- |
| 09:45           | 10:45 / 11:45                          | North Sea surface temperatures           |
| 14:25 and 14:45 | 15:25 and 15:45 / 16:25 and 16:45      | The two pages of the fax schedule        |
| 18:00           | 19:00 / 20:00                          | Surface pressure and significant weather |

These examples come from the [September 2023 DWD fax schedule (PDF)](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_fax_092023.pdf?__blob=publicationFile). Check [current DWD broadcasts](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/_node.html) for changes. For the forecast as text, see [DWD teletype](./decoders.md#rtty-quickstart).

### Tune the radio {#wefax-quick}

1. Extend the whip near a window and disconnect the charger. Set **12 Backlight → 40**, then choose an AM broadcaster in **21 Station** to get to band **ALL**.
2. Select **03 Mode → USB** (upper sideband). Click **22 ETM** to load the fixed list of single-sideband stations.
3. Turn to **7878.200 kHz** by day or **3853.200 kHz** in the evening. Check the displayed frequency. Preset numbers vary between builds.
4. Raise **01 VOLUME** gradually until you hear a clear tone. A steady high whistle can mean the transmitter is waiting. A changing, raspy sound means a chart may already be under way.
5. Start the [phone app](#wefax-phone) or, with the added microphone, the [radio decoder](#wefax-states).

![Pinneberg on the radio in USB, showing 7878.200 kHz and TUNE E07](./img/wefax2.jpg)

_Check USB and the digits above the scale. This older build puts 7878.200 kHz at E07. In the November 2026 list it appears one place later. Image by H. J. Berndt._

### Read the chart on a phone {#wefax-phone}

Open **HF WeatherFax** on an Android phone or tablet. Allow microphone access and put the phone’s microphone close to the radio speaker. Leave the radio’s **20 Decoder → Off**. If the app asks for speed and format, choose **120 rpm** (120 lines per minute) and **IOC 576** (the setting for the chart’s proportions).

Watch the first lines form. If voices in the room leave streaks, move the phone closer to the speaker or try a quieter room. If the lines break up on loud peaks, reduce radio volume a little.

![A Baltic Sea ice chart with shorelines, shading and a legend in the HF WeatherFax app](./img/wefax3.jpg)

_The phone keeps the fine detail needed to read the ice chart’s coastlines and labels. Image by H. J. Berndt._

::: details For a quieter connection
A phone that supports an external headset microphone can also take audio through a suitable adapter. A headphone output can overload a microphone input. Use a level-matching cable or attenuator made for this connection and start at minimum volume.

![Two headset splitters with one four-pole plug and separate microphone and headphone sockets](./img/wfaxtrss.jpg)

_A TRRS splitter separates the microphone and headphone contacts. It does not reduce the signal level. Photo by H. J. Berndt._

Connect the radio end first, then plug the adapter into the phone so it can detect the microphone. If the app still hears the room, reopen it and check which input it uses.
:::

### Read the chart on a modified radio {#wefax-states}

Select **20 Decoder → WeFAX** and click. With a clear signal, the decoder can advance through all three stages by itself.

![The Decoder menu on a modified radio, with WeFax highlighted between Martin 2 and Off.](./img/miniv3faxmenu.jpg)

_Select **WeFax** for the weather chart. The two Martin entries above it are for [colour pictures](#sstv-modes). Image by H. J. Berndt._

| On screen    | What is happening                                            | What you can do                                           |
| ------------ | ------------------------------------------------------------ | --------------------------------------------------------- |
| **Search**   | The decoder listens for a rattling 300 Hz start signal.      | Wait for the next chart or click once to advance.         |
| **Phasing**  | Repeated lines tell the decoder where the left edge belongs. | Let it align or click once to start drawing.              |
| **Decoding** | A new line arrives every half second.                        | Turn to shift the chart sideways. Hold the knob to leave. |

::: tip Missed the start?
From **Search**, click **twice** to begin drawing immediately. If the coast splits across both edges of the screen, turn until the two parts line up. Only the rest of the chart can be recovered.
:::

![Sea surface temperature chart on the small radio display, with a row of station calls below the heading](./img/miniv3faxdwd.jpg)

_Look for the heading “SEA SURFACE TEMPERATURES”. Berndt played a second radio into the modified Mini’s microphone for this demonstration. Image by H. J. Berndt._

### A white screen and the right dial frequency {#wefax-frequencies}

**White between charts is normal.** DWD transmits the white tone while idle. If a scheduled picture stays washed out, check the tuning and try another frequency. The same picture goes out on all three at once.

![One example fax line. A pitch of 1400 Hz draws black, 1825 Hz medium grey and 2250 Hz white. The changing pitch traces the shades directly below it.](./img/wefax-line.svg)

_Read from left to right. A brief drop from 2250 Hz to 1400 Hz draws a dark mark on a white page. Repeated on successive lines, the mark becomes a vertical line._

| DWD frequency (kHz) | USB preset (kHz) | Calculated USB dial (kHz) | Try in central Europe |
| ------------------- | ---------------: | ------------------------: | --------------------- |
| DDH3 · 3855         |         3853.200 |                  3853.175 | Evening or night      |
| DDK3 · 7880         |         7878.200 |                  7878.175 | Daytime               |
| DDK6 · 13882.5      |        13880.700 |                 13880.675 | Around midday         |

DWD sends white 425 Hz above the published frequency. The decoder expects a 2250 Hz whistle. On USB, subtracting 1.825 kHz from the published frequency puts white at that pitch. The [November presets](./firmware-image.md#ssb-list) are 25 Hz higher than this calculation. Start with the clearest preset and try **04 Bfo** for small corrections.

## Receive a colour picture from a radio amateur {#sstv}

### Try 14230 kHz at the weekend {#sstv-quick}

1. Use the same [USB and ETM steps](#wefax-quick), this time turning to **14230 kHz**. Listen for bursts of musical, changing tones. There is no fixed timetable.
2. Choose **20 Decoder → SSTV** and click. Look for a yellow **DETECT** box at the top right.
3. Wait for the **start** of a picture. If the microphone catches the opening tones, the mode name appears. A supported mode starts drawing at once.
4. Leave the knob alone while the picture builds. After the last line the receiver returns to **DETECT**. Hold the knob to exit.

![Radio on 14230 kHz with the yellow DETECT box marked by a red arrow](./img/miniv4detect.jpg)

_DETECT means the receiver is listening for the opening tones. Earlier builds show separate Martin entries in the menu. Image by H. J. Berndt._

### Missed the opening tones? {#detect}

If you know the mode, turn the knob to select it manually. Each turn advances through **Martin 1 → Martin 2 → Scottie 1 → Scottie 2 → Detect → Raw B/W**. If the colours or lines are wrong, go back to **Detect** and wait for the next start.

### What the mode name means {#sstv-modes}

| Name on screen                                                  | What you can expect                                                       |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Martin 1 or 2, Scottie 1 or 2                                   | Full-colour picture                                                       |
| Scottie DX, Robot 36 or 72 colour, PD 50/90/120/160/180/240/290 | The radio identifies the mode but lacks a colour decoder for it.          |
| Raw B/W                                                         | A rough monochrome view of the tones, useful when the mode is unsupported |

![An orange flower decoded in Martin 1 on the radio screen](./img/miniv3_sstvr.jpg)

_A Martin 1 picture. The screen has room for 170 of the usual 256 lines, so the picture shifts to make room for the bottom. Image by H. J. Berndt._

### Practise with a recording {#sstv-practice}

On a modified Mini, mute the receiver with **11 Mute**. Start **SSTV** or **WeFAX** first, then play a recording from the beginning with a phone speaker close to the added microphone. This lets you check the decoder even when no station is audible.

- Try Berndt’s [SSTV example](https://youtu.be/-aU4XdEeMHM), [another transmission](https://youtu.be/XhVAwVRLhIs) or the [SSTV Radio collection](https://www.youtube.com/@SSTVRadio/videos).
- For WeFax, try [a recorded chart](https://youtu.be/aZU3Wp9451M) or [a second example](https://youtu.be/EBw_vSE73Gw). Berndt found that live WebSDR audio gave unstable fax pictures.

## Check the audio with the waterfall {#spectrum}

With an I2S microphone fitted, tune a clear FM station and set **12 Backlight → 22**. Values 52 and 92 also work. Use a normal click. Holding for Freeze at 52 can trigger a [file action](./controls.md#backlight).

![Radio tuned to 14080 kHz USB with a blue waterfall below a row of audio peaks](./img/miniv4_i2sFall.jpg)

_The small graph shows which pitches reach the microphone. The example is on the FT4 frequency, 14080 kHz. Image by H. J. Berndt._

Read **pitch across** the plot. A peak shows a strong tone now. The waterfall stacks these readings over time, so a held tone leaves a stripe and a brief note leaves a dash. Compare patterns with [signal samples](https://www.sigidwiki.com/wiki/Signal_Identification_Guide). The firmware cannot decode FT4 text. For an entire radio band see the [tinySA link](./tinysa.md).

**07 SoftMute** temporarily changes microphone gain here. A value of 15 gives the default gain of 1, and 30 doubles it. Restore your previous SoftMute value afterwards. If the waterfall disappears after using WeFax or SSTV, select the Backlight value again. Return to 40 for normal listening.

## Microphone hardware {#i2s}

**I2S** carries digital audio from the microphone to the processor on three signal wires. The module also needs 3.3 V and ground. Disconnect USB and isolate the battery before any wiring work. Confirm the exact board and pinout first.

### What fits a V4? {#i2s-v4}

The V4 speaker is taller than the one in Berndt’s V1. [Peter Neufeld’s V4 installation](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/) places a narrow rectangular module beside it, with the sound opening facing the speaker. He routes the digital wires away from the antenna input and keeps them under about 35 mm. IO11 remains available for text decoding.

That is one third-party build. We have no official V4 schematic or confirmation for every V4 variant. Check the space and connections on your own board before relying on it.

::: details Berndt’s V1 experiment and pin assignments
![Round INMP441 board fitted behind the speaker in Berndt’s open V1 case](./img/miniv3I2Smike.jpg)

_The round board fits behind this V1 speaker. Photo by H. J. Berndt._

| V1 ESP32-S3 | INMP441     | Purpose                        |
| ----------- | ----------- | ------------------------------ |
| 3.3 V       | VDD         | Power                          |
| Ground      | GND and L/R | Common ground and left channel |
| GPIO12      | SCK         | Clock                          |
| GPIO13      | WS          | Word select                    |
| GPIO14      | SD          | Audio data                     |

![V1 board layout with the three digital signals and two supply connections marked](./img/miniv3I2S.jpg)

_Berndt’s V1 wiring layout, for comparison with the [earlier schematic](https://xtronic.org/wp-content/uploads/2025/01/ESP32-S3-SI4732-pocket-multiband-receiver.png). Image by H. J. Berndt._
:::

### If the radio gets noisier {#i2s-interference}

The digital wires can interfere with reception when I2S is running. Leave the decoder, set Backlight to 40 and listen again on the same frequency. The June 2026 update switches I2S off when idle. Earlier builds can keep it running until power-off.

If a station fades into noise whenever the display starts, use the modified Mini as a muted decoder and play the station from a second radio into its microphone. That separates reception from the source of interference.

## Sources {#sources}

- H. J. Berndt on [WeFax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax), [phone reception](http://www.hjberndt.de/dvb/wfax.html), [SSTV](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [automatic detection](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect) and [the audio spectrum](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#peakwater).
- Peter Neufeld’s [WeFax and SSTV hardware comparison](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/).
- [INMP441 module information](https://components101.com/modules/inmp441-mems-omnidirectional-microphone).
- [Worldwide marine fax schedules (PDF)](https://www.weather.gov/media/marine/rfax.pdf) for Northwood and other stations.
