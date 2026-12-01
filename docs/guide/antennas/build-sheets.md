# Antenna build sheets

Concrete designs, one sheet each: what it is for, parts, dimensions, steps, how to test it. The reasons behind the numbers are on [Design rules](./design-rules.md); which design suits which situation is on [Antenna types](./types.md#choose).

## In short {#short}

| Sheet                                                | For                                                  | Effort       | From                 | Status                |
| ---------------------------------------------------- | ---------------------------------------------------- | ------------ | -------------------- | --------------------- |
| [Supplied telescopic antenna](#telescopic)           | The baseline that every other sheet is compared with | Ten minutes  | Comes with the radio | Baseline not recorded |
| [Counterpoise wire](#counterpoise)                   | A radio that stands alone on a table                 | Five minutes | Neufeld              | Not built             |
| [Window wire](#window-wire)                          | Getting the pick-up point out of the room            | Ten minutes  | Neufeld              | Not built             |
| [Outdoor wire with transformer and coax](#wire-coax) | Longwave to shortwave from a garden                  | A weekend    | Doty                 | Not built             |
| [Broadband loop on a wooden cross](#broadband-loop)  | Indoors and balcony, one dominant noise source       | An afternoon | Neufeld              | Not built             |
| [Loop on the ground](#loop-on-ground)                | Low bands from a lawn, nothing visible               | An afternoon | KK5JY                | Not built             |
| [FM dipole](#fm-dipole)                              | Weak FM stations                                     | An hour      | Standard design      | Not built             |

**Apart from the supplied antenna, none of these has been built, and nothing has been measured for this site yet.** The figures are those of the named sources. "Status" changes when a design has been built and compared; the result goes into the [log](#log).

Before you start: read [Safety](./index.md#safety). Sheets that name the ATS Mini say how the design connects to it; for other radios see [Matching the receiver](./design-rules.md#matching).

## Supplied telescopic antenna {#telescopic}

Nothing to build. This sheet records the antenna you already have, because every other sheet is judged against it.

- **For.** All bands, anywhere. What the rod is on each band: [Telescopic rod](./types.md#whip).
- **Parts.** The rod that came with the radio. A ruler. A notebook, or the [log](#log).
- **Dimensions.** Measure it: fully extended, from the socket to the tip, in centimetres, and count the sections. Rods differ between sellers, and the length decides what the rod does on FM ([table](./types.md#whip)).

Steps, once:

1. **Measure** the rod and write the length down.
2. **Choose two or three reference stations** you can find again: a steady one by day (longwave, mediumwave or a strong FM station) and one or two shortwave broadcasters in the evening ([test signals](./measuring.md#test-signals)).
3. **Choose a reference place**, for example one window, and a reference set-up: rod fully out, on battery, nothing plugged in, radio in the hand or on a [counterpoise wire](#counterpoise).
4. **Run the noise test** on an empty channel in each band you care about: rod in, rod out ([Is the antenna big enough?](./measuring.md#enough-antenna)).
5. **Note** signal strength and SNR of each reference station, and the result of the noise test, in the [log](#log). Repeat on two or three days.

- **What the result tells you.** Where the noise rises clearly with the rod out, the rod is already enough on that band, and a better place will do more than a bigger antenna. Where it hardly rises, a ground, a longer rod or a [window wire](#window-wire) is worth trying.
- **Use.** Fully out below FM. On FM, the length from the table, flat, and turned. Always with a ground.
- **Watch out.** Compare a new antenna with the rod at the same place, in the same hour, on the same stations. A comparison against a remembered reading from another evening proves nothing.
- **On the ATS Mini.** [The supplied telescopic antenna](/receivers/ats-mini-berndt/antennas#telescopic); the same steps with the radio's plotter are the [antenna session](/receivers/ats-mini-berndt/signal#antenna-session).
- **Source.** The method is that of [Measuring antennas](./measuring.md).

## Counterpoise wire {#counterpoise}

- **For.** A portable radio with a rod that stands on a table or a windowsill. It replaces your hand as the radio's ground.
- **Parts.** 1 to 5 m of thin insulated wire. One of: a crocodile clip, a spare USB cable, an old headphone plug.
- **Dimensions.** Not critical. The sources give no length; start with about as much wire as the antenna is long, or more.

Steps:

1. Connect one end of the wire to the radio's ground. Any of these works: the metal ring of the antenna socket, the metal shell of a USB plug (the cable's other end stays free), the sleeve of a headphone plug.
2. Let the wire hang down or lay it out on the floor, away from the antenna and away from chargers and screens.
3. Do **not** connect the far end to anything.

- **Test.** [A against B](./measuring.md#a-b): radio alone on the table, then with the wire, then held in the hand. With the wire the SNR should come close to "in the hand".
- **Watch out.** A USB cable whose far end is in a charger or a computer is not a counterpoise. It brings that device's noise ([basics](./index.md#ground)).
- **On the ATS Mini.** Steps 2 to 4 of the [antenna session](/receivers/ats-mini-berndt/signal#antenna-session). A radio in the metal case that is held in the hand already has its ground.
- **Source.** Peter Neufeld: a floating wire at the USB port, the headphone socket or the antenna socket's ground improves signal level and SNR ([V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/)).

## Window wire {#window-wire}

- **For.** A portable radio at a window or on a balcony. The far end of the wire is outside the room's noise.
- **Parts.** 2 to 5 m of thin insulated wire. A crocodile clip, or a plug for the antenna socket with the wire on its centre pin. A piece of cord as an insulator at the far end. A [counterpoise wire](#counterpoise).
- **Dimensions.** 2 to 5 m. Peter Neufeld gives 60 cm to 5 m as the useful range directly on the ATS Mini.

Steps:

1. Clip the wire to the tip of the rod, or plug it in instead of the rod.
2. Lead it out of the window by the shortest way and then away from the wall: down to a balcony railing, across to a pole or a tree, or simply hanging down from an upper floor with a small weight.
3. Tie the far end off with the cord. The wire must not touch metal.
4. Connect the counterpoise wire and lay it out inside.

- **Test.** [A against B](./measuring.md#a-b) against the rod alone, at the same window. Keep the wire only if the SNR rises, not just the signal strength.
- **If the SNR falls.** Turn the receiver's gain down a few steps. If the SNR comes back, the radio was overloaded: use less wire or leave the gain lower.
- **Watch out.** Static and thunderstorms: take the wire in when you are not listening. Never near power lines. An input without protection diodes can be destroyed by a charged wire ([protection](./design-rules.md#protection)).
- **On the ATS Mini.** Step 8 of the [antenna session](/receivers/ats-mini-berndt/signal#antenna-session); [which versions have protection diodes](/receivers/ats-mini-berndt/signal#hardware).
- **Ready-made.** A reel wire such as the XHDATA AN-80 is the same thing with 7 m of wire, a reel and a clip. What 7 m does on each band, how to hang it and how to test it: [A reel wire](./reel-wire.md).
- **Source.** Neufeld, [V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (length); general practice for the rest.

## Outdoor wire with transformer and coax {#wire-coax}

![Side view. A yellow wire runs level between two supports and then down to a small transformer box on a green ground stake. From the box a white coaxial cable runs under the ground line to a house, where a second green stake is connected to it, then through a choke to a radio inside the house. A red noise symbol sits in the house.](./img/build-sheets-wire-coax.svg)

_The wire and its ground stand in the garden; only coax enters the house. Illustration, after John Doty's description._

- **For.** Longwave to shortwave from a garden, with the radio at the desk.
- **Parts.**
  - 10 to 20 m of insulated copper wire, about 1 mm. Two supports (trees, poles), cord, two insulators.
  - A transformer with a turns ratio of 3 to 1 (9:1 in impedance): wind it, or buy a 9:1 board.
  - A small metal or weatherproof box with a coax socket and a terminal for the wire.
  - Two ground stakes (metal rods of about 1 m).
  - 75 ohm TV coax with F plugs in two pieces: garden to house entry, house entry to radio. A TV grounding block with two F sockets.
  - Clip-on ferrites or a ferrite ring for a choke. Self-amalgamating tape.
- **Dimensions.**
  - Wire: Doty's is 16 m of #18 wire (1 mm), up from the box and then across between two trees (an "inverted L").
  - Transformer: 30 turns on the wire side, 10 turns on the coax side, of #32 enamelled wire (0.2 mm), on the core of a TV matching transformer.
  - Distance from the house: as far as the garden allows. Do not use the house as a support.

Steps:

1. **Wind the transformer.** Two separate windings on the core. One end of each winding goes to the box's ground. The free end of the 30-turn winding goes to the wire terminal, the free end of the 10-turn winding to the centre pin of the coax socket.
2. **Stake 1.** Drive a stake into the ground where the wire will come down. Mount the box on it so that the box's ground is firmly connected to the stake.
3. **Put the wire up** and connect its lower end to the box.
4. **Stake 2.** Drive the second stake where the cable enters the house and mount the grounding block on it.
5. **Lay the coax** from the box to the grounding block, buried or flat on the ground. Run the second piece from the block to the radio.
6. **Add a choke** near the radio: several turns of the coax through a ferrite ring, or a few clip-on ferrites.
7. **Seal** every outdoor plug with tape.

- **At the radio.** Centre pin to the antenna terminal, shield to the ground terminal. A radio with a high-impedance input needs a termination ([matching](./design-rules.md#matching)).
- **Why it works.** The wire's ground is stake 1, far from the house. Noise current from the house flows to ground at stake 2 and does not travel out along the cable. The transformer's wire-side winding also connects the wire to ground for direct current, so static flows away.
- **Test.** [Is the antenna big enough?](./measuring.md#enough-antenna) with the coax plugged in and unplugged. Then [A against B](./measuring.md#a-b) against the rod at the window.
- **Watch out.** Lightning: unplug the coax at the grounding block when a thunderstorm is near. Never near power lines.
- **On the ATS Mini.** The coax needs a termination and a thin, light adapter cable to the SMA socket ([connecting coax](/receivers/ats-mini-berndt/antennas#coax)). Not tried.
- **Source.** John Doty, [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (1993). The choke is an addition from the [design rules](./design-rules.md#feed), not part of Doty's text.

## Broadband loop on a wooden cross {#broadband-loop}

![A diamond-shaped loop of two yellow turns of wire on a grey wooden cross, 50 cm wide and 70 cm high. At the bottom corner a small transformer box, and below it the radio. Notes beside it give the wire, the frame, the transformer and the output.](./img/build-sheets-loop.svg)

_Two turns on a cross, a 9:1 board at the bottom corner, straight into the radio. Illustration, after Peter Neufeld's description._

- **For.** A radio with a **high-impedance** input, indoors or on a balcony, where one noise source can be put into the loop's null. It needs no ground. Peter Neufeld designed it for the ATS Mini.
- **Parts.**
  - Two wooden strips for a cross, about 50 and 70 cm.
  - About 3.5 m of copper wire, 1 mm (0.5 to 1 mm works).
  - A ready-made 9:1 unun board (turns ratio 3 to 1) with an SMA socket.
  - A short SMA adapter (plug to plug) to the radio.
- **Dimensions.**
  - Frame: a diamond about 50 cm wide and 70 cm high.
  - Loop: two turns around the four tips, about 3.5 m of wire in total. Neufeld measured 5.6 µH.
  - Range: his text gives roughly 500 kHz to 20 MHz for the untuned loop in one place and 1 MHz to above 15 MHz, measured flat, in another.

Steps:

1. **Build the cross** and cut a notch into each of the four tips to hold the wire.
2. **Wind two turns** around the tips, starting and ending at the bottom tip.
3. **Modify the board.** Neufeld separates the centre tap of the board's primary winding from ground; on his board a bridge on the circuit board joined the two. He calls this the key modification and reports "a noticeable improvement in common-mode noise rejection" after it.
4. **Connect** the two ends of the loop to the board and mount it at the bottom tip. The post's text does not say which terminals; follow its circuit drawing and photos. As a guide (inferred): the loop is the low-impedance side and the radio the high-impedance side, because he reports a voltage step-up towards the radio of "better than 2:1".
5. **Plug** the board's SMA socket into the radio with a very short adapter.

- **Use.** Stand the loop upright and turn it. First on an empty channel against the worst noise ([finding nulls](./measuring.md#nulls)), then check a station.
- **Variants (Neufeld).** Three turns work better below about 5 MHz and a little worse on the high bands. One turn is enough from the 15 m band up. A later version has four turns with taps at one, two and four turns.
- **With a cable.** Several metres of 50 ohm coax between board and radio are possible, but then the radio end needs a termination: a second transformer, or a resistor of 50 or 75 ohms across the input.
- **Check.** With an antenna analyser: the loop's inductance (Neufeld: 5.6 µH) and the board ([NanoVNA, procedures 3 and 4](./nanovna.md#lc)).
- **Test.** [A against B](./measuring.md#a-b) against the rod at the same spot, on mediumwave, 49 m and 19 m. With a spectrum analyser, compare the noise floor of the loop's positions ([tinySA, procedure 1](./tinysa.md#band-noise)).
- **Watch out.** The post names no product for the board. Which winding of a bought board is which, and where the bridge is, can differ between boards. On a 50 ohm receiver this design does not apply as described; the transformer would be used the other way round.
- **On the ATS Mini.** "Any version from V1 through V4B fits the same mounting arrangement" (Neufeld). See [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas#types).
- **Source.** Peter Neufeld, [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (March 2026). The notches in step 1 are a suggestion; the post's photos show his own mounting.

## Loop on the ground {#loop-on-ground}

- **For.** The low bands (about 1.8 to 14 MHz) from a lawn, with nothing in the air. Receive-only.
- **Parts.**
  - 18.3 m of insulated wire.
  - A two-hole ferrite core of material 73, about 1.5 cm, and thin enamelled or Teflon-coated wire (#28 to #30, about 0.25 to 0.3 mm).
  - A small plastic box with a coax socket.
  - 75 ohm coax to the house. Garden staples.
- **Dimensions.**
  - Loop: a square with sides of 4.6 m (15 feet), flat on the ground. A circle or an octagon of the same wire length works as well.
  - Transformer: 5 turns on the loop side, 2 turns on the coax side, as two separate windings (6.25:1 in impedance).
  - Size rule: the loop's wire stays shorter than one wavelength on the highest band you use. This loop is resonant near 16 MHz. For the 160 m band (1.8 MHz) in a quiet rural place KK5JY suggests sides of 9 m.

Steps:

1. **Wind the transformer** and mount it in the box: loop winding to two terminals, coax winding to the socket. The two windings are not connected to each other.
2. **Lay out the square** and connect both ends of the wire to the box at one corner.
3. **Pin the wire down** with staples every 45 to 60 cm so that it lies flat.
4. **Run the coax** to the house and connect the shield to ground where it enters the building.
5. **Seal** the box against water.

- **Direction.** At low angles it prefers two opposite directions, and which corner or side is fed sets where they point (see the pattern plots in the source). From high angles it hears from all around.
- **Test.** [Is the antenna big enough?](./measuring.md#enough-antenna) on each band. KK5JY's own criterion: if the band noise rises when the antenna is connected, no amplifier is needed.
- **Watch out.** It is a weak antenna. KK5JY reports enough signal for an average receiver without an amplifier; whether a small portable gets enough is not known (not tried).
- **On the ATS Mini.** The coax needs a termination ([connecting coax](/receivers/ats-mini-berndt/antennas#coax)). Not tried.
- **Source.** Matt Roberts, KK5JY, [The loop on ground antenna](http://www.kk5jy.net/LoG/). Metric figures converted from his feet and wire gauges.

## FM dipole {#fm-dipole}

- **For.** FM stations that are weak or distorted with the rod, and a radio with a socket for an external antenna.
- **Parts.**
  - Two pieces of wire or two thin rods.
  - A strip of wood or plastic as a carrier, about 1.5 m.
  - Thin coax with a plug for the radio.
  - Two or three clip-on ferrites.
- **Dimensions.** Each half 73 cm for the middle of the band (98 MHz), 1.46 m in total. For a station at the low end make each half 82 cm, at the high end 66 cm ([lengths](./design-rules.md#lengths)).

Steps:

1. **Fix the two halves** on the carrier in one line, with a gap of about 1 cm in the middle.
2. **Connect the coax** in the gap: the centre wire to one half, the shield to the other.
3. **Clip the ferrites** onto the coax directly below the connection, and lead the cable away at a right angle for the first half metre.
4. **Mount it horizontally,** as high and as close to a window as possible, broadside to the transmitter. The [Planner](/tools/planner) shows the bearing to an FM transmitter in the detail view of the station.

- **Trim.** With an antenna analyser, find the SWR dip and cut the halves until it sits on your station ([NanoVNA, procedure 1](./nanovna.md#dipole)). Without one, the calculated length is close enough.
- **Test.** [A against B](./measuring.md#a-b) against the rod. On FM, move in steps of 10 to 30 cm and wait a few seconds after each move: reflections change reception over short distances. On the ATS Mini the stereo percentage is the meter ([FM stereo](/receivers/ats-mini-berndt/signal#fm-stereo)).
- **Watch out.** A very strong local transmitter can overload a small radio through a good antenna. Then turn the dipole so that one end points at that transmitter.
- **On the ATS Mini.** Whether the antenna socket's FM input is happy with a 50 or 75 ohm cable is not documented. Not tried.
- **Source.** The standard half-wave dipole ([Wikipedia](https://en.wikipedia.org/wiki/Dipole_antenna)); the lengths are calculated.

## Ideas without a sheet yet {#ideas}

| Idea                                      | What is missing                                                                                                                  | Start from                                                                                                |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Tuned mediumwave loop with a pick-up turn | Frame size and number of turns for about 240 µH, the capacitor, the pick-up turn, and how it suits a radio without a ferrite rod | [Tuned loop](./types.md#tuned-loop), [the resonance formula](./design-rules.md#loops)                     |
| Active whip on a mast                     | A choice between building and buying, the power feed, and the grounding of mast and cable                                        | [Active whip](./types.md#active-whip) and its sources                                                     |
| Amplified small loop                      | A design to follow                                                                                                               | [Small broadband loop](./types.md#loop)                                                                   |
| Neufeld's tunable loop                    | His later version with a tuning capacitor (about 100 kHz to 20 MHz) and a switch that turns the loop into an electric probe      | [His loop post](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) |

## Results {#log}

One line per comparison, in the form described under [Keeping a log](./measuring.md#log). The first lines should be the baseline of the [supplied telescopic antenna](#telescopic). Empty so far.

| Date | Design | Compared with | Band and station | Result (strength/SNR, A and B) | Verdict |
| ---- | ------ | ------------- | ---------------- | ------------------------------ | ------- |
|      |        |               |                  |                                |         |

## Template for a new sheet {#template}

```md
## Name of the design {#anchor}

- **For.** The situation and the bands.
- **Parts.** Everything, with sizes.
- **Dimensions.** Lengths, turns, values, and where each number comes from.

Steps:

1. ...

- **Test.** Which comparison, against what.
- **Watch out.** Safety, overload, what can go wrong.
- **On the ATS Mini.** How it connects, and whether it has been tried.
- **Source.** Where the design is from; what was changed.
```

Add a row to the table under [In short](#short) and, once built, a line to [Results](#log).

## Sources {#sources}

- Peter Neufeld: [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (counterpoise, wire length) and [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the loop, read on 1 December 2026).
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (rec.radio.shortwave, 1993).
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/).
- Wikipedia: [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna).
- The drawings are illustrations made from the sources' descriptions, not their own figures. Nothing on this page has been built or measured for this site.
