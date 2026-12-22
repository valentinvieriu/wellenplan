# Measuring antennas

How to find out, with the receiver you have, whether an antenna or a place is better than another. Then what a spectrum analyser or an antenna analyser adds. General background is on [Antenna basics](./index.md).

## In short {#short}

- At home you **compare**, you do not measure absolute values: same station, same minute, one change.
- The number to compare is the **signal-to-noise ratio (SNR)**, not the signal strength. Treat 3 dB as the smallest real difference ([decibels](#decibels)).
- Two tests answer most questions: [Is the antenna big enough?](#enough-antenna) (two minutes, on an empty channel) and [A against B](#a-b) (a few minutes, on a steady station).
- Shortwave fades. One reading is one moment, so watch for a minute, go back to the first setup to confirm, and repeat on another day ([limits](#limits)).
- Instruments are optional. A spectrum analyser shows the whole band at once ([Measuring with a tinySA](./tinysa.md)); an antenna analyser measures the antenna itself ([Measuring with a NanoVNA](./nanovna.md)). Neither replaces listening ([instruments](#instruments)).

## What to measure {#what}

| Quantity        | What it is                                                         | How you read it                                                                | Use                                     |
| --------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------ | --------------------------------------- |
| Signal strength | Everything arriving on the channel: the station **plus** the noise | S-meter, or a number such as RSSI                                              | Only to explain why the SNR changed     |
| SNR             | How far the station stands above the noise, in dB                  | A number if the radio shows one. Otherwise your ears: how clear are the words? | The verdict. Higher is better.          |
| Noise floor     | The signal strength on an **empty** channel: noise only            | S-meter or RSSI between two stations, and the loudness of the hiss             | Comparing places, finding noise sources |

A stronger signal is not a better one. A laptop next to the radio raises the signal strength as much as a stronger station does. Only the SNR tells them apart.

On the ATS Mini the display shows both numbers (`SIGNAL:52/34` is signal strength 52, SNR 34) and draws a minute of them: [Signal and noise](/receivers/ats-mini-berndt/signal#numbers).

### Decibels in one minute {#decibels}

Signal strength and SNR are given in decibels (dB). Decibels count in multiplications, not additions:

|  Step | Power     | Voltage   | In words                                       |
| ----: | --------- | --------- | ---------------------------------------------- |
|  3 dB | 2 times   | 1.4 times | The smallest change worth acting on.           |
|  6 dB | 4 times   | 2 times   | One step ("S-unit") on a classic signal meter. |
| 10 dB | 10 times  | 3.2 times |                                                |
| 20 dB | 100 times | 10 times  |                                                |

So an SNR of 20 is not "twice as good" as 10: the station stands ten times further above the noise. A change of 1 or 2 dB is too small to hear.

**S-units.** Listeners report strength as S1 to S9. One S-unit is 6 dB, and anything stronger is written "S9 plus 10 dB". An S-meter shows signal strength, so like RSSI it cannot tell station from noise.

## Is the antenna big enough? {#enough-antenna}

This test tells you whether more antenna can help at all. It needs no station.

1. Tune to an **empty** channel in the band you want to hear. Use AM, with a fixed gain if the radio allows it.
2. Remove the antenna, or push the rod in completely. Note the signal strength and listen to the hiss.
3. Connect the antenna, or pull the rod out fully. Note and listen again.

![Two bar charts of the noise on an empty channel, each with a grey bar for antenna off and a red bar for antenna on, and a dashed line for the receiver's own noise. Left: the red bar is barely higher than the dashed line. Right: the red bar is three times as high.](./img/measuring-noise-limit.svg)

_Left: the receiver hears mostly itself. Right: it already hears the outside world. Illustration, not a measurement._

| Result                   | Meaning                                                                                                     | Do this                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| The noise hardly changes | The receiver's own noise is the limit. The antenna delivers too little.                                     | More antenna helps: a ground, more height, more length.                 |
| The noise rises clearly  | The outside noise is the limit. More wire or an amplifier would raise station and noise by the same amount. | Improve the **place**, or use an antenna with a null. Not a bigger one. |

This is the rule used for active antennas: once the noise picked up from outside clearly exceeds the electronics' own noise, more height or length raises the meter reading but no longer the SNR (DL4ZAO). KK5JY states the same for his loop: if the band noise rises when the antenna is connected, it has enough gain and needs no amplifier.

**How much is "clearly"?** Noise powers add, so the rise itself tells you what is left to gain: if the noise rises by 3 dB, a bigger antenna could still add 3 dB of SNR; at 6 dB, 1.3 dB; at 10 dB, half a dB. The RSGB's EMC committee asks for at least 6 dB. The formula and a graph are on [Antenna basics](./index.md#enough).

Repeat it for each band, and once by day and once after dark. Natural noise is stronger on the low bands and at night, so an antenna that is "big enough" on 49 m in the evening may be too small on 19 m at noon.

## A against B {#a-b}

The basic comparison: two antennas, two places, with and without a ground wire.

1. **Pick a steady station** ([test signals](#test-signals)), in AM.
2. **Setup A.** Watch for a full minute. Note the signal strength and the SNR a few times, or where they sit most of the time.
3. **Change one thing** to get setup B. Watch another minute and note again.
4. **Go back to A.** If A now reads differently from step 2, the band has changed in the meantime and the comparison is void. Wait and repeat.
5. **Judge by the SNR.** 3 dB or more is real. Less is flicker.

| Signal strength    | SNR          | Meaning                                   | Keep the change? |
| ------------------ | ------------ | ----------------------------------------- | ---------------- |
| Up                 | Up           | More station                              | Yes              |
| Same or a bit down | Up           | Less noise                                | Yes              |
| Up                 | Same or down | More noise, or the receiver is overloaded | No               |
| Down               | Down         | Less station                              | No               |
| Any                | Same         | No difference: take the more convenient   | Either           |

If the signal goes up and the SNR goes down, turn the receiver's gain down a few steps. If the SNR comes back, the receiver was overloaded and the antenna itself is fine.

With fading, compare the **dips**, not the peaks: a setup whose SNR holds at 15 beats one that peaks at 25 and keeps dropping to 3.

A worked example with the ATS Mini's plotter is on [Signal and noise](/receivers/ats-mini-berndt/signal#example).

### Steady test signals {#test-signals}

| Signal                                                               | Good for                                       | Why                                                                                                     |
| -------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A longwave or mediumwave station that arrives by ground wave, by day | A against B, finding a loop's null             | The ground wave is steady day and night ([propagation](/learn/day-night-and-the-sun#propagation)).      |
| A local FM station                                                   | FM antennas                                    | Steady at all times. Reflections change it over 10 to 30 cm, so move slowly ([why](./fm.md#multipath)). |
| A strong shortwave broadcaster in its best hour                      | A against B on that band                       | It fades, but slowly. The [Planner](/planner/) lists what is likely now.                                |
| A time signal, such as WWV on 5, 10 and 15 MHz                       | Checking whether a band is open at all         | It is on air around the clock on a known frequency. Far away, so it is often weak in Europe.            |
| An empty channel                                                     | Noise: comparing places, hunting noise sources | Without a station the signal strength shows only noise.                                                 |

To check whether a station is on air, tune a nearby public receiver such as the [University of Twente WebSDR](http://websdr.ewi.utwente.nl:8901/) to the same frequency at the same time. If you hear it there, try moving your antenna or checking for local interference. Reception can differ between locations.

## Finding nulls and noise sources {#nulls}

- **A loop's null.** Tune to a ground-wave station and turn the loop slowly. The signal drops sharply in two positions, half a turn apart. A deep, sharp null means the loop is well balanced. A shallow one means that something else is receiving too, usually the feed line ([choke it](./design-rules.md#feed)).
- **Using the null.** Tune to the buzzing of a noise source on an empty channel and turn the loop until the buzz is weakest. Then check a station: if its SNR rose, keep that position.
- **The radio as a detector.** On an empty channel, carry the radio through the rooms. The noise rises as you approach the culprit. Switch suspects off one at a time ([how on the ATS Mini](/learn/signal-and-noise#noise-hunt)).

## Keeping a log {#log}

Reception changes with the hour, the season and the sun, so one evening proves little. A log makes results comparable. One line per comparison is enough:

| Date       | UTC  | kHz  | Station       | Setup A                    | A: strength/SNR | Setup B                   | B: strength/SNR | Empty channel, A/B | Verdict             |
| ---------- | ---- | ---- | ------------- | -------------------------- | --------------- | ------------------------- | --------------- | ------------------ | ------------------- |
| 2026-01-15 | 1910 | 6090 | Example Radio | rod at the window, in hand | 46/22           | the same plus 3 m of wire | 55/15           | 21 / 33            | B worse: more noise |

The line is an invented example. Write the antenna setup into the name of every scan or export you keep as well; the reference radio's workflow does the same ([ATS Mini overview](/receivers/ats-mini-berndt/)).

## Instruments {#instruments}

| Instrument                                                             | What it shows                                                                     | Good for                                                                                                                                                     | What it cannot do                                                                                                                             |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| The receiver itself                                                    | Signal strength and, on some radios, SNR on one frequency                         | Everything on this page                                                                                                                                      | The numbers are not calibrated. Compare only readings of the same radio on the same frequency.                                                |
| A second receiver                                                      | The same station at the same moment                                               | Telling fading (both dip together) from an effect of your change (only one changes)                                                                          |                                                                                                                                               |
| Spectrum analyser, for example a [tinySA](https://tinysa.org/wiki/)    | Strength against frequency for a whole band at once, and over time as a waterfall | Seeing the noise floor of antenna A and antenna B side by side; spotting a noise source by its pattern; finding the strong stations that overload a receiver | It is less sensitive than a receiver, and its 50 ohm input cannot judge a telescopic rod. Procedures: [Measuring with a tinySA](./tinysa.md). |
| Antenna analyser or VNA, for example a [NanoVNA](https://nanovna.com/) | How the antenna itself behaves against frequency: resonance, impedance, SWR       | Tuning a resonant antenna or a tuned loop; measuring a loop's inductance; checking a transformer or a choke you wound                                        | It says nothing about noise or reception. Procedures: [Measuring with a NanoVNA](./nanovna.md).                                               |
| LCR meter                                                              | Inductance and capacitance of a part                                              | Checking a loop or a coil against the [formula](./design-rules.md#loops)                                                                                     |                                                                                                                                               |

A **VNA** (vector network analyser) sends a tiny test signal of its own into the antenna and measures what comes back. Peter Neufeld used an LCR meter and a NanoVNA on his loop for the ATS Mini: 5.6 µH, and a flat response from 1 MHz to above 15 MHz ([build sheet](./build-sheets.md#broadband-loop)).

What each of the two can and cannot tell you, with procedures: [Measuring with a tinySA](./tinysa.md) and [Measuring with a NanoVNA](./nanovna.md). The ATS Mini firmware can also work together with one: [TinySA link](/receivers/ats-mini-berndt/tinysa).

Static can destroy an instrument's input as easily as a receiver's. Discharge a long wire to ground before you connect it.

### SWR, and why it rarely matters for listening {#swr}

**SWR** (standing wave ratio) says how well an antenna is matched to its cable, usually 50 ohms. 1 is perfect. Transmitting amateurs watch it closely, because a mismatch sends power back into the transmitter.

For listening it matters much less. A mismatch loses a few dB of station and of outside noise alike. As long as the outside noise stays above the receiver's own ([test above](#enough-antenna)), the SNR does not change.

It does matter in three cases:

- **Resonant antennas**, such as an FM dipole: the SWR dip shows where the antenna is tuned.
- **Tuned loops:** the dip shows the resonance, and how sharp it is.
- **Long cables at high frequencies**, where losses add up.

## What you cannot measure at home {#limits}

- **Absolute field strength** and the **gain** or **pattern** of an antenna. That needs calibrated instruments and an open test site.
- **A result that holds for every day.** The ionosphere changes by the hour, natural noise with the season and the weather, man-made noise with what the neighbours switch on. Repeat a comparison on several days before you rebuild anything.
- **The SNR in SSB on some receivers.** On the ATS Mini the numbers mean little in USB and LSB; do antenna tests in AM ([limits of its numbers](/receivers/ats-mini-berndt/signal#limits)).

Your ears have the last word. A meter reading that you cannot hear is not an improvement.

## Sources {#sources}

- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf): when more antenna stops improving the SNR.
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/): the noise test as the criterion for "enough gain, no amplifier needed".
- RSGB EMC Committee: [The Background Noise on the HF Amateur Bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf) (2017): the 6 dB by which the outside noise should exceed the receiver's own. The figures for what is left to gain are calculated by adding noise powers.
- ITU-R Recommendation [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): noise against frequency, time of day and season.
- Wikipedia: [Decibel](https://en.wikipedia.org/wiki/Decibel), [Signal-to-noise ratio](https://en.wikipedia.org/wiki/Signal-to-noise_ratio), [S meter](https://en.wikipedia.org/wiki/S_meter), [Standing wave ratio](https://en.wikipedia.org/wiki/Standing_wave_ratio), [Network analyzer](<https://en.wikipedia.org/wiki/Network_analyzer_(electrical)>).
- [tinySA](https://tinysa.org/wiki/) and [NanoVNA](https://nanovna.com/): the two instruments named as examples.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/): the measurements quoted under Instruments.
- The comparison table, the list of test signals, the log line and the drawing are illustrations written for this page, not measurements. The decibel table and the comparison method were first written for [Signal and noise](/receivers/ats-mini-berndt/signal) and are the general form of what that page does on the ATS Mini.
