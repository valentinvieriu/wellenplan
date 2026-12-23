# A reel wire: the XHDATA AN-80

Seven metres of thin wire on a pocket reel, clipped to the radio's rod. It helps when its far end can hang outside, or when the rod alone delivers too little; kept in a noisy room it only makes the meter go up. The same goes for any wire of this kind.

::: warning Thunderstorms and power lines
Never use the wire when a thunderstorm is near, and never hang it where it could touch or fall onto a power line. Take it off the radio when you stop listening. [Why](#safety)
:::

## Hang it and connect it {#deploy}

1. Put the radio at the window, on battery, with the USB cable unplugged.
2. Pull all the wire off the reel.
3. Hang the reel outside by its hook or a cord, as far from the wall as you can and clear of metal. The reel is the far end; the plug belongs at the radio.
4. Touch the clip or the plug to the radio's ground metal, for example the ring of the antenna socket. This discharges the wire.
5. Clip it to the bottom of the rod. Clipped to the tip, it would pull on the rod's socket. If the radio has a 3.5 mm antenna jack, use the plug instead.
6. Hold the radio, or give it a [ground wire](./build-sheets.md#counterpoise). A long wire needs a ground even more than the rod does.
7. [Compare it with the rod](#procedure), and take it in when you are done.

![A house with a radio at an upstairs window and three ways to hang the wire. Along the ceiling indoors it stays in the house's noise. Down the outside wall it gains height but stays close to the wiring. Out to a tree its far end is in the clear, which is best.](./img/reel-wire-hanging.svg)

_Away from the building first, high up second. A few metres of distance change the noise a lot and the station hardly at all._

With no tree or pole in reach, lead the wire over a balcony rail and away from the wall. Hanging straight down from an upper floor also works, but it passes the wiring of every floor below.

## How much wire, band by band {#bands}

Up to about a fifth of the wavelength, use all of it. For 7 m that ends just below 9 MHz. On higher bands start with all of it, then try it shorter.

| Band                             | Wire                                     |
| -------------------------------- | ---------------------------------------- |
| Longwave to 41 m (up to 7.6 MHz) | All 7 m                                  |
| 31 m (9.4 to 9.9 MHz)            | All 7 m, then compare down to about 6 m  |
| 25 m (11.6 to 12.1 MHz)          | All 7 m, then compare down to about 5 m  |
| 22 m and 19 m (13.6 to 15.8 MHz) | All 7 m, then compare down to about 4 m  |
| 16 m to 11 m (17.5 to 26.1 MHz)  | All 7 m, then compare down to about 2 m  |
| FM                               | [Compare with the rod](#fm), per station |

To shorten it, wind it back onto the reel, a metre at a time. The wound part may still act a little, so go by the signal-to-noise ratio (SNR), not by the metres.

There is no best length to look up. The wire's signal does not grow evenly with frequency: it has a hump, and the radio's ground decides where the hump sits.

![How many decibels a 7 m wire delivers above a 76 cm rod on shortwave. With a good ground it is about 28 dB on the 49 m band, climbs to a peak of 46 dB just below the 19 m band and falls to 23 dB at the top of shortwave. With only 1.5 m of ground wire the curve is lower and its peak moves up to the 16 m band. A shaded zone up to 8.6 MHz is marked: longer is better.](./img/reel-wire-bands.svg)

_7 m of wire against a 76 cm rod. The hump moves when the ground changes. Simulated for a vertical wire and a 25 pF input; real wires hang less well and deliver less._

From 12 to 15 MHz the simulated wire with a good ground gives 9 to 18 dB more than on the low bands. So expect some bands to read much higher than others. [Overload](#overload) is most likely there, and winding some wire in helps against it.

**Longwave and mediumwave.** Most portables receive these with a ferrite rod inside, and a wire on the telescopic rod does nothing there. It does reach radios with a single input for all bands, such as the ATS Mini.

## When it helps {#enough}

A longer wire delivers more of everything: the station, the atmospheric noise, the neighbour's charger. So a higher signal reading alone says nothing. What you hear is the SNR, the distance between station and noise ([signal and noise](./index.md#noise)), and the wire can raise it in two ways only:

- **It lifts the station out of the receiver's own hiss.** This happens outdoors, even in a residential street, where the rod delivers too little.
- **It reaches a quieter place** than the one where the radio sits.

![Station and noise levels in two situations. Outdoors in a residential street the rod leaves the station 7 dB above the receiver's own noise, and the 7 m wire lifts it to 15 dB above the outside noise. Indoors at a desk the rod gives 6 dB; a wire kept in the room raises station and noise together and still gives 6 dB; a wire with its far end outside gives 14 dB.](./img/reel-wire-levels.svg)

_The bracket is the SNR. Outdoors the wire's size helps, indoors only its far end does. Outdoors: a model for 6 MHz, good to about 10 dB. Indoors: an example._

The two-minute [noise test](./measuring.md#enough-antenna) tells you which case you have, band by band. If the noise on an empty channel hardly rises when you pull the rod out, the wire's size will help. If it rises clearly, only its place can.

**Worth buying?** Yes, if you listen outdoors, or at a window where the wire can go out. Hardly, if you sit at a desk and no wire can leave the room. A few metres of any thin insulated wire with a clip do the same job ([window wire](./build-sheets.md#window-wire)); what you pay for is the reel and the adapter.

## The noise it brings in {#noise}

The wire has no shield, so all of it is antenna, including the stretch between the radio and the window. That stretch is the closest to chargers and mains leads, and one metre there can spoil what the rest collects outside.

- Keep the indoor stretch as short as you can. This is why the radio itself belongs at the window.
- Keep it away from mains leads, lamps, screens and routers, and leave no spare wire bunched up indoors.
- To find the quietest route, tune to an empty channel and try several. The lowest signal reading is the quietest. Then check on a station that the SNR rose.

If the noise stays, the real remedy is an antenna outdoors on a shielded cable ([the feed line](./index.md#feed-line)).

## Signal up, SNR down {#overload}

If the signal rises and the SNR falls when you clip the wire on, there are two possible causes. The wire brought in noise, or the receiver gets too much: its input sees all stations at once, and above a certain total it makes signals that are not on the air ([why](./am.md#overload)). Typical signs of overload are stations where none should be, and a radio that goes deaf while the meter jumps.

Lower the receiver's gain by a few steps:

- **The SNR comes back:** it was overload. Leave the gain lower or use less wire. You can also wrap a few turns of insulated wire round the rod instead of clipping on, which couples it more loosely.
- **The SNR stays down:** it was noise. Go back to [the route](#noise).

On small portables, listeners report that overload can start at 6 to 7 m of wire.

## Compare it with the rod {#procedure}

Test at one place, one after the other, and let the SNR decide ([A against B](./measuring.md#a-b)).

1. Give the rod a fair chance: radio at the window, on battery, rod fully out, radio in your hand.
2. Tune to a steady station. Watch for a minute and note signal and SNR.
3. Clip the wire on. Watch for another minute and note both.
4. Tune to an empty channel. The signal reading should be clearly higher with the wire than without it. If it is not, [check the clip](#what).
5. Go back to the rod and the station. If the reading differs from step 2, the band has changed, so repeat.

| Signal | SNR             | Meaning                            | Do                              |
| ------ | --------------- | ---------------------------------- | ------------------------------- |
| Up     | Up 3 dB or more | The wire's size or its place helps | Keep the wire on this band      |
| Up     | Same            | The place is the limit             | Use the rod, it is less trouble |
| Up     | Down            | Noise or overload                  | [Lower the gain](#overload)     |

Repeat this for each band, by day and after dark.

## What it is, electrically {#electrical}

On the low bands the wire is the same kind of antenna as the rod, a [probe](./telescopic.md#probe), only bigger. Compared with a 76 cm rod on a 25 pF input:

- **Height.** What counts is half the length of a vertical antenna: 3.5 m, not 0.38 m. That is worth 19 dB, and close to nothing if the wire lies on the floor.
- **Share.** The wire has about 45 pF where the rod has 9 pF, so 65 % of its voltage reaches the input, not 26 % ([the divider](./telescopic.md#divider)). That is worth another 8 dB.
- **Ground.** A radio alone on a table gets only 13 % of the wire's voltage; held in the hand it gets 56 %. That is 13 dB, more than with the rod ([the ground](./telescopic.md#ground)).

From about 9 MHz up the wire is no longer short against the wave. It is a quarter of a wave long at 10.7 MHz and half a wave at 21.4 MHz, but those are not lengths to aim for: the ground and the radio's input decide where the signal peaks ([curves](#bands)).

## On FM {#fm}

On FM the wire is over two wavelengths long. It hears in several narrow directions with gaps between them, and the pattern changes from station to station ([a long wire on FM](./fm.md#wire)). It also lifts the strong local stations, which can [overload the receiver](./fm.md#overload).

It can still win by reaching the window when the radio cannot. Compare it, station by station, with the rod laid [flat and sideways](./telescopic.md#fm-pattern) to the transmitter.

## The parts {#what}

- **The reel:** 7 m of wire with a 3.5 mm plug on its free end, and a hook on the reel.
- **The adapter:** a separate 20 cm lead with a 3.5 mm socket at one end and a clip for the rod at the other.
- **No amplifier,** whatever a shop title like "signal booster" suggests.

If the wire seems to do nothing, check the adapter with a multimeter. Plug a spare 3.5 mm audio cable into its socket and test for continuity from the tip of the cable's other plug to each jaw of the clip. A beep means that the clip makes metal contact. Without it, the clip passes only part of the signal.

## Static and storms {#safety}

A long wire collects charge from wind, rain and snow, even with no lightning near, and that can destroy the radio's input.

- **Discharge it before you connect it:** clip or plug to the radio's ground metal first.
- **Take it off when you are not listening.** A resistor that drains the charge is described under [protection](./design-rules.md#protection).
- **Do not rely on protection diodes** in the radio. They may not survive a strong discharge.
- **No thunderstorms, no power lines.** The maker forbids its use in a thunderstorm. The general rules: [safety](./index.md#safety).

## Sources {#sources}

- XHDATA: [AN-80 product page](https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna) ([archive copy](http://web.archive.org/web/20260304124816/https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna)).
- C. Crane: [reel antenna instructions](https://ccrane.com/content/manuals/cc-sw-reel-antenna-insert-2024.pdf): unreel the wire fully.
- Thomas Witherspoon, SWLing Post: [Shortwave portables, external antennas, overloading and electrostatic discharge](https://swling.com/blog/2021/03/shortwave-portables-external-antennas-overloading-and-electrostatic-discharge/) and [The truth about portable amplified shortwave antennas](https://swling.com/blog/2013/01/the-truth-about-portable-amplified-shortwave-antennas/).
- DL4NO, comment on the [SWLing Post](https://swling.com/blog/2016/04/have-you-ever-installed-a-covert-shortwave-radio-antenna/): away from the house wiring first, high and free second.
- Peter Neufeld: [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) and [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the 25 pF input).
- ITU-R [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): the outdoor noise in the model.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): capacitance and effective height.
- The curves by band: the thin-wire simulation described under [the antenna's size](/planner/how-we-calculate#antenna-size).
