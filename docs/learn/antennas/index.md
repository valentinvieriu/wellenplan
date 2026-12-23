# Antenna basics

The best improvements to reception are free: a quieter place, a ground and a rod that is pulled out. Here is what to try first, and then the few ideas that explain why it works on any radio.

## What to try first {#first}

1. **Cut the noise around you.** Unplug the charger and run the radio on its battery. Move it away from screens, LED lamps and routers.
2. **Pull the rod out fully.** Keep it upright below FM. On FM, lay it flat and sideways to the transmitter.
3. **Give the radio a ground.** Hold it in your hand, or attach [a few metres of loose wire](./build-sheets.md#counterpoise).
4. **Go to the window, the balcony or outdoors.**
5. **Test whether the antenna is big enough.** Tune to an empty channel, push the rod in and pull it out again, and watch the signal strength ([the test, step by step](./measuring.md#enough-antenna)).

What to do next depends on what you found:

- **FM hisses or distorts.** The angle of the rod and moves of 10 to 30 cm do most: [Better FM reception](./fm.md).
- **The noise rises clearly when the rod goes out.** The antenna is big enough. Look for a [quieter place](#place), or turn a [small loop](./types.md#loop) until it is deaf to the worst noise source.
- **The noise hardly rises.** More antenna helps: a ground first, then a [window wire](./build-sheets.md#window-wire).
- **You have a garden.** An [outdoor wire on coax](./build-sheets.md#wire-coax) is the biggest step up below FM.
- **Shortwave or mediumwave fades, whistles or distorts.** That is mostly not the antenna: [Better AM reception](./am.md).
- **You want to pick an antenna for your flat, balcony or trip.** See [Which one first](./types.md#choose).

For the connections on the reference radio, see [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas).

## What an antenna does {#what}

An antenna turns a little of a passing radio wave into a small voltage. The wave's electric field pushes the free charges in the metal back and forth. The receiver measures the voltage between the antenna and its **ground side**, which is the radio's case and whatever is connected to it.

![A radio wave, drawn as arrows that point up, then down, then up again, travels towards an upright rod on a radio. Plus signs near the top of the rod and minus signs near its foot show the charge that the field pushes along it. The radio sits between the rod and the ground and measures the voltage between them.](./img/antennas-wave.svg)

Noise that arrives at the same spot is turned into voltage in the same way. The antenna cannot tell it from a station.

So for listening only one figure counts: the **signal-to-noise ratio (SNR)**, how far the station stands above the noise, in [decibels](./measuring.md#decibels). Most antenna advice is written for transmitting, where exact lengths and a good match get the power out. When you only listen, a small antenna in a quiet place can be as good as a big one.

## Signal and noise {#noise}

Three kinds of noise compete with the station:

- **Natural noise** comes from thunderstorms around the world and, above about 10 MHz, from the galaxy. It arrives the way stations do, and you cannot avoid it.
- **Man-made noise** comes from chargers, LED lamps, screens, routers, solar inverters and power lines. It is strong near its source and fades quickly with distance. This is the noise you can walk away from.
- **The receiver's own noise** comes from its amplifier, processor and display. The antenna only has to deliver enough outside noise to cover it.

Which of them limits you depends on the band.

![Graph of noise against frequency from 0.3 to 150 MHz. Two lines fall from upper left to lower right: the outdoor noise of a residential area and, lower, that of the quietest places. A flat band between 10 and 20 dB marks the receiver's own noise. At 6 MHz the residential noise is 30 to 40 dB above that band. It meets the band near 100 MHz, on FM.](./img/antennas-noise-frequency.svg)

_Outside noise falls with frequency and meets the receiver's own noise only near FM. Typical outdoor values (ITU-R P.372), in dB above the lowest noise that is physically possible. Indoors there is usually more._

- **On longwave, mediumwave and shortwave the outside noise decides.** Outdoors, a few metres of wire, or a rod on a radio with a lead down to real earth, already deliver more of it than the receiver adds. A bigger antenna does not help then. A place or a direction with less noise does.
- **On FM the signal decides.** The outside noise has dropped to the level of the receiver's own, so more signal is directly better reception: higher up, nearer the window, the rod at the right angle.

## Why a bigger antenna stops helping {#enough}

Station and outside noise come through the same antenna. A bigger one raises both by the same amount, and only the receiver's own noise stays where it is. So more antenna helps until the outside noise stands clearly above the receiver's own. After that it gains nothing.

![Three columns for a small, a medium and a large antenna. The lower part of each column is the noise you hear, the upper part the station above it. A dashed line marks the receiver's own noise, the same for all three. The signal-to-noise ratio is 3 dB with the small antenna, 9 dB with the medium one and 9.9 dB with the large one.](./img/antennas-snr-gain.svg)

_The same station on three antennas. Each delivers four times the voltage of the one before (12 dB). The first step adds 6 dB of SNR, the second less than 1 dB._

To see where you stand, note how much the noise on an empty channel rises when you connect the antenna or pull out the rod:

| Noise rises by | A bigger antenna could still add |
| -------------: | -------------------------------: |
|           1 dB |                    6.9 dB of SNR |
|           3 dB |                           3.0 dB |
|           6 dB |                           1.3 dB |
|          10 dB |                           0.5 dB |

From about 6 dB on, the antenna is big enough. Only two things still help: less man-made noise at the antenna, and an antenna that prefers the station's direction to the noise source's.

**Is a telescopic rod enough?** Indoors usually yes, because the noise of the house is far above the radio's own. Outdoors, the bare rod of a small radio often delivers too little. A lead to earth or a few metres of wire then closes the gap ([the noise, band by band](./am.md#noise)).

## Place beats size {#place}

Ten metres change nothing for a station hundreds of kilometres away. For a noise source in the house, only a few metres away, they change a lot.

![Graph of the noise from a house against distance from 1 to 100 m. The noise falls steeply: 20 to 57 dB higher at 1 m than at 10 m, and 27 to 43 dB lower at 100 m. A horizontal line shows a distant station, which stays the same at every distance. At 20 m the noise is 8 to 13 dB lower than at 10 m.](./img/antennas-noise-distance.svg)

_Noise from one source, compared with its level at 10 m. Beyond 10 m: measured on shortwave in 16 Dutch residential areas. Closer in: the calculated range between open space and an ideal small source._

- **Distance.** At 20 m from the houses you get 8 to 13 dB less of their noise than at 10 m, and the station stays as strong as it was.
- **Cables.** Much household noise travels along mains and data cables and goes wherever they go. Run the radio on its battery and unplug everything before you judge a place.
- **Walls.** Concrete, steel and brick block a rod most on the low bands. At 400 kHz one brick house took 31.5 dB and one concrete building 40 dB. A loop or a ferrite rod loses only about 7 dB on mediumwave. So on longwave and mediumwave a rod gains most from the window or the open air.
- **Height.** It helps mainly by lifting the antenna clear of walls and noise sources.

Your ears tell the kinds of noise apart. An even hiss is the sum of many distant sources, and you cannot escape it. Steady whistles and humps come from one or a few sources nearby. Tune to an empty channel and carry the radio away from the suspect: the signal strength should fall. Then check on a station that the SNR has risen ([A against B](./measuring.md#a-b)).

## The ground is the other half {#ground}

A rod or a wire is only one of two terminals. The receiver measures the voltage between it and its ground side, so the ground side must reach the surroundings through something.

![Four sketches of a radio with a rod. Alone on a table: weak. Held in the hand of a person standing on the floor: good. On a table with a loose wire hanging from its ground side: good. On a table with a cable to a charger: good, plus the charger's noise.](./img/antennas-ground-circuit.svg)

- **Alone on a wooden table** a small radio loses most of the voltage. By calculation it gets about 8 dB less than the same radio held in the hand ([why](./telescopic.md#ground)).
- **Any larger piece of metal or your body works:** a hand on the radio, a metal case, a loose wire of a few metres (a **counterpoise**), a ground stake outdoors.
- **Whatever hangs on the ground side is part of the antenna.** A cable to a charger or a computer is a ground too, but it brings the noise of that device with it.
- **A clean ground is one far from noise sources.** Indoors a loose wire is often better than a heating pipe.

The radio tells you which kind you have. If signal strength and SNR both rise, the ground is good. If the strength rises and the SNR falls, it is a noisy one.

On FM an earth lead plays no part. There the other half of the rod is the radio's case and the hand that holds it.

## Rod, wire or loop {#families}

- **A rod or wire** responds to the electric part of the wave. It needs a ground. A short upright one hears equally from all sides, but almost nothing from straight above. So a shortwave station a few hundred kilometres away can be weaker than you expect.
- **A loop** responds to the magnetic part. It is a closed circuit and needs no ground. It is deaf in two opposite directions, its **nulls**, and you can turn one of them towards a noise source.

A loop does not ignore electrical noise, although this is often claimed. What it offers is the nulls, and that you can carry it to the quietest spot. [Antenna types](./types.md) shows them all.

## How long it should be {#size}

Only the length compared with the [wavelength](/learn/radio-basics#frequency) counts.

- **Below FM a portable's rod is a probe.** A 76 cm rod is 1.6 % of the wave in the 49 m band. It simply takes on the voltage of the field where it stands. More length is more voltage and there is no best length to look for: pull it out fully.
- **On FM the same rod is close to a quarter of the wave.** Its direction matters there, because a rod hears nothing off its ends. Lay it flat and sideways to the transmitter, and start with it fully out ([length on FM](./telescopic.md#fm-length)).
- **Exact lengths matter for tuned antennas,** in practice for an FM dipole ([lengths](./design-rules.md#lengths)).

## The lead is an antenna too {#feed-line}

The lead between antenna and radio, the **feed line**, picks up whatever is around it. A plain wire that runs through the house hears the house. A **coaxial cable (coax)** carries the signal inside a shield of braid, so the antenna can stand in a quiet place while the radio stays at the desk.

![Two pictures of a house with a radio and noise sources and a garden with a support. In the first, a plain wire runs from the support through the wall to the radio, and all of it is antenna. In the second, only a short wire in the garden is antenna. Coax leads from its foot to the radio. A ground stake stands at the antenna, a second one grounds the shield at the house, and a choke sits on the cable near the radio.](./img/antennas-feed-line.svg)

The outside of the shield is still a wire, and noise from the house runs along it. Three things stop it: a ground for the shield where the cable enters the house, a cable that lies on or in the soil, and a **choke**, a piece of ferrite around the cable that blocks current on its outside ([design rules](./design-rules.md#feed)).

A short rod is the exception. It must sit directly on the radio, because a cable would swallow most of its voltage ([why](./design-rules.md#short-antennas)).

## Safety {#safety}

- **Thunderstorms.** Do not connect or touch an outdoor antenna or a long wire when a thunderstorm is near. Disconnect it when you are not listening, and leave the plug outside or grounded.
- **Static.** A long wire collects charge from wind, rain and snow even in fine weather, and that can destroy a receiver's input. Give the charge a path to ground ([protection](./design-rules.md#protection)).
- **Power lines.** Never run a wire over, under or near a power line, or where it could fall onto one.
- **Mains earth.** Do not use the earth contact of a mains socket as a radio ground.
- **Reception rules.** Listen to what is meant for the public: broadcasting, public weather services, amateur radio. In Germany other radio traffic is protected by law.

## Sources {#sources}

- ITU-R: [Recommendation P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372) (noise levels) and [Handbook on Ground Wave Propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-59-2014-PDF-E.pdf) (buildings).
- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) and [Grounding of active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf).
- RSGB EMC Committee: [The background noise on the HF amateur bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf) (the 6 dB rule).
- K. Fockens and others, University of Twente: [Propagation measurements in urban areas](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf) (noise against distance).
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf) (losses in walls).
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (leads and grounds).
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm).
