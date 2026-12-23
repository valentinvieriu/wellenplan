---
description: How to find out whether one antenna or one place is better than another, with the signal numbers of your own radio.
---

# Comparing antennas

Find out whether one antenna, or one place, is better than another, with nothing but the signal numbers of your own radio. This is the full method behind the quick comparison of lesson 4.

## The short version {#short}

1. **Take a steady station.** A fading one hides the difference.
2. **Change one thing at a time.**
3. **Judge by the SNR.** 3 dB or more is real, less is flicker. The signal strength [also rises with the noise](/learn/signal-and-noise#goal).
4. **Repeat it on another day** before you rebuild anything.

## A against B {#a-b}

For two antennas, two places, or one antenna with and without a ground wire.

1. Tune to a [steady station](#test-signals).
2. **Setup A:** watch for a full minute. Note where the signal strength and the SNR sit most of the time.
3. Change **one** thing to get setup B. Watch another minute and note again.
4. **Go back to A.** If it now reads differently from step 2, start again.
5. Read the result from the table below.

![Two charts of the SNR over three minutes: setup A, setup B, then A again. In the first the number rises from 10 to 17 with B and falls back to 10 with A: B is better. In the second it rises with B and stays at 17 when A is back: the band has changed, so start again.](./img/measuring-a-b-a.svg)

_The SNR over three minutes. A drawn example._

| Signal strength    | SNR          | Meaning                                | Keep B?                  |
| ------------------ | ------------ | -------------------------------------- | ------------------------ |
| Up                 | Up           | More station                           | Yes                      |
| Same or a bit down | Up           | Less noise                             | Yes                      |
| Up                 | Same or down | More noise, or the radio is overloaded | No                       |
| Down               | Down         | Less station                           | No                       |
| Same               | Same         | No difference                          | Take the more convenient |

- **Signal up, SNR down?** Lower the radio's gain a few steps. If the SNR comes back, the radio was overloaded and the antenna is fine.
- **The station fades?** Compare the dips, not the peaks. 17490 kHz from Kashgar went from `39/07` to `31/00` in three minutes, with the same antenna in the same place. A new antenna in between would have got the blame.
- **No SNR on your radio?** Use your ears: how clear are the words?

An example: 94.5 MHz with one USB cable read `28/04`, with another `26/12`, in the same place two minutes apart. The signal a bit down, the SNR up by 8 dB: less noise, keep the second cable. One pair of readings is no proof, though, so repeat it.

### Steady test signals {#test-signals}

- **Longwave or mediumwave by day**, from a station close enough to arrive by [ground wave](/learn/day-night-and-the-sun#propagation). It does not fade.
- **A local FM station** for FM antennas. Reflections change it over 10 to 30 cm, so move slowly.
- **A strong shortwave broadcaster in its best hour.** It fades, but slowly. The [Planner](/planner/) lists what is likely now.
- **A time signal**, such as WWV on 5, 10 and 15 MHz, to check whether a band is open. It is often weak in Europe.

Hearing nothing? Tune a public receiver such as the [University of Twente WebSDR](http://websdr.ewi.utwente.nl:8901/) to the same frequency, to see whether the station is on air.

## Finding nulls {#nulls}

A null is a direction from which an antenna hears almost nothing.

- **Find a loop's null:** tune to a ground-wave station and turn the loop slowly. The signal drops sharply in two positions, half a turn apart. If the drop is shallow, something else is receiving too, usually the cable: [add a choke](./design-rules.md#feed).
- **Use it against noise:** tune to the buzz on an empty channel and turn the loop until the buzz is weakest. Then check a station. If its SNR rose, keep that position.

## Keeping a log {#log}

Reception changes with the hour, the season and the sun, so one evening proves little. Four lines per comparison are enough (invented numbers):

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

A mismatch costs a listener a few dB of station and of noise alike. The SNR stays the same, as long as the antenna still delivers [enough noise](./index.md#enough). SWR is useful for one thing: its dip shows **where** a resonant antenna, such as an FM dipole or a tuned loop, is tuned.

## Limits {#limits}

- **Compare readings of one radio on one frequency only.** Its numbers are not calibrated.
- **Gain, pattern and absolute field strength** cannot be measured at home. That takes calibrated instruments and an open test site.
- **Your ears have the last word.** An improvement that you cannot hear is not one.

## At your radio {#at-your-radio}

1. **Stay in AM or FM.** In USB and LSB the ATS Mini shows no SNR.
2. **Set Backlight (menu 12) to 90.** The plot holds the last minute, signal in green and SNR in yellow. That is the minute you need for each setup.
3. **Leave the gain alone** between A and B: Gain/AGC (menu 6) on **AGC On** both times. Take a fixed number only when you compare the noise on an empty channel.
4. **Read the pair after SIGNAL:** the first number is the strength, the second the SNR.

How the plot looks when noise goes, comes or fades: [read the plot](/receivers/ats-mini-berndt/signal#plotter).

## Sources {#sources}

- The readings: screenshots of an ATS Mini V4 on 3 and 23 December 2026.
- Wikipedia: [Standing wave ratio](https://en.wikipedia.org/wiki/Standing_wave_ratio).
