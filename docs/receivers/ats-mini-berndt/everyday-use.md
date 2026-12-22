# Listening on FM, AM and SSB

## Choose a session {#short}

- [Keep a local FM station](#fresh) so you can [set the clock](#fm) when you switch on.
- [Tune a shortwave broadcast](#am) from a schedule, [scan for one](#scan) or [try mediumwave](#mw).
- [Tune a voice](#voice) or [find weather signals](#ssb) on single sideband.
- [Keep a record](#keep) before you switch off.

The steps assume Berndt’s **Info** display. To choose **10 BAND**, for example, click the knob, turn to **BAND**, click, turn to the band and click again. The numbers refer to [menu positions](./controls.md#menu-numbered). **12 Backlight → 40** means set item 12 to a value of 40. Use that brightness for ordinary scans. Other numbers can [change what ETM does](./scanning.md#etm-lookup).

## Keep a local FM station {#fresh}

Start with [a station you can hear clearly](./index.md#local-fm). A name received over RDS is useful. A station that sends the correct time is even better.

1. Decide which memory to use. If you have memories you care about, [export `memo.txt`](./quick-start.md#export) and find an unused slot **before** storing. Allow for a write without warning. Berndt uses 64 for his local station, but any free slot from 01 to 64 works.
2. With the station playing, choose **17 Store**, turn to the slot and click. This works even if you found it by scanning and the screen says `TUNE E05`.
3. Tune away. Choose **18 Recall**, turn to your slot and listen. Click to leave Recall so the clock, battery and signal readings update again.

### Why did the station disappear? {#fresh-fix}

An `E` number belongs to the scan. Even if you listened for an hour, the entry goes away at power-off unless you used **Store**. If the **old** station comes back in your saved slot, check for [a `mem.txt` left on the drive](./memories-and-stations.md#mem-change).

## Set the clock from FM {#fm}

1. Open **18 Recall**, select your FM station and click to exit. If you saved it in slot 64, there’s a shortcut. When **19 TUNE** shows `TUNE M01`, turn one step left to `M64`.
2. Wait until the minute changes. Compare the time **and date** with a clock you trust. Once synchronised, the radio can keep time when you leave FM.
3. If you’re using a schedule, check its time zone. At 20:00 in Munich it’s 19:00 UTC in winter and 18:00 UTC in summer. [Read a schedule](/learn/reading-a-schedule).

### A station name appears but the clock is wrong {#fm-fix}

Try another strong FM station. Some send a name without useful time data. With no suitable station, [set the time and date by hand](./controls.md#time-date) or use the time on your phone to check an external schedule. Check again after switching the radio on. Without synchronisation the radio can show the **first** scheduled entry for a frequency regardless of the hour.

## Tune a shortwave broadcast by number {#am}

The [Planner example](/planner/using-the-planner#reading) uses **6160 kHz** in the 49 m band on a winter evening in Germany. To try it now, pick a frequency listed for your place and hour under **On air now**. Substitute that number and the [matching preset](./bands.md#broadcast) in the steps below.

1. Sit near a window with the whip extended and the USB cable unplugged. Select **10 BAND → SW2** for 6160, then **03 Mode → AM**.
2. Set **02 Step → 5 kHz**, **05 Bandwidth** near **4 kHz**, **06 Gain/AGC** to automatic and **15 AutoMute → OFF**. Step controls how far the dial moves. Bandwidth controls how much of the neighbouring signals you let through.
3. Select **19 TUNE** until the screen reads `TUNE FREQ`. Turn slowly to **6160**. Or highlight **19 TUNE** in the menu and **hold** it just over a third of a second. On the [NumPad](./controls.md#numpad), turn to each digit of `6160` and click, then choose Enter at bottom right. The scale may read **6.16 MHz**. It’s the same frequency.
4. Listen through a fade. If a second voice cuts across the first, try **05 Bandwidth** near **3**, then **2 kHz**. Widen it again if speech sounds muffled. Watch the [AFC arrows](./controls.md#afc) for an off-centre carrier.
5. Wait for a spoken station name or a language you can recognise. Compare it with the possible broadcasts at **this UTC time**.

![A 5 kHz tuning step moves from 6160 to 6165. Two filter widths at 6160 show how narrowing the filter excludes part of a nearby signal.](./img/step-bandwidth.svg)

_The dashed box is the part you hear. A narrower filter cuts out more of the neighbour on the right, but also some of the speech you want. These shapes illustrate the trade-off. They aren’t measured filter curves._

### Compare the name with what you hear {#identify}

![AM on 6160 kHz with the directory name SWRadioGold and a separate schedule line reading 0800–1600 Mo–Fr](./img/miniv3hardcopy2.png)

_Example from H. J. Berndt. The upper name belongs to a frequency in the directory. The lower line comes from an optional [EiBi schedule](./files.md#eibi)._

Suppose it’s 19:00 UTC on a weekday and the label still says `SWRadioGold`. The 08:00–16:00 listing pictured here has ended. In the Planner’s example, Romanian, German and English broadcasts share the channel. What language do you actually hear? If all you can tell is “two voices fading in and out”, write that down and leave the name open.

### Scan several shortwave bands {#scan}

1. Select **10 BAND → ALL** (called **SW** on some builds), **03 Mode → AM** and **02 Step → 5 kHz**. Tune to **6160**. Alternatively, **21 Station** jumps straight to AM in ALL. Pick a broadcast entry such as 6160 if it’s in your directory.
2. Look for the **green line** at the bottom of the scale. In ALL this tells you that the starting frequency is in a broadcast band. Set **12 Backlight → 40**, then choose **22 ETM**.
3. The scan starts down at 2300 kHz and skips between broadcast bands. Berndt’s run took about 40 seconds. Turn through the `TUNE E…` results. To stay near one hit and search by hand, select **19 TUNE** until you see `TUNE FREQ`.

Try the higher bands by day and 49 m around dusk in Europe. [Check a scheduled signal](./signal.md#short) if the scan finds nothing.

Want to stay near 6160 instead? Start **22 ETM** in **SW2**. It covers the whole preset, 5500–6500 kHz. [Watch the 49 m band over several hours](./scanning.md#band-monitor).

### Try mediumwave after dark {#mw}

Choose **10 BAND → MW2**, **03 Mode → AM** and **02 Step → 9 kHz** in Europe. Turn in `TUNE FREQ` or run **22 ETM** with Backlight 40. Try the same frequency in daylight and after sunset. This radio relies on the whip for mediumwave, so a quiet position away from electronics or a [tuned loop](./antennas.md) can make a big difference.

### If the dial stays quiet {#am-fix}

- **The number didn’t change.** The keypad rejects a frequency outside the selected preset. Choose ALL and enter the kHz number again.
- **There’s a buzz across the band.** Walk away from screens, LED lamps and power supplies. Compare the [second SIGNAL number](./signal.md#numbers) before and after.
- **You hear hiss but the scan found nothing.** Try a scheduled frequency by hand. A quick scan can pass over a fading signal. In Europe try 49 or 41 m in the evening, or 31 m and higher frequencies during daylight. [Why the hour matters](/learn/day-night-and-the-sun).

## Listen on single sideband (SSB) {#ssb}

### Make a voice sound natural {#voice}

You can listen to voice without a decoder. **LSB** means lower sideband. **USB** in the Mode menu means upper sideband.

![LSB passes the voice below the dial frequency. USB passes it above the dial frequency. The peak for a 1 kHz tone is marked on each side.](./img/sidebands.svg)

_Read one side at a time. With the dial on 7150 kHz, a 1 kHz tone arrives at **7149** on LSB or **7151** on USB. Stay on 7150 and choose the side the operator is using. Moving the dial even a little changes the pitch you hear._

1. For a first search in Europe try **10 BAND → 40M**, **03 Mode → LSB**. In `TUNE FREQ`, use a **1 kHz** step and a bandwidth around **2.2–3 kHz**. Listen between 7100 and 7200 kHz. Pause often enough to catch the other half of a conversation.
2. When you hear speech, stop sweeping. Select **02 Step → 0.1 kHz**. Turn slowly. If voices sound even less natural, go the other way. Finish at **0.01 kHz** (10 Hz) or use **04 Bfo** for the [fine adjustment](./controls.md#ssb-tuning).
3. For a daytime comparison, try **20M** above 14150 kHz with **USB**. Use **17 Store** if you want to keep the sideband and fine adjustment.

### Find a weather signal {#weather}

For Berndt’s example, use **21 Station** to reach ALL, choose **03 Mode → USB**, set **12 Backlight → 40**, then select **22 ETM**. In USB and LSB this loads a **fixed list**. The first entry on his radio was DWD Pinneberg, **146.220 kHz USB**. Turn right to try the other weather frequencies. A pair of alternating tones is a better lead than a name on the screen.

### If the list appears instantly or the tones won’t decode {#ssb-fix}

An instant list is normal. For a live search on SSB use the [preview scanner](./scanning.md#etm-scanner). If you hear tones, [check the audio path](./decoders.md#hardware) before adjusting a decoder. Berndt’s tuning offsets worked on his V3. Your receiver may need a different correction.

## Keep a record before switching off {#keep}

| What to keep                | What to do while the radio is still on                                                                                                                                                             |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One frequency and its mode  | [Store it in a free slot](#fresh). Use Recall to check it.                                                                                                                                         |
| A whole scan                | [Export `etm.txt`](./quick-start.md#export) before power-off or another scan. Give the copy a date, time and antenna description. [Import it into the Planner](/planner/using-the-planner#import). |
| The identity of a broadcast | Log the UTC time, frequency, language and what you heard. Add an [AM directory label](./memories-and-stations.md#user-howto) only if it will help next time.                                       |

A useful note might read _19:04 UTC · 6160 kHz AM · 3 kHz filter · kitchen window, whip · Romanian speech, second voice underneath, no ID_. Compare it with the same channel tomorrow. The slot will bring back the tuning even if a different broadcaster is on the air.

## Sources {#sources}

[Berndt’s listening sessions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag) describe his FM, AM and preset SSB routines. The dial exercises and sample log entry here are suggestions. See [Scanning](./scanning.md) for mode differences and [Bands and presets](./bands.md#method) for the two firmware builds.
