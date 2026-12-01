# A reel wire: the XHDATA AN-80

Seven metres of thin wire on a pocket reel, sold as an accessory for portable radios. This page is for deciding whether to buy one, and for using it so that reception improves and not only the meter reading. It applies to any reel wire of this kind. **Nothing here has been tried:** no AN-80 has been connected to the reference radio yet. What is specific to that radio: [a reel wire on the ATS Mini](/receivers/ats-mini-berndt/antennas#reel-wire).

## In short {#short}

- **A wire, not an amplifier.** It needs no power. It delivers more voltage from the same wave, station and noise alike ([passive](#passive)).
- **The signal reading will jump; that is not the gain.** What you hear is the signal-to-noise ratio (SNR). It rises only where the rod left the station in the receiver's own noise, or where the wire's far end is in a quieter place than the radio ([when it helps](#enough)).
- **Where the far end is counts, not the length.** Away from the building's wiring first, high and in the clear second, and the radio itself at the window ([hanging it](#deploy), [noise](#noise)).
- **7 m is a short probe below about 6 MHz,** a quarter wave near 10 MHz, a half wave near 20 MHz and more than two wavelengths on FM. Into a high-impedance input these resonances matter little ([electrical](#electrical), [bands](#bands), [FM](#fm)).
- **Signal up and SNR down** means noise from the house or overload. One test tells them apart ([overload](#overload)).
- **A long wire collects static.** Discharge it, take it off after listening, never use it near a thunderstorm ([safety](#safety)).
- **Test it against the rod, at the same place, by SNR** ([procedure](#procedure)).

## What it is {#what}

| Item    | What the maker states                                                                                                     |
| ------- | ------------------------------------------------------------------------------------------------------------------------- |
| Wire    | 7 m on the reel, with a 3.5 mm plug on its free end                                                                       |
| Adapter | A separate lead of 20 cm: a 3.5 mm socket at one end, a clip for a telescopic rod at the other. Hence "7.2 m" in listings |
| Far end | The reel itself, with a cord and a hook to hang it up (from the maker's photo)                                            |
| Bands   | FM and shortwave. No claim for mediumwave or longwave                                                                     |

It is the same kind of product as the Sangean ANT-60; the maker describes it as Tecsun's plug reel and clip reel in one. No teardown and no independent review were found, so two things are **not known** and worth five minutes when one arrives:

1. **How the clip is wired.** Its jaws may be bare metal that touches the rod, or an insulated coupler. Plug a spare 3.5 mm audio cable into the adapter's socket and check with a multimeter for continuity from the tip of the cable's free plug to each jaw. A beep means metal contact.
2. **Which plug contact carries the wire.** One insulating ring on the plug means two contacts, tip and sleeve. Presumably the tip; nobody states it for the AN-80.

![Schematic of the parts and the two ways to connect them. At the top the parts: a reel holding 7 m of wire, a hook on the reel, a 3.5 mm plug on the wire's free end, and a separate 20 cm lead with a 3.5 mm socket at one end and a clip at the other, with a question mark at the clip's jaws. Below left: the plug goes straight into the antenna jack of a radio. Below right: the plug goes into the lead's socket and the clip sits at the bottom of a radio's telescopic rod. In both the reel hangs at the far end of the wire, away from the radio.](./img/reel-wire-parts.svg)

_One conductor from the plug to the reel. The adapter only turns the plug into a clip; how the clip is wired inside is not known. Drawn after the maker's description, not from a product in hand. Illustration._

## A passive wire {#passive}

The AN-80 cannot amplify. An amplifier needs power, and the maker, who calls the product an "FM SW external antenna", says: "No additional power supply is required." The words "Signal Amplifier" and "Signal Booster" appear in shop titles only. (Nobody has published a look inside the reel, so "passive" rests on the maker's description.)

A longer wire delivers more voltage from the same passing wave, for everything that arrives: the station, the atmospheric noise, the neighbour's charger. So the signal reading always rises, and that alone says nothing. Peter Neufeld, who measured the reference radio's input: "Do not interpret a higher S-meter reading as a guarantee of a better SNR!" The SNR, how far the station stands above the noise in [decibels](./measuring.md#decibels), is what you hear.

A passive wire can raise the SNR in two ways only. It can lift station and outside noise together above the receiver's own noise, which helps if that noise was the limit. Or it can collect its signal in a better place than the one the radio sits in.

## Connecting it {#connect}

The maker gives two ways (figure above). A radio with a 3.5 mm antenna jack takes the plug. A radio without one takes the adapter, clipped "to the bottom of the telescopic whip antenna". A radio with only a screw socket for its rod, like the reference radio, is in the second group.

A rod is one conductor, so where the clip sits makes no electrical difference. The bottom is gentler on the radio: a wire that tugs at the tip levers on the rod's socket (general advice).

What the clip is made of decides how strongly the wire is coupled. A metal clip puts the wire straight onto the receiver's input, next to the rod. An insulated coupler leaves a small capacitor in between that passes only part of the wire's voltage. Some listeners do that on purpose against [overload](#overload), with a few turns of insulated wire round the base of the rod instead of a clip (a commenter's report, not a measurement).

## What 7 m of wire is, electrically {#electrical}

Below about 6 MHz the wire is the same kind of antenna as the rod, a **probe** for the electric field, with two numbers larger: its capacitance and its height.

A conductor much shorter than the wave behaves like a small capacitor between the surrounding space and the receiver's input. The input is a capacitor too (about 25 pF on the reference radio, Neufeld's figure), so the two form a voltage divider and the input gets the share `C_a / (C_a + C_in)` ([the divider](./telescopic.md#divider)). What is divided is the field strength times the antenna's **effective height**: half the length for a vertical rod or wire, and in general about the wire's average height above whatever the radio's ground side rests on.

| Antenna   | Capacitance `C_a` | Share at a 25 pF input | Effective height if vertical |
| --------- | ----------------: | ---------------------: | ---------------------------: |
| Rod 50 cm |            6.5 pF |                   21 % |                       0.25 m |
| Rod 76 cm |            9.0 pF |                   26 % |                       0.38 m |
| Wire 7 m  |             45 pF |                   65 % |                        3.5 m |

Calculated, not measured: `C_a = 55.6 pF/m × h / (ln(2h/d) − 1)` for a thin vertical conductor of length `h` and diameter `d` (5 mm for the rods, 1 mm for the wire).

The divider is the small part: 65 % against 26 % is 8 dB. The height is the large part, and it is yours to give or to waste: 3.5 m against 0.38 m is 19 dB for a wire that hangs straight up or down, and close to nothing for one that lies on the floor. Together, in this model, a well-hung wire delivers 20 to 30 dB more voltage than a rod. Expect the signal reading to jump by something like that.

The wire makes the ground more important, not less. Antenna, input and the radio's link to its surroundings are three capacitors in one loop, and the smallest limits the voltage ([the ground circuit](./telescopic.md#ground)). A radio alone on a wooden table (about 4 pF to its surroundings, an assumed value) gets 13 % of the wire's voltage; held in the hand (about 100 pF) it gets 56 %. That is 13 dB, against 8 dB for the same comparison with a rod. Hold the radio or give it a [counterpoise wire](./build-sheets.md#counterpoise).

## 7 m on each band {#bands}

The same wire is a different antenna on each band, because what counts is its length in wavelengths: `7 m / λ`, with `λ = 300 m / f in MHz`.

![Graph with frequency from 0.1 to 200 MHz on a logarithmic horizontal axis and antenna length in wavelengths on a logarithmic vertical axis. Three rising straight lines: a 7 m wire on top, a 76 cm rod and a 50 cm rod below it. Three horizontal zones: below 0.15 wavelengths "short probe: a small capacitor", from 0.15 to 0.6 "comparable to the wave: one broad lobe" with marks at a quarter wave and a half wave, above 0.6 "several lobes". Vertical bands mark longwave, mediumwave, each shortwave broadcast band and FM. The wire leaves the short-probe zone at 6.4 MHz, just above the 49 m band, reaches a quarter wave at 10.7 MHz, between the 31 m and 25 m bands, and a half wave at 21.4 MHz, at the lower edge of the 13 m band, and is at 2.3 wavelengths on FM. The rods stay in the short-probe zone on every band below FM; the 76 cm rod reaches a quarter wave only on FM.](./img/reel-wire-wavelengths.svg)

_On shortwave the wire is what the rod is only on FM: comparable to the wave. Below about 6 MHz both are short probes. Calculated from length divided by free-space wavelength, not measured._

| Band                              | 7 m in wavelengths | What the wire is there                           |
| --------------------------------- | -----------------: | ------------------------------------------------ |
| Longwave, mediumwave              |      0.004 to 0.04 | A very short probe                               |
| 120 m to 49 m (2.3 to 6.2 MHz)    |       0.05 to 0.14 | A short probe: the capacitor picture above holds |
| 41 m, 31 m, 25 m (7.2 to 12 MHz)  |       0.17 to 0.28 | Around a quarter wave (10.7 MHz in free space)   |
| 22 m, 19 m, 16 m (13.6 to 18 MHz) |       0.32 to 0.42 | Between a quarter and a half wave                |
| 13 m, 11 m (21.5 to 26 MHz)       |       0.50 to 0.61 | Around a half wave (21.4 MHz in free space)      |
| FM (87.5 to 108 MHz)              |         2.0 to 2.5 | Several wavelengths, several lobes: [FM](#fm)    |

"A quarter wave near 10 MHz" sounds like a wire cut for the 31 m band. It is arithmetic, the maker says nothing of the kind, and into a high-impedance input it matters little. The input reads voltage, and the voltage grows smoothly through the quarter wave: the effective height goes from 0.5 to 0.64 of the length, which is 2 dB. Near the half wave the wire's own impedance is thousands of ohms, while 25 pF is only about 300 ohms at 20 MHz, so the divider takes most of that peak away. And the other half of the antenna is a hand or a case, which moves the resonances of the whole. This is reasoning, not a measurement: expect some bands to read higher than others, and none to be special. Direction is no concern either: up to about 0.6 wavelengths (25.7 MHz for 7 m) a straight wire has one broad lobe at right angles to itself.

**Longwave and mediumwave.** The maker claims nothing here, for a reason: a usual portable receives these bands with a ferrite rod inside, and a wire on the telescopic rod or the antenna jack does not reach that input. On a radio with one input for every band and no ferrite rod, like the reference radio, the wire is on the longwave and mediumwave input too. That follows from the circuit; no report of it was found.

## When more voltage is better reception {#enough}

The wire's size improves reception only where the rod left the outside noise below the receiver's own noise.

Station and outside noise arrive through the same antenna, so the wire raises both by the same factor. The receiver's own noise is added afterwards and stays where it is. If the receiver's hiss covered the outside noise with the rod, the wire lifts the station out of that hiss until the outside noise takes over. From there on, more wire raises both and changes nothing ([signal and noise](./index.md#noise)).

![Level diagram in two panels; in both a blue horizontal line marks the receiver's own noise. Left panel, outdoors in a residential street at 6 MHz, a model with a decibel scale and a station assumed 15 dB above the outside noise: with a 50 cm rod the red outside-noise bar ends 13 dB below the blue line and the yellow station mark is 2 dB above it, SNR 2 dB; with a 76 cm rod the noise ends 7 dB below and the station 8 dB above, SNR 7 dB; with the 7 m wire the noise is 20 dB above the blue line and the station 35 dB above, SNR 15 dB. Under the rods: the receiver's hiss is the limit; under the wire: the place is the limit, more wire adds nothing. Right panel, at a desk indoors, an illustration with hatched bars and no scale: with the rod the red house-noise bar is already above the blue line and the station a little above the noise; with the wire kept in the room both are higher by the same amount, no gain; with the wire's far end outside the station stands further above the noise, a gain.](./img/reel-wire-levels.svg)

_Left: the rods leave this station in the receiver's hiss, the wire gives it the 15 dB the place offers. Right: at a desk the rod is already limited by house noise, and only a far end outside changes the ratio. Left panel calculated from a model good to about 10 dB either way, not measured; right panel an illustration._

The left panel uses the model behind the band-by-band graph on [Controlling AM reception](./am.md#noise): the median man-made noise outdoors in residential surroundings (ITU-R P.372), through the divider and height above, against the radio chip's own noise from its data sheet. At 6 MHz the outside noise comes out 13 dB below the receiver's noise with a 50 cm rod, 7 dB below with a 76 cm rod, and 20 dB above with 7 m of vertical wire. So outdoors in a quiet place the bare rod is often not enough, those 13 or 7 dB are about the most a bigger antenna can win back, and the wire wins them with room to spare. A longer wire would add nothing there.

The model is good to about 10 dB either way, uses the chip's figure and not the radio's measured input stage, and assumes a ground. It describes an antenna outdoors; none exists for a room. Household noise is far above the outdoor medians, so at a desk even the rod is noise-limited and the wire's size is worth nothing. This is where Neufeld's statement for the reference radio fits: beyond about 1 m a directly attached antenna "rarely improves the signal-to-noise ratio". John Doty reported the same of a plain wire into his room: it "increased signal levels over the whip" and "increased the noise level almost as much". What remains indoors is the wire's reach: its far end can be outside.

The two-minute [noise test](./measuring.md#enough-antenna) with the rod, band by band, says which case you have. Noise that hardly rises with the rod out: the wire's size will help. Noise that rises clearly: only its place can.

## Hanging it {#deploy}

Get the wire away from the building's wiring first, and high and in the clear second.

The order follows from what each buys. A station is about as strong at the wall as a few metres further out, but the noise of chargers, lamps and data lines is strongest at the wiring and fades quickly with distance ([place](./index.md#place)). Distance from the house therefore changes the ratio. Height adds effective height, which raises station and outside noise together: useful only on the receiver-limited side of the noise test.

![Side view of a house in section, with a window on the upper floor and a radio on a board at the window. A red haze marks the house's noise: it fills the rooms, is densest at the wiring, a router, a lamp and a charger, and fades within a few metres outside the wall. Four yellow wire routes start at the radio, each ending in a reel: A runs up the window frame and along the ceiling and stays entirely in the haze; B leaves the window and hangs straight down close to the wall; C runs out to a balcony rail away from the wall; D slopes up to a tree several metres from the house, its far end outside the haze. The stretch from the radio to the window has a red outline, like all the wire indoors, and is labelled as antenna too. A note says the station is about as strong everywhere, and a line at the bottom gives the order: first away from the building's wiring, second high and in the clear.](./img/reel-wire-hanging.svg)

_The far end should leave the red zone, and the further the whole wire is from the wall, the better. The stretch between radio and window is unshielded antenna inside the noise. Illustration; the noise zone is not to scale and differs from house to house._

| Route                                 | What it gives                        | Its weak point                            |
| ------------------------------------- | ------------------------------------ | ----------------------------------------- |
| Out of the window to a tree or a pole | The far end furthest from the house  | Needs a fixing point                      |
| Out to a balcony rail and beyond      | Away from the room, quick to take in | The wall and metal rails are close        |
| Out of the window, down the wall      | Height, on an upper floor            | Runs past the wiring of every floor below |
| Indoors, along the window frame       | Possible when no window opens        | Stays inside the house's noise            |

No tested comparison of a vertical against a sloping wire of this size was found, so this page does not rank them. Where the wire is a short probe, what counts is its average height and its distance from the house, not its angle.

The plug is at the radio and the reel is the far end: hang it by its hook or a piece of cord, clear of metal. C. Crane's instructions for its own reel say "Fully extend the wire." What wire left on the reel does is not documented anywhere, so start fully unreeled.

## The noise it brings in {#noise}

Every centimetre of this wire is antenna, including the stretch inside the room, and that stretch is the part nearest the noise.

A coaxial cable carries the signal inside a shield. A reel wire has no shield and no lead-in: the wire that leaves the radio is already the antenna. Close to a source, noise falls steeply with distance, so a short stretch that passes a charger or a mains lead can contribute more noise than the long stretch outside contributes station. The far end may hang in clean air while the first metre spoils the result.

What to do, largest effect first:

1. **Put the radio itself at the window,** so that the wire is outside after a few decimetres.
2. **Run on battery with the USB cable unplugged.** Noise on the ground side counts like noise on the wire ([ground](./index.md#ground)).
3. **Keep the indoor stretch away from** mains leads, lamps, screens and routers, and leave no spare wire bunched up indoors.

To see the effect, tune to an empty channel, where the signal reading shows only noise. Try the routes one after another: the lowest reading is the quietest route. Then confirm on a station that the SNR rose.

A wire outside reduces the house's share of the noise; it does not remove it. The real remedy is an antenna outdoors on a shielded cable, a different project ([the feed line](./index.md#feed-line)).

## Overload {#overload}

A small receiver can be given too much. Its input stage sees every station from longwave to 30 MHz at once, and the wire raises all of them. Above a certain total the stage distorts and produces signals that are not on the air ([why](./am.md#overload)).

The SWLing Post's editor describes the symptoms as "images" of broadcasters across the bands, and "your signal meter jumps at the same time your receiver goes deaf". On the meter: signal up, SNR down, and stations where none should be.

How much wire is too much depends on the transmitters around you. Listeners' rules of thumb put the start of trouble at 6 to 7 m of wire on a small portable: the same editor advises "If uncertain, I would not exceed 20 feet in length (6 meters)". No report either way was found for an AN-80 on the reference radio.

Noise from the house gives the same two readings. One test separates them:

![Three small spectra side by side, each with a red noise floor and yellow station peaks, and the two meter readings underneath. Left, the rod: a low floor and three station peaks, reading "signal 38, SNR 16". Middle, the wire with house noise: floor and peaks are all higher and the floor has risen more, reading "signal up, SNR down"; a note says that lowering the gain leaves the SNR as it is. Right, the wire with overload: the peaks are much higher and the tuned one reaches a dashed line marked "more than the input stage can handle", extra red peaks stand between them where no station transmits and the floor is raised, reading "signal up, SNR down"; a note says that lowering the gain brings the SNR back. A bracket joins the two identical readings: same readings, two causes.](./img/reel-wire-noise-or-overload.svg)

_The same two readings, two causes. Lower the receiver's gain a few steps: if the SNR comes back it was overload, if it stays down the noise came in with the wire. Illustration with invented readings, not a measurement._

- **The SNR comes back:** overload. Use less wire, leave the gain lower, or couple the wire more loosely ([connecting](#connect)). Attenuation costs no reception as long as the outside noise stays above the receiver's own.
- **The SNR stays down:** the wire brought noise. Go back to [its route](#noise).

## On FM {#fm}

On FM the wire is a different antenna from the rod, and not automatically a better one.

At 98 MHz the wave is 3.06 m long, so 7 m is 2.3 wavelengths. A straight wire that long has several lobes with nulls between them, and the pattern differs from station to station, because the length changes from 2.0 to 2.5 wavelengths across the band. A real wire is bent and near walls, so nobody can say which stations fall into a lobe and which into a null ([a long wire on FM](./fm.md#wire)).

More voltage also buys little on FM. What limits a station there is usually reflections, another station on the same channel, or noise. And the wire raises the strong local stations too, which can [overload the receiver](./fm.md#overload).

The wire can still win for the usual reason: it reaches the window when the radio does not. The maker claims an FM improvement; no independent test of it was found. Compare with the rod laid flat and sideways to the transmitter, station by station.

## Static, storms and power lines {#safety}

A long wire collects charge from wind, rain and hail, without any lightning. 7 m of wire has about 45 to 70 pF, the same order as the 100 pF that stands for a charged person in the usual static test, and receiver chips tolerate little: the data sheet of the reference radio's chip family rates some pins below 2 kV in that test and gives 0.4 V peak as the absolute maximum at the antenna input.

- **Discharge before you connect.** Touch the clip or the plug's tip to the radio's ground metal first (a habit reported by listeners).
- **Take the wire off when you are not listening.** A resistor that bleeds the charge away is described under [protection](./design-rules.md#protection).
- **Protection diodes are not a licence.** Some radios have them at the input (the reference radio's V4 does, according to Neufeld). The SWLing Post's editor doubts that built-in protection survives a strong discharge.
- **Thunderstorms.** The maker: "it is strictly prohibited to use it during thunderstorms".
- **Power lines.** Never rig the wire where it could reach or fall onto one.

The general rules: [safety](./index.md#safety).

## The first evening {#procedure}

An [A against B](./measuring.md#a-b) test against the rod, at the same place, decided by SNR.

1. **Check the parts** (the two points under [What it is](#what)).
2. **Make the rod as good as it can be:** radio at the window, on battery, rod fully out, radio in your hand or with a counterpoise wire. A wire that only beats a badly placed rod has proved nothing.
3. **Rod, empty channel:** on each band you care about, run the [noise test](./measuring.md#enough-antenna) and note whether the noise rises with the rod out.
4. **Rod, steady station:** watch for a minute and note signal and SNR.
5. **Hang the wire,** fully unreeled, the far end as far from the wall as you can. Discharge it, then connect it.
6. **Wire, empty channel:** the signal reading should be clearly higher than in step 3. If it is not, the wire is not connected the way you think.
7. **Wire, same station:** watch for a minute and note signal and SNR.
8. **Back to the rod.** If it reads differently from step 4, the band has changed: repeat.

| Signal | SNR  | Meaning                                                      | Do                                  |
| ------ | ---- | ------------------------------------------------------------ | ----------------------------------- |
| Up     | Up   | The rod was receiver-limited here, or the far end is quieter | Keep the wire on this band          |
| Up     | Same | The place is the limit                                       | The rod is as good and less trouble |
| Up     | Down | Noise or overload                                            | [The gain test](#overload)          |

A change in SNR of 3 dB or more is real. Repeat by day and after dark, test FM separately, write the results down ([keeping a log](./measuring.md#log)), and take the wire in.

## Is it worth buying? {#buy}

| Your listening                                         | What the wire can do                               |
| ------------------------------------------------------ | -------------------------------------------------- |
| Outdoors, or the noise test with the rod shows no rise | The best case: the wire lifts the receiver's limit |
| At a window or balcony, the far end can go outside     | Worth trying: the gain is in the place             |
| At a desk, no wire can leave the room                  | A higher signal reading and the same SNR           |
| Mostly FM, or strong transmitters nearby               | Unclear, with a risk of overload                   |

What you buy is the reel and the adapter. Electrically, a few metres of thin insulated wire on a clip do the same job ([window wire](./build-sheets.md#window-wire)).

## Sources {#sources}

- XHDATA: [AN-80 product page](https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna) (read from an [archive copy](http://web.archive.org/web/20260304124816/https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna) of March 2026): name, lengths, no power supply, the two ways to connect, the bands claimed, the thunderstorm prohibition.
- No independent review or teardown of the AN-80 was found. Shop reviews could not be read and are not used. A buyer's post on the [SWLing Post message board](https://swling.net/viewtopic.php?t=12&start=10) (2022) confirms the clip adapter in the box.
- Related reels: [Sangean ANT-60](https://www.sangean.com/en/product/ant-60-black) (7 m, plug and clip adapter); [C. Crane reel antenna instructions](https://ccrane.com/content/manuals/cc-sw-reel-antenna-insert-2024.pdf) ("Fully extend the wire."). The [Tecsun PL-880 manual](https://www.manualslib.com/manual/1040424/Tecsun-Pl-880.html?page=8): longwave and mediumwave through an internal ferrite antenna.
- Thomas Witherspoon, SWLing Post: [Shortwave portables, external antennas, overloading and electrostatic discharge](https://swling.com/blog/2021/03/shortwave-portables-external-antennas-overloading-and-electrostatic-discharge/) (2021): the overload symptoms, static damage, the doubt about built-in protection; its comments for the 7 m remark, the loose coupling and the discharge habit. [The truth about portable amplified shortwave antennas](https://swling.com/blog/2013/01/the-truth-about-portable-amplified-shortwave-antennas/) (2013): the 6 m advice. Experience, not measurements.
- A comment by DL4NO on the [SWLing Post](https://swling.com/blog/2016/04/have-you-ever-installed-a-covert-shortwave-radio-antenna/) (2016): away from house wiring first, free and high second. [kv5r.com](https://kv5r.com/ham-radio/shortwave-antennas/): wire bunched up indoors collects household interference.
- Peter Neufeld: [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (the S-meter warning, "beyond about 100 cm"), [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the input of about 25 pF) and [V4XXL](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/) (protection diodes on the V4). He states conclusions; he shows no measurement of SNR against wire length.
- John Doty: rec.radio.shortwave posts, [archive](https://www.byan-roper.org/steve/steve-at-play/shortwave-radio/) (1993): a plain wire into the room raised the noise almost as much as the signals.
- Skyworks (Silicon Labs): [Si4730/31/34/35-D60 data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the static rating, the maximum input level, and the sensitivity figure behind the model's receiver noise.
- ITU-R Recommendation [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): the outdoor man-made noise medians in the model.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the formulas for capacitance and effective height (after ANSI C63.5 and CISPR 16-1-6). Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf): a probe stays broadband up to about 0.15 wavelengths.
- Wikipedia: [Random wire antenna](https://en.wikipedia.org/wiki/Random_wire_antenna): one lobe below about 0.6 wavelengths, several above.
- The tables and the left panel of the level diagram are calculations for this page; the ground-side capacitances (4 pF, 100 pF) are assumed round values. Nothing was measured, and no AN-80 was at hand.
