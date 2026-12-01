# Antenna basics

What an antenna does for a receiver, and the few ideas that decide whether another antenna will help. Nothing here depends on one particular radio. For the reference radio see [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas).

## In short {#short}

- A receiving antenna has one job: deliver **more station than noise**. On long, medium and short wave the noise that arrives from outside is usually stronger than the receiver's own. From that point on a bigger antenna raises station and noise together, and only a **quieter place** still helps ([Signal and noise](#noise)).
- An antenna has **two sides**. For a rod or a wire the second side is the ground, and a radio without a ground hears little ([The ground](#ground)).
- A rod or wire that is much shorter than the wave is a **probe**, not a tuned antenna. Its height and its place matter, its exact length and angle hardly ([Size](#size)).
- Rods and wires sense the electric part of the wave, loops the magnetic part. A loop has two blind directions that you can turn towards a noise source ([Two families](#families)).
- The lead from the antenna to the radio is part of the antenna, unless it is a shielded cable that is kept from carrying noise ([The feed line](#feed-line)).

The pages of this section:

| Page                                      | Answers                                                                                            |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Antenna basics (this page)                | What matters, and why                                                                              |
| [Measuring antennas](./measuring.md)      | Is my antenna big enough? Is setup A better than setup B? Which instruments tell me what?          |
| [Measuring with a tinySA](./tinysa.md)    | What a handheld spectrum analyser adds: band noise, noise hunting, overload, a test signal         |
| [Measuring with a NanoVNA](./nanovna.md)  | What an antenna analyser adds: resonance, inductance and capacitance, transformers, chokes, cables |
| [Antenna design rules](./design-rules.md) | The numbers: lengths, transformers, loops, feed lines, chokes, protection                          |
| [Antenna types](./types.md)               | Whip, wire, loops, active antennas, FM dipole: what each is good for and which one to try          |
| [Antenna build sheets](./build-sheets.md) | Concrete designs with parts and dimensions, and a log for your own results                         |

## What an antenna does {#what}

A radio wave is an electric and a magnetic field that travel together. An antenna is a piece of metal that turns a little of that passing wave into a small voltage at the receiver's input.

Two kinds of people build antennas, and their goals differ:

| Goal            | Transmitting                                              | Receiving                                                               |
| --------------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| What counts     | Getting the power out: an efficient, well matched antenna | The signal-to-noise ratio (SNR): how far the station is above the noise |
| A small antenna | Wastes most of the power                                  | Can be as good as a big one, if it stands in a quiet place              |
| A poor match    | Can damage the transmitter                                | Costs a little of station and noise alike                               |

Most antenna advice is written for transmitting. Much of it (exact lengths, a perfect match, low loss) matters far less when you only listen. These pages are about listening.

## Signal and noise {#noise}

The antenna cannot tell a station from noise. It delivers both, and the receiver adds a little noise of its own. Three kinds of noise are in play:

| Noise              | Where it comes from                                                                                      | What the antenna can do about it                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Natural noise      | Thunderstorms around the world, the atmosphere, the galaxy. Strongest on the low bands, weaker higher up | Nothing. It arrives the same way the stations do. It is the floor every listener has.                   |
| Man-made noise     | Chargers, LED lamps, screens, routers, solar inverters, power and data lines                             | A lot: it is strong close to its source and fades quickly with distance. Move the antenna away from it. |
| The receiver's own | Its amplifier, its processor, its display                                                                | Deliver enough signal that the outside noise covers it. More than that gains nothing.                   |

Below about 30 MHz the natural and man-made noise outside is, in most places, stronger than a receiver's own noise ([ITU-R P.372](https://www.itu.int/rec/R-REC-P.372)). This has a consequence that surprises newcomers:

- **Once the antenna delivers enough to make the outside noise audible, a bigger antenna does not improve reception.** Station and noise rise by the same amount, and the SNR stays where it was.
- From that point only two things help: an antenna position with **less man-made noise**, and an antenna that **prefers the station's direction** over the noise source's.

How to find out on which side of that point you are is a two-minute test: [Is the antenna big enough?](./measuring.md#enough-antenna)

## Size against wavelength {#size}

What an antenna does depends on its size compared with the wave ([wavelength](/guide/radio-basics#frequency)).

| Band                  | Wavelength | A quarter of it |
| --------------------- | ---------: | --------------: |
| Mediumwave, 1,000 kHz |      300 m |            75 m |
| 49 m band, 6,100 kHz  |       49 m |            12 m |
| 31 m band, 9,600 kHz  |       31 m |           7.8 m |
| 19 m band, 15,400 kHz |     19.5 m |           4.9 m |
| FM, 98 MHz            |      3.1 m |          0.77 m |

- **A resonant antenna** is about a quarter or a half of the wave long. It is tuned, like a guitar string: efficient on its own band, with a clear direction. An FM rod of 75 cm is one. On shortwave a resonant antenna is many metres long.
- **A short antenna** is much shorter than a quarter of the wave. A telescopic rod on shortwave or mediumwave is always short. It does not resonate. It works as a **probe**: it takes on the voltage of the electric field at the spot where it stands. Three things follow:
  - Its **place and height** decide what it delivers. A short rod twice as high above the ground delivers about twice the voltage, 6 dB (DL4ZAO).
  - Its **shape and angle** hardly matter (de Boer).
  - It needs a receiver input that does not load it: a "high-impedance" input ([design rules](./design-rules.md#short-antennas)).

## Two families: electric and magnetic {#families}

![Three sketches above a ground line. A short rod stands on a radio that has a green ground connection. A slanted wire runs from a radio to a tall support; the radio also has a ground connection. A round loop sits on a small transformer box above a radio, with no ground connection.](./img/antennas-kinds.svg)

_Rod, wire and loop. The first two need a ground as their second side; the loop is complete in itself. Illustration._

| Family   | Examples                                        | Second side                                 | Direction                                                         |
| -------- | ----------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| Electric | Telescopic rod, wire, active whip               | The ground, or a wire that stands in for it | A short one hears equally from all sides                          |
| Magnetic | Loop of wire, the ferrite rod inside a portable | None: the loop is a closed circuit          | Two blind directions (nulls), at right angles to the loop's plane |

A common claim is that a "magnetic" loop ignores electrical noise. That is not how it works: far from its source every radio signal, noise included, has both parts. What a small loop really offers is practical ([W8JI](https://www.w8ji.com/magnetic_receiving_loops.htm)):

- **Its nulls.** Turn the loop until a noise source lies in a blind direction ([drawing](./types.md#loop)).
- **Its balance.** A symmetric loop on a transformer needs no ground, so the feed line and the house wiring do not become part of the antenna.
- **Its size.** It fits on a table or a balcony and can be carried to the quietest spot.

## The ground is half of the antenna {#ground}

A rod or a wire is only one terminal. The receiver measures the voltage **between the rod and its own ground**. If that ground floats, for example a small radio alone on a wooden table, there is little voltage to measure.

- **Anything conductive on the ground side works as ground:** your body when you hold the radio, a metal case, a loose wire of a few metres (a **counterpoise**), a ground stake outdoors.
- **Whatever hangs on the ground side is part of the antenna.** A cable to a charger or a computer gives the radio a ground and brings that device's noise with it. Noise on the ground side counts exactly like noise on the rod ([de Boer](https://www.pa3fwm.nl/technotes/tn09d.html)).
- **A clean ground is one that is far from noise sources**, not one with a low resistance. Outdoors, a stake at the foot of the antenna is clean. Indoors, a loose wire is often cleaner than a heating pipe or a mains earth.

On the reference radio this is the first thing to try: [how its whip works](/receivers/ats-mini-berndt/signal#how-whip-works), with a drawing.

## Place and height {#place}

Before changing the antenna, change where it is.

| Place                                         | Station                     | Man-made noise                             |
| --------------------------------------------- | --------------------------- | ------------------------------------------ |
| Desk, next to computer and chargers           | Weak, shielded by the house | Strong                                     |
| Window, upper floor                           | Better                      | Less                                       |
| Balcony, outdoors near the house              | Good                        | Much less, but house wiring is still close |
| Garden, field, park, 10 m or more from houses | Good                        | Low: often only natural noise is left      |

Concrete and steel walls block. Height helps a short rod ([above](#size)). And the quietest spot differs from band to band, so test on the band you want to hear ([Measuring](./measuring.md#a-b)).

## The feed line {#feed-line}

The **feed line** is the lead between antenna and receiver.

- **A plain wire is antenna along its whole length.** If you run a wire from the garden to the desk, the last metres pick up the house's noise as well as the first metres pick up stations. In John Doty's words: "Any unshielded conductor in your antenna/ground system is capable of picking up noise."
- **A coaxial cable (coax)** has an inner wire inside a tube of braid, the shield. What travels inside is protected. This lets the antenna stand in a quiet place while the radio stays at the desk.
- **The outside of the shield is still a wire.** Noise current can flow along it (**common-mode current**) and reach the antenna or the radio. Three remedies: connect the shield to ground where the cable enters the house, lay or bury the cable on the ground, and add a **choke** (ferrite that blocks current on the outside of the cable). See [design rules](./design-rules.md#feed).

## Direction and polarisation {#direction}

- **Short rods and wires** hear about equally from all sides. Tilting them changes little on shortwave.
- **Loops** have two nulls ([above](#families)).
- **Resonant antennas** have a clear direction. A half-wave dipole (two rods in a line) hears best at right angles to itself and worst off its ends.
- **Polarisation** is the direction of the wave's electric field. FM transmitters send it fixed (in Germany almost always horizontal), so an FM antenna should lie the same way. A shortwave signal that came back from the ionosphere arrives with its polarisation turned and changing, so on shortwave it matters little how the antenna lies (general radio knowledge; see [Sources](#sources)).

## Safety {#safety}

- **Thunderstorms.** Do not connect or touch an outdoor antenna or a long wire when a thunderstorm is near. Disconnect it from the radio when you are not listening, and leave the plug outside or grounded.
- **Static.** A long wire collects charge from wind, rain and snow even in fine weather. It can destroy a receiver's input. A transformer or a resistor that connects the wire to ground for direct current lets the charge flow away ([design rules](./design-rules.md#protection)).
- **Power lines.** Never run a wire over, under or near a power line, or where it could fall onto one.
- **Mains earth.** Do not use the earth contact of a mains socket as a radio ground.
- **Reception rules.** Listen to what is meant for the public: broadcasting, public weather services, amateur radio. In Germany other radio traffic is protected by law.

## Terms {#terms}

| Term                 | Meaning                                                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Counterpoise         | A wire or metal surface that serves as the ground side where there is no real earth connection.                                                         |
| Coax                 | Coaxial cable: an inner wire inside a shield of braid. Usual types have 50 or 75 ohms.                                                                  |
| Impedance            | The resistance a source or an input shows to a radio signal, in ohms. Cables and many receiver inputs are built for 50 ohms.                            |
| High-impedance input | An input of many thousand ohms. It takes almost no current, so it does not load a short rod. Portable radios with a rod usually have one.               |
| Balanced, unbalanced | A balanced antenna has two equal halves (loop, dipole). An unbalanced one works against ground (rod, wire). Coax is unbalanced.                         |
| Balun, unun          | Small transformers. A balun joins a balanced antenna to coax; an unun joins an unbalanced wire to coax. Both can change the impedance, for example 9:1. |
| Common-mode current  | Current on the outside of a cable's shield. It turns the cable into part of the antenna.                                                                |
| Choke                | Ferrite around a cable that blocks common-mode current and lets the signal inside pass.                                                                 |
| Resonance            | The frequency at which an antenna or a tuned circuit responds most strongly.                                                                            |
| Null                 | A direction from which an antenna hears almost nothing.                                                                                                 |
| Active antenna       | A small antenna with an amplifier built in at the antenna itself. It needs a power supply.                                                              |
| Near field           | The zone close to a source (well under a wavelength) where its fields are much stronger than further out. Household noise reaches you mostly this way.  |

## Sources {#sources}

- ITU-R Recommendation [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): natural and man-made noise against frequency; the basis for "outside noise is the limit below 30 MHz".
- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) (what a short rod measures, why its shape does not matter) and [Grounding of MiniWhip and other active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html) (the ground as part of the antenna, noise on the ground side).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf) (2023, machine-translated): signal against height, and when more antenna stops improving the SNR.
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm): a small loop does not sort signals from noise by field type; balance and symmetry are what count.
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (rec.radio.shortwave, 1993): the unshielded lead-in and the ground wire as noise antennas, coax and two ground stakes as the remedy.
- Wikipedia for the general terms: [Antenna](<https://en.wikipedia.org/wiki/Antenna_(radio)>), [Loop antenna](https://en.wikipedia.org/wiki/Loop_antenna), [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna), [Counterpoise](<https://en.wikipedia.org/wiki/Counterpoise_(ground_system)>), [Balun](https://en.wikipedia.org/wiki/Balun), [Skywave](https://en.wikipedia.org/wiki/Skywave), [Near and far field](https://en.wikipedia.org/wiki/Near_and_far_field).
- The place table and the drawing are illustrations written for this page. Nothing on these pages was measured for this site.
