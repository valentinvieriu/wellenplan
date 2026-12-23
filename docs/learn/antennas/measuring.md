# Measuring antennas

Find out whether one antenna, or one place, is better than another, with nothing but the signal numbers of your own radio. Two tests do most of the work: [Is the antenna big enough?](#enough-antenna) and [A against B](#a-b). Some questions need [an instrument](#instruments).

## What to compare {#what}

- **SNR** (signal-to-noise ratio) says how far the station stands above the noise. It decides which setup is better. If your radio does not show it, use your ears: how clear are the words?
- **Signal strength** (S-meter or RSSI) is the station **plus** the noise. A laptop beside the radio raises it as much as a stronger station does, so it never decides anything alone.
- **The noise floor** is the signal strength on an **empty** channel, between two stations. Lower is better.

The ATS Mini shows the first two: `SIGNAL:52/34` means signal strength 52, SNR 34 ([more](/receivers/ats-mini-berndt/signal#numbers)).

### Decibels in one minute {#decibels}

Both numbers are in decibels (dB), which count in multiplications, not additions:

- **3 dB** is twice the power, and the smallest change worth acting on.
- **6 dB** is four times the power, or twice the voltage. It is one S-unit: S1 to S9 go up in steps of 6 dB, and anything stronger is "S9 plus 10 dB".
- **10 dB** is ten times the power, **20 dB** a hundred times.

## Is the antenna big enough? {#enough-antenna}

This tells you whether more antenna can help at all.

1. Tune to an **empty** channel in the band you want to hear. Use AM, and a fixed gain if the radio allows it.
2. Take the antenna off, or push the rod in completely. Note the signal strength.
3. Put the antenna on, or pull the rod out fully. Note it again.

![Two pairs of bars showing the noise on an empty channel with the antenna off and on. Left, the noise rises by 1 dB: the radio hears mostly itself, so more antenna helps. Right, it rises by 10 dB: the radio already hears the noise outside, so improve the place instead.](./img/measuring-noise-limit.svg)

| Noise rises by | SNR still to gain from size | Do this                                                           |
| -------------: | --------------------------: | ----------------------------------------------------------------- |
|           1 dB |                        7 dB | More antenna: a ground first, then height, then length            |
|           3 dB |                        3 dB | A ground or more height is still worth trying                     |
|   6 dB or more |              1.3 dB or less | Find a quieter **place**, or use an antenna with a [null](#nulls) |

Once the radio hears the noise outside, a longer wire or an amplifier raises station and noise together, and the SNR stays the same ([why](./index.md#enough)).

Do the test on each band you use, by day and after dark. Natural noise is stronger on the low bands and at night, so an antenna that is big enough on 49 m in the evening can be too small on 19 m at noon.

## A against B {#a-b}

For two antennas, two places, or one antenna with and without a ground wire.

1. Tune to a [steady station](#test-signals).
2. **Setup A:** watch for a full minute. Note where the signal strength and the SNR sit most of the time.
3. Change **one** thing to get setup B. Watch another minute and note again.
4. **Go back to A.** If it now reads differently from step 2, the band has changed in the meantime. Start again.
5. Judge by the SNR: 3 dB or more is real, less is flicker.

| Signal strength    | SNR          | Meaning                                | Keep B?                  |
| ------------------ | ------------ | -------------------------------------- | ------------------------ |
| Up                 | Up           | More station                           | Yes                      |
| Same or a bit down | Up           | Less noise                             | Yes                      |
| Up                 | Same or down | More noise, or the radio is overloaded | No                       |
| Down               | Down         | Less station                           | No                       |
| Same               | Same         | No difference                          | Take the more convenient |

- **Signal up, SNR down?** Lower the radio's gain a few steps. If the SNR comes back, the radio was overloaded and the antenna is fine.
- **The station fades?** Compare the dips, not the peaks. An SNR that holds at 15 beats one that peaks at 25 and keeps dropping to 3.

The ATS Mini handbook has [a worked example](/receivers/ats-mini-berndt/signal#usb-cable).

### Steady test signals {#test-signals}

- **Longwave or mediumwave by day**, from a station close enough to arrive by [ground wave](/learn/day-night-and-the-sun#propagation). It does not fade.
- **A local FM station** for FM antennas. Reflections change it over 10 to 30 cm, so move slowly ([why](./fm.md#multipath)).
- **A strong shortwave broadcaster in its best hour.** It fades, but slowly. The [Planner](/planner/) lists what is likely now.
- **A time signal**, such as WWV on 5, 10 and 15 MHz, to check whether a band is open. It is often weak in Europe.

Hearing nothing? Tune a public receiver such as the [University of Twente WebSDR](http://websdr.ewi.utwente.nl:8901/) to the same frequency, to see whether the station is on air.

## Finding nulls and noise sources {#nulls}

A null is a direction from which an antenna hears almost nothing.

- **Find a loop's null:** tune to a ground-wave station and turn the loop slowly. The signal drops sharply in two positions, half a turn apart. If the drop is shallow, something else is receiving too, usually the cable: [add a choke](./design-rules.md#feed).
- **Use it against noise:** tune to the buzz on an empty channel and turn the loop until the buzz is weakest. Then check a station. If its SNR rose, keep that position.
- **Find the source:** carry the radio through the rooms on an empty channel. The noise rises near the culprit ([more](/learn/signal-and-noise#noise-hunt)).

## Keeping a log {#log}

One evening proves little: reception changes with the hour, the season and the sun. Repeat a comparison on another day before you rebuild anything. Four lines per comparison are enough (invented numbers):

```text
2026-01-15 19:10 UTC, 6090 kHz, Example Radio
A: rod at the window, in the hand   46/22   empty channel 21
B: the same plus 3 m of wire        55/15   empty channel 33
B is worse: more noise
```

## Which instrument for which question {#instruments}

| Question                                               | Instrument                  | How                                                                                                                        |
| ------------------------------------------------------ | --------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Was that fading, or my change?                         | A second radio              | Both dip together: fading                                                                                                  |
| How much noise is there across a band, and from where? | Spectrum analyser (tinySA)  | [Compare](./tinysa.md#band-noise), [hunt](./tinysa.md#noise-hunt)                                                          |
| Is a strong station overloading the radio?             | Spectrum analyser           | [Find the strongest signal](./tinysa.md#overload)                                                                          |
| What do my radio's numbers mean?                       | Spectrum analyser as source | [Feed in a known signal](./tinysa.md#generator)                                                                            |
| Where is my dipole or loop tuned?                      | Antenna analyser (NanoVNA)  | [Dipole](./nanovna.md#dipole), [loop](./nanovna.md#tuned-loop)                                                             |
| Are my coil, transformer, choke or cable right?        | Antenna analyser            | [Coil](./nanovna.md#lc), [transformer](./nanovna.md#transformer), [choke](./nanovna.md#choke), [cable](./nanovna.md#cable) |

::: warning Static destroys inputs
A long wire collects charge. Touch its end to ground before you connect it to a radio or an instrument, and never connect an outdoor antenna with a thunderstorm near.
:::

### SWR rarely matters for listening {#swr}

SWR (standing wave ratio) says how well an antenna matches its cable, usually 50 ohms. 1 is perfect. It matters to people who transmit, because a mismatch sends power back into the transmitter.

A mismatch costs a listener a few dB of station and of noise alike, so the SNR stays the same while the [noise test](#enough-antenna) is passed. SWR is still useful for one thing: its dip shows **where** a resonant antenna, such as an FM dipole or a tuned loop, is tuned.

## Limits {#limits}

- **Compare readings of one radio on one frequency only.** Its numbers are not calibrated.
- **Avoid USB and LSB.** On the ATS Mini the numbers mean little there ([limits](/receivers/ats-mini-berndt/signal#limits)).
- **Gain, pattern and absolute field strength** cannot be measured at home. That takes calibrated instruments and an open test site.
- **Your ears have the last word.** An improvement that you cannot hear is not one.

## Sources {#sources}

- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf), when more antenna stops improving the SNR.
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/), the noise test.
- RSGB EMC Committee: [The Background Noise on the HF Amateur Bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf), the 6 dB rule.
- Wikipedia: [Decibel](https://en.wikipedia.org/wiki/Decibel), [S meter](https://en.wikipedia.org/wiki/S_meter), [Standing wave ratio](https://en.wikipedia.org/wiki/Standing_wave_ratio).
