# Reading weather reports, Morse and FM text

## What can my radio read? {#short}

**Every ATS Mini can show [FM station text and time](#fm-details)** when the station sends them. For [weather reports](#rtty-quickstart) or [Morse](#morse), the radio’s processor needs an internal connection to the audio amplifier. You can hear the tones through the speaker even if that connection is missing.

### Two sounds to listen for {#terms}

- **RTTY** (radio teletype) alternates between two pitches. Try the German Weather Service (DWD) from Pinneberg, near Hamburg. The long-wave signal sounds like a rapid warble. On shortwave the two notes are easier to tell apart.
- **Morse** switches a single note on and off in short dots and longer dashes. A beacon repeating its call gives you several chances to catch the same letters.

## Check the audio connection {#hardware}

| Hardware | What to expect for RTTY and Morse                                                                               |
| -------- | --------------------------------------------------------------------------------------------------------------- |
| V4       | Peter Neufeld found no connection on the original V4.                                                           |
| V4a      | A resistor is fitted. We could not confirm whether it is enough for decoding.                                   |
| V4b      | Neufeld reports a factory connection with a resistor and capacitor. Try the [weather report](#rtty-quickstart). |
| V1 to V3 | Berndt’s earlier units needed a wire modification.                                                              |

If the case just says V4, try the [steady-tone test](#tone-check) before opening anything. See [identifying your revision](./check-on-your-radio.md#check-revision). The menu can appear even on a radio without the connection. For both decoders use firmware version 2 or later and [normal processor speed](./controls.md#slow-fast).

### Why the speaker can work on its own {#gpio11}

![The amplifier feeds the speaker directly. A separate path from the amplifier to IO11 supplies the processor that decodes the text.](./img/decoders-signal-chain.svg)

_Only the lower branch depends on the board revision. Volume affects both branches._

::: details Hardware evidence and the earlier wire modification
Berndt’s [wire modification](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#gpio11) connected amplifier pin 8 to IO11. The ESP32-S3 processor samples this voltage with its analogue-to-digital converter and checks for one pitch on its second core.

![Earlier board with Berndt’s orange line running between amplifier and ESP32 module](./img/ESP32IO11.png)

_H. J. Berndt’s earlier layout. The orange line shows where his extra wire ran._

The [1c3d guide](https://1c3d.com/howtos/hjberndt-firmware-ats-mini-v4-indepth-guide) describes V4 decoding more generally. The table above follows [Neufeld’s revision notes](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/) because he distinguishes the boards. We have no official V4 schematic. Do not copy the wire onto a V4 from this drawing.
:::

## Read a DWD weather report {#rtty-quickstart}

Berndt heard the long-wave service in daylight near a window in western Europe with a 76 cm whip. Extend [your own whip](./signal.md#how-whip-works), unplug the charging cable and start with the speaker at low volume. The numbers below are [menu positions](./controls.md#menu-numbered).

1. Set **12 Backlight → 40** for an ordinary scan. In **21 Station**, choose an AM broadcaster to get onto band **ALL**.
2. Select **03 Mode → USB** (upper sideband), then click **22 ETM**. In USB this opens a list of preset frequencies. Listen to **E01**, around **146.220 kHz**. If all you hear is hiss, turn to another [DWD preset](#dwd) until you hear two alternating notes.
3. Raise **01 VOLUME** gradually until the notes are clear. Select **20 Decoder → Tone/BL** (also called **Tune/BL**). Watch the backlight. It should flicker in time with the signal. If it stays dim, adjust **04 Bfo** a little either way to change the pitch. [Check the tone](#tone-1000) if it still stays dim.
4. Choose **20 Decoder → RTTY**. Look for letters along the bottom. Click the knob on **RTTY** to enter **LOCKED**. This gives the decoder more time to read each letter.
5. Click to unlock. To keep this exact tuning, choose **17 Store**, select [a free slot](./everyday-use.md#fresh) and click. The memory keeps USB and the fine adjustment. Choose **20 Decoder → Off** to finish. Switching to FM also stops decoding.

![Berndt’s V3 with RTTY selected and LOCKED visible at 7644.850 kHz](./img/minV3.ry.png)

_At 7644.850 kHz the display says LOCKED. Look for clean repetitions of `RYRY` while the transmitter waits between messages. Photo by H. J. Berndt._

::: tip Getting numbers instead of words?
Five-digit groups can be real weather observations from ships, buoys and land stations. Wait for a plain-language forecast or another `RYRY` sequence before adjusting a clear signal. `ZCZC` starts a message and `NNNN` ends it.
:::

### Which preset should I try? {#dwd}

The schedule gives the **transmitted centre frequency**. The **USB dial** sits lower so the radio turns the transmission into audible tones. Use the dial column to recognise a preset. Record both numbers if you want to look up the transmitter and tune it again.

| Station | Schedule (kHz) | USB dial (kHz) | Programme   |
| ------- | -------------: | -------------: | ----------- |
| DDH47   |          147.3 |        146.220 | 2 · German  |
| DDK2    |           4583 |       4581.850 | 1 · English |
| DDH7    |           7646 |       7644.850 | 1 · English |
| DDK9    |        10100.8 |      10099.480 | 1 · English |
| DDH9    |          11039 |      11037.850 | 2 · German  |
| DDH8    |        14467.3 |      14465.930 | 2 · German  |

These starting points come from the [November 2026 firmware list](./firmware-image.md#ssb-list), adding each signed BFO offset to its stored frequency. The match to ETM is inferred. Other builds can differ by a few steps. For example, Berndt’s [remote command](./remote-control.md#dwd-macro) uses 4581.820 kHz. Tune by the flicker.

### Example on long wave {#dwd-longwave-example}

**Use E01 to get below 150 kHz.** The preset starts at 150 kHz and applies an offset of −3780 Hz. That gives the displayed 146.220 kHz even though the normal MW1 dial stops at 150 kHz.

The two transmitted tones lie just 85 Hz apart here. The lower one sits 42.5 Hz below the published 147.3 kHz. In theory, tuning to 146.2575 kHz would put it exactly 1000 Hz above the dial. In practice, start at E01 and try a few 10 Hz steps either way. Keep the setting that gives the fewest broken letters.

### When to listen and what else is on air {#pinneberg}

For an English forecast, try **17:35 or 20:35 UTC** on programme 1 and watch for `FQEN70`. In Germany add one hour in winter and two in summer. Programme 2 carries mostly German reports, including `FQEN50`. These examples come from DWD’s September 2023 schedules for [programme 1](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_rtty_1_092023.pdf?__blob=publicationFile) and [programme 2](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/broadcast_rtty_2_092023.pdf?__blob=publicationFile). Check [DWD’s current schedule](https://www.dwd.de/EN/specialusers/shipping/broadcast_en/_node.html) before planning an evening around one report.

**Prefer a spoken forecast?** The [DWD test notice](https://www.dwd.de/DE/fachnutzer/schifffahrt/service/dauerbrenner_042024_barrierearm.pdf) lists 5905 and 6180 kHz. The [EiBi B26 schedule](/planner/sources#ingested-schedules) lists **6180 kHz AM** at 20:00–20:30 UTC for German sea weather. Check [today’s listings](/planner/) and listen with the decoder off.

Pinneberg also sends [weather charts](./image-decoders.md#wefax) and [NAVTEX warnings](https://www.dwd.de/DE/fachnutzer/schifffahrt/funkausstrahlung/navtex/_node.html). You can hear NAVTEX on 490 or 518 kHz, but its 100-baud SITOR-B format falls outside these decoders.

## Read several lines or replay a report {#terminal}

In **LOCKED**, text keeps moving while the clock, timer, battery and signal readings stand still. Outside LOCKED, orange text marks a screen update that can cost you letters. Click once to release the lock.

For a scrolling terminal, set **12 Backlight** before locking the decoder. Choose **66** for small, evenly spaced characters, **68** for medium text or **70** for four large lines. With any of these settings, **20 Decoder → Replay** brings back recent messages. New text eventually replaces old entries.

![Several lines of small weather report text in the radio’s terminal](./img/miniV3term1.png)

_Backlight 66 fits more of the report on screen. Equal spacing keeps columns of figures aligned. Image by H. J. Berndt._

**A normal click sets the font.** Holding for [Freeze](./controls.md#freeze-steps) at 66 writes `logfile.txt` and at 68 changes the noise threshold. Return Backlight to 40 when finished.

## Two clear notes but garbled text {#tone-1000}

The detector checks for **one pitch**, normally 1000 Hz. In USB, bring the lower note to 1000 Hz. If the pitch is too high, tune the dial up 10 Hz at a time. If too low, tune down. In LSB, bring the higher note to 1000 Hz.

![For a 450 Hz shift, the USB peaks lie at 1000 and 1450 Hz. In LSB they lie at 550 and 1000 Hz.](./img/decoders-tones.svg)

_The gap between notes is the shift. Both peaks move together when you tune. This example uses a DWD shortwave signal._

A phone spectrum app such as [Spectroid](https://play.google.com/store/apps/details?id=org.intoorbit.spectrum) can check the pitch at the speaker. Aim within about 20 Hz and finish by watching **Tone/BL**.

![Phone spectrum with the lower of two peaks marked 1008 Hz](./img/miniV3spec.png)

_In USB the left peak is 8 Hz high, close enough to try RTTY. Image by H. J. Berndt._

### Check the detector with a steady tone {#tone-check}

This works even if you cannot hear Pinneberg.

1. Find a strong AM broadcast. Tune to its exact frequency so neither [tuning arrow](./controls.md#afc) is green. Suppose it is 17490 kHz.
2. Change **03 Mode → USB**. If necessary, use **04 Bfo** until speech sounds natural.
3. Set **02 Step → 1 kHz**, choose **19 TUNE → FREQ** and turn down one step to 17489.000 kHz. The carrier should now whistle steadily at about 1000 Hz.
4. Select **20 Decoder → Tone/BL**. The light should stay mostly bright with occasional flickers. Adjust **04 Bfo** a little and raise speaker volume gradually if needed. Berndt’s V3 usually needed volume above 30.

If you hear the whistle but the light stays dim, check [processor speed](./controls.md#slow-fast) and volume. **Backlight 64 + Freeze** toggles the detector between 1000 and 880 Hz. A unit set to 880 Hz will miss the test tone. If the light still never reacts at 1000 Hz, the [audio connection](#hardware) may be missing. A failed test alone cannot identify your board. See [recording a tone check](./check-on-your-radio.md#check-tone).

## Read a repeating Morse call {#morse}

A regular, repeated call gives the automatic speed detector time to settle. Try an aviation beacon (NDB) between **280 and 420 kHz in AM**. Or listen around **9995 kHz in USB** at **09 or 39 minutes past the hour**. The time station RWM sends its call for about 55 seconds. Fine-tune for an audible note.

![The letter L is dot dash dot dot. A three-dot pause separates it from J, dot dash dash dash.](./img/decoders-morse-lj.svg)

_A dash lasts as long as three dots. The pause between letters lasts just as long as a dash. Compare this rhythm with the yellow letters below._

![Radio reading a repeated LJ Morse identifier in LOCKED mode](./img/miniV3cw.png)

_Berndt received LJ at 365 kHz in AM. Even with a few stray characters, the repeated LJ stands out. Image by H. J. Berndt._

### Match the flashes to the call {#morse-procedure}

1. Set **12 Backlight → 68**. Choose **20 Decoder → Morse** and click again for **LOCKED**.
2. For USB, turn slowly until the flashes follow the short and long notes. Compare the dots and dashes at the top right with what you hear.
3. Let several calls pass. The decoder estimates words per minute automatically. Short, fading amateur contacts can end before the estimate settles.

### Adjust tuning or volume while locked {#decoder2}

On builds with Berndt’s April 2026 controls, **turn** for 10 Hz steps. The tuning flashes stop after five seconds of inactivity. **Hold** until a coloured bar appears to adjust volume. Morse pauses while you do this. **Click** once to resume tuning and again to unlock.

If noise triggers extra dots between notes, unlock and try **Backlight 68 + [Freeze](./controls.md#freeze-steps)**. This toggles a higher detection threshold. You may then need more volume. Berndt used about 37 normally and 47 with the higher threshold on his V3. Start low with the speaker and increase gradually.

## Other signals and decoder choices {#decoder-menu}

| In 20 Decoder          | When to use it                                                                                       |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| Off / Tone/BL          | Finish, or check a pitch with the backlight                                                          |
| RTTY / RTTY45 / RTTY75 | DWD at 50 baud, amateur teletype at 45.45 baud or a 75-baud service. Baud counts symbols per second. |
| Morse                  | Dots and dashes at an automatically detected speed                                                   |
| Replay                 | Read buffered weather reports, Morse, AM schedule matches or FM text in the [terminal](#terminal)    |
| WeFAX / SSTV           | [Pictures](./image-decoders.md) with a separate I2S microphone and compatible firmware               |

### Amateur bands {#amateur}

For [voice](./everyday-use.md#voice), try 7100–7200 kHz LSB in the evening. For Morse use the procedure above. The [international beacons](./scanning.md#ibp) appear by schedule, so listen for the call before logging a reception.

### See the signal {#i2s}

Bursts around 7074 kHz USB may be FT8. The [I2S waterfall](./image-decoders.md#spectrum) shows the sound pattern. The firmware cannot read FT8 or FT4 messages. To see many AM stations at once, see the [tinySA link](./tinysa.md).

## Read FM text and set the clock {#fm-details}

Tune a strong FM station that sends RDS (Radio Data System). Its RadioText can fill up to three lines below the station name. The FM chip reads this data directly. Leave **20 Decoder → Off**.

Wait through a full minute for a station that sends time. When the date appears and the knob is idle, the large digits show the clock. Look at the top left for the frequency. The clock keeps running when you leave FM. [Check the time](./everyday-use.md#fm) before relying on schedule matches.

## Sources {#sources}

- H. J. Berndt on [RTTY](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [terminal text](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term), [noise threshold](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#noise), [locked tuning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [volume](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#instantlevel), [RadioText](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#radiotext) and [clock display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit).
- Peter Neufeld’s [weather reception example](https://peterneufeld.wordpress.com/2025/09/19/the-one-wire-wireless-weather-report/), [V3 build](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) and [revision comparison](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/).
