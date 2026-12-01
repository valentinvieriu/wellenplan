# Signal and noise

This page explains the two numbers after **SIGNAL** on the display, what good values look like, how to use the signal plotter to find the best place and antenna position, and what the stereo percentage on FM means.

## The two numbers {#numbers}

The display shows, for example, `SIGNAL:52/34`:

| Part | Name | What it measures                                                                                                                     | Plotter         |
| ---- | ---- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| `52` | RSSI | Everything arriving at the antenna input on this frequency, in dBµV (0 to 127): the station **plus** the noise.                      | green, top half |
| `34` | SNR  | How far the station stands above the noise, in dB. 34 means the station is 34 dB stronger than the noise around it.                  | yellow, bottom  |
| `:`  |      | Not part of the reading. The colon means the current settings are saved (see [Save-status indicator](./controls.md#save-indicator)). |                 |

**SNR is the number you care about.** It decides whether you can understand the station. RSSI cannot tell station from noise: a laptop next to the radio raises RSSI as much as a stronger station does. Use RSSI only to work out _why_ SNR changed.

Two readings show the difference:

| Display        | What it means                                                                     |
| -------------- | --------------------------------------------------------------------------------- |
| `SIGNAL:40/5`  | Lots arriving, but almost all of it is noise. Hard to listen to.                  |
| `SIGNAL:25/20` | Less arriving, but the station stands well clear of the noise. Easy to listen to. |

### What is a good SNR {#good-snr}

Rules of thumb for **AM** on shortwave and mediumwave. They come from general listening experience, not from the firmware author, and they shift with band, programme and your ears:

| SNR (second number) | What you hear                              | Example        |
| ------------------: | ------------------------------------------ | -------------- |
|                 0-3 | A carrier at most, no words                | `SIGNAL:18/2`  |
|                 4-9 | Weak: words come and go, an ID is possible | `SIGNAL:31/7`  |
|               10-19 | Listenable with background noise           | `SIGNAL:38/14` |
|                 20+ | Comfortable                                | `SIGNAL:44/24` |

So `SIGNAL:52/34` is a strong, clean signal. There is nothing to improve; remember how it looks on the plotter as your reference for "good".

FM needs more SNR than AM to sound clean, and on FM the radio shows a second meter, the stereo percentage. `52/34` on FM is enough for full stereo; see [FM: the stereo percentage](#fm-stereo).

There is no "good RSSI" on its own. An RSSI of 30 can be excellent (if SNR is 25) or useless (if SNR is 2).

## The goal {#goal}

**Choose the place, antenna position and gain that give the highest SNR. Do not chase RSSI.**

- More RSSI is good only when SNR rises with it.
- If two positions give the same SNR, they are equally good, even if one shows more RSSI.
- A position whose SNR holds steadily at 15 beats one that peaks at 25 and keeps dropping to 3.
- Indoors, noise from your own devices usually limits you more than the station's strength. Removing a noise source often gains more than a longer antenna.
- If the best position still gives SNR below about 10, the limit is propagation, not your room. Try another time or another frequency of the same broadcaster.

## Reading the signal plotter {#plotter}

Single readings mislead on shortwave because signals fade within seconds. The [signal plotter](./scanning.md#plotter-monitor) draws a minute of both values:

- **Top half, green:** RSSI. Higher is more arriving.
- **Bottom half, yellow:** SNR. Higher is cleaner. This is the line to watch.
- **Dotted line:** separates the two halves.
- **White vertical line:** the current second (useful for FT8 timing).

The plot has no printed scale. Read the values from the `SIGNAL` numbers and use the plot for the shape: is the line steady, does it dip, did it jump when you changed something?

Turn it on with [Backlight](./controls.md#backlight) 90 (20 and 50 work too, but at 50 a Freeze long press saves a screenshot) with the decoder off.

The pictures below are drawn for this page to show typical patterns; they are not screenshots. A real screenshot from the author is on [Files and formats](./files.md#station-list), with the plotter at its left edge.

### Steady and strong

![Plotter illustration: SIGNAL:52/34, green line high and flat in the top half, yellow line high and flat in the bottom half](./img/plotter-strong.svg)

Both lines high and flat. `SIGNAL:52/34`. This is what "good" looks like. A local mediumwave station or a strong shortwave broadcaster in the evening can look like this.

### Fading

![Plotter illustration: SIGNAL:47/12, green and yellow lines swing up and down together, the yellow line touching the bottom at the deepest dips](./img/plotter-fading.svg)

Both lines swing up and down **at the same moment**, over several seconds. The station's own signal is fading on its way through the ionosphere; the noise stays the same, so SNR falls with it. Your setup did not cause this and cannot fix it.

What to look for: **how low the yellow dips go.** If they touch the bottom, words drop out at each dip. When comparing two antenna positions in fading, compare the dips, not the peaks.

### A noise source removed

![Plotter illustration: SIGNAL:39/5 before, SIGNAL:38/16 after a dashed line marking the charger being unplugged; the green line stays at the same height, the yellow line jumps up and becomes smooth](./img/plotter-less-noise.svg)

The charger is unplugged halfway through the minute. The display goes from `SIGNAL:39/5` to `SIGNAL:38/16`.

What to look for: the **green line barely moves, the yellow line jumps up**, and the yellow line becomes smoother. The charger was adding noise; the station was there all along. Keep the change.

This is the most common win indoors. A ragged, nervous yellow line is a hint that something nearby is making noise.

### More antenna, but more noise

![Plotter illustration: SIGNAL:38/16 before, SIGNAL:47/6 after a dashed line marking a long wire being added; the green line rises, the yellow line falls and becomes ragged](./img/plotter-more-noise.svg)

A long wire is clipped to the telescopic antenna halfway through. The display goes from `SIGNAL:38/16` to `SIGNAL:47/6`.

What to look for: the **green line rises but the yellow line falls.** RSSI went up by 9, so it looks like an improvement, but the wire picked up more noise than station, or overloaded the radio. Undo it, or try the fix below.

## Comparing two setups {#compare}

1. Tune to a steady station. A strong broadcaster that is not fading much is easiest.
2. Let the plotter run a full minute and note the `SIGNAL` numbers a few times. Note where the yellow line sits most of the minute, ignoring short spikes.
3. Change **one** thing. Wait another minute and note again.
4. Treat a change of 3 dB or more in SNR as real. 1 or 2 dB is normal flicker.

| Green (RSSI)       | Yellow (SNR) | Meaning                                 | Keep it? |
| ------------------ | ------------ | --------------------------------------- | -------- |
| Up                 | Up           | More station                            | Yes      |
| Same or a bit down | Up           | Less noise: you removed a noise source  | Yes      |
| Up                 | Same or down | More noise, or overload                 | No       |
| Down               | Down         | Less station                            | No       |
| Any                | Same         | No difference; pick the more convenient | Either   |

### Worked example {#example}

An evening on a 49 m broadcaster, radio on the desk. Each row is one change, judged after a minute on the plotter:

| Step | Change                                     | Display        | Verdict                                                                               |
| ---: | ------------------------------------------ | -------------- | ------------------------------------------------------------------------------------- |
|    1 | Start: desk, next to laptop, USB charging  | `SIGNAL:39/5`  | Weak, ragged yellow line                                                              |
|    2 | Unplug the USB cable, run on battery       | `SIGNAL:38/16` | Green same, yellow +11: the charger was the noise. Keep.                              |
|    3 | Move to the window, antenna fully extended | `SIGNAL:46/22` | Both up: more station. Keep.                                                          |
|    4 | Tilt the antenna sideways                  | `SIGNAL:45/22` | SNR the same: makes no difference. Either.                                            |
|    5 | Clip a long wire to the antenna            | `SIGNAL:55/15` | Green up, yellow down by 7. Worse.                                                    |
|    6 | Keep the wire, lower Gain a few steps      | `SIGNAL:47/23` | Yellow back up: step 5 was overload. Equal to step 4, so the wire gains nothing here. |

Result: window, battery, telescopic antenna, `SIGNAL:46/22`. Comfortable listening, and the noise from the desk was the biggest problem, not the antenna.

The numbers are an illustration. Your values depend on the station, the band, the time and your home.

## Finding a noise source {#noise-floor}

Tune to an **empty** channel between stations. Now there is no station, so the green line shows only noise: your noise floor. Lower is better.

Switch suspect devices off one at a time and watch the green line: chargers and USB power supplies, LED lamps and dimmers, computer monitors, the router's power supply, a TV, solar inverters. When the line drops, you found one. Then go back to a station and confirm that SNR rose.

Regular spikes, a buzz, or a floor that stays high no matter where you point the antenna are typical of devices in the house. Slow swings on a station are fading (see [above](#fading)).

## Tuning the telescopic antenna {#antenna}

### How the antenna works on this radio {#how-whip-works}

The telescopic antenna is about 70 to 76 cm long. That is tiny compared with the waves it receives: in the 49 m band the waves are 49 m long, on mediumwave about 300 m. At these lengths it does not work like a tuned antenna. It works like one plate of a small capacitor that picks up the electric field around it. The other plate is ground, and the radio's small case is not enough for that. **The radio needs a second half:** your hand and body, a cable plugged into it, or a wire. Peter Neufeld measured this on the ATS Mini: without a ground reference the sensitivity drops markedly, and touching ground raised the SNR ([Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/), [ground and counterpoise notes](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/)).

What follows from that:

- **Holding the radio is part of the antenna.** On a table or in a stand, reception is often worse than in your hand.
- **Length on shortwave and mediumwave: pull it out fully.** A longer antenna directly on the radio, beyond about 1 m, rarely improves SNR (Neufeld).
- **Place matters more than angle.** The antenna picks up the electric field, which is exactly what household electronics radiate at close range. Moving away from them helps more than tilting the antenna.
- **FM is different.** At 100 MHz the wave is 3 m long, and the extended antenna is roughly a quarter of that: a real antenna. Here angle and small moves matter, see [FM](#fm-stereo).

### Hands-on: one antenna session {#antenna-session}

Take a steady station in AM, ideally in the evening, and turn on the plotter (Backlight 90). For each step: wait a minute, note `SIGNAL`, and keep the change only if SNR rises by 3 or more.

| Step | Try                                                                                                              | What to look for                                                                                                                             |
| ---: | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
|    1 | Baseline: radio on the table, antenna fully extended and upright, on battery, nothing plugged in                 | Note `SIGNAL`. This is your reference.                                                                                                       |
|    2 | Pick the radio up and hold it normally                                                                           | SNR up: the radio was missing its ground. This is the usual result.                                                                          |
|    3 | Put it down, then plug in headphones, or a USB cable whose other end hangs free (not in a charger)               | If SNR comes close to step 2, that cable gives the radio its ground while it stands.                                                         |
|    4 | Plug the free end of that USB cable into a charger or computer                                                   | SNR down, yellow line ragged: that device brings noise. Unplug it again.                                                                     |
|    5 | Angle: upright, slanted, flat; then turn the radio by a quarter turn                                             | On shortwave the differences are usually small, because signals from the ionosphere arrive at mixed angles. Keep the best, ignore 1 or 2 dB. |
|    6 | Place: at the window, other rooms, a higher floor, the balcony                                                   | Often the biggest gain after the ground. Concrete walls block; noise falls off quickly with distance from a device.                          |
|    7 | More wire: clip 3 to 10 m of insulated wire to the antenna tip and lead it to the window or along a curtain rail | RSSI rises. Keep it only if SNR rises too. If SNR falls, lower [Gain](./controls.md#gain-agc): if SNR comes back, the radio was overloaded.  |

A typical result: the radio held in the hand or with headphones plugged in, at the window, antenna fully out.

Collapsing the antenna on shortwave is only worth trying against overload, for example a very strong station nearby that distorts or appears where it should not. Lowering Gain does the same in finer steps.

Do these tests in AM. In SSB, touching the antenna base can make the pitch wobble (Neufeld).

**Careful with long wires.** The radio's AM input has no protection against static discharge; Neufeld had to replace the receiver chip after antenna experiments. Do not connect or touch long wires when a thunderstorm is near, keep away from power lines, and do not run wires outdoors in a way that could fall onto anything.

### Mediumwave {#mediumwave}

On mediumwave the antenna is very short compared with the wave, and household noise is strong. The firmware author notes that close to people the rod antenna mostly shows interference on mediumwave, while a loop antenna brings in more ([Band monitor notes](./scanning.md#band-monitor)). A loop picks up the magnetic part of the wave and much less of the electric noise around devices ([SWLing Post on indoor antennas](https://swling.com/blog/2018/02/indoor-shortwave-antenna-options-to-pair-with-a-new-sdr/)). With the built-in antenna: listen after dark, hold the radio, go to the window, and expect only the stronger stations.

## FM: the stereo percentage {#fm-stereo}

On FM the display shows `STEREO`, or a smaller `46% STEREO`.

### What it means {#stereo-meaning}

An FM stereo broadcast sends the mono sum of both channels plus a separate difference signal that turns it into stereo. The difference signal needs a much better signal to sound clean. So when reception gets weaker, the radio's chip gradually fades the difference signal out, blending from stereo towards mono, so you hear less hiss. The percentage is how much stereo separation is left: 100 % is full stereo, 0 % is mono.

- The firmware shows the big word `STEREO` from 95 %. Below that, a smaller word with the percentage in front ([Stereo blend](./controls.md#stereo-blend)).
- A red label only means that the station sends stereo (its pilot tone is present). If the label is not red, the station is probably broadcasting in mono, and no antenna will change that.
- A lower percentage is not a fault. It is the radio deciding that reception is not good enough for clean stereo.

With its default settings the Si4732 chip decides like this ([Silicon Labs AN332](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf), [PU2CLR library documentation](https://pu2clr.github.io/SI4735/extras/apidoc/html/group__group12.html)). The firmware may change these settings and the devlog does not say, so treat the figures as a guide:

| Measure                        | Full stereo from | Mono below |
| ------------------------------ | ---------------: | ---------: |
| RSSI (first number)            |               49 |         30 |
| SNR (second number)            |               27 |         14 |
| Multipath (reflections, 0-100) |      20 or lower | 60 or more |

Each of the three can pull the percentage down. Multipath is not shown on the display: it is the same signal arriving a second time, slightly late, after bouncing off buildings or hills.

| Display                         | What it means                                                                         |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| `SIGNAL:52/34` and `STEREO`     | Above both thresholds: full stereo. Nothing to improve.                               |
| `SIGNAL:41/22` and `46% STEREO` | Between the thresholds: the radio is blending. A better position can bring it up.     |
| `SIGNAL:27/11` and a low %      | Below the thresholds: mostly mono, and still some hiss.                               |
| `SIGNAL:55/35` but `70% STEREO` | Strong and clean, yet not full stereo: probably reflections. Move the radio a little. |

### Raising it {#stereo-raise}

Use the percentage as your meter, together with the plotter (it works in FM too):

1. Pull the antenna out fully.
2. Try it **flat (horizontal)**. In Germany almost all FM transmitters send horizontally polarised signals ([list of German FM transmitters](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland)). Then turn the radio in steps of about 45° and watch the percentage.
3. Move the radio in small steps, 10 to 30 cm along the windowsill or the shelf. With reflections, reception changes over very short distances, and a small move can turn 70 % into 100 %.
4. Try holding it and putting it down; your body changes the pattern as well.
5. Go higher and nearer the window, away from noise sources, as on AM.
6. A very strong local transmitter can overload the radio: then shortening the antenna can help.

If a station will not reach full stereo and it is mostly speech, [forced mono](./controls.md#forced-mono) (Backlight 46 or 47) removes the remaining hiss. For music, accept the blend: the chip already chose the best compromise.

## Things to try {#things-to-try}

Roughly in order of effort:

1. Unplug the charger and run on battery.
2. Give the radio its ground: hold it, plug in headphones, or a USB cable with a free end (see [the antenna session](#antenna-session)).
3. Extend the telescopic antenna fully.
4. Go to the window, away from LED lamps, computers and switch-mode power supplies.
5. Compare positions and times of day.
6. Add a modest external wire. If SNR falls while RSSI rises, lower [Gain](./controls.md#gain-agc). If SNR comes back, the radio was overloaded.
7. On FM, use the [stereo percentage](#fm-stereo) as a second meter: antenna flat, small moves.

Avoid unsafe outdoor antenna arrangements near power lines and during thunderstorms. Observe local rules on reception: focus on public broadcasting, publicly intended weather services and permitted amateur reception. In Germany, non-public communications are subject to legal restrictions.

## Sources {#sources}

- Peter Neufeld, [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (June 2025) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (September 2025): the telescopic antenna as a capacitive probe, the need for a ground reference, the 1 m length limit, the missing input protection. Measured on V1 to V3S units; the V4 antenna input is assumed to be the same.
- Silicon Labs [AN332, Si47xx Programming Guide](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf) and the [PU2CLR SI4735 library documentation](https://pu2clr.github.io/SI4735/extras/apidoc/html/group__group12.html): default stereo blend thresholds.
- [SWLing Post: indoor shortwave antenna options](https://swling.com/blog/2018/02/indoor-shortwave-antenna-options-to-pair-with-a-new-sdr/): why a whip picks up household noise and a loop less.
- Wikipedia: [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland): polarisation of German FM transmitters.
- The SNR ranges for AM, the plotter drawings and the worked example are illustrations written for this page, not measurements.
