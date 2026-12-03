# Antenna design rules

The numbers and rules of thumb behind a receiving antenna: how long, which transformer, how a loop is sized, what the cable needs. The ideas are on [Antenna basics](./index.md); finished designs are on [Build sheets](./build-sheets.md).

## In short {#short}

- **Design from the noise, not from the antenna.** Decide first where the antenna can stand, then how the signal gets to the radio, then which antenna, and its size last ([order of decisions](#order)).
- **Exact lengths matter only for resonant antennas**, in practice for FM. On shortwave a receiving wire can have any length ([lengths](#lengths)).
- **A short rod belongs directly on a high-impedance input.** A metre of cable between them swallows most of its signal ([short antennas](#short-antennas)).
- **A transformer's impedance ratio is the square of its turns ratio:** 3 to 1 in turns is 9 to 1 in impedance ([transformers](#transformers)).
- **A small loop is weak by nature.** It needs tuning, a step-up transformer or a very sensitive receiver ([loops](#loops)).
- **Coax, a ground at the house entry and a choke** keep the house's noise out of an outdoor antenna ([feed line](#feed)).

## The order of decisions {#order}

| Step | Question                               | Why first                                                                                         |
| ---: | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
|    1 | Where is the quietest place I can use? | Noise at the antenna cannot be removed afterwards ([basics](./index.md#noise)).                   |
|    2 | How far is that from the radio?        | Up to a few metres: a wire or the radio itself goes there. More: coax, and with it a transformer. |
|    3 | Is there a ground at that place?       | A rod or wire needs one. Without it, a loop is the better choice.                                 |
|    4 | Which bands?                           | One antenna rarely serves longwave and FM alike. FM wants a resonant antenna, the rest does not.  |
|    5 | How big?                               | Only as big as the [noise test](./measuring.md#enough-antenna) asks for.                          |

## Lengths {#lengths}

Wavelength in metres is 300,000 divided by the frequency in kHz ([Radio basics](/learn/radio-basics#frequency)). A wire antenna is tuned when it is a little shorter than half or a quarter of that, because a wave travels more slowly along a wire than in free space:

- `half-wave dipole, total length in metres = 143 / frequency in MHz`
- `quarter-wave rod in metres = 71.5 / frequency in MHz`

| Band         | Frequency | Half-wave dipole | Quarter-wave |
| ------------ | --------: | ---------------: | -----------: |
| FM, low end  |  87.5 MHz |           1.63 m |       0.82 m |
| FM, middle   |    98 MHz |           1.46 m |       0.73 m |
| FM, high end |   108 MHz |           1.32 m |       0.66 m |
| 19 m band    |  15.4 MHz |            9.3 m |        4.6 m |
| 31 m band    |   9.6 MHz |           14.9 m |        7.4 m |
| 49 m band    |   6.1 MHz |           23.4 m |       11.7 m |
| Mediumwave   |     1 MHz |            143 m |         71 m |

Calculated from the two formulas.

- **FM:** build to the table. A dipole for 98 MHz covers the whole FM band well enough.
- **The telescopic rod of a portable is the exception on FM.** It is about a quarter wave long there, but a small radio does not tune it by its length: pull it out fully ([length on FM](./telescopic.md#fm-length)).
- **Shortwave, listening only:** you do not need these lengths. A receiving wire is used far from resonance on most bands, and that is fine, because the [noise test](./measuring.md#enough-antenna) decides, not the efficiency. The table tells you one thing: any wire you can put up at home is "short" on the low bands.
- **Wire thickness** does not matter for receiving. Choose it for strength: about 1 mm of insulated copper carries its own weight over 10 to 20 m.

## Short antennas {#short-antennas}

A rod or wire much shorter than a quarter wave behaves like a very small capacitor between the air and the receiver input ([de Boer](https://www.pa3fwm.nl/technotes/tn07.html); Silicon Labs AN383 treats a telescopic rod as a capacitive source). Rule of thumb: about 10 pF per metre of rod. The formula behind it, for a thin upright conductor of length `h` and diameter `d` in metres, is `C in pF = 55.6 × h / (ln(2h / d) - 1)` ([A.H. Systems](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf), per ANSI C63.5).

The receiver input and every cable in between have capacitance too. Together they form a voltage divider, and the input gets only its share, `C_source / (C_source + C_load)`. Why this is so, and why the share is the same at every frequency: [the capacitive divider](./telescopic.md#divider).

| Set-up                                                    | Source | Load           | Share of the voltage |  Loss |
| --------------------------------------------------------- | -----: | -------------- | -------------------: | ----: |
| 1 m rod directly on an input of 25 pF                     |  11 pF | 25 pF          |                 31 % | 10 dB |
| The same rod at the end of 3 m of coax (100 pF per metre) |  11 pF | 25 pF + 300 pF |                  3 % | 30 dB |
| 5 m of wire directly on the input                         |  34 pF | 25 pF          |                 58 % |  5 dB |

Calculated from the formula with a rod 5 mm thick and a wire 1 mm thick, not measured. The 25 pF is the figure Peter Neufeld gives, as approximate, for the ATS Mini's input. The rule of thumb gives 10 pF and 50 pF, and with them 29 % and 67 %: about 1 dB apart. Real rods spread more than that. Silicon Labs' AN383 gives 12 pF for a 56 cm whip on shortwave, which would be 32 % on this input. Treat such shares as good to about 3 dB.

Three design rules follow:

1. **Put a short rod directly on a high-impedance input.** This is what a portable radio does.
2. **Never put a cable between a short rod and the receiver.** If the rod must stand far away, the amplifier has to sit at the rod. That is an [active antenna](./types.md#active-whip).
3. **A 50 ohm input is the wrong load for a short rod.** It takes almost all of the voltage away. A receiver with a 50 ohm socket needs a longer wire with a transformer, a loop or an active antenna.

## Wires {#wires}

A wire of several metres delivers more voltage than a rod and is less easily loaded. It is still one-sided: it needs a ground or a counterpoise ([basics](./index.md#ground)).

- **Directly on a portable radio:** a few metres is the useful range. Peter Neufeld gives 60 cm to 5 m for the ATS Mini and finds that beyond about 1 m the SNR rarely improves. Longer wires mainly bring overload.
- **Outdoors, on coax:** 10 to 20 m, as high and as far from the house as possible. The shape is free: straight, sloping, or an "inverted L" (up, then across). John Doty's own wire was 16 m long.
- **Insulated wire** is safer to handle and lasts longer outdoors. Insulation does not reduce reception.
- **Between wire and coax goes a transformer** ([next section](#transformers)). The wire's impedance is high and changes wildly with frequency; the transformer brings it nearer to the cable's and evens out the worst swings.

## Transformers {#transformers}

A radio-frequency transformer is two windings on a small ferrite core. It changes voltage and impedance:

- `voltage ratio = turns ratio`
- `impedance ratio = turns ratio squared`

| Turns | Impedance | Typical use                                                                    | Source of the example           |
| ----- | --------- | ------------------------------------------------------------------------------ | ------------------------------- |
| 2 : 1 | 4 : 1     | Loops and folded dipoles to coax                                               | general                         |
| 5 : 2 | 6.25 : 1  | Loop on the ground to coax                                                     | KK5JY                           |
| 3 : 1 | 9 : 1     | A long wire to coax. Reversed: 50 ohm coax or a loop to a high-impedance input | Doty (30 and 10 turns), Neufeld |

Design points:

- **Core.** A small ferrite ring or a two-hole ("binocular") core. KK5JY calls material 73 best for about 1.8 to 10 MHz and has used it up to 14 MHz; material 43 is a usual choice for shortwave as a whole. Doty simply takes the core out of a TV matching transformer.
- **Wire.** Thin enamelled wire, 0.2 to 0.3 mm. One pass through the hole of the core counts as one turn.
- **Separate windings or one tapped winding.** With two separate windings the antenna side and the cable side share no wire, so noise current on the cable's shield has no path into the antenna. An **unun** with one tapped winding is simpler but does not separate them. Neufeld found his loop quieter after he cut the connection between the winding's centre tap and ground on a ready-made 9:1 board.
- **Step up or step down.** Towards coax you step down. Into a high-impedance receiver you can use the same part the other way round and gain voltage: Neufeld measured a step-up of "better than 2:1" from a 9:1 board (not the full 3:1).
- **Buying one.** Ready-made 9:1 boards and boxes with SMA or BNC sockets are sold for receiving wires. Check which windings are connected to each other and to the socket's ground.

## Loops {#loops}

A loop delivers a voltage that grows with its **area**, its **number of turns** and the **frequency**. A loop that fits on a table is therefore weak, and weakest on the low bands. There are three ways to make it usable:

| Way                      | How                                                                                                                | Price                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Tune it                  | A variable capacitor across the loop makes it resonant. At resonance the voltage is many times higher.             | Narrow: it must be retuned as you move across the band. One loop covers about one band family. |
| Step it up               | A transformer raises the voltage into a high-impedance input ([Neufeld's loop](./build-sheets.md#broadband-loop)). | Works only with a high-impedance receiver.                                                     |
| Use a sensitive receiver | Leave the loop untuned and let the receiver or an amplifier do the work ([YouLoop](./types.md#loop)).              | Needs a very low-noise receiver or a good amplifier at the loop.                               |

**Resonance.** A loop of inductance L with a capacitor C is tuned to

`f = 1 / (2 x pi x square root of (L x C))`

| L      | C      | Resonance | Note                                                                                                              |
| ------ | ------ | --------- | ----------------------------------------------------------------------------------------------------------------- |
| 240 µH | 365 pF | 538 kHz   | A many-turn mediumwave loop with a common variable capacitor, fully closed                                        |
| 240 µH | 36 pF  | 1,710 kHz | The same loop, capacitor nearly open: one loop covers mediumwave                                                  |
| 5.6 µH | 25 pF  | 13.5 MHz  | Neufeld's two-turn loop straight on the ATS Mini's 25 pF input. He measured about 12 MHz; stray capacitance adds. |

Calculated from the formula. The first two rows are an example of the formula, not a tested design.

More design points:

- **Keep it small against the wave.** A loop behaves as described, with clean nulls, while its wire is shorter than about a tenth of the wavelength. KK5JY's larger loop on the ground follows a different rule: its circumference stays under one wavelength on the highest band.
- **More turns** raise the voltage on the low bands and lower the highest usable frequency. Neufeld: two turns as the all-round choice, three for below about 5 MHz, one for the 15 m band and above.
- **Keep it symmetric.** Feed the loop in the middle of one side through a transformer, and lead the cable away at a right angle. Symmetry is what makes the nulls deep ([W8JI](https://www.w8ji.com/magnetic_receiving_loops.htm)).
- **Shape** is free: round, square or a diamond on a wooden cross. Area is what counts.
- **Check it** with an LCR meter or a VNA if you have one ([NanoVNA, procedures 2 and 3](./nanovna.md#tuned-loop)).

## Feed line and chokes {#feed}

- **Any coax works for listening.** Cheap 75 ohm TV cable is fine; both Doty and KK5JY use it. Thin 50 ohm cable (RG-174, RG-316) is handy for short pieces to a small radio.
- **Ground the shield where the cable enters the house,** on a stake of its own. Noise current from the house then flows to ground there and not out along the cable to the antenna (Doty).
- **Lay the cable on the ground or bury it.** The soil damps what current is left on the outside (Doty).
- **Add a choke** where the cable reaches the radio, and one near the antenna if it has no transformer with separate windings. A choke is several turns of the coax through a ferrite ring, or clip-on ferrites over the cable. Material 31 or 43; more turns reach lower frequencies ([K9YC](http://audiosystemsgroup.com/RFI-Ham.pdf), [G3TXQ](http://www.karinya.net/g3txq/chokes/)).
- **Seal outdoor plugs** with self-amalgamating tape. Water in a plug is the usual end of an outdoor antenna.

## Matching the receiver {#matching}

| Receiver input                                 | Connect                                                                                                                                                                    |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 50 ohm socket (communications receivers, SDRs) | Coax straight in. A short rod alone will not work ([above](#short-antennas)).                                                                                              |
| High-impedance socket (portables with a rod)   | Rod or short wire straight in. Coax must be **terminated** at the radio: a step-up transformer, or a resistor of the cable's impedance across the input, or an attenuator. |

An open-ended coax on a high-impedance input behaves like a capacitor at low frequencies and like a tuned line at high ones: the level swings with frequency. The termination makes it flat. For the ATS Mini see [its antenna input](/receivers/ats-mini-berndt/antennas#input).

## Amplifiers {#amplifiers}

- **An amplifier at the antenna** makes sense when the antenna is small and a cable follows: active whips and some loops work this way. It lifts the signal above the cable's loss and the receiver's noise.
- **An amplifier at the receiver** amplifies station and noise alike. Once the outside noise is the limit, it cannot improve the SNR.
- **Every amplifier can be overloaded.** Strong stations then create signals on frequencies where nothing transmits, and the noise floor rises. If turning the gain down makes weak stations clearer, there was too much.

## Protection {#protection}

- **A path to ground for direct current.** A transformer whose antenna winding ends at the ground stake lets static charge flow away continuously (Doty's box does this). On a bare wire, a resistor of about 100 kilohms to 1 megohm from wire to ground does the same (a common value, not from the sources above).
- **Protection diodes.** Two small diodes in opposite directions across the input cut off anything above about 0.7 V. Some receivers have them built in; Neufeld adds two 1N4148 in his adapter for ATS Mini versions without them.
- **Neither helps against lightning.** Disconnect ([safety](./index.md#safety)).

## A checklist for a new design {#checklist}

1. Place chosen by the [noise on an empty channel](./measuring.md#nulls), not by convenience.
2. A rod or wire has a ground on its own side; a loop is symmetric.
3. No unshielded lead through the noisy zone.
4. A transformer where a wire or loop meets coax; the right termination at the radio.
5. The shield grounded at the house entry, a choke at the radio.
6. A path for static to ground, and a way to disconnect.
7. Tested with [Is the antenna big enough?](./measuring.md#enough-antenna) and [A against B](./measuring.md#a-b) against the antenna you had before.
8. Written down on a [build sheet](./build-sheets.md#template), with the result.

## Sources {#sources}

- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html): the short rod as a capacitive source.
- Silicon Labs [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the telescopic rod as a capacitive source, 12 pF for a 56 cm whip on shortwave.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the capacitance formula for a thin rod over ground (after ANSI C63.5 and CISPR 16-1-6).
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (1993): the transformer of 30 and 10 turns on a TV transformer core, two ground stakes, buried 75 ohm coax, a 16 m wire.
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/): the 5 to 2 turns transformer on a material 73 core, loop size against wavelength, 75 ohm cable, the shield grounded at the building.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (turns, the 9:1 board, the isolated centre tap, 5.6 µH, the resonance near 12 MHz, the input of about 1 megohm and 25 pF, termination of coax), [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (wire length 60 cm to 5 m) and [Anti-Theremin antenna adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) (protection diodes).
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm): symmetry and balance.
- Jim Brown, K9YC: [A ham's guide to RFI, ferrites, baluns and audio interfacing](http://audiosystemsgroup.com/RFI-Ham.pdf), and Steve Hunt, G3TXQ: [Common-mode chokes](http://www.karinya.net/g3txq/chokes/): choke materials and turns.
- Wikipedia: [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna) (the shortening of a half-wave wire), [LC circuit](https://en.wikipedia.org/wiki/LC_circuit) (the resonance formula), [Balun](https://en.wikipedia.org/wiki/Balun).
- The 10 pF per metre for a rod, the 100 pF per metre for coax, the ferrite materials for transformers and the resistor for static are common rules of thumb. The tables are calculations, not measurements.
