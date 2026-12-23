# Antenna types

The antennas a listener on shortwave, mediumwave and FM is likely to use: which one to try in your situation, then what each is good for and where it stops. The ideas behind them are on [Antenna basics](./index.md).

![Six antennas side by side. A rod on a radio, 0.5 to 1 m. A wire from a radio to a support, 2 to 20 m. A small loop on a radio, 0.5 to 1 m. A square loop flat on the ground, 4.6 m a side. An active whip, 10 cm long, on a mast. An FM dipole, two rods in one line, 1.5 m.](./img/types-kinds.svg)

## Which one first {#choose}

Do the free steps first: battery instead of charger, rod fully out, a ground, the window ([what to try first](./index.md#first)). Then take the smallest antenna that passes the [noise test](./measuring.md#enough-antenna).

- **Flat without a balcony.** A [counterpoise wire](./build-sheets.md#counterpoise), then a [window wire](./build-sheets.md#window-wire), then a [small loop](./build-sheets.md#broadband-loop) turned against the worst noise source.
- **Balcony.** A [window wire](./build-sheets.md#window-wire) along the railing or out to a pole, or a [small loop](./build-sheets.md#broadband-loop).
- **Garden.** An [outdoor wire on coax](./build-sheets.md#wire-coax). Without supports, a [loop on the ground](./build-sheets.md#loop-on-ground). With only one mast, an [active whip](#active-whip).
- **Trips, a park, a field.** The rod, with the radio in your hand. A [reel with a few metres of wire](./reel-wire.md) for the weak stations.
- **Mediumwave in the evening.** A [tuned loop](#tuned-loop).
- **FM.** The rod, flat and turned. Then an [FM dipole](./build-sheets.md#fm-dipole).

How each one connects to the reference radio: [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas#types).

## Telescopic rod {#whip}

The antenna you already have, and the one every other has to beat. It is two antennas in one ([why](./telescopic.md#two-antennas)):

- **On FM** it is close to a quarter of the wave, which is 82 cm at the low end of the band and 66 cm at the high end. Its direction counts. Lay it flat and sideways to the transmitter, and move the radio in steps of 10 to 30 cm.
- **On shortwave, mediumwave and longwave** it is a short probe. Keep it upright, give the radio a ground and get away from noise. Which way the radio faces hardly matters.

**How far out?** Fully, on every band. On FM, a rod longer than about 60 cm may do better a little shorter, depending on the radio and on how you hold it: compare a few lengths by SNR ([length on FM](./telescopic.md#fm-length)). The other reason to push it in is overload, when a very strong station distorts or turns up where it should not.

**A longer rod** with the same plug is the simplest upgrade if yours is short. Indoors, more than about 1 m gains little on a portable.

**Handling.** Push the rod in section by section from the thick end, not with one push on the tip. Do not lift or carry the radio by it.

Before you build anything else, note what the rod does today: [the baseline](./build-sheets.md#telescopic).

## Wire on the radio {#wire}

Two to five metres of insulated wire, clipped to the rod or plugged into the antenna socket. It delivers more station and more noise in about the same proportion. The gain comes from its far end, which hangs out of the window or runs along the balcony, outside the noise of the room ([build sheet](./build-sheets.md#window-wire)).

- **Limits.** The part inside the room picks up the room's noise. It needs a ground, like the rod. It can overload a small radio on strong evenings. Watch out for static and thunderstorms ([safety](./index.md#safety)).
- **Ready-made:** [a reel wire](./reel-wire.md).

## Outdoor wire on coax {#wire-coax}

Ten to twenty metres of wire in the garden, with a small transformer and a ground stake at its foot and coax to the radio. The whole antenna, its ground included, stands away from the house, and only shielded cable crosses the noisy zone. With a garden this is the biggest step up for longwave to shortwave ([build sheet](./build-sheets.md#wire-coax)).

- **Limits.** It needs space, two supports and a way into the house for the cable. It hears from all sides, so noise that reaches the garden is received.

## Small broadband loop {#loop}

One to a few turns of wire, half a metre to a metre across, on a transformer. Broadband means it covers many bands without tuning. It needs no ground, so it works on a table or on an upper floor.

![A small loop seen from above as a short bar, with two round zones along the bar where it hears. At right angles to the bar it is deaf. A noise source lies in that direction, and a station arrives along the bar.](./img/types-loop-null.svg)

_Turn the loop against the noise, not towards the station._

- **Good for** rooms and balconies where one noise source dominates: put that source into a null. It does not help against noise from everywhere. Signals from far away come down from above at changing angles, so the nulls hardly affect them.
- **Limits.** It is weak, most of all on the low bands ([why](./design-rules.md#loops)).
- **For a radio with a [high-impedance input](./telescopic.md#divider),** such as the ATS Mini, Peter Neufeld's loop has a transformer that steps the voltage up ([build sheet](./build-sheets.md#broadband-loop)).
- **For very sensitive receivers** there is the [YouLoop](https://airspy.com/youloop/), a passive loop of two 1 m pieces of coax for 10 kHz to 30 MHz. Airspy warns that other radios are probably not sensitive enough for it.
- **Amplified loops,** with the amplifier at the loop, are sold ready-made.

## Tuned loop {#tuned-loop}

Many turns of wire on a frame, with a variable capacitor. You turn the capacitor until the loop is resonant on the station. It is then strong on that frequency and deaf elsewhere.

- **Good for** mediumwave and longwave, where small untuned antennas are weakest. On stations that arrive along the ground its nulls are deep: you can null one station to hear another on the same frequency.
- **Limits.** It must be retuned every few tens of kHz, and one loop covers only mediumwave or only longwave.
- **Connecting it.** Place a radio with a built-in [ferrite rod](#ferrite) next to the loop, without any wire. A radio without one needs a loop with a cable output, or one extra turn on the frame that leads to the antenna socket. Check this before you buy one.
- **Sizing one:** [the resonance formula](./design-rules.md#loops).

## Ferrite rod {#ferrite}

A coil on a rod of ferrite, a very small loop inside nearly every kitchen radio, for longwave and mediumwave. It is deaf along the axis of the rod, so turning the whole radio helps against noise or a second station. It cannot be moved away from noise without the radio. The ATS Mini has none.

## Loop on the ground {#loop-on-ground}

A square of insulated wire, 4.6 m a side, flat on the lawn, with a small transformer at one corner and coax to the radio. It is quiet because of where and how it lies, it is invisible, and it needs no supports and no stake at the antenna ([build sheet](./build-sheets.md#loop-on-ground)).

- **Good for** about 1.8 to 14 MHz in a garden where a high wire is not possible.
- **Limits.** It is weak. Matt Roberts, who made the design known, finds the signal enough for an average receiver without an amplifier. Whether it is enough for a small portable is not known.

## Active whip {#active-whip}

A few centimetres of metal with an amplifier directly behind it, on a mast, fed with power through its coax. The best-known design is Roelof Bakker's Mini-Whip. The amplifier takes the voltage of the short rod without loading it and can then drive any length of cable. A portable radio with a rod is, in effect, the same thing with the receiver built in.

- **Good for** 10 kHz to 30 MHz from one tiny antenna, if you have a spot outdoors that is clear of the house.
- **Limits.** Indoors it sits in the middle of the house's electric noise. The mast and the shield of the cable are its ground side, so their grounding decides how quiet it is ([de Boer](https://www.pa3fwm.nl/technotes/tn09d.html)). It needs a power feed, 12 to 15 V in Bakker's design. Connect the radio only to the receiver side of that feed: the supply voltage on the coax can destroy its input.

## FM dipole {#fm-dipole}

Two rods or wires of about 73 cm each in one line, with the cable connected in the middle. It is tuned to the FM band ([build sheet](./build-sheets.md#fm-dipole)).

- **Good for** weak or distorted FM stations indoors. The dipole goes where reception is best, at the window or in the loft, and the radio stays where you sit.
- **Direction.** It hears best at right angles to the wire and nothing off its ends. Mount it flat and sideways to the transmitter: almost all German FM transmitters are horizontally polarised. The [Planner](/planner/) shows the bearing to the transmitter when you open an FM station.

## Sources {#sources}

- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (outdoor wire on coax).
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (wire lengths).
- Matt Roberts, KK5JY: [The loop on ground antenna](http://www.kk5jy.net/LoG/).
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/pa0rdt-Mini-Whip.pdf).
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm).
- Wikipedia: [Loop antenna](https://en.wikipedia.org/wiki/Loop_antenna), [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) (polarisation).
