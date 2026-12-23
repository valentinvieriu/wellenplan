# Antenna build sheets

Antennas you can build at home, each with parts, dimensions, steps and a check. [Which one first](./types.md#choose) helps you choose, and the reasons behind the numbers are on [Design rules](./design-rules.md).

| Sheet                                     | For                                     | Effort       |
| ----------------------------------------- | --------------------------------------- | ------------ |
| [The rod you have](#telescopic)           | A baseline to compare with              | Ten minutes  |
| [Counterpoise wire](#counterpoise)        | A radio that stands alone on a table    | Five minutes |
| [Window wire](#window-wire)               | Getting out of the noise of the room    | Ten minutes  |
| [Outdoor wire on coax](#wire-coax)        | Longwave to shortwave from a garden     | A weekend    |
| [Loop on a wooden cross](#broadband-loop) | Indoors, with one dominant noise source | An afternoon |
| [Loop on the ground](#loop-on-ground)     | About 1.8 to 14 MHz from a lawn         | An afternoon |
| [FM dipole](#fm-dipole)                   | Weak FM stations                        | An hour      |

The dimensions come from the designers named under [Sources](#sources). None of these antennas has been built for this site yet, so trust the check at the end of each sheet. Read [Safety](./index.md#safety) before you put up a wire.

## The rod you have {#telescopic}

Nothing to build. Write down what the supplied rod does, because every other antenna is judged against it.

1. Pull the rod out fully and measure it from the socket to the tip.
2. Choose two or three stations you can find again: a steady one by day and one or two shortwave broadcasters in the evening ([test signals](./measuring.md#test-signals)).
3. Choose a place, for example one window, and a set-up: on battery, nothing plugged in, radio in the hand.
4. On an empty channel in each band you care about, note the signal strength with the rod in and with the rod out ([noise test](./measuring.md#enough-antenna)).
5. Note signal strength and SNR of each station. Repeat on two or three days ([keeping a log](./measuring.md#log)).

Compare a new antenna with the rod at the same place, in the same hour, on the same stations. A reading from another evening proves nothing. On the ATS Mini, use the steps of the [antenna session](/receivers/ats-mini-berndt/signal#antenna-session).

## Counterpoise wire {#counterpoise}

A loose wire that replaces your hand as the radio's ground, for a radio that stands on a table or a windowsill. The [window wire drawing](#window-wire) shows it.

**Parts**

- Thin insulated wire: 1 to 5 m for a rod, about 7 m for the 7 m [reel wire](./reel-wire.md). A little more or less does not matter.
- One of these to connect it: a crocodile clip, a spare USB cable, an old headphone plug.

**Steps**

1. Connect one end to the radio's ground: the metal ring of the antenna socket, the metal shell of a USB plug, or the sleeve of a headphone plug. On an ATS Mini V4 or V4a do not use the headphone plug: that lead is joined to the antenna.
2. Let the wire hang down or lay it out on the floor, away from the antenna, chargers and screens.
3. Leave the far end unconnected. A USB cable that ends in a charger or a computer brings in that device's noise.

**Check.** Compare the radio alone on the table, with the wire, and in the hand ([A against B](./measuring.md#a-b)). The SNR with the wire should come close to that in the hand.

## Window wire {#window-wire}

A wire whose far end hangs outside the noise of the room, for a portable at a window or on a balcony.

![A radio on a table indoors. A wire is clipped to the bottom of its rod, leads out through the window and is tied to a pole with a cord. It is 2 to 5 m long from the clip to the cord. A second loose wire of 1 to 5 m, the counterpoise, hangs from the radio to the floor, with its far end not connected.](./img/build-sheets-window-wire.svg)

**Parts**

- 2 to 5 m of thin insulated wire.
- A crocodile clip, or a plug for the antenna socket with the wire on its centre pin.
- A piece of cord as an insulator at the far end.
- A [counterpoise wire](#counterpoise).

**Steps**

1. Clip the wire to the bottom of the rod, or plug it in instead of the rod. At the tip it would pull on the rod's socket.
2. Lead it out of the window by the shortest way, then away from the wall: to a balcony railing, a pole or a tree. From an upper floor it can simply hang down with a small weight.
3. Tie the far end off with the cord. Bare wire must not touch metal.
4. Connect the counterpoise wire and lay it out inside.

**Check.** Compare with the rod alone at the same window ([A against B](./measuring.md#a-b)). Keep the wire only if the SNR rises, not just the signal strength. If the SNR falls, turn the radio's gain down a few steps. If it comes back, the radio was overloaded: use less wire or leave the gain lower.

**Watch out.** Take the wire in when you are not listening. Static on a wire can destroy an input without protection diodes ([protection](./design-rules.md#protection), [which ATS Mini has them](/receivers/ats-mini-berndt/antennas#hardware)). Keep away from power lines.

A [reel wire](./reel-wire.md) such as the XHDATA AN-80 is the same thing ready-made, with 7 m of wire.

## Outdoor wire on coax {#wire-coax}

John Doty's antenna for longwave to shortwave: the wire and its ground stand in the garden, and only shielded cable enters the house.

![Side view of a garden and a house. A wire, 10 to 20 m in all, runs level between two supports and then down to a box with a 3 to 1 transformer on ground stake 1. Coax, buried or on the ground, leads to a second box on ground stake 2 at the house wall, then through a choke to the radio. The wire stands as far from the house as the garden allows.](./img/build-sheets-wire-coax.svg)

**Parts**

- 10 to 20 m of insulated copper wire, about 1 mm thick.
- Two supports such as trees or poles, but not the house. Cord and two insulators.
- A transformer with 30 turns on the wire side and 10 on the coax side, of 0.2 mm enamelled wire on the core of a TV matching transformer. A bought 9:1 board steps the impedance down in the same way; with a single tapped winding, add a [choke](./design-rules.md#feed) at the antenna end as well.
- A weatherproof box with a coax socket and a terminal for the wire.
- Two ground stakes, metal rods of about 1 m.
- 75 ohm TV coax with F plugs in two pieces, and a TV grounding block with two F sockets.
- A ferrite ring or clip-on ferrites. Self-amalgamating tape.

**Steps**

1. Wind the two windings separately on the core. Connect one end of each to the box's ground. The free end of the 30-turn winding goes to the wire terminal, the free end of the 10-turn winding to the centre pin of the coax socket.
2. Drive stake 1 into the ground where the wire will come down. Mount the box on it, with the box's ground firmly connected to the stake.
3. Put the wire up and connect its lower end to the box.
4. Drive stake 2 where the cable enters the house and mount the grounding block on it. Rules for outdoor antennas often require this stake to be joined to the house's main earth: ask an electrician before you bring the cable indoors.
5. Lay the coax from the box to the grounding block, buried or flat on the ground. Run the second piece from the block to the radio.
6. Add the choke near the radio: several turns of the coax through the ferrite ring, or a few clip-on ferrites.
7. Seal every outdoor plug with tape.

**At the radio.** Centre pin to the antenna, shield to ground. A portable needs a termination at the end of the coax ([matching](./design-rules.md#matching), [on the ATS Mini](/receivers/ats-mini-berndt/antennas#coax)).

**Check.** On an empty channel, the noise should rise clearly when you plug the coax in ([noise test](./measuring.md#enough-antenna)). Then compare with the rod at the window ([A against B](./measuring.md#a-b)).

**Watch out.** Unplug the coax at the grounding block every time you stop listening, and in any case before a thunderstorm comes near. Once it is near, do not touch the cable. Keep the wire away from power lines.

## Loop on a wooden cross {#broadband-loop}

Peter Neufeld's loop for the ATS Mini and other radios with a [**high-impedance** input](./telescopic.md#divider). It needs no ground, and you can turn it so that one noise source falls into its null. He gives about 500 kHz to 20 MHz as its range.

![A diamond-shaped loop, 50 cm wide and 70 cm high, of two turns of 1 mm copper wire on a wooden cross, about 3.5 m of wire in all. A 9 to 1 board with its centre tap separated from ground sits at the bottom tip and plugs into the radio through a short SMA adapter.](./img/build-sheets-loop.svg)

**Parts**

- Two wooden strips, about 50 and 70 cm.
- About 3.5 m of copper wire, 0.5 to 1 mm thick.
- A ready-made 9:1 "unun" board, a small [transformer](./design-rules.md#transformers) with 3 to 1 turns, with an SMA socket (the small threaded antenna socket).
- A short SMA adapter, plug to plug.

**Steps**

1. Build the cross and cut a notch into each of the four tips.
2. Wind two turns around the tips, starting and ending at the bottom.
3. Separate the centre tap, the connection in the middle of the winding on the loop's side, from ground. On Neufeld's board a small bridge joined the two. This is the key change: it keeps noise on the ground side out of the loop.
4. Connect the ends of the loop to the low-impedance side of the board and mount the board at the bottom tip. The radio goes on the high-impedance side. Boards differ, so compare yours with the circuit and photos in [Neufeld's post](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/).
5. Plug the board into the radio with the adapter.

**Use.** Stand the loop upright. Turn it on an empty channel until the worst noise is weakest ([finding nulls](./measuring.md#nulls)), then tune to a station.

**Check.** Compare with the rod at the same spot on mediumwave, 49 m and 19 m ([A against B](./measuring.md#a-b)). On an antenna analyser the loop shows about 5.6 µH ([NanoVNA](./nanovna.md#lc)).

**Variants.** Three turns are better below about 5 MHz and a little worse on the high bands. One turn is enough from the 15 m band up. With several metres of 50 ohm coax between board and radio, the radio end needs a [termination](./design-rules.md#matching).

## Loop on the ground {#loop-on-ground}

Matt Roberts' (KK5JY) receiving loop for about 1.8 to 14 MHz. It lies flat on the lawn, with nothing in the air.

![Seen from above: a square of insulated wire, 4.6 m on each side, 18.3 m in all, on the grass. At one corner sits a box with a transformer, 5 turns on the loop side and 2 turns on the coax side. 75 ohm coax leads to the radio in the house, and its shield is connected to ground where it enters.](./img/build-sheets-loop-on-ground.svg)

**Parts**

- 18.3 m of insulated wire.
- A two-hole ferrite core of material 73, about 1.5 cm, and enamelled wire of 0.25 to 0.3 mm.
- A small plastic box with a coax socket.
- 75 ohm coax to the house. Garden staples.
- A ground stake and a TV grounding block for the house wall.

**Steps**

1. Wind the transformer: 5 turns for the loop, 2 turns for the coax, not connected to each other. Mount it in the box.
2. Lay out a square with sides of 4.6 m and connect both ends of the wire to the box at one corner. A circle of the same wire length works as well.
3. Pin the wire down every 45 to 60 cm so that it lies flat.
4. Run the coax to the house and connect its shield to the stake where it enters. The [earthing rules](#wire-coax) for outdoor antennas apply here too.
5. Seal the box against water.

**Other sizes.** The wire must stay shorter than one wavelength on the highest band you use. For 1.8 MHz in a quiet rural place, KK5JY suggests sides of 9 m.

**Check.** The noise on an empty channel should rise when you connect the loop. If it does, you need no amplifier ([noise test](./measuring.md#enough-antenna)). It is a weak antenna, and whether it is enough for a small portable is not known. A portable needs a [termination](./design-rules.md#matching) at the end of the coax.

## FM dipole {#fm-dipole}

For FM stations that are weak or distorted with the rod, and a radio with a socket for an external antenna.

![Two rods in one line on a strip of wood, 73 cm each, with a gap of 1 cm between them. Thin coax connects in the gap, its centre wire to one rod and its shield to the other. Two clip-on ferrites sit directly below, and the cable runs straight down for the first 50 cm, then to the radio.](./img/build-sheets-fm-dipole.svg)

**Parts**

- Two wires or thin rods of 73 cm, for the middle of the band. For a station at the low end take 82 cm each, at the high end 66 cm ([lengths](./design-rules.md#lengths)).
- A strip of wood or plastic, about 1.5 m.
- Thin coax with a plug for the radio. What the ATS Mini's FM input expects from a cable is not documented: try it with and without a 75 ohm resistor across the plug, and keep the better SNR.
- Two or three clip-on ferrites.

**Steps**

1. Fix the two halves on the strip in one line, with a gap of about 1 cm.
2. Connect the coax in the gap: the centre wire to one half, the shield to the other.
3. Clip the ferrites onto the coax directly below the connection. Lead the cable away at a right angle for the first half metre.
4. Mount the dipole flat, high up and close to a window, sideways to the transmitter. The [Planner](/planner/) shows the bearing when you open an FM station.

**Check.** Compare with the rod ([A against B](./measuring.md#a-b)). Move the dipole in steps of 10 to 30 cm and wait a few seconds after each move. The calculated length is close enough. With an antenna analyser you can trim it to your station ([NanoVNA](./nanovna.md#dipole)).

**Watch out.** A very strong local transmitter can overload a small radio through a good antenna. Turn the dipole so that one end points at that transmitter.

## Sources {#sources}

- Peter Neufeld: [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (counterpoise, wire length) and [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/).
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (1993).
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/).
- Wikipedia: [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna).
