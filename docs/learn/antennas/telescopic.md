# The telescopic antenna

How far to pull the rod out, how to hold it and where to put the radio, band by band, and why. It applies to any portable whose rod sits directly on the radio.

## Set it up {#setup}

| Band                            | How far out                                    | How to hold it                    |
| ------------------------------- | ---------------------------------------------- | --------------------------------- |
| Longwave, mediumwave, shortwave | Fully                                          | Upright                           |
| FM, rod up to about 60 cm       | Fully                                          | Flat, sideways to the transmitter |
| FM, longer rod                  | Fully to start, then [try shorter](#fm-length) | Flat, sideways to the transmitter |

1. Run the radio on its battery and unplug the USB cable.
2. Go to a window or outdoors, away from chargers, lamps and screens.
3. Pull the rod fully out.
4. Below FM, hold the radio in your hand or give it a [ground wire](./build-sheets.md#counterpoise): a few metres of loose wire on its ground side. On FM just hold it.
5. Below FM, keep the rod upright. Which way the radio faces does not matter.
6. On FM, lay the rod flat and turn the radio a quarter turn at a time. Then move it by 10 to 30 cm and compare again.

After each change, watch the signal-to-noise ratio (SNR), not only the signal strength. The SNR is what you hear ([the two numbers](./measuring.md#what)).

## What each step is worth {#levers}

Calculated for an ideal rod unless a source is linked. 6 dB is twice the voltage ([decibels](./measuring.md#decibels)).

| Step                                             | Longwave to shortwave                       | FM                                              |
| ------------------------------------------------ | ------------------------------------------- | ----------------------------------------------- |
| Rod fully out, not half out                      | +10 dB                                      | [Depends on the set-up](#fm-length)             |
| A 76 cm rod, not a 50 cm one                     | +6 dB                                       | [Depends on the set-up](#fm-length)             |
| Hand or loose wire on the [ground side](#ground) | About +8 dB                                 | Shifts the best length                          |
| [Lead to the earth](#height), radio 1 m up       | +11 dB                                      | No gain expected                                |
| Rod flat and sideways, not upright               | At least 3 dB worse                         | [+10 dB or more](./fm.md#polarisation) outdoors |
| Half a metre of coax between rod and radio       | 8 dB worse                                  | Not calculated                                  |
| Outdoors, not indoors                            | [+30 to 40 dB](./index.md#place) at 400 kHz | About [+10 dB](./fm.md#place)                   |

Most of these raise the station and the outside noise together. They improve what you hear only while the receiver's own noise is the limit: [is the rod enough?](#enough)

## One rod, two antennas {#two-antennas}

What a rod does depends on its length compared with the wave. The wavelength in metres is `300 / MHz`.

- **From longwave to shortwave** the rod is a tiny fraction of the wave: a 76 cm rod is 0.015 wavelengths long at 6 MHz and 0.066 at 26 MHz. It is a **probe** that senses the electric field at the spot where it stands. Length, ground and height set its voltage.
- **On FM** the same rod is about a quarter of the wave. Now it has a direction, and more length is not always more signal.

## Below FM: a probe {#probe}

Near the ground the electric field of these waves stands almost upright, so the air has a voltage that rises with height. The rod takes on the voltage at its own middle, and the radio measures that against its case at the rod's foot. The antenna's **effective height** is therefore half its length:

`voltage = field × rod length / 2`

In a field of 100 µV per metre a 76 cm rod gives 38 µV and a 50 cm rod 25 µV. This is why the rod goes fully out and stays upright: tilted by 45 degrees it loses 3 dB.

### Only a share of it arrives {#divider}

Electrically the rod is a very small capacitor, about 9 pF (picofarads) at 76 cm. The radio's input is a larger one, about 25 pF on the ATS Mini. It draws almost no current and only senses the voltage: a **high-impedance** input. The two form a voltage divider, and the input gets this share, the same on every band below FM:

`share = C_rod / (C_rod + C_input)`

That is 21 % for a 50 cm rod, 26 % for 76 cm and 31 % for 1 m. So a longer rod gains twice, in height and in share.

**Put nothing between the rod and the radio.** Coax adds about 100 pF per metre across the input: half a metre costs 8 dB, 3 m cost 20 dB. If the rod should stand somewhere else, carry the whole radio there.

## Give the radio a ground {#ground}

A radio alone on a table loses most of the rod's voltage. The signal has to flow from the air through the rod and the input into the case, and from there back to the surroundings. That last link, the radio's **ground side**, is a capacitor too. For a small box on a wooden table it is the smallest of the three, and the smallest takes the most voltage.

![Three bars show where the voltage of a 76 cm rod goes. Radio alone on a table: 10 % arrives at the input, 28 % stays on the rod, 62 % is lost at the ground side. With 3 m of loose wire on the ground side: 22 % arrives, 18 % is lost there. Held in the hand: 25 % arrives and only a sliver is lost.](./img/telescopic-ground.svg)

_Your hand or 3 m of loose wire more than doubles what arrives, about 7 to 8 dB. Calculated with assumed values for the ground side, not measured._

- **A hand is enough.** A perfect ground would add only half a decibel more.
- **The wire's far end stays free.** Clip the near end to any metal that belongs to the radio's ground, for example the ring of the antenna socket ([build sheet](./build-sheets.md#counterpoise)).
- **A charger is not a ground wire.** A USB cable to a charger or computer brings that device's noise with it, and so can the mains earth.

## Height {#height}

Lifting the radio adds voltage only when its ground side is tied to the earth below. Without a lead, the case rises together with the rod, and the difference between them stays the same. With a lead, the reference stays on the ground and the whole height counts.

![Four radios on stands 1 m and 2 m high, with the height that counts marked beside each. Without a lead it is 0.38 m at both heights. With a lead from the radio to the earth it is 1.38 m on the low stand and 2.38 m on the high one.](./img/telescopic-height.svg)

_The height that counts for a 76 cm rod. A lead to the earth from 1 m up is worth 11 dB, and 2 m adds almost 5 dB more._

- **Outdoors,** let a wire run from the radio's ground side to the soil and lie along it for a few metres, or clip it to a metal stake.
- **Indoors,** the earth within reach is a heating pipe, which can bring in more noise than signal. Let the SNR decide. Do not use the earth contact of a mains socket.
- **A window or an upper floor** still helps without a lead, because there are fewer walls in the way and the noise sources are further off ([place and height](./index.md#place)).

The rule holds up to a total height of about 15 % of the wavelength: 7.5 m at 6 MHz.

## On FM: how far out {#fm-length}

Up to about a fifth of the wavelength, pull the rod fully out. If yours is longer than that, start fully out and then try it shorter.

| Frequency | A fifth of the wave |
| --------: | ------------------: |
|  87.5 MHz |               69 cm |
|    98 MHz |               61 cm |
|   108 MHz |               56 cm |

Beyond that length the best setting cannot be calculated. The case, your hand and any cable plugged into the radio are the antenna's other half, and together with the radio's input circuit they decide where the signal peaks.

![Signal against rod length from 30 to 150 cm at 98 MHz for three set-ups, each measured against its own best. With a 1 m cable plugged in, the signal peaks early and then falls. Held in the hand it peaks at a medium length and stays high. Alone on a table it keeps rising far beyond the length of any usual rod. A shaded zone up to 61 cm is marked: longer is better.](./img/telescopic-fm-length.svg)

_The same rod in three set-ups. In the shaded zone longer is better, or nearly so; past it each set-up peaks somewhere else. Simulated for a plain 25 pF input._

To find the best length on your radio:

1. Tune to a weak, steady station and unplug every cable you do not need.
2. Lay the rod flat and sideways to the transmitter, and hold the radio the way you will listen.
3. Note signal and SNR with the rod fully out.
4. Push the rod in by 5 cm, wait a few seconds and note both again. Stop at about a fifth of the wave.
5. Keep the length with the best SNR. Repeat it if you change how you hold the radio.

On a strong local station the length hardly matters. If such a station distorts or shows up where it should not, a short rod is the cure ([overload](./fm.md#overload)).

## On FM: which way {#fm-pattern}

A flat rod hears best to its sides and almost nothing off its ends.

![A radio with its rod laid flat, seen from above. Two round lobes stand left and right of the rod. A transmitter at the rod's side is marked best. An arrow arriving at the rod's tip is marked almost nothing. Turned 30 degrees from the best position the rod loses 1 dB, turned 60 degrees 6 dB.](./img/telescopic-pattern.svg)

_Seen from above. Roughly sideways is good enough; only the direction off the tip is bad._

The [Planner](/planner/) gives the direction to the transmitter. Lay the rod across it, not along it. It has to lie flat because nearly all German FM transmitters send a horizontal wave, and an upright rod is crossed with it in every direction ([polarisation](./fm.md#polarisation)).

Your hand, the case and reflections in a room blur this pattern. If turning the radio changes little, move it instead ([reflections](./fm.md#multipath)).

## Is the rod enough? {#enough}

More antenna helps only while the receiver's own noise is louder than the noise the rod picks up. The [noise test](./measuring.md#enough-antenna) tells you: tune to an empty channel, push the rod in, pull it out and compare the noise.

- **The noise hardly rises.** The rod delivers too little. This is common outdoors in a quiet place, more so on the higher shortwave bands. Add a [ground](#ground), then [height](#height), then [more wire](./reel-wire.md).
- **The noise rises by 6 dB or more.** The rod is all you need. Look for a quieter place instead ([AM](./am.md#place)). This is the usual case indoors, near electronics.

Test each band separately, by day and after dark. How much an antenna can add on each band is worked out under [the noise budget](./am.md#noise).

## Sources {#sources}

- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html), [Capacitance of antenna elements](https://www.pa3fwm.nl/technotes/tn08b.html) and [Grounding of active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf): effective height, mounting height and its limit.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the capacitance of a rod.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the 25 pF input) and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (the loose wire as a ground).
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf): field strength outside and inside two buildings, noise from the mains earth.
- ITU-R: [Report BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): FM planning figures for height, polarisation and buildings.
- RSGB EMC Committee: [The background noise on the HF amateur bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf): the 6 dB criterion.
- The rod's length on FM: a thin-wire simulation, described with its numbers under [the antenna's size](/planner/how-we-calculate#antenna-size).
