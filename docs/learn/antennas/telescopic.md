---
description: What the telescopic rod does below FM and on FM, and what its length, its ground, its height and its direction are worth.
---

# The telescopic antenna

What the rod on your radio does, and what length, ground, height and direction are worth. It applies to any portable whose rod sits directly on the radio.

## The short version {#short}

1. **Pull it fully out.** Below FM a 76 cm rod gives 6 dB more than a 50 cm one.
2. **Below FM keep it upright, with the radio in your hand.** Alone on a table the radio loses about 8 dB. Which way it faces does not matter.
3. **On FM lay it flat, sideways to the transmitter.** Upright costs 10 dB or more outdoors.
4. **Go to a window or outdoors, on battery.** Walls cost a rod about 10 dB on FM and 30 to 40 dB at 400 kHz, between longwave and mediumwave.
5. **Put nothing between the rod and the radio.** Half a metre of coax costs 8 dB.

The figures for length, ground and coax are calculated for an ideal rod below FM, not measured. There, most of this raises the station and the outside noise together. You hear the gain only while the receiver's own noise is the limit: [is more antenna worth it?](./index.md#enough)

## One rod, two antennas {#two-antennas}

What a rod does depends on its length compared with the wave. At 17490 kHz the wave is 17.2 m long, and a 76 cm rod is 4 % of it. At 6 MHz it is 1.5 %. So from longwave to shortwave the rod is a **probe** that senses the electric field at the spot where it stands. Length, ground and height set its voltage.

At 94.5 MHz the wave is 3.2 m long, and the same rod is about a quarter of it. Now it has a direction, and more length is not always more signal.

## Below FM: fully out and upright {#probe}

Near the ground the electric field of these waves stands almost upright, so the air has a voltage that rises with height. The rod takes on the voltage at its own middle, and the radio measures that against its case at the rod's foot. The antenna's **effective height** is therefore half its length:

`voltage = field × rod length / 2`

In a field of 100 µV per metre a 76 cm rod gives 38 µV and a 50 cm rod 25 µV. Tilted by 45 degrees the rod loses 3 dB, and laid flat more.

An upright rod hears almost nothing from straight above. A shortwave station a few hundred kilometres away arrives steeply, so it can be weak.

### Nothing between the rod and the radio {#divider}

If the rod should stand somewhere else, carry the whole radio there. Electrically the rod is a very small capacitor, about 9 pF (picofarads) at 76 cm. The radio's input is a larger one, about 25 pF on the ATS Mini. It draws almost no current and only senses the voltage: a **high-impedance** input. The two form a voltage divider, and the input gets this share, the same on every band below FM:

`share = C_rod / (C_rod + C_input)`

That is 21 % for a 50 cm rod, 26 % for 76 cm and 31 % for 1 m. So a longer rod gains twice, in height and in share: fully out instead of half out is worth 10 dB. Coax adds about 100 pF per metre across the input: half a metre costs 8 dB, 3 m cost 20 dB.

## Give the radio a ground {#ground}

