# Signal and noise

Whether you can listen to a station depends less on how strong it is than on how far it stands above the noise. This page explains the ratio, where noise comes from, and how to judge a change of place or antenna with any radio that shows a signal strength.

## In short {#short}

- **Aim for the highest SNR, not the highest RSSI.** A louder meter reading is good only when the station rises above the noise with it ([the goal](#goal)).
- At home, noise is often the real limit: chargers, LED lamps, storms, your spot in the building ([local noise](#local-noise)).
- Noise comes from three places, each with a different remedy ([where the noise comes from](#noise-floor)).
- Change one thing at a time and judge it over a minute ([comparing two setups](#compare)).
- A two-minute test tells you whether more antenna can help at all ([is more antenna worth it](#antenna-test)).

## Local noise {#local-noise}

At home, noise is often the real limit:

- LED lamps, USB chargers and switching power supplies radiate buzzing and hash across the shortwave bands.
- A thunderstorm within a few hundred kilometres adds crackle, mainly below 10 MHz.
- Your location indoors, on the wrong side of the building, makes a difference of several S units.

Why noise sets the limit, and what to do about it: [Antenna basics](/learn/antennas/#noise).

## The goal {#goal}

**Choose the place, antenna position and settings that give the highest SNR. Do not chase RSSI.**

- More RSSI is good only when SNR rises with it.
- If two positions give the same SNR, they are equally good, even if one shows more RSSI.
- A position whose SNR holds steadily at 15 beats one that peaks at 25 and keeps dropping to 3.
- **A bad SNR cannot be repaired afterwards.** Once noise is mixed into the signal, an amplifier or a longer wire makes both louder together. What counts is keeping the noise out in the first place ([Neufeld's antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/) explains this with a nightingale and a hearing aid).
- Indoors, noise from your own devices usually limits you more than the station's strength. Removing a noise source often gains more than a longer antenna.
- If the best position still gives SNR below about 10, the limit is propagation, not your room. Try another time or another frequency of the same broadcaster: the [Planner](/planner/) shows which are likely now.

## Comparing two setups {#compare}

1. Tune to a steady station. A strong broadcaster that is not fading much is easiest.
2. Watch the signal readings for a full minute and note them a few times. Note where the SNR sits most of the minute, ignoring short spikes.
3. Change **one** thing. Wait another minute and note again.
4. Treat a change of 3 dB or more in SNR as real. 1 or 2 dB is normal flicker.

The same method with a log to keep and the instruments that can help: [Measuring antennas](/learn/antennas/measuring#a-b).

| RSSI               | SNR          | Meaning                                 | Keep it? |
| ------------------ | ------------ | --------------------------------------- | -------- |
| Up                 | Up           | More station                            | Yes      |
| Same or a bit down | Up           | Less noise: you removed a noise source  | Yes      |
| Up                 | Same or down | More noise, or overload                 | No       |
| Down               | Down         | Less station                            | No       |
| Any                | Same         | No difference; pick the more convenient | Either   |

A real example of changing one thing: on one morning the owner of an ATS Mini listened to the same FM station with two different USB cables, one after the other. The SNR went from 4 to 15 on the status line and the radio went from mono to stereo. One station and one pair of readings, so an observation and not a rule: [The USB cable](/receivers/ats-mini-berndt/signal#usb-cable).

## Where the noise comes from {#noise-floor}

Noise reaches the radio from three places. Each needs a different answer, so it pays to find out which one you have. (Why the noise, and not the station's strength, usually sets the limit: [Antenna basics](/learn/antennas/#noise).)

| Noise           | Source                                                                                                             | How to recognise it                                                                              | What helps                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Band noise      | The atmosphere, distant thunderstorms, the sum of all far-away electrical devices                                  | An even hiss that is there everywhere, also outdoors far from houses. Stronger on the low bands. | Nothing. It is the floor every listener has.           |
| Household noise | Chargers and USB power supplies, LED lamps and dimmers, monitors, routers, TVs, solar inverters, DSL lines         | Buzz, hash or regular spikes. Drops when the device is switched off or you walk away.            | Distance, battery operation, switching the device off. |
| The radio's own | Its processor, display, backlight and audio amplifier. They make "birdies": steady whistles on certain frequencies | Still there with the antenna pushed in or unscrewed.                                             | Another frequency. No antenna work will remove it.     |

### Finding a household source {#noise-hunt}

Tune to an **empty** channel between stations. Now there is no station, so the signal reading shows only noise: your noise floor. Lower is better.

Switch suspect devices off one at a time and watch the reading. When it drops, you found one. Then go back to a station and confirm that SNR rose. You can also carry the radio around as a detector: the reading rises as you approach the culprit.

Slow swings on a station are not noise but fading (see [Day, night and the sun](./day-night-and-the-sun.md#propagation)).

### Is more antenna worth it? {#antenna-test}

A two-minute test tells you whether a longer wire can help at all. Stay on the empty channel, in the band you want to listen to:

1. Push the telescopic antenna in completely. Note RSSI and listen to the hiss.
2. Pull it out fully. Note RSSI again.

| Result                                   | Meaning                                                                                                                             | Do this                                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Noise rises clearly with the antenna out | The radio already hears the noise of the outside world. More wire or an amplifier would raise station and noise by the same amount. | Improve the **place**, not the antenna.               |
| Noise hardly changes                     | The radio's own noise is the limit. It is not getting enough from the antenna.                                                      | More antenna helps: ground it, raise it, lengthen it. |

This is the rule used for active antennas: once the noise picked up from outside clearly exceeds the electronics' own noise, more height or length raises the meter reading but no longer the SNR ([DL4ZAO, Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf)). The general form of this test, with a drawing: [Is the antenna big enough?](/learn/antennas/measuring#enough-antenna)

::: tip Try it in the Planner
Compare a broadcast rated likely with one rated borderline: the Planner assumes a quiet spot, so at a noisy window expect the borderline ones to fall away first. The assumptions are listed in [How we calculate](/planner/how-we-calculate).
:::

::: info On your ATS Mini
Where the two numbers are on the display, the signal plotter, and the birdies of this radio: [Signal and noise on the ATS Mini](/receivers/ats-mini-berndt/signal).
:::

## Sources {#sources}

- Peter Neufeld: [A little antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/): why noise cannot be repaired afterwards.
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf) (2023, machine-translated): when more antenna stops improving the SNR.
- Own measurement, 3 December 2026: the USB cable example in [Comparing two setups](#compare).
- The SNR thresholds and the drawings are illustrations written for this page, not measurements.
