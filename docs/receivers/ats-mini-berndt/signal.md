# Improve reception on the ATS Mini

## Start with what you hear {#short}

| What’s wrong?                                          | First thing to try                                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Buzz across much of the dial                           | Run on battery. Unplug the **whole USB cable** and step away from screens, lamps and chargers. [Find the noise](#noise). |
| One programme cuts across another                      | On AM, try a narrower [05 Bandwidth](#settings).                                                                         |
| Words disappear every few seconds                      | Leave the knob alone for a minute and [watch the dips](#fading).                                                         |
| FM music hisses or keeps switching to mono             | Move the radio 20 cm and check the [stereo percentage](#fm-stereo).                                                      |
| The radio goes quiet as soon as you put it down        | [Compare a hand on the case with a loose cable](#antenna-session).                                                       |
| The pitch of a voice changes when you touch the aerial | In USB or LSB, [position the antenna before tuning](./antennas.md#theremin).                                             |

## Read the two SIGNAL numbers {#numbers}

On the right of the Info screen, `SIGNAL:49/12` tells you two things.

- **49 is the received signal strength indicator (RSSI).** It includes noise and interference. A charger can make the first number rise even on an empty channel.
- **12 is the signal-to-noise ratio (SNR).** It estimates how far the programme stands above the noise. This is the more useful number when you move the radio or change antennas.

The colon can come and go. It’s a [save indicator](./controls.md#save-indicator).

![Three channels with readings 25/20, 40/5 and 35/0. In the first the station peak stands well above a low noise floor. The second has a higher reading overall with very little peak above the noise. The last has only noise.](./img/signal-levels.svg)

_Which would you listen to? In the first sketch, **25/20**, the blue peak rises well above the grey noise. In the middle, **40/5**, the meter reads higher but you’ll struggle to hear words._

### How much SNR is enough? {#good-snr}

For **AM speech** these rough listening guides help interpret the second number.

| SNR        | Listen for                                                 |
| ---------- | ---------------------------------------------------------- |
| 0–3        | Perhaps a carrier, little intelligible speech              |
| 4–9        | A few words at a time, sometimes enough for a station name |
| 10–19      | Speech you can follow through background noise             |
| 20 or more | Usually comfortable listening                              |

### How much change matters? {#decibels}

The radio reports RSSI in dBµV and SNR in decibels (dB). A rise of 3 dB in SNR roughly doubles the signal power relative to the noise. That’s a useful size of change to look for when [comparing two positions](/learn/signal-and-noise#compare). Smaller changes can vanish in the next fade. [How decibels work](/learn/antennas/measuring#decibels).

### When to trust your ears {#limits}

Compare the same station on the same radio in **AM or FM**. These readings are estimates. Very low RSSI readings are unreliable, and **both numbers can mislead in USB and LSB**. For a sideband conversation, judge by how easily you can follow the words. For an antenna comparison, choose a steady AM broadcast.

## Compare two positions {#goal}

Tune a station you can just understand at the desk. Extend the whip, leave the tuning and volume alone, and listen for a full minute. Repeat by the window, then return to the desk. If the words become clearer by the window and harder to follow back at the desk, you’ve found a useful listening spot.

### Turn on the signal plotter {#plotter}

Set **20 Decoder → Off** and **12 Backlight → 90**. The graph at the left of the display covers **one minute**. You don’t need to start a scan. To turn it off, return Backlight to **40**. [Other plotter settings](./scanning.md#plotter-monitor).

**Read across for time.** Above the dotted divider, the green line tracks strength. Below it, the yellow line tracks SNR. Watch how each line changes in its own half. Read the actual numbers from `SIGNAL`. With an RDS clock, a vertical line marks the current second.

These four sketches show patterns to listen for. See [a real AM screen](./files.md#station-list) for the size and position of the plotter.

### Steady reception {#steady}

![One minute with both the green and yellow lines high and steady, reading 52/34.](./img/plotter-strong.svg)

_At **52/34** the yellow line barely dips. A steady station like this makes a useful reference when you’re learning the controls._

### The station fades {#fading}

![At 47/12 both lines swing down together, with the deepest yellow dip almost reaching the bottom.](./img/plotter-fading.svg)

_Listen as the yellow line dips. If a word goes missing each time, compare the **lowest** part of the trace at your two positions. Choose the place where the dips are shallower._

When both curves rise and fall together on shortwave, the signal may be [fading on its way to you](/learn/antennas/am#fading). If it happens in both places, try the broadcaster’s other frequency or another hour in the [Planner](/planner/).

### The buzz stops when you unplug USB {#noise-removed}

![Before unplugging a charger the display reads 39/5. Afterwards it reads 38/16. The green trace barely changes but the yellow one rises and smooths out.](./img/plotter-less-noise.svg)

_The dashed mark shows when the listener unplugged the charger. Strength fell by just one point, while SNR rose from **5 to 16**. Try plugging it back in to see whether the buzz returns._

### A longer wire makes things worse {#more-noise}

![The green trace rises when a wire is attached and the yellow one drops. The readings go from 38/16 to 47/6.](./img/plotter-more-noise.svg)

_The wire picked up more energy, but SNR fell from **16 to 6**. Try reducing **06 Gain/AGC**. If that clears up distortion, the extra signal may have overloaded the input. Otherwise try less wire or a quieter spot._

### Example from a listening notebook {#example}

A short comparison might look like this. The figures are illustrative.

| One change each minute             | SIGNAL | What I heard           |
| ---------------------------------- | ------ | ---------------------- |
| Desk, USB connected                | 39/5   | Buzz masks the speaker |
| USB unplugged                      | 38/16  | Most words clear       |
| At the window                      | 46/22  | Easy to follow         |
| Back at the desk, still on battery | 39/15  | More hiss again        |

The first move to try next time is unplugging USB. It made a bigger difference than moving to the window.

## Find a buzz or whistle {#noise}

On AM, tune between stations until you hear only noise. Watch the **first** number this time. Walk away from the laptop or switch off a nearby lamp. If the number drops, tune back to the station to check that the words are clearer. [Track down household noise](/learn/signal-and-noise#noise-hunt).

A whistle that stays on the same frequency even with the whip collapsed, on battery and in another location may come from the receiver itself. These internal signals are called _birdies_. Peter Neufeld traced some to the clock, display, backlight and amplifier, including on recent V4 hardware. Try another broadcast frequency.

### What changed with a different USB cable? {#usb-cable}

On 3 December 2026 in Munich a listener tuned an aluminium-case V4 to Rock Antenne Bayern, **94.5 MHz**. The radio was connected to a Mac. The listener swapped USB cables, leaving the whip, radio and station in place.

![At 07:58 on cable one, the screen shows SIGNAL 28/04 and MONO.](/receivers/ats-mini-berndt/screen-fm-94-5.png)

_First cable, 07:58. The second number is **04** and the radio shows MONO._

![At 08:00 on cable two, the screen shows SIGNAL 26/12 and 0% STEREO.](/receivers/ats-mini-berndt/screen-fm-94-5-cable2.png)

_Second cable, 08:00. SNR has risen to **12**. The receiver detects the stereo pilot, but **0% STEREO still means mono sound**._

The [serial status](./remote-control.md#status) readings, taken a few seconds before or after each picture, went from `28/4` to `30/15`. Both sets of readings show the improvement. At 08:09 the [same receiver showed full stereo](./controls.md#reading-the-screen). The intervening changes weren’t recorded, so that last picture can’t tell us which cable was better.

If you need USB for [Radio Control](/radio-control/using), compare another cable or try a clip-on ferrite. For persistent noise see [USB isolation](./remote-control.md#usb-isolation).

## Adjust the radio by ear {#settings}

Start with **15 AutoMute → OFF** so you can hear weak signals between the stronger ones. Choose **03 Mode → AM** for a shortwave broadcast. Then make one adjustment at a time. If the dial moves when you meant to change the filter, [compare Step with Bandwidth](./everyday-use.md#am).

| What you hear                                          | Control            | How to tell when to stop                                                                                                          |
| ------------------------------------------------------ | ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| A whistle or distortion after a fast scan              | **19 TUNE → FREQ** | Tune slowly. On a strong station, look for the [AFC centre dot](./controls.md#afc) to light up.                                   |
| A voice spilling in from the next channel              | **05 Bandwidth**   | Start at 4 kHz. Try 3, then 2.5 or 2 kHz. Stop when you can follow the words. A very narrow filter dulls the sound.               |
| Muffled music on a strong, clear AM station            | **05 Bandwidth**   | Try 4 or 6 kHz. Go back one step if a nearby station intrudes. [Filter choices](./firmware-image.md#bandwidth-steps).             |
| Distortion or the same station in several wrong places | **06 Gain/AGC**    | Normally use automatic gain. Reduce gain by hand or shorten the whip to check for [overload](/learn/antennas/am#overload).        |
| The radio turns the volume down during a fade          | **07 SoftMute**    | Try a lower value. If the hiss becomes tiring, turn it back up. This changes what you hear during a fade. It doesn’t improve SNR. |

::: warning Remember your SoftMute setting
[SoftMute](./controls.md#softmute) also sets thresholds for AutoMute. At **0**, Backlight 51–54 with Freeze shows existing files instead of writing new exports. Check the value before making a backup.
:::

### The bars and arrows around SIGNAL {#bars}

![Sketch of the gain line above SIGNAL, fast strength bar, tuning arrows with centre dot, and a staircase of strength bars.](./img/signal-bars.svg)

_Follow the **arrows and centre dot** when tuning. The wide bar closes from both ends as strength rises. The thin line above SIGNAL shows the receiver adjusting its gain._

The staircase is another strength indicator. Red bars can appear while speech is still noisy. For example, on AM `49/12` looks strong on the staircase but has only 12 dB of SNR.

::: details How the staircase appears to map to S-units

The [community firmware’s strength scale](https://github.com/esp32-si4732/ats-mini/blob/main/ats-mini/Utils.cpp) fits three of Berndt’s screenshots. Berndt doesn’t specify this mapping. [Compare it with your unit](./check-on-your-radio.md#check-bars) before using it for a signal report.

| Bars | S-meter    | AM or SSB RSSI | FM RSSI |
| ---: | ---------- | -------------- | ------- |
|    5 | S4         | 5–10           |         |
|    6 | S5         | 11–16          |         |
|    7 | S6         | 17–22          | 2       |
|    8 | S7         | 23–28          | 3–8     |
|    9 | S8         | 29–34          | 9–14    |
|   10 | S9         | 35–44          | 15–24   |
|   11 | S9 + 10 dB | 45–54          | 25–34   |
|   12 | S9 + 20 dB | 55–64          | 35–44   |
|   13 | S9 + 30 dB | 65–74          | 45–54   |

:::

## Why holding the radio changes reception {#antenna}

### The antenna has two sides {#how-whip-works}

On shortwave the whip is tiny compared with the wavelength. Berndt’s was 76 cm long, Neufeld’s 70 cm. [Measure yours](./check-on-your-radio.md#check-length) if you’re comparing antennas. The receiver senses voltage between the rod and its own circuit ground. Your hand, the case and attached cables can all change how well that works.

![A radio alone on a table, held in the hand, and connected to a charger. Your hand improves the ground connection. A charger can also bring in noise.](./img/antenna-ground.svg)

_Try these three arrangements on the same station. Holding the case can improve reception. A charger cable can also pick up interference._

### An antenna test you can repeat {#antenna-session}

Use a steady **AM** station and the [plotter](#plotter). Give each position a minute. Repeat the best change to see if you hear the improvement again.

1. Put the radio on a wooden table, on battery, with the whip fully out and upright. Note the readings.
2. Hold the case. On a plastic model, try touching the metal ring at the base of the antenna.
3. Put it down and connect a USB cable **to the radio only**. Leave the far end loose. If that works as well as holding the case, you’ve found a hands-free [counterpoise](/learn/antennas/build-sheets#counterpoise).
4. Connect the free end to a charger. Listen for new interference, then unplug the cable.
5. Turn the volume down and try headphones. The cable’s effect varies by [hardware revision](#hardware).
6. Compare the whip upright, slanted and flat. Keep your grip and position the same.
7. Try the window, another room or a higher floor. Move away from chargers and screens.
8. Optionally compare [a short wire on the whip](./antennas.md#external) with the whip alone. Read the wire safety notes there first.

### V4, V4a and V4b differences {#hardware}

Peter Neufeld reports these differences in his [V4 comparison](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/). [Check your revision](./check-on-your-radio.md#check-revision) if possible. Berndt tested mainly on V1 and V3.

| Revision   | Headphone cable and antenna                                                                             | Static protection     |
| ---------- | ------------------------------------------------------------------------------------------------------- | --------------------- |
| V1 to V3S  | Cable unused as an FM antenna                                                                           | None reported         |
| V4 and V4a | FM antenna coupled to the main aerial socket. The two paths can reinforce or partly cancel one another. | Diodes reported on V4 |
| V4b        | FM antenna via internal coax with ferrite beads                                                         | Presumed unchanged    |

Protection on V4a and V4b is inferred. No revision is safe from lightning. For differences in decoder wiring see [RTTY and Morse](./decoders.md#hardware).

### Is it worth adding wire? {#external}

Try the [empty-channel test](/learn/signal-and-noise#antenna-test). If the noise already rises sharply as you extend the whip, a longer wire in the same room may just add noise. See [antenna choices](./antennas.md#types) for other options.

### Mediumwave {#mediumwave}

The ATS Mini lacks the internal ferrite antenna found in many kitchen radios. Longwave and mediumwave depend on the same short whip. Try [MW2 after dark](./everyday-use.md#mw) at a quiet window. For daytime reception, consider a [loop with a cable output](./antennas.md#types).

## Clearer FM and the stereo percentage {#fm-stereo}

### What does 46% STEREO mean? {#stereo-meaning}

![FM indicator reading 46% STEREO with SIGNAL 39/20 and the centre tuning dot lit.](./img/miniV3AFC.png)

_The station sends stereo. Even with the centre dot lit, the receiver is blending the channels to reduce hiss. Image by H. J. Berndt._

The red label means the stereo pilot is present. The percentage tells you how much channel separation remains. At **0%** you hear mono. At **95% or more**, Berndt’s firmware shows the large word `STEREO`. Reception strength, noise and reflections can all affect this blend.

### Find a better position {#stereo-raise}

1. Fully extend the whip. For a horizontally polarised transmitter, common in Germany, try it flat with the **side** of the rod facing the transmitter. Compare upright and slanted positions too.
2. Rotate the radio in small steps, then move it 10–30 cm along the sill. Wait a few seconds after each move for stereo to recover. [Why a small move matters](/learn/antennas/fm#multipath).
3. On a V4, compare with and without headphones. Keep the lead away from the computer.
4. For a talk programme, try **12 Backlight → 46 or 47** to [force mono](./controls.md#forced-mono). Return to **40** for automatic blending.

## Sources {#sources}

- Berndt’s [plotter](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#plotter), [fine tuning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#afc), [gain](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc) and [stereo display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#blend).
- Peter Neufeld’s [receiver tests](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/), [whip and ground experiments](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) and [V4 revisions](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/).
- Silicon Labs [AN332](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf) describes the chip’s reception metrics and stereo blend. The [community ATS Mini manual](https://esp32-si4732.github.io/ats-mini/manual.html) discusses meter limitations on the same receiver family.
- The USB comparison comes from one Munich V4 session. The signal sketches, AM listening ranges and notebook entries are illustrative. See [Signal and noise](/learn/signal-and-noise) for the general principles.
