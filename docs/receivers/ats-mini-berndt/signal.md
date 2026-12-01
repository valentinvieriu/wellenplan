# Signal and noise

This page explains the two numbers after **SIGNAL** on the display and how to use them to get the most out of the radio: where to put it, what to do with the antenna, which settings matter, and what the stereo percentage on FM means.

## In short {#short}

The display shows, for example, `SIGNAL:52/34`. The second number says how far the station stands above the noise. **Everything on this page is about raising that second number.** For most homes, in order of effect:

1. Run on battery and unplug the USB cable.
2. Go to a window, as high up as you can, away from chargers, LED lamps and screens.
3. Pull the antenna out fully and hold the radio in your hand.
4. Tune exactly on the station and pick a fitting [bandwidth](#settings) (menu 05, a value in kHz: about 4 on AM for a clean station; a rule of thumb).
5. Change one thing at a time and watch the yellow line of the [signal plotter](#plotter) for a minute. The plotter is a graph of the last minute of both numbers; switch it on with Backlight 90 and the decoder off.
6. If the best place still gives less than about 10, the limit is the path through the ionosphere, not your setup: pick another time or frequency in the [Planner](/tools/planner). Between 10 and 20 the steps above are still worth trying. For a reading such as `49/12`: SNR 10 to 19 is listenable and the steps are worth trying; SNR 20 or more needs nothing.

The rest of the page explains why these work and how to check each one on your own radio.

## The two numbers {#numbers}

| Part | Name | What it measures                                                                                                                              | Plotter         |
| ---- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `52` | RSSI | Everything arriving at the radio's input on this frequency, in dBµV (decibels above one microvolt; 0 to 127): the station **plus** the noise. | green, top half |
| `34` | SNR  | How far the station stands above the noise, in dB. 34 means the station is 34 dB stronger than the noise around it.                           | yellow, bottom  |

The colon in `SIGNAL:52/34` is not part of the reading, and the display may show `SIGNAL 49/12` without it; it is the same reading. The colon means the current settings are saved (see [Save-status indicator](./controls.md#save-indicator)).

![Three sketches of one radio channel. Quiet place: a low grey noise block with a tall blue station peak, RSSI 25 measured from the bottom to the top of the peak, SNR 20 measured from the top of the noise to the top of the peak. Noisy place: a high noise block with a small peak on top, RSSI 40, SNR 5. Noisy place on an empty channel: only the high noise block, RSSI 35, SNR 0.](./img/signal-levels.svg)

_RSSI is measured from the bottom to the top of whatever is there. SNR is only the part of the station that sticks out of the noise. Illustration, not a measurement._

**SNR is the number you care about.** It decides whether you can understand the station. RSSI cannot tell station from noise: a laptop next to the radio raises RSSI as much as a stronger station does. Use RSSI only to work out _why_ SNR changed.

| Display        | What it means                                                                                |
| -------------- | -------------------------------------------------------------------------------------------- |
| `SIGNAL:25/20` | Little arriving, but the station stands well clear of the noise. Easy to listen to.          |
| `SIGNAL:40/5`  | Lots arriving, but almost all of it is noise. Hard to listen to, although RSSI is higher.    |
| `SIGNAL:35/0`  | No station at all. On an empty channel RSSI shows your noise level, which is useful to know. |

### Decibels in one minute {#decibels}

Both numbers are in decibels (dB). Decibels count in multiplications, not additions:

|  Step | Means                                                                |
| ----: | -------------------------------------------------------------------- |
|  3 dB | Twice the power. The smallest change worth acting on.                |
|  6 dB | Four times the power. One step ("S-unit") on a classic signal meter. |
| 10 dB | Ten times the power.                                                 |
| 20 dB | A hundred times the power.                                           |

So an SNR of 20 is not "twice as good" as 10: the station stands ten times further above the noise. And a change of 1 or 2 is too small to hear.

### What is a good SNR {#good-snr}

Rules of thumb for **AM**. Shortwave and mediumwave broadcasts are AM, so this table applies to them; SSB and FM differ (for FM see [the stereo percentage](#fm-stereo)). They come from general listening experience, not from the firmware author, and they shift with band, programme and your ears:

| SNR (second number) | What you hear                              | Example                                                      |
| ------------------: | ------------------------------------------ | ------------------------------------------------------------ |
|                 0-3 | A carrier at most, no words                | `SIGNAL:18/2`                                                |
|                 4-9 | Weak: words come and go, an ID is possible | `SIGNAL:31/7`                                                |
|               10-19 | Listenable with background noise           | `SIGNAL:38/14` (`49/12` is strong but only moderately clean) |
|                 20+ | Comfortable                                | `SIGNAL:44/24`                                               |

Two fixed points come from the radio chip itself. With its default settings, which the firmware may change, the Si4732 counts an AM channel as "a station" from RSSI 25 and SNR 5, and below an SNR of about 8 to 10 it starts turning the volume down ([Silicon Labs AN332](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf), seek and soft mute defaults).

The bars example `49/12` (see [the bars](#bars)) sits in the 10 to 19 row: a strong signal, only moderately clean. So `SIGNAL:52/34` is a strong, clean signal. There is nothing to improve; remember how it looks on the plotter as your reference for "good".

FM needs more SNR than AM to sound clean, and on FM the radio shows a second meter, the stereo percentage. `52/34` on FM is enough for full stereo; see [FM: the stereo percentage](#fm-stereo).

There is no "good RSSI" on its own. An RSSI of 30 can be excellent (if SNR is 25) or useless (if SNR is 2).

### The bars under the numbers {#bars}

Under `SIGNAL` the screen has three more indicators, and above it a thin line. None of them tells you anything the two numbers do not, but they are quicker to read at a glance.

![Sketch of the area under SIGNAL with five numbered parts: a thin green gain line on top, the text SIGNAL:39/20, a wide bar whose two green halves almost meet in the middle, a row with two arrows and a lit centre dot, and a staircase of twelve small bars, ten green and two red.](./img/signal-bars.svg)

_The four indicators around the numbers. Illustration, not a screenshot._

| Part                           | What it shows                                                                                                                                                                               | Read it as                                                                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Thin green line above `SIGNAL` | The receiver's gain (AGC, automatic gain control)                                                                                                                                           | See [Gain/AGC](./controls.md#gain-agc).                                                                                                                      |
| Wide bar                       | RSSI, updated very quickly. The two green halves grow from the ends towards the middle. In the author's screenshots it is about half open at RSSI 22, nearly closed at 39 and closed at 49. | A quick view of fading. The author calls it the fast "magic" display of field strength, probably after the "magic eye" tuning indicator of old valve radios. |
| Arrows and centre dot          | Fine tuning (AFC, automatic frequency control). The arrows show which way you are off; the dot lights when the station is tuned exactly and strong enough.                                  | See [Fine tuning and AFC](./controls.md#afc).                                                                                                                |
| Staircase of small bars        | An **S-meter**: RSSI again, on the traditional scale of shortwave receivers. One bar per S-unit. The first ten bars are green and reach S9; each red bar after that is another 10 dB.       | A coarse RSSI. Like RSSI it cannot tell station from noise.                                                                                                  |

**S-units.** Radio listeners have long reported signal strength as S1 to S9, where one S-unit is 6 dB ([decibels](#decibels)) and anything stronger is written "S9 plus 10 dB", "S9 plus 20 dB". The staircase turns RSSI into that scale:

|           Bars | S-meter reading | RSSI on AM and SSB | RSSI on FM |
| -------------: | --------------- | ------------------ | ---------- |
|              5 | S4              | 5 to 10            |            |
|              6 | S5              | 11 to 16           |            |
|              7 | S6              | 17 to 22           | 2          |
|              8 | S7              | 23 to 28           | 3 to 8     |
|              9 | S8              | 29 to 34           | 9 to 14    |
| 10 (all green) | S9              | 35 to 44           | 15 to 24   |
|   11 (one red) | S9 + 10 dB      | 45 to 54           | 25 to 34   |
|   12 (two red) | S9 + 20 dB      | 55 to 64           | 35 to 44   |
| 13 (three red) | S9 + 30 dB      | 65 to 74           | 45 to 54   |

So `SIGNAL:49/12` on shortwave shows eleven bars, the last one red: S9 plus 10 dB. It is a strong signal, but the SNR of 12 says it is only moderately clean, and the staircase cannot show that.

The devlog does not describe the staircase. The table is taken from the open-source ATS Mini firmware, a different project with the same origin as this one ([`getStrength` in its source](https://github.com/esp32-si4732/ats-mini/blob/main/ats-mini/Utils.cpp)). It reproduces the bar count in three of the author's screenshots (`22/13` on AM: 7 bars; `49/12` on AM: 11 bars; `39/20` on FM: 12 bars), so it very probably applies here, but that is inferred. The AFC row was added in August 2025, so older screenshots show only the wide bar and the staircase.

### What the numbers cannot tell you {#limits}

- **They are for comparing, not for measuring.** The chip reports RSSI in dBµV, but on this radio the scale is not calibrated, and the official ATS Mini documentation calls low values unreliable ([ATS Mini manual](https://esp32-si4732.github.io/ats-mini/manual.html)). Compare readings from the same radio on the same frequency; do not compare with another radio.
- **They work in AM and FM.** In USB and LSB the same manual calls both values "almost meaningless", a limit of the chip's SSB extension. Do antenna tests in AM.
- **One reading is one moment.** Shortwave signals fade within seconds. Use the [plotter](#plotter).
- **SNR is the chip's own estimate**, a "metric" in the words of AN332. Your ears have the last word.

## The goal {#goal}

**Choose the place, antenna position and settings that give the highest SNR. Do not chase RSSI.**

- More RSSI is good only when SNR rises with it.
- If two positions give the same SNR, they are equally good, even if one shows more RSSI.
- A position whose SNR holds steadily at 15 beats one that peaks at 25 and keeps dropping to 3.
- **A bad SNR cannot be repaired afterwards.** Once noise is mixed into the signal, an amplifier or a longer wire makes both louder together. What counts is keeping the noise out in the first place ([Neufeld's antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/) explains this with a nightingale and a hearing aid).
- Indoors, noise from your own devices usually limits you more than the station's strength. Removing a noise source often gains more than a longer antenna.
- If the best position still gives SNR below about 10, the limit is propagation, not your room. Try another time or another frequency of the same broadcaster: the [Planner](/tools/planner) shows which are likely now.

## Reading the signal plotter {#plotter}

Single readings mislead on shortwave because signals fade within seconds. The [signal plotter](./scanning.md#plotter-monitor) draws a minute of both values:

- **Top half, green:** RSSI. Higher is more arriving.
- **Bottom half, yellow:** SNR. Higher is cleaner. This is the line to watch.
- **Dotted line:** a line across the middle that separates the two halves.
- **White vertical line:** the current second (useful for FT8 timing).

The plot has no printed scale. Read the values from the `SIGNAL` numbers and use the plot for the shape: is the line steady, does it dip, did it jump when you changed something?

Turn it on with [Backlight](./controls.md#backlight) 90 (20 and 50 work too, but at 50 a Freeze long press saves a screenshot) with the decoder off.

The pictures below are drawn for this page to show typical patterns; they are not screenshots. A real screenshot from the author is on [Files and formats](./files.md#station-list), with the plotter at its left edge.

### Steady and strong {#steady}

![Plotter illustration: SIGNAL:52/34, green line high and flat in the top half, yellow line high and flat in the bottom half](./img/plotter-strong.svg)

_Illustration, not a screenshot._

Both lines high and flat. `SIGNAL:52/34`. This is what "good" looks like. A local mediumwave station or a strong shortwave broadcaster in the evening can look like this.

### Fading {#fading}

![Plotter illustration: SIGNAL:47/12, green and yellow lines swing up and down together, the yellow line touching the bottom at the deepest dips](./img/plotter-fading.svg)

_Illustration, not a screenshot._

Both lines swing up and down **at the same moment**, over several seconds. The station's own signal is fading on its way through the ionosphere; the noise stays the same, so SNR falls with it. Your setup did not cause this and cannot fix it.

What to look for: **how low the yellow dips go.** If they touch the bottom, words drop out at each dip. When comparing two antenna positions in fading, compare the dips, not the peaks.

### A noise source removed {#noise-removed}

![Plotter illustration: SIGNAL:39/5 before, SIGNAL:38/16 after a dashed line marking the charger being unplugged; the green line stays at the same height, the yellow line jumps up and becomes smooth](./img/plotter-less-noise.svg)

_Illustration, not a screenshot._

The charger is unplugged halfway through the minute. The display goes from `SIGNAL:39/5` to `SIGNAL:38/16`.

What to look for: the **green line barely moves, the yellow line jumps up**, and the yellow line becomes smoother. The charger was adding noise; the station was there all along. Keep the change.

This is the most common win indoors. A ragged, nervous yellow line is a hint that something nearby is making noise.

### More antenna, but more noise {#more-noise}

![Plotter illustration: SIGNAL:38/16 before, SIGNAL:47/6 after a dashed line marking a long wire being added; the green line rises, the yellow line falls and becomes ragged](./img/plotter-more-noise.svg)

_Illustration, not a screenshot._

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
|    5 | Clip 5 m of wire to the antenna            | `SIGNAL:55/15` | Green up, yellow down by 7. Worse.                                                    |
|    6 | Keep the wire, lower Gain a few steps      | `SIGNAL:47/23` | Yellow back up: step 5 was overload. Equal to step 4, so the wire gains nothing here. |

Result: window, battery, telescopic antenna, `SIGNAL:46/22`. Comfortable listening, and the noise from the desk was the biggest problem, not the antenna.

The numbers are an illustration. Your values depend on the station, the band, the time and your home.

## Where the noise comes from {#noise-floor}

Noise reaches the radio from three places. Each needs a different answer, so it pays to find out which one you have.

| Noise           | Source                                                                                                             | How to recognise it                                                                              | What helps                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Band noise      | The atmosphere, distant thunderstorms, the sum of all far-away electrical devices                                  | An even hiss that is there everywhere, also outdoors far from houses. Stronger on the low bands. | Nothing. It is the floor every listener has.           |
| Household noise | Chargers and USB power supplies, LED lamps and dimmers, monitors, routers, TVs, solar inverters, DSL lines         | Buzz, hash or regular spikes. Drops when the device is switched off or you walk away.            | Distance, battery operation, switching the device off. |
| The radio's own | Its processor, display, backlight and audio amplifier. They make "birdies": steady whistles on certain frequencies | Still there with the antenna pushed in or unscrewed.                                             | Another frequency. No antenna work will remove it.     |

The birdies are documented by Peter Neufeld, who traced them to the clock, the display lines, the backlight and the amplifier, and found some left even on the newest V4b ([modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/), [V4](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/)).

### Finding a household source {#noise-hunt}

Tune to an **empty** channel between stations. Now there is no station, so the green line shows only noise: your noise floor. Lower is better.

Switch suspect devices off one at a time and watch the green line. When it drops, you found one. Then go back to a station and confirm that SNR rose. You can also carry the radio around as a detector: the green line rises as you approach the culprit.

Slow swings on a station are not noise but fading (see [above](#fading)).

### Is more antenna worth it? {#antenna-test}

A two-minute test tells you whether a longer wire can help at all. Stay on the empty channel, in the band you want to listen to:

1. Push the telescopic antenna in completely. Note RSSI and listen to the hiss.
2. Pull it out fully. Note RSSI again.

| Result                                   | Meaning                                                                                                                             | Do this                                               |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Noise rises clearly with the antenna out | The radio already hears the noise of the outside world. More wire or an amplifier would raise station and noise by the same amount. | Improve the **place**, not the antenna.               |
| Noise hardly changes                     | The radio's own noise is the limit. It is not getting enough from the antenna.                                                      | More antenna helps: ground it, raise it, lengthen it. |

This is the rule used for active antennas: once the noise picked up from outside clearly exceeds the electronics' own noise, more height or length raises the meter reading but no longer the SNR ([DL4ZAO, Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf)). RSSI readings below about 5 are not reliable ([ATS Mini manual](https://esp32-si4732.github.io/ats-mini/manual.html)), so on a very quiet channel trust your ears.

## The antenna {#antenna}

### How the antenna works on this radio {#how-whip-works}

The telescopic antenna is tiny compared with the waves it receives: in the 49 m band the waves are 49 m long, on mediumwave about 300 m. At these lengths it does not work like a tuned antenna. It works as a probe that senses the electric field at the spot where it stands. **The radio measures the voltage between the antenna rod and its own ground** (its circuit ground: the metal of the antenna socket, the USB-C socket and, on the metal version, the case). Peter Neufeld describes the radio as a small active antenna with the receiver built in ([modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/)); the physics is explained step by step by Pieter-Tjerk de Boer ([Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html)).

![Three sketches of the radio with its antenna rod above a ground line. Alone on a table: only a dotted weak link between radio and ground, weak signal. In your hand: a figure touches the radio and stands on the ground, full signal. Cable to a charger: a red cable joins the radio to a charger marked noise; the radio has a ground, but the charger's noise comes with it.](./img/antenna-ground.svg)

_The rod is only half of the antenna. The other half is whatever the radio's ground is connected to. Illustration._

Five things follow from that one sentence:

1. **The ground is half of the antenna.** A radio lying alone on a wooden table has almost no connection to ground, so there is little voltage to measure. Neufeld measured it: without a ground reference the sensitivity drops markedly, and his plotter photo shows the SNR stepping up each time he touched a ground strap for ten seconds ([modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/), section 2). Your body is a good ground. So is a loose wire ([V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/)).
2. **Whatever hangs on the ground side is part of the antenna too.** A cable to a charger or computer gives the radio a ground, but brings that device's noise with it, and noise on the ground side counts exactly like noise on the rod ([de Boer on "dirty" grounds](https://www.pa3fwm.nl/technotes/tn09d.html)). This is why the USB cable is the first thing to unplug.
3. **Height and surroundings matter, the angle hardly.** A short rod takes on the field of the place it is in. The signal grows with height above ground: doubling the height roughly doubles the voltage, 6 dB (DL4ZAO). The shape and direction of the rod "do not matter" (de Boer). So go to the window, an upper floor, the balcony or outdoors, and do not expect much from tilting.
4. **Longer is not automatically better.** A longer wire collects more station and more noise in the same proportion. Neufeld finds that beyond about 1 m directly on the radio the SNR rarely improves, and gives 60 cm to 5 m as the useful range. Pull the supplied antenna out fully; that part is free.
5. **FM is different.** At 100 MHz a quarter of the wave is 75 cm, so the rod is close to a real, tuned antenna. Here the angle and small moves matter, see [FM](#fm-stereo).

The supplied antenna differs between sellers: Neufeld describes 70 cm, the firmware author 76 cm, and the one in your box may be shorter. Measure yours before comparing your results with theirs.

### Which radio you have {#hardware}

The firmware author tests on V1 and V3 units. For reception two hardware details differ (static protection and the headphone cable, first table), and the case matters too (second table); all of them are from Neufeld's posts ([V4](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/), with a picture table for telling V4, V4a and V4b apart; the same post says some sellers claim there is no difference between them). To find out which you own, see [check it on your radio](./check-on-your-radio.md#check-revision); for the audio link to the processor that the decoders need, see [Decoders](./decoders.md#short) and the [1 kHz check](./check-on-your-radio.md#check-tone):

| Version                               | Static protection at the antenna input | Headphone cable                                                      |
| ------------------------------------- | -------------------------------------- | -------------------------------------------------------------------- |
| V1 to V3S                             | None                                   | Not used as an antenna                                               |
| V4 (to November 2025), V4a (December) | Protection diodes                      | Wired in as FM antenna and permanently coupled to the antenna socket |
| V4b (from January 2026)               | Protection diodes                      | FM antenna through an internal coaxial cable with ferrite beads      |

The headphone column follows the picture table in Neufeld's post: it marks "earphone antenna via coax" and "earphone ferrite beads" for the V4b only, not for the V4 or the V4a. Protection diodes are a pair of ESD diodes that protect the antenna input against static discharge (the V4 post: "A pair of ESD diodes protects the SMA antenna input against static discharge."). They are described in the post's text for the V4; that the V4a and V4b keep them is inferred, because the post lists no change there.

| Case                  | Ground when you hold it                                                            | Ground when it stands alone |
| --------------------- | ---------------------------------------------------------------------------------- | --------------------------- |
| CNC aluminium         | Yes, through the metal case                                                        | No                          |
| Moulded plastic (ABS) | Only if you touch metal: the ring where the antenna screws on, or the USB-C socket | No                          |

On a V4 or V4a the headphone cable is part of the antenna whether you want it or not. Neufeld reports unwanted coupling and even partial cancellation of the signal, and noise from the processor getting into FM. So on these versions test with and without headphones and keep what the plotter shows.

Sellers do not always say which V4 they ship. The session below does not identify the revision; it shows whether the headphone cable helps or hurts on your radio. For the revision itself see [check it on your radio](./check-on-your-radio.md#check-revision).

### Hands-on: one antenna session {#antenna-session}

Take a steady station in AM, ideally in the evening, and turn on the plotter (Backlight 90). For each step: wait a minute, note `SIGNAL`, and keep the change only if SNR rises by 3 or more.

| Step | Try                                                                                                                     | What to look for                                                                                                                                                    |
| ---: | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|    1 | Baseline: radio lying on a wooden table, hands off, antenna fully extended, on battery, nothing plugged in              | Note `SIGNAL`. This is your reference.                                                                                                                              |
|    2 | Pick the radio up. Plastic case: also touch the metal ring at the antenna base                                          | SNR up: the radio was missing its ground. This is the usual result.                                                                                                 |
|    3 | Put it down and plug in a USB cable whose other end hangs free (not in a charger). Let it hang down or lie on the floor | If SNR comes close to step 2, this loose wire is your ground for table use. Neufeld gets the same from a wire at the headphone socket or the antenna socket's ring. |
|    4 | Plug the free end of that USB cable into a charger or computer                                                          | SNR down, yellow line ragged: that device brings noise in on the ground side. Unplug it again.                                                                      |
|    5 | Plug in headphones                                                                                                      | V1 to V3S and V4b: one more ground, usually good. V4 and V4a: the cable is in the antenna path, so it can go either way.                                            |
|    6 | Angle: upright, slanted, flat; then turn the radio by a quarter turn                                                    | Expect little on shortwave, see [above](#how-whip-works). Keep the best, ignore 1 or 2 dB.                                                                          |
|    7 | Place: at the window, other rooms, a higher floor, the balcony, outdoors                                                | Usually the biggest gain after the ground: more signal with height, and noise falls off quickly with distance from a device. Concrete walls block.                  |
|    8 | More wire: clip 2 to 5 m of insulated wire to the antenna tip and lead it to the window or out of it                    | RSSI rises. Keep it only if SNR rises too. If SNR falls, lower [Gain](./controls.md#gain-agc): if SNR comes back, the radio was overloaded.                         |

A typical result: the radio in the hand, or on the windowsill with a loose ground wire, antenna fully out, nothing plugged into a charger.

Pushing the antenna in on shortwave is only worth trying against overload, for example a very strong station nearby that distorts or appears where it should not. Lowering Gain does the same in finer steps.

Do these tests in AM. In USB and LSB the `SIGNAL` numbers mean little, and touching the antenna base makes the pitch wobble. Neufeld calls this the Theremin effect, finds it stronger on the V4 than on the V3S, and describes a small [adapter between antenna and radio](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) that removes it.

### More than the telescopic antenna {#external}

When the session above is done and the [antenna test](#antenna-test) says more antenna would help, these are the steps up, smallest first. The figures are Neufeld's.

| Step                                  | What it gives                                                                                                        | Watch out                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A fixed ground strap or wire          | The gain of step 2 without holding the radio. Neufeld clamps a strip of braid under the antenna socket.              | A wire to a heating pipe can be better still, or worse if the pipe carries noise: the plotter decides. Do not use the earth contact of a mains socket.                                                |
| 2 to 5 m of wire out of the window    | Signal from outside the house's noise                                                                                | Overload on strong evenings: lower Gain.                                                                                                                                                              |
| A small loop antenna                  | Picks up the magnetic part of the wave and can be turned so that a local noise source falls into its blind direction | Neufeld's [broadband loop](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) is two turns of wire on a 50 by 70 cm wooden frame with a small transformer.     |
| An outdoor antenna on a coaxial cable | The real step up: the antenna sits outside the house's noise, for example a small active "MiniWhip"                  | The radio's input is high-impedance, not the usual 50 ohms: fit a 3 dB attenuator or a matching transformer at the radio, and ground the cable. An amplifier at the radio's end does not improve SNR. |

**Careful with long wires.** V1 to V3S have no protection against static discharge at the antenna input, and Neufeld had to replace the receiver chip after antenna experiments. The V4 has protection diodes, which is no reason to be careless. Do not connect or touch long wires when a thunderstorm is near, keep away from power lines, and do not run wires outdoors in a way that could fall onto anything.

Observe local rules on reception: focus on public broadcasting, publicly intended weather services and permitted amateur reception. In Germany, non-public communications are subject to legal restrictions.

### Mediumwave {#mediumwave}

This radio has no built-in ferrite antenna like a kitchen radio; mediumwave and longwave come in through the same telescopic antenna. On mediumwave it is very short compared with the wave, and household noise is strong. The firmware author notes that close to people the rod antenna mostly shows interference on mediumwave, while a loop antenna brings in more ([Band monitor notes](./scanning.md#band-monitor), [AM waterfall](./scanning.md#am-waterfall)). With the telescopic antenna: listen after dark, hold the radio, go to the window or outdoors, and expect only the stronger stations. Longwave can work by day: the author hears the DWD weather teletype on longwave well with a 76 cm rod near a window or outdoors ([Decoders](./decoders.md#dwd-longwave-example)).

## Settings on the radio {#settings}

The place and the antenna decide how much signal and noise reach the radio. These settings decide what the radio makes of it. The menu numbers are from [Controls](./controls.md#menu).

| Setting             | What it does                                                                                                                                                                                                                                        | Use                                                                                                                                                                                                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Time and frequency  | Not a menu item, but the biggest lever of all. The same broadcaster can be far stronger an hour later or on its other frequency.                                                                                                                    | The [Planner](/tools/planner) lists what is likely now; [How we calculate](/guide/how-we-calculate) says why.                                                                                                                                                            |
| Bandwidth (menu 05) | The width of the filter around the station. A narrow filter lets in less noise and less of the neighbouring station, but cuts the treble. In AM the firmware offers 1.0 to 6.0 kHz ([table](./firmware-image.md#bandwidth-steps)).                  | About 4 for a clean station. 2.5 to 3 when it is noisy or a neighbour splatters. 6 for a strong station with music. If speech sounds muffled, check that the value is not very low.                                                                                      |
| Fine tuning         | A station tuned slightly beside its carrier sounds worse.                                                                                                                                                                                           | After an ETM scan (the radio's automatic search for stations, which fills the [ETM list](./concepts.md#etm)), use the [AFC arrows](./controls.md#afc): tune until the centre dot lights. AFC is automatic frequency control: the arrows show which way you are off tune. |
| Gain/AGC (menu 06)  | With AGC (automatic gain control) on, the chip sets its input gain by itself. A fixed, lower gain does not make a clean signal better; it only helps when the input is overloaded.                                                                  | Leave AGC on. Lower Gain by hand only when a strong station or a long wire causes distortion or stations in the wrong place. See [Gain/AGC](./controls.md#gain-agc).                                                                                                     |
| SoftMute (menu 07)  | The chip turns the volume down when SNR is low, so the hiss between stations is less tiring. It does not change SNR. In the official ATS Mini firmware the number sets how far the volume is turned down; the devlog of this firmware does not say. | A low value keeps weak stations louder, with their noise. This firmware also uses the number for other things: read [SoftMute](./controls.md#softmute) before changing it.                                                                                               |
| Mode (menu 03)      | AM for broadcasters.                                                                                                                                                                                                                                | USB and LSB are for amateur and utility stations; the `SIGNAL` numbers are of little use there.                                                                                                                                                                          |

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

**Wait before you read the percentage.** With the same defaults the chip drops towards mono within a few hundredths of a second but takes longer to come back, up to about two seconds after reflections. After each move, count to three.

### Raising it {#stereo-raise}

Use the percentage as your meter, together with the plotter (it works in FM too):

1. Pull the antenna out fully.
2. Try it **flat (horizontal)**. In Germany almost all FM transmitters send horizontally polarised signals ([list of German FM transmitters](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland)). Then turn the radio in steps of about 45° and watch the percentage.
3. Move the radio in small steps, 10 to 30 cm along the windowsill or the shelf. With reflections, reception changes over very short distances, and a small move can turn 70 % into 100 %.
4. Try holding it and putting it down; your body changes the pattern as well.
5. Go higher and nearer the window, away from noise sources, as on AM.
6. With headphones on a V4, the headphone cable is an FM antenna too ([which radio you have](#hardware)). Stretch it out, keep it away from the laptop, and compare with the headphones unplugged.
7. A very strong local transmitter can overload the radio: then shortening the antenna can help.

If a station will not reach full stereo and it is mostly speech, [forced mono](./controls.md#forced-mono) (Backlight 46 or 47) removes the remaining hiss. For music, accept the blend: the chip already chose the best compromise.

## Sources {#sources}

- Peter Neufeld's posts on the ATS Mini. [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (June 2025) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (September 2025): the telescopic antenna as a capacitive probe, the need for a ground, the useful antenna length, birdies, the high-impedance input. [V4XXL](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/) (December 2025, updated for V4a and V4b): protection diodes, the headphone cable as antenna, metal and plastic case. [Anti-Theremin adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/), [A little antenna story](https://peterneufeld.wordpress.com/2025/12/22/a-little-antenna-story-or-how-your-miniradio-listens-to-the-world/) and [Broadband magnetic loop](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (March 2026).
- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) and [Grounding of MiniWhip and other active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html): what a short rod measures, why the ground is part of the antenna, why its angle does not matter.
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf) (2023, machine-translated): signal against height, and when more antenna stops improving the SNR.
- Silicon Labs [AN332, Si47xx Programming Guide](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf): RSSI and SNR as reported by the chip, the defaults for seek, soft mute and stereo blend, the AM filter widths. [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the telescopic antenna as a capacitive source. The [PU2CLR SI4735 library documentation](https://pu2clr.github.io/SI4735/extras/apidoc/html/group__group12.html) lists the same blend settings.
- [ATS Mini manual](https://esp32-si4732.github.io/ats-mini/manual.html) of the official firmware, a different project on the same hardware: limits of the RSSI and SNR readings, what SoftMute sets.
- [SWLing Post: indoor shortwave antenna options](https://swling.com/blog/2018/02/indoor-shortwave-antenna-options-to-pair-with-a-new-sdr/): indoor antennas and household noise, loops as the usual remedy.
- Wikipedia: [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland): polarisation of German FM transmitters.
- The SNR ranges for AM, the drawings and the worked example are illustrations written for this page, not measurements. Nothing on this page was measured on the V4; the V4 statements are Neufeld's.
