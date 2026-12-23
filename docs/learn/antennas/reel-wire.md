---
description: How to hang and connect seven metres of wire, when it helps, and how to tell noise from overload.
---

# A reel wire: the XHDATA AN-80

Seven metres of thin wire on a pocket reel, clipped to the radio's rod. All of this goes for any wire of this kind.

::: warning Thunderstorms, power lines, static
Never use the wire when a thunderstorm is near; the maker forbids it too. Never hang it where it could touch or fall onto a power line. Take it off the radio when you stop listening: wind, rain and snow charge it even with no lightning near, and that can destroy the radio's input. Protection diodes in the radio may not survive a strong discharge. More: [safety](./index.md#safety).
:::

## The short version {#short}

1. **Get the far end outside,** away from the wall. A wire kept in a noisy room only makes the meter go up.
2. **Put the radio at the window, on battery.** The stretch indoors collects the most noise, so keep it short.
3. **Discharge the wire, then clip it to the bottom of the rod.**
4. **Hold the radio or give it a ground wire.** By calculation your hand is worth 13 dB on the low bands, more than with the rod.
5. **[Compare it with the rod](./measuring.md#a-b),** which gets the same window, battery and hand. Keep it on a band only if the SNR rises by 3 dB or more.

## Hang it and connect it {#deploy}

1. Unplug the USB cable and pull all the wire off the reel.
2. Hang the reel outside by its hook or a cord, as far from the wall as you can and clear of metal. The reel is the far end; the plug belongs at the radio.
3. Touch the clip or the plug to the radio's ground metal, for example the ring of the antenna socket. This discharges the wire.
4. Clip it to the bottom of the rod. At the tip it would pull on the rod's socket. If the radio has a 3.5 mm antenna jack, use the plug instead.
5. Hold the radio, or give it a [ground wire](./build-sheets.md#counterpoise).

![A house with a radio at an upstairs window and three ways to hang the wire. Along the ceiling indoors it stays in the house's noise. Down the outside wall it gains height but stays close to the wiring. Out to a tree its far end is in the clear, which is best.](./img/reel-wire-hanging.svg)

_Away from the building first, high up second._

With no tree or pole in reach, lead the wire over a balcony rail and away from the wall. Hanging straight down from an upper floor also works, but it passes the wiring of every floor below.

## When it helps {#enough}

The wire delivers more of everything: the station, natural noise, the neighbour's charger. It can raise the SNR in two ways only:

- **It lifts the station out of the receiver's own hiss.** This happens outdoors, even in a residential street, where the rod delivers too little.
- **It reaches a quieter place** than the one where the radio sits.

![Station and noise levels in two situations. Outdoors in a residential street the rod leaves the station 7 dB above the receiver's own noise, and the 7 m wire lifts it to 15 dB above the outside noise. Indoors at a desk the rod gives 6 dB; a wire kept in the room raises station and noise together and still gives 6 dB; a wire with its far end outside gives 14 dB.](./img/reel-wire-levels.svg)

_The bracket is the SNR. Outdoors: a model for 6 MHz, good to about 10 dB. Indoors: an example._

In the outdoor model the wire delivers 27 dB more than a 76 cm rod. The first 8 dB improve the SNR, the other 19 dB lift station and noise together. The [noise test](./index.md#enough) tells you which case you have, band by band.

**Worth buying?** Yes, if you listen outdoors or can lead the wire out of a window. Hardly, if no wire can leave the room. A few metres of any thin insulated wire with a clip do the same job; what you pay for is the reel and the adapter.

## The noise it brings in {#noise}

The wire has no shield, so all of it is antenna, including the stretch between the radio and the window. One metre there can spoil what the rest collects outside. Keep it away from mains leads, lamps, screens and routers, and leave no spare wire bunched up indoors.

To find the quietest route, tune to an empty channel and take the one with the lowest signal reading. If the noise stays, the real remedy is an [outdoor wire on shielded cable](./build-sheets.md#wire-coax).

## Signal up, SNR down {#overload}

Either the wire brought in noise, or the receiver gets too much signal. Stations where none should be, and a radio that goes deaf while the meter jumps, point to overload. [Lower the gain for a moment](./am.md#overload) and you know which.

- **Against overload** you can also wrap a few turns of insulated wire round the rod instead of clipping on, which couples it more loosely. On small portables, listeners report that it can start at 6 to 7 m of wire.
- **Against noise** try another route for the wire.

## How much wire, band by band {#bands}

Up to about a fifth of the wavelength, use all of it. For 7 m that ends just below 9 MHz. Higher up, start with all of it and then compare shorter lengths.

| Band                             | Compare, starting with all 7 m |
| -------------------------------- | ------------------------------ |
| Longwave to 41 m (up to 7.6 MHz) | No need, use all of it         |
| 31 m (9.4 to 9.9 MHz)            | Down to about 6 m              |
| 25 m (11.6 to 12.1 MHz)          | Down to about 5 m              |
| 22 m and 19 m (13.6 to 15.8 MHz) | Down to about 4 m              |
| 16 m to 11 m (17.5 to 26.1 MHz)  | Down to about 2 m              |

To shorten it, wind it back onto the reel, a metre at a time. The wound part may still act a little, so go by the SNR, not by the metres.

![How many decibels a 7 m wire delivers above a 76 cm rod on shortwave. With a good ground it is about 28 dB on the 49 m band, climbs to a peak of 46 dB just below the 19 m band and falls to 23 dB at the top of shortwave. With only 1.5 m of ground wire the curve is lower and its peak moves up to the 16 m band. A shaded zone up to 8.6 MHz is marked: longer is better.](./img/reel-wire-bands.svg)

_7 m of wire against a 76 cm rod. Simulated for a vertical wire and a 25 pF input; real wires hang less well and deliver less._

There is no best length to look up, not even a quarter or half of a wave (10.7 and 21.4 MHz for 7 m). The signal has a hump, and the radio's ground decides where it sits: with a good ground just below the 19 m band, with only 1.5 m of ground wire near the 16 m band, where 17490 kHz is.

From 12 to 15 MHz the simulated wire with a good ground gives 9 to 18 dB more than on the low bands. Overload is most likely there, and winding some wire in helps against it.

### Why it delivers so much more {#electrical}

On the low bands the wire is a [probe](./telescopic.md#probe) like the rod, only bigger. Against a 76 cm rod on a 25 pF input:

- **Height:** half the length of a vertical wire counts, 3.5 m instead of 0.38 m. That is worth 19 dB, and close to nothing if the wire lies on the floor.
- **Share:** the wire has about 45 pF where the rod has 9 pF, so 65 % of its voltage reaches the input, not 26 %. That is another 8 dB.
- **Ground:** alone on a table the radio gets only 13 % of the wire's voltage, held in the hand 56 %.

## On FM {#fm}

Here the wire is rarely better than the rod ([why](./fm.md#wire)). It can still win by reaching the window when the radio cannot. Compare it, station by station, with the rod laid flat and sideways to the transmitter.

## The parts {#what}

The reel holds 7 m of wire with a 3.5 mm plug on its free end, and has a hook. The adapter is a separate 20 cm lead with a 3.5 mm socket at one end and a clip for the rod at the other. There is no amplifier, whatever a shop title like "signal booster" suggests.

**If the wire seems to do nothing,** tune to an empty channel. The signal reading should be clearly higher with the wire. If it is not, check the adapter with a multimeter: plug a spare 3.5 mm audio cable into its socket and test for continuity from the tip of the cable's other plug to each jaw of the clip. Without a beep the clip makes no metal contact and passes only part of the signal.

## At your radio {#at-your-radio}

- **Use the adapter's clip on the rod.** The ATS Mini has no 3.5 mm antenna jack.
- **It works on longwave and mediumwave too,** because the radio has one input for all bands. Most portables use a ferrite rod inside there, and a wire on the telescopic rod does nothing.
- **Overload:** in Gain/AGC (menu 6) a lower number is less gain. Go back to **AGC On** without the wire.
- **For one frequency:** choose **Wire on the socket or rod** in the Planner's settings, and a station's details say how much wire to try.

What else to connect, and what never: [antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas#types).

## Sources {#sources}

- XHDATA: [AN-80 product page](https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna) ([archive copy](http://web.archive.org/web/20260304124816/https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna)).
- C. Crane: [reel antenna instructions](https://ccrane.com/content/manuals/cc-sw-reel-antenna-insert-2024.pdf): unreel the wire fully.
- Thomas Witherspoon, SWLing Post: [Shortwave portables, external antennas, overloading and electrostatic discharge](https://swling.com/blog/2021/03/shortwave-portables-external-antennas-overloading-and-electrostatic-discharge/) and [The truth about portable amplified shortwave antennas](https://swling.com/blog/2013/01/the-truth-about-portable-amplified-shortwave-antennas/).
- DL4NO, comment on the [SWLing Post](https://swling.com/blog/2016/04/have-you-ever-installed-a-covert-shortwave-radio-antenna/): away from the house wiring first, high and free second.
- Peter Neufeld: [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) and [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the 25 pF input).
- ITU-R [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): the outdoor noise in the model.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): capacitance and effective height.
- The curves by band: the thin-wire simulation described under [the antenna's size](/planner/how-we-calculate#antenna-size).
