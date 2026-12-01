# Antenna types

The antennas a shortwave, mediumwave and FM listener is likely to use, from the rod on the radio to a wire in the garden: what each one is, what it is good for, and which to try in your situation. The ideas behind them are on [Antenna basics](./index.md).

## In short {#short}

| Type                                  | Senses   | Needs a ground | Size            | Bands                 | Where                 | Build sheet                                                   |
| ------------------------------------- | -------- | -------------- | --------------- | --------------------- | --------------------- | ------------------------------------------------------------- |
| [Telescopic rod](#whip)               | Electric | Yes            | 0.5 to 1 m      | All                   | Anywhere              | [Telescopic antenna](./build-sheets.md#telescopic)            |
| [Wire on the radio](#wire)            | Electric | Yes            | 2 to 5 m        | LW to SW              | Window, balcony, trip | [Window wire](./build-sheets.md#window-wire)                  |
| [Outdoor wire on coax](#wire-coax)    | Electric | Yes, a stake   | 10 to 20 m      | LW to SW              | Garden                | [Wire with transformer and coax](./build-sheets.md#wire-coax) |
| [Small broadband loop](#loop)         | Magnetic | No             | 0.5 to 1 m      | MW to SW              | Table, balcony        | [Broadband loop](./build-sheets.md#broadband-loop)            |
| [Tuned loop](#tuned-loop)             | Magnetic | No             | 0.2 to 1 m      | One family: MW, or LW | Table                 | Not yet ([ideas](./build-sheets.md#ideas))                    |
| [Ferrite rod](#ferrite)               | Magnetic | No             | 5 to 20 cm      | LW, MW                | Inside the radio      | None                                                          |
| [Loop on the ground](#loop-on-ground) | Magnetic | No             | 4.6 m square    | About 1.8 to 14 MHz   | Garden, lawn          | [Loop on the ground](./build-sheets.md#loop-on-ground)        |
| [Active whip](#active-whip)           | Electric | Yes, the mast  | 10 cm plus mast | LW to SW              | Garden, roof          | Not yet ([ideas](./build-sheets.md#ideas))                    |
| [FM dipole](#fm-dipole)               | Electric | No             | 1.5 m           | FM                    | Window, loft          | [FM dipole](./build-sheets.md#fm-dipole)                      |

Not sure where to start? See [Which one first](#choose).

## Telescopic rod {#whip}

The rod that comes with nearly every portable radio. It is the antenna you already have, and the one every other antenna on this page has to beat. What it is electrically, with the numbers and figures behind every line below: [The telescopic antenna](./telescopic.md).

- **What it is.** One rod, two different antennas. On FM it is about as long as a quarter of the wave, so it has a direction. On shortwave, mediumwave and longwave it is a short probe for the electric field ([one rod, two antennas](./telescopic.md#two-antennas)).
- **Good for.** Everything strong. It is always there, and with a ground it goes a long way. Whether it is all you need is a question for the noise test: outdoors in a quiet place a bare rod often delivers too little, and indoors the house's noise is the limit ([when the rod is enough](./telescopic.md#enough)).
- **Limits.** Indoors it stands in the middle of the house's noise, and it cannot be moved away from the radio ([why not](./telescopic.md#divider)). It needs a ground: your hand, a metal case or a loose wire ([the ground](./telescopic.md#ground)).

What it does on each band, and what therefore matters:

| Band                 | The rod is                | Matters                                                                                                                       | Hardly matters                              |
| -------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| FM                   | About a quarter wave long | Being fully out, its angle (flat and sideways to a horizontal transmitter), small moves of 10 to 30 cm, what touches the case | A connection to earth                       |
| Shortwave            | Short: a probe            | A ground, height once the ground side reaches the ground, distance from noise sources, being fully out and upright            | Its exact length, which way the radio faces |
| Mediumwave, longwave | Very short: a weak probe  | All of the above, and the hour: after dark for mediumwave                                                                     | Which way the radio faces                   |

**Length on FM.** Pull the rod out fully. Across the FM band a quarter wave is 82 to 66 cm long, and a rod is a quarter wave long at `71.5 / length in metres` MHz ([lengths](./design-rules.md#lengths)):

| Rod length | A quarter wave at | On the FM band (87.5 to 108 MHz)                                                                             |
| ---------: | ----------------: | ------------------------------------------------------------------------------------------------------------ |
|      50 cm |           143 MHz | Shorter than a quarter wave everywhere: less voltage than a longer rod, which matters only for weak stations |
|      70 cm |           102 MHz | A quarter wave near the top of the band                                                                      |
|      76 cm |            94 MHz | A quarter wave near the middle of the band                                                                   |

This is geometry, calculated from the formula. It does not mean that a small radio is tuned by the rod's length: its case is a poor ground side for a quarter-wave rod, and Silicon Labs' design guide for such radio chips treats the FM rod as a capacitor that a coil at the chip brings to resonance, and says "Maximize whip antenna length". No source supports pushing a section in to improve reception; it only helps against overload ([length on FM](./telescopic.md#fm-length)).

**Length below FM.** There the rod is never tuned, and the rule is simply: all the way out. A shorter rod delivers less voltage, roughly in proportion to its length, and a little less still because the receiver's input loads a short rod more ([the capacitive divider](./telescopic.md#divider)). Whether that costs any reception depends on the [noise test](./measuring.md#enough-antenna): if the noise rises clearly when the rod is pulled out, it is long enough.

**Getting the most out of it:**

1. Pull it out fully, on every band.
2. Give the radio a ground: hold it, or connect a [counterpoise wire](./build-sheets.md#counterpoise).
3. Take it to the window or outdoors, away from chargers and screens. More height adds signal by itself only when the radio's ground side reaches the ground ([height](./telescopic.md#height)).
4. Below FM, keep the rod upright. On FM, lay it flat and sideways to the transmitter, not pointing at it; turn the radio, and move it in small steps ([pattern on FM](./telescopic.md#fm-pattern)).
5. Push it in on purpose only against overload: a very strong station that distorts or appears where it should not.

**Looking after it.** Push it in section by section from the thick end, not with one push on the tip. Do not carry or lift the radio by the rod: on a small radio it is a long lever on a small socket (general advice).

**A longer rod** with the same plug is the simplest upgrade if the supplied one is short. Above about 1 m the gain is small on a portable ([wires](./design-rules.md#wires)).

- **Baseline.** Record what the rod does before you build anything else: [build sheet](./build-sheets.md#telescopic).
- **On the ATS Mini:** [the supplied telescopic antenna](/receivers/ats-mini-berndt/antennas#telescopic), [how it works on that radio](/receivers/ats-mini-berndt/signal#how-whip-works) and a step-by-step [antenna session](/receivers/ats-mini-berndt/signal#antenna-session).

## Wire on the radio {#wire}

Often called a "long wire" or "random wire": a few metres of insulated wire clipped to the rod or plugged into the antenna socket.

- **What it is.** A longer probe. More station and more noise, in about the same proportion.
- **Good for.** Getting the pick-up point **out of the room**: the far end hangs out of the window or runs along the balcony. Trips: a reel of wire thrown over a branch.
- **Limits.** The part of the wire inside the room picks up the room's noise. It needs a ground like the rod. It can overload a small radio on strong evenings.
- **Size.** 2 to 5 m is the useful range on a portable ([design rules](./design-rules.md#wires)).
- **Watch out.** Static and thunderstorms ([safety](./index.md#safety)).

## Outdoor wire on coax {#wire-coax}

The classic listener's antenna, done properly: a wire of 10 to 20 m in the garden, a small transformer and a ground stake at its foot, and coax to the radio.

- **What it is.** The same electric antenna as above, but the whole of it, ground included, stands away from the house. Only shielded cable crosses the noisy zone.
- **Good for.** The biggest step up for longwave to shortwave if you have a garden. It hears from all sides.
- **Limits.** Needs space, two supports and a way for the cable into the house. No nulls: noise that reaches the garden is received.
- **Design.** John Doty's "low noise antenna connection" ([build sheet](./build-sheets.md#wire-coax)).

## Small broadband loop {#loop}

One to a few turns of wire, half a metre to a metre across, on a transformer. "Broadband" means it is not tuned: it works over many bands without adjustment.

![A top view. In the middle a short white bar, the loop seen edge-on. Two dashed green circles left and right of it mark where it is sensitive. A yellow arrow from the right is a station. Above and below, at right angles to the bar, are the blind directions; a red noise source sits in the lower one.](./img/types-loop-null.svg)

_A small loop hears along its plane and is blind at right angles to it. Illustration._

- **What it is.** A magnetic antenna with two nulls. It needs no ground, so it also works where there is none: on a table, on an upper floor.
- **Good for.** Indoor and balcony listening when **one** noise source dominates: turn the loop until that source is in a null. Also good on trips.
- **Limits.** Weak, most of all on the low bands ([design rules](./design-rules.md#loops)). The nulls help against one source in one direction, not against noise from everywhere. A sky wave arrives from above, at an angle that keeps changing, so the nulls affect distant stations much less than local noise: you turn the loop against the noise, not towards the station.
- **Two designs.**
  - **A loop with a step-up transformer for a high-impedance radio.** Peter Neufeld's loop for the ATS Mini: two turns on a wooden cross of 50 by 70 cm ([build sheet](./build-sheets.md#broadband-loop)).
  - **The YouLoop** by Airspy: a passive loop made of two 1 m pieces of coax with a small balun, for 10 kHz to 30 MHz. Airspy sells it for receivers with a very low noise level and warns that other radios are probably "not sensitive enough" for it ([Airspy](https://airspy.com/youloop/)).
- **Amplified loops** (the amplifier sits at the loop, fed through the coax) are sold ready-made and solve the weakness. None is described here yet.

## Tuned loop {#tuned-loop}

Many turns of wire on a frame, with a variable capacitor. You turn the capacitor until the loop is resonant on the station.

- **What it is.** A magnetic antenna that is also a sharp filter: strong on the tuned frequency, deaf elsewhere.
- **Good for.** Mediumwave and longwave, where a small untuned antenna is weakest and the bands are narrow enough to cover with one capacitor. It has the same nulls as any loop, and on ground-wave stations they are deep: one station can be nulled to hear another on the same frequency.
- **Limits.** It must be retuned every few tens of kHz. One loop covers one band family.
- **Two ways to connect it.**
  - **Without a wire.** A radio with a built-in [ferrite rod](#ferrite) is simply placed next to the loop; the two couple through their magnetic fields.
  - **With a pick-up turn.** One extra turn on the frame, on a cable to the antenna socket. This is the way for a radio without a ferrite rod.
- **Buying one.** Small tuned mediumwave loops are sold ready-made, for example by Tecsun. Check that it has a cable output if your radio has no ferrite rod.
- **Design.** [The resonance formula](./design-rules.md#loops), with a mediumwave example. No build sheet yet.

## Ferrite rod {#ferrite}

A coil on a rod of ferrite, inside nearly every portable and kitchen radio, for longwave and mediumwave.

- **What it is.** A very small loop; the ferrite concentrates the magnetic field. It is tuned by the radio itself.
- **Direction.** It is blind along the axis of the rod. Turning the whole radio moves the nulls. This is why a kitchen radio hears a mediumwave station better in one orientation.
- **Limits.** It is inside the radio, so it cannot be moved away from the noise without the radio. Not every radio has one: the ATS Mini does not ([its mediumwave notes](/receivers/ats-mini-berndt/signal#mediumwave)).

## Loop on the ground {#loop-on-ground}

A square of insulated wire, 4.6 m a side, laid flat on the lawn, with a small transformer at one corner and coax to the radio.

- **What it is.** A large, untuned loop that is quiet because of where and how it lies. Receive-only by design.
- **Good for.** The low bands (about 1.8 to 14 MHz in this size) in a garden where a high wire is not possible or not wanted. It is invisible and needs no supports and no ground stake. Matt Roberts, who made the design known, reports that it delivers enough signal to set the noise floor of an average receiver without an amplifier.
- **Limits.** A weak antenna: whether a small portable gets enough from it is not known (not tried). Not for the high bands in this size. Someone has to mow around it.
- **Design.** [Build sheet](./build-sheets.md#loop-on-ground).

## Active whip {#active-whip}

A few centimetres of metal with an amplifier directly behind it, on a mast, fed with power through its coax. The best-known design is the "Mini-Whip" by Roelof Bakker, PA0RDT.

- **What it is.** The short-rod principle done right ([design rules](./design-rules.md#short-antennas)): the amplifier's high-impedance input sits at the rod, and a 50 ohm output drives any length of cable. A portable radio with a rod is, in effect, the same thing with the receiver built in.
- **Good for.** Longwave to shortwave from one tiny antenna (Bakker's final version: 10 kHz to 30 MHz), where there is a spot outdoors that is clear of the house.
- **Limits.** It must be outdoors and in the clear. Bakker chose an electric probe because the electric part of household noise stays mostly inside the house, which also means that indoors it sits in the middle of that noise. The mast and the cable's shield are its ground side, so their grounding decides how quiet it is ([de Boer](https://www.pa3fwm.nl/technotes/tn09d.html)). It needs a power feed (12 to 15 V in Bakker's design).
- **Other active antennas.** Commercial ones for portables exist, for example the Sony AN-1 that the ATS Mini firmware author uses on the edge of his roof ([TinySA link](/receivers/ats-mini-berndt/tinysa)).
- **Design.** No build sheet yet ([ideas](./build-sheets.md#ideas)).

## FM dipole {#fm-dipole}

Two rods or wires of about 73 cm each, in one line, with the cable connected in the middle.

- **What it is.** A resonant half-wave antenna for 87.5 to 108 MHz ([lengths](./design-rules.md#lengths)).
- **Good for.** Weak or distorted FM stations indoors. It can be mounted where reception is best (window, loft) while the radio stays where you sit.
- **Direction.** It hears best at right angles to the wire and worst off its ends. Mount it horizontally and broadside to the transmitter: in Germany almost all FM transmitters are horizontally polarised. For an FM station the [Planner](/tools/planner) shows the bearing to the transmitter in its detail view ([drawer](/guide/using-the-planner#drawer)).
- **Limits.** FM only.
- **Design.** [Build sheet](./build-sheets.md#fm-dipole).

## Which one first {#choose}

Always in this order: the free steps first, then the smallest antenna that passes the [noise test](./measuring.md#enough-antenna).

| Situation                     | Try, in this order                                                                                                                                                                                    |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any, before building anything | Battery instead of charger. Rod fully out. A ground. The window. ([Place and height](./index.md#place))                                                                                               |
| Flat, no balcony              | [Counterpoise wire](./build-sheets.md#counterpoise), then a [window wire](./build-sheets.md#window-wire), then a [small loop](./build-sheets.md#broadband-loop) turned against the worst noise source |
| Balcony                       | A [window wire](./build-sheets.md#window-wire) along the railing or out to a pole, or a [small loop](./build-sheets.md#broadband-loop) on the balcony                                                 |
| Garden                        | [Outdoor wire on coax](./build-sheets.md#wire-coax). Without supports: [loop on the ground](./build-sheets.md#loop-on-ground). One small item on a mast: an [active whip](#active-whip)               |
| Trips, a park, a field        | The rod, held in the hand. A reel with 5 m of wire for the weak ones                                                                                                                                  |
| Mediumwave in the evening     | A [tuned loop](#tuned-loop)                                                                                                                                                                           |
| FM                            | The rod, flat and turned. Then an [FM dipole](./build-sheets.md#fm-dipole)                                                                                                                            |

What each of these needs on the reference radio: [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas#types).

## Sources {#sources}

- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (1993): the outdoor wire on coax.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/): the loop with a transformer, the portable radio as an active antenna, wire lengths.
- Airspy: [YouLoop](https://airspy.com/youloop/): frequency range, the receivers it is meant for, the warning about other radios.
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/): size, bands, receive-only, no amplifier needed with an average receiver.
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/pa0rdt-Mini-Whip.pdf): frequency range, supply, why an electric probe; Günter Fred Mandel, DL4ZAO: [Mini-Whip reloaded](https://www.dl4zao.de/_downloads/Miniwhip_reloaded.pdf) (in German); Pieter-Tjerk de Boer, PA3FWM: [Grounding of MiniWhip and other active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html).
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm).
- Wikipedia: [Loop antenna](https://en.wikipedia.org/wiki/Loop_antenna) (small loops, tuned loops, ferrite rods, the nulls), [Random wire antenna](https://en.wikipedia.org/wiki/Random_wire_antenna), [Whip antenna](https://en.wikipedia.org/wiki/Whip_antenna), [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna), [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) (polarisation of German FM transmitters).
- The sizes in the overview table are typical figures. The choice table is advice written for this page. None of these antennas has been built or measured for this site.