Hold the radio, or clip a few metres of loose wire to any metal that belongs to its ground, for example the ring of the antenna socket ([build sheet](./build-sheets.md#counterpoise)). The wire's far end stays free.

![Three bars show where the voltage of a 76 cm rod goes. Radio alone on a table: 10 % arrives at the input, 28 % stays on the rod, 62 % is lost at the ground side. With 3 m of loose wire on the ground side: 22 % arrives, 18 % is lost there. Held in the hand: 25 % arrives and only a sliver is lost.](./img/telescopic-ground.svg)

_Calculated for a 76 cm rod with assumed values for the ground side, not measured._

The signal has to flow from the air through the rod and the input into the case, and from there back to the surroundings. That last link, the radio's **ground side**, is a capacitor too. For a small box on a wooden table it is the smallest of the three, and the smallest takes the most voltage.

- **A hand is enough.** A perfect ground would add only half a decibel more.
- **A charger is not a ground wire.** A USB cable to a charger or computer brings that device's noise with it. Do not use the earth contact of a mains socket either: it is not safe, and one listener measured 7 dB more noise with it connected.

## Height {#height}

Lifting the radio adds voltage only when its ground side is tied to the earth below. Without a lead the case rises together with the rod, and the difference between them stays the same. With a lead the whole height counts. On FM a lead is not expected to help.

![Four radios on stands 1 m and 2 m high, with the height that counts marked beside each. Without a lead it is 0.38 m at both heights. With a lead from the radio to the earth it is 1.38 m on the low stand and 2.38 m on the high one.](./img/telescopic-height.svg)

_The height that counts for a 76 cm rod. A lead from 1 m up is worth 11 dB, and 2 m adds almost 5 dB more._

- **Outdoors,** let a wire run from the radio's ground side to the soil and lie along it for a few metres, or clip it to a metal stake. The rule holds up to a total height of about 15 % of the wavelength: 7.5 m at 6 MHz.
- **Indoors,** the earth within reach is a heating pipe, which can bring in more noise than signal. Let the SNR decide.
- **A window or an upper floor** still helps without a lead: fewer walls in the way, and the noise sources further off.

## On FM: which way {#fm-pattern}

Flat, and across the direction to the transmitter: the rod hears almost nothing off its ends. The two pictures are in [better FM reception](./fm.md#polarisation). Your hand, the case and reflections in a room blur the pattern, so if turning the radio changes little, move it instead.

## On FM: how far out {#fm-length}

Up to about a fifth of the wave, pull the rod fully out: that is 69 cm at 87.5 MHz, 61 cm at 98 MHz and 56 cm at 108 MHz. If yours is longer, start fully out and then try it shorter. Beyond a fifth the best length cannot be calculated. The case, your hand and any cable plugged into the radio are the antenna's other half, and together with the radio's input circuit they decide where the signal peaks.

![Signal against rod length from 30 to 150 cm at 98 MHz for three set-ups, each measured against its own best. With a 1 m cable plugged in, the signal peaks early and then falls. Held in the hand it peaks at a medium length and stays high. Alone on a table it keeps rising far beyond the length of any usual rod. A shaded zone up to 61 cm is marked: longer is better.](./img/telescopic-fm-length.svg)

_The same rod at 98 MHz in three set-ups, each against its own best. In the shaded zone longer is better, or nearly so. Simulated for a plain 25 pF input._

To find the best length on your radio:

1. Tune to a weak, steady station and unplug every cable you do not need.
2. Lay the rod flat and sideways to the transmitter, and hold the radio the way you will listen.
3. Note signal and SNR with the rod fully out.
4. Push the rod in by 5 cm, wait a few seconds and note both again. Stop at about a fifth of the wave.
5. Keep the length with the best SNR. Repeat it if you change how you hold the radio.

On a strong local station the length hardly matters. If one distorts or shows up where it should not, a short rod is the cure.

## At your radio {#at-your-radio}

- **One socket for all bands.** The ATS Mini has no ferrite antenna inside, so everything on this page counts on longwave and mediumwave too.
- **Measure your rod.** 70 and 76 cm are reported, and yours may be shorter. Enter the length in the Planner's settings, and a station's details say how far to pull the rod out.
- **See the effect.** Set Backlight (menu 12) to 90. The plot then shows signal and SNR over the last minute, so a change of rod, hand or place stands out.
- **In USB and LSB** hold the case, not the foot of the rod: the tone wavers when a hand comes close to it.

Where the ground is on each version, and what the headphone cable does: [antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas#ground).

## Sources {#sources}

- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html), [Capacitance of antenna elements](https://www.pa3fwm.nl/technotes/tn08b.html) and [Grounding of active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf): effective height, mounting height and its limit.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the capacitance of a rod.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the 25 pF input) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (the loose wire as a ground).
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf): field strength outside and inside two buildings, noise from the mains earth.
- ITU-R: [Report BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): FM planning figures for height, polarisation and buildings.
- The rod's length on FM: a thin-wire simulation, described with its numbers under [the antenna's size](/planner/how-we-calculate#antenna-size).
