# Antenna design rules

The formulas and rules of thumb for a receiving antenna, each with a worked example. The ideas are on [Antenna basics](./index.md), finished designs on [Build sheets](./build-sheets.md).

## Decide in this order {#order}

1. **Where is the quietest place you can use?** Noise at the antenna cannot be removed afterwards.
2. **How far is it from the radio?** A few metres: a plain wire. More: coax, and with it a transformer.
3. **Is there a ground?** A rod or a wire needs one. Without it, a loop is the better choice.
4. **Which bands?** FM wants a tuned antenna, the bands below it do not.
5. **How big?** Only as big as the [noise test](#enough) asks for.

## Big enough? {#enough}

Measure by how many dB the noise on an empty channel rises when you connect the antenna ([the test](./measuring.md#enough-antenna)). A still bigger antenna can add at most

`SNR to gain in dB = −10 × log10(1 − 10^(−rise / 10))`

**Example.** The noise rises by 6 dB: `−10 × log10(1 − 0.25) = 1.3 dB`. The antenna is big enough ([why](./index.md#enough)).

## Lengths {#lengths}

- `wavelength in metres = 300 / frequency in MHz`
- `quarter-wave rod in metres = 71.5 / frequency in MHz`
- `half-wave dipole, tip to tip, in metres = 143 / frequency in MHz`

**Example.** An FM dipole for 98 MHz: `143 / 98 = 1.46 m`, so 73 cm on each side. It covers the whole FM band well enough.

| Frequency            | Quarter wave | Half-wave dipole |
| -------------------- | -----------: | ---------------: |
| 87.5 MHz, FM low end |       0.82 m |           1.63 m |
| 98 MHz, FM middle    |       0.73 m |           1.46 m |
| 108 MHz, FM high end |       0.66 m |           1.32 m |
| 9.6 MHz, 31 m band   |        7.4 m |           14.9 m |
| 6.1 MHz, 49 m band   |       11.7 m |           23.4 m |

When these lengths matter:

- **A dipole on a cable, or a rod on a 50 ohm socket:** build to the table.
- **A rod or wire straight on a portable's [high-impedance](./telescopic.md#divider) socket:** the quarter wave is not its best length. Up to about `60 / frequency in MHz` metres, longer is better: 61 cm at 98 MHz, 9.8 m at 6.1 MHz. Beyond that the best length depends on the radio and its ground, so compare lengths by SNR ([the Planner's rule](/planner/how-we-calculate#antenna-size)).
- **A shortwave wire for listening on coax:** any length will do. The [noise test](#enough) decides.

## Short antennas {#short-antennas}

A rod or wire shorter than a tenth of the wave (`30 / frequency in MHz` metres) behaves like a very small capacitor between the air and the receiver's input. For an upright conductor of length `h` and diameter `d`, both in metres:

`C in pF = 55.6 × h / (ln(2 × h / d) − 1)`, roughly 10 pF per metre

The input and any cable have capacitance too, and the input gets only its share of the voltage ([why](./telescopic.md#divider)):

`share = C antenna / (C antenna + C input + C cable)`

**Example.** A 1 m rod, 5 mm thick, has 11 pF. A typical portable's input has about 25 pF, and coax adds 100 pF per metre.

| Set-up                        | Share of the voltage |  Loss |
| ----------------------------- | -------------------: | ----: |
| 1 m rod straight on the input |                 31 % | 10 dB |
| The same rod on 3 m of coax   |                  3 % | 30 dB |
| 5 m of wire on the input      |                 58 % |  5 dB |

Real rods differ from the formula by up to about 3 dB. Three rules follow:

1. **Put a short rod straight on a high-impedance input.** A portable radio does this.
2. **Never put a cable between a short rod and the receiver.** A rod that stands far away needs an amplifier at its foot: an [active whip](./types.md#active-whip).
3. **Do not put a short rod on a 50 ohm input.** It takes almost all of the voltage away.

## Wires {#wires}

- **Straight on a portable:** 60 cm to 5 m. Indoors, length beyond about 1 m rarely improves the SNR, and long wires bring overload. What helps there is a far end in a quieter place. Outdoors, a few metres can still lift stations out of the receiver's own noise.
- **Outdoors on coax:** 10 to 20 m, as high and as far from the house as possible. The shape is free: straight, sloping, or up and then across.
- **Kind of wire:** about 1 mm of insulated copper carries its own weight over 10 to 20 m. Thickness and insulation do not matter for reception.
- **Always:** a ground ([why](./index.md#ground)), and a [transformer](#transformers) where the wire meets coax.

## Transformers {#transformers}

Two windings on a small ferrite core change voltage and impedance, the resistance that a source or an input shows to a radio signal:

- `voltage ratio = turns ratio`
- `impedance ratio = turns ratio squared`

**Example.** 30 turns on the wire side and 10 on the coax side: 3 to 1 in voltage, 9 to 1 in impedance. A wire of about 450 ohms then looks like 50 ohms to the cable.

- **Usual ratios of turns.** 2 to 1 from a loop or folded dipole to coax. 5 to 2 for the loop on the ground. 3 to 1 from a long wire to coax, or reversed from coax or a loop to a portable.
- **Core.** A small ferrite ring or a two-hole core. Material 73 is best for about 1.8 to 10 MHz, material 43 is the usual choice for shortwave as a whole. The core of a TV matching transformer works too.
- **Wire.** Enamelled, 0.2 to 0.3 mm. One pass through the hole counts as one turn.
- **Two separate windings** keep noise on the cable's shield away from the antenna. The single tapped winding of an **unun** does not, so check how the windings of a bought 9:1 board are joined.

## Loops {#loops}

A loop's voltage grows with its area, its number of turns and the frequency. Its shape does not matter. A loop that fits on a table is therefore weak, most of all on the low bands. Tune it with a variable capacitor, step its voltage up with a transformer into a [high-impedance input](./build-sheets.md#broadband-loop), or use a very low-noise receiver or an amplifier at the loop.

A loop of inductance `L` with a capacitor `C` is tuned to

`f = 1 / (2π × √(L × C))`, or `f in kHz = 159,155 / √(L in µH × C in pF)`

**Example.** A mediumwave loop of 240 µH with a 365 pF variable capacitor: `159,155 / √(240 × 365) = 538 kHz`. With the capacitor nearly open, at 36 pF, it reaches 1,710 kHz, so one loop covers the band.

- **Size.** The nulls stay clean while the wire is shorter than about a tenth of the wavelength.
- **Turns.** More turns raise the voltage on the low bands and lower the highest usable frequency. For a loop of 50 by 70 cm: two turns as an all-rounder, three below about 5 MHz, one from the 15 m band up.
- **Symmetry makes the nulls deep.** Feed the loop in the middle of one side through a transformer and lead the cable away at a right angle.

## Feed line and chokes {#feed}

- **Any coax will do for listening.** Cheap 75 ohm TV cable is fine. Thin RG-174 or RG-316 suits short pieces to a small radio.
- **Ground the shield where the cable enters the house,** on a stake of its own. Noise from the house then flows to ground there and not out to the antenna. Rules for outdoor antennas often require this stake to be joined to the house's main earth: ask an electrician.
- **Lay the cable on the ground or bury it.** The soil damps the noise current that is left.
- **Add a choke** near the radio, and one near the antenna if it has no transformer with separate windings. A choke is several turns of the coax through a ferrite ring, or clip-on ferrites over the cable. Use material 31 or 43. More turns reach lower frequencies.
- **Seal outdoor plugs** with self-amalgamating tape. Water in a plug is the usual end of an outdoor antenna.

## Matching the receiver {#matching}

- **50 ohm socket** (communications receivers, SDRs): coax straight in. A short rod alone will not work.
- **High-impedance socket** (portables with a rod): rod or short wire straight in. Coax needs a **termination** at the radio, or the level swings with frequency. Fit a step-up transformer, which also raises the voltage, or a resistor of the cable's impedance (50 or 75 ohms) across the input, or an attenuator.

For the reference radio see [Connecting coax](/receivers/ats-mini-berndt/antennas#coax).

## Amplifiers {#amplifiers}

- **At the antenna** an amplifier makes sense when the antenna is small and a cable follows.
- **At the receiver** it amplifies station and noise alike. Once the outside noise is the limit, it cannot improve the SNR.
- **Every amplifier can be overloaded.** Strong stations then appear on frequencies where nothing transmits, and the noise floor rises. If turning the gain down makes weak stations clearer, there was too much.

## Protection {#protection}

- **Give static a path to ground.** A transformer whose antenna winding ends at the ground stake does this. On a bare wire, use a resistor of 100 kilohms to 1 megohm from the wire to ground.
- **Protection diodes.** Two small diodes, such as 1N4148, in opposite directions across the input cut off anything above about 0.7 V. Some radios have them built in.
- **Neither helps against lightning.** Disconnect the antenna ([safety](./index.md#safety)).

## Sources {#sources}

- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf) (capacitance of a rod).
- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) (short antennas).
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (transformer, stakes, coax).
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/) (transformer, core material).
- Peter Neufeld: [Broadband magnetic loop](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/), [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (wire lengths) and [antenna adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) (diodes).
- Jim Brown, K9YC: [A ham's guide to RFI](http://audiosystemsgroup.com/RFI-Ham.pdf) (chokes).
- Wikipedia: [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna), [LC circuit](https://en.wikipedia.org/wiki/LC_circuit).
