# Antennas

What is specific to the ATS Mini when you connect anything other than the supplied telescopic antenna: what its antenna socket expects, which antenna types suit it, and how each one is connected. The general ideas, for any radio, are in Learn under [Antenna basics](/learn/antennas/). How to judge a result on this radio's display is on [Signal and noise](./signal.md).

## In short {#short}

- **The supplied telescopic antenna is the reference.** On shortwave it is a short probe that needs a ground and a good place; on FM it is about a quarter of the wave long, so its direction matters; its length is not a tuning control, so pull it out fully ([the supplied antenna](#telescopic)).
- **Do the free steps first.** Battery, a ground, the window, the telescopic antenna fully out: the [antenna session](./signal.md#antenna-session) on Signal and noise. Then run the [antenna test](/learn/signal-and-noise#antenna-test). Only if it says that more antenna would help is anything on this page worth building.
- **The socket is a high-impedance input,** about 1 megohm with 25 pF according to Peter Neufeld. The telescopic antenna or a few metres of wire go straight in. A coaxial cable needs a termination at the radio ([connecting coax](#coax)).
- **The steps up, smallest first:** a ground wire, a wire out of the window, a small loop, an outdoor antenna on coax ([table](#external)).
- **A 7 m reel wire (XHDATA AN-80)** is a passive wire that clips to the rod. It is longer than the 60 cm to 5 m Neufeld gives for this input; what it can add is a far end outside the house's noise ([reel wire](#reel-wire)).
- **The radio has no ferrite antenna.** A mediumwave loop must be connected by cable; standing the radio next to it is not enough ([types](#types)).
- **Static protection differs by version.** V1 to V3S have none at the antenna input ([which radio you have](./signal.md#hardware)).
- **Nothing on this page was measured on the V4.** The figures are Neufeld's; what has not been tried is marked.

## The supplied telescopic antenna {#telescopic}

The rod in the box is where every listener starts, and with a ground and a good place it goes a long way. Everything else on this page is measured against it.

| Property       | What is known                                                                                                                                                                                                                  | Source                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| Plug           | SMA. It screws onto the radio's antenna socket.                                                                                                                                                                                | Neufeld's posts; the devlog                         |
| Length         | Differs between sellers: Neufeld describes 70 cm, the firmware author 76 cm, and the one in your box may be shorter. Measure it.                                                                                               | [Checklist](./check-on-your-radio.md#check-length)  |
| Below FM       | A short probe for the electric field. The radio measures the voltage between the rod and its own ground.                                                                                                                       | [How the antenna works](./signal.md#how-whip-works) |
| On FM          | About a quarter of the wave long (75 cm at 100 MHz), so its direction and small moves matter. The radio does not use it as a tuned antenna: [length on FM](#telescopic-length).                                                | [FM](./signal.md#fm-stereo)                         |
| What it can do | With a 76 cm rod the author hears the DWD weather teletype on longwave by day, near a window or outdoors. His first error-free decode, on 7646 kHz, was indoors with the same plain rod (on a V3 with a modified input stage). | [Decoders](./decoders.md#rtty-quickstart)           |

### What its length means {#telescopic-length}

| Rod length | Below FM: share of its voltage that reaches the input | Below FM: voltage at the input, compared with a 76 cm rod | On FM: length in wavelengths at 98 MHz |
| ---------: | ----------------------------------------------------: | --------------------------------------------------------- | -------------------------------------: |
|      50 cm |                                                  21 % | About 6 dB less (about half)                              |                                   0.16 |
|      70 cm |                                                  25 % | About 1 dB less: no difference you can hear               |                                   0.23 |
|      76 cm |                                                  26 % | The reference                                             |                                   0.25 |
|     100 cm |                                                  31 % | About 4 dB more                                           |                                   0.33 |

A calculation, not a measurement. The share is the capacitive divider `C_a / (C_a + 25 pF)`: the rod's capacitance from the formula for a thin vertical rod, `C_a = 55.6 pF/m × length / (ln(2 × length / diameter) − 1)` with a diameter of 5 mm (6.5, 8.4, 9.0 and 11.1 pF), against the input's 25 pF (Neufeld's figure). The voltage column multiplies the share by the rod's effective height, half its length. Higher figures for the rod's capacitance are in use (12 pF for a 56 cm rod as installed, in Silicon Labs' AN383; about 15 pF in Neufeld's post); they raise every share and hardly change the comparison. The FM column is the length divided by the wavelength, 3.06 m. The reasoning is in Learn: [the divider](/learn/antennas/telescopic#divider) and [short antennas](/learn/antennas/design-rules#short-antennas).

What to take from it:

- **Below FM, a short rod costs signal, not necessarily reception.** 6 dB less voltage lowers station and outside noise together. It only costs reception where the radio's own noise is the limit, which outdoors in a quiet place is often the case ([a model](/learn/antennas/am#noise)). The [antenna test](/learn/signal-and-noise#antenna-test) tells you which case you have, band by band.
- **On FM, pull the rod out fully.** A quarter wave is 66 to 82 cm across the band ([table in Learn](/learn/antennas/types#whip)), so on FM the rod is comparable to the wave and its direction matters. But the radio does not use it as a matched, tuned quarter-wave antenna. Silicon Labs' design note for this chip family (AN383) treats the FM rod as a small capacitor that a coil at the chip's input brings to resonance, and says "Maximize whip antenna length". So a 50 cm rod delivers less than a 76 cm one, which matters only for weak stations; a shorter one still receives the strong local stations. Whether the ATS Mini has that coil is not documented. The explanation: [length on FM](/learn/antennas/telescopic#fm-length). On a V4 or V4a the headphone cable is an FM antenna as well ([which radio you have](./signal.md#hardware)).
- **Pushing a section in does not tune the rod.** No source supports shortening it for the top of the FM band. It is a remedy against overload only ([below](#telescopic-use)). Let the [percentage](./signal.md#stereo-raise) decide.

### Using it, band by band {#telescopic-use}

| Band                    | Do                                                                                                                                                                                                               | More                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Shortwave               | Rod fully out. Hold the radio (metal case) or give it a ground wire. Go to the window. Keep the rod upright; small changes of angle hardly matter.                                                               | [Antenna session](./signal.md#antenna-session)            |
| Mediumwave              | The same, after dark, and expect only the stronger stations: the rod is very short here and the radio has no ferrite antenna.                                                                                    | [Mediumwave](./signal.md#mediumwave)                      |
| Longwave                | The same. It can work by day near a window or outdoors.                                                                                                                                                          | [Decoders](./decoders.md#dwd-longwave-example)            |
| FM                      | Rod fully out, laid flat and sideways to the transmitter: a flat rod that points at it hears it least. Turn the radio in steps and move it by 10 to 30 cm. Count to three before you read the stereo percentage. | [Raising the stereo percentage](./signal.md#stereo-raise) |
| SSB (amateurs, utility) | As on shortwave, but do not touch the base of the rod: the pitch wobbles.                                                                                                                                        | [The Theremin effect](#theremin)                          |

When to push it in on purpose:

- **Against overload:** a very strong station that distorts or appears where it should not. Lowering [Gain](./controls.md#gain-agc) does the same in finer steps.
- **For a scan of strong stations only:** the devlog shortens the antenna so that an ETM scan keeps only the very strong ones ([Everyday use](./everyday-use.md#fresh-fix)).

### Handling {#telescopic-care}

General advice, not from the sources:

- Screw it on finger-tight. The socket is small and soldered to the board, and the extended rod is a long lever on it.
- Push it in section by section from the thick end, not with one push on the tip.
- Take it off for transport, and do not lift the radio by it.

### A longer rod {#telescopic-longer}

If your rod is clearly shorter than 70 cm, a longer telescopic antenna with the same plug is the smallest possible upgrade: it keeps the radio in one piece and needs no wire.

- **How long.** Neufeld gives 60 cm to 5 m as the useful range directly on the radio and finds that beyond about 1 m the SNR rarely improves. So about 70 cm to 1 m.
- **The plug.** It must match the supplied one. Wi-Fi antennas often have a different plug, "RP-SMA", that looks alike and does not fit: compare the middle of the plug (pin or hole) with your supplied antenna before you buy.
- **Not tried.** Whether it helps on your radio is a question for the [antenna test](/learn/signal-and-noise#antenna-test) and an [A against B](/learn/antennas/measuring#a-b) with the old rod.

Before changing anything, record what the supplied rod does: the [baseline sheet](/learn/antennas/build-sheets#telescopic).

## The antenna input {#input}

| Property          | What is known                                                                                                                                                   | Source                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Socket            | SMA. The telescopic antenna screws onto it.                                                                                                                     | Neufeld's posts; the devlog                         |
| Impedance         | About 1 megohm in parallel with 25 pF: a high-impedance input, not the 50 ohms of most antenna sockets.                                                         | Neufeld, loop post                                  |
| How it works      | With the telescopic antenna the radio "effectively behaves like a capacitive probe MiniWhip active antenna": the rod and the radio's ground are the two plates. | Neufeld, V3XXL                                      |
| Ground side       | The metal of the antenna socket, the USB-C socket, the headphone socket's sleeve and, on the metal version, the case.                                           | [How the antenna works](./signal.md#how-whip-works) |
| Static protection | None on V1 to V3S. A pair of protection diodes on the V4.                                                                                                       | [Which radio you have](./signal.md#hardware)        |
| Headphone cable   | On the V4 and V4a it is wired in as FM antenna and coupled to the antenna socket. On the V4b it goes through an internal coaxial cable.                         | [Which radio you have](./signal.md#hardware)        |
| Ferrite antenna   | None. Longwave and mediumwave come in through the same socket.                                                                                                  | [Mediumwave](./signal.md#mediumwave)                |
| FM                | The same socket. Which cable impedance the FM input prefers is not documented.                                                                                  |                                                     |
| Leakage           | A 3.4 GHz signal from the radio chip's oscillator appears at the socket. It causes the [Theremin effect](#theremin) in SSB.                                     | Neufeld, adapter post                               |

What follows from the high impedance ([design rules for short antennas](/learn/antennas/design-rules#short-antennas)):

- The telescopic antenna directly on the socket is the right arrangement, not a compromise.
- An extension cable between the telescopic antenna and the radio costs most of the signal. If the antenna must stand elsewhere, carry the whole radio there, or use an antenna made for a cable.
- An antenna built for 50 ohms does not see the load it expects. It works, but the level swings with frequency unless the cable is terminated ([below](#coax)).

## Which antenna, and how it connects {#types}

The types are described in general on [Antenna types](/learn/antennas/types); the designs are on [Build sheets](/learn/antennas/build-sheets).

| Type                                                                                                                                                                  | On this radio                                                                                                                                                                                                                                                                                     | Tried here? |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| [Telescopic antenna](/learn/antennas/types#whip)                                                                                                                      | As supplied ([above](#telescopic)). Needs a ground: the hand on the metal case, or a [counterpoise wire](/learn/antennas/build-sheets#counterpoise).                                                                                                                                              | No          |
| [Wire on the radio](/learn/antennas/types#wire)                                                                                                                       | Clip 2 to 5 m to the tip of the telescopic antenna, or plug it in instead. Neufeld's useful range is 60 cm to 5 m. Lower [Gain](./controls.md#gain-agc) if the SNR falls. [Build sheet](/learn/antennas/build-sheets#window-wire).                                                                | No          |
| [Reel wire](/learn/antennas/reel-wire) (XHDATA AN-80, 7 m)                                                                                                            | The clip adapter on the rod. Longer than Neufeld's 60 cm to 5 m, and it acts on every band including longwave and mediumwave. [On this radio](#reel-wire).                                                                                                                                        | No          |
| [Small broadband loop](/learn/antennas/types#loop)                                                                                                                    | Neufeld's loop was designed for this radio and plugs straight into the socket. [Build sheet](/learn/antennas/build-sheets#broadband-loop).                                                                                                                                                        | No          |
| YouLoop                                                                                                                                                               | Airspy warns that radios other than its own are probably not sensitive enough. Neufeld says his loop "matches the performance" of the YouLoop. Whether the YouLoop itself is usable here is not known.                                                                                            | No          |
| [Tuned loop](/learn/antennas/types#tuned-loop) for mediumwave                                                                                                         | The usual way, standing the radio next to the loop, needs a ferrite antenna in the radio, and this radio has none (inferred from that). Use a loop with a cable output or a pick-up turn. The firmware author mentions "a Tecsun loop" for mediumwave by day and does not say how he connects it. | No          |
| [Outdoor wire on coax](/learn/antennas/types#wire-coax), [loop on the ground](/learn/antennas/types#loop-on-ground), [active whip](/learn/antennas/types#active-whip) | Through coax, with a termination at the radio ([below](#coax)). An active antenna needs its own power feed. The firmware author uses a Sony AN-1 active antenna on his roof edge for his band scans.                                                                                              | No          |
| [FM dipole](/learn/antennas/types#fm-dipole)                                                                                                                          | Through thin coax to the socket. On a V4 or V4a the headphone cable is an FM antenna too, so compare with the headphones unplugged.                                                                                                                                                               | No          |

## More than the telescopic antenna {#external}

When the [antenna session](./signal.md#antenna-session) is done and the [antenna test](/learn/signal-and-noise#antenna-test) says more antenna would help, these are the steps up, smallest first. The figures are Neufeld's.

| Step                                  | What it gives                                                                                                          | Watch out                                                                                                                                                                                             |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A fixed ground strap or wire          | The gain of step 2 of the session without holding the radio. Neufeld clamps a strip of braid under the antenna socket. | A wire to a heating pipe can be better still, or worse if the pipe carries noise: the plotter decides. Do not use the earth contact of a mains socket.                                                |
| 2 to 5 m of wire out of the window    | Signal from outside the house's noise                                                                                  | Overload on strong evenings: lower Gain.                                                                                                                                                              |
| A small loop antenna                  | Picks up the magnetic part of the wave and can be turned so that a local noise source falls into its blind direction   | Neufeld's [broadband loop](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) is two turns of wire on a 50 by 70 cm wooden frame with a small transformer.     |
| An outdoor antenna on a coaxial cable | The real step up: the antenna sits outside the house's noise, for example a small active "MiniWhip"                    | The radio's input is high-impedance, not the usual 50 ohms: fit a 3 dB attenuator or a matching transformer at the radio, and ground the cable. An amplifier at the radio's end does not improve SNR. |

After each step, compare with the step before on the [signal plotter](/learn/signal-and-noise#compare), and keep it only if the second `SIGNAL` number rises by 3 or more.

**Careful with long wires.** V1 to V3S have no protection against static discharge at the antenna input, and Neufeld had to replace the receiver chip after antenna experiments. The V4 has protection diodes, which is no reason to be careless. Do not connect or touch long wires when a thunderstorm is near, keep away from power lines, and do not run wires outdoors in a way that could fall onto anything. More under [Safety](/learn/antennas/#safety).

## A reel wire (XHDATA AN-80) on this radio {#reel-wire}

Seven metres of wire on a pocket reel, with a 3.5 mm plug and a clip adapter for a telescopic rod. What it is, what 7 m does on each band, how to hang it and how to test it: [A reel wire: the XHDATA AN-80](/learn/antennas/reel-wire). What is specific to the ATS Mini:

- **Connection.** The radio has an SMA socket and no 3.5 mm antenna jack, so the wire goes on with the clip adapter, at the bottom of the rod. The rod screws onto the socket's centre pin and nothing is switched, so a metal clip puts the wire straight onto the receiver input, in parallel with the rod (inferred from Neufeld's description of the input). An adapter from a 3.5 mm socket to an SMA plug exists as a catalogue part; no report of anyone using one with this wire was found.
- **The input.** High-impedance, about 25 pF. By calculation about 65 % of the wire's voltage arrives, against 26 % for a 76 cm rod and 21 % for a 50 cm rod ([electrically](/learn/antennas/reel-wire#electrical)). Neufeld calls this input "especially intended to work in conjunction with a capacitive probe and not with a long wire antenna", gives 60 cm to 5 m as the useful length, and finds that beyond about 1 m a directly attached antenna "rarely improves the signal-to-noise ratio". 7 m is outside his range.
- **One socket for every band.** The maker claims FM and shortwave only. Here the same socket serves longwave and mediumwave, so the wire acts on them too (inferred from the circuit).
- **FM.** On a V4 or V4a the headphone cable is coupled in as an FM antenna ([which radio you have](./signal.md#hardware)), so what the wire does on FM needs your own test.
- **Overload.** If the second `SIGNAL` number falls when the wire goes on, lower [Gain](./controls.md#gain-agc) a few steps. If it comes back, the radio was overloaded: use less wire or leave Gain lower ([the test](/learn/antennas/reel-wire#overload)).
- **Static.** The V4 has a pair of protection diodes at the socket, according to Neufeld; V1 to V3S have none. Diodes are no licence: touch the clip to the metal of the antenna socket before you clip it on, take the wire off after listening, and never use it near a thunderstorm ([safety](/learn/antennas/reel-wire#safety)).

**Not known.** No report of an AN-80 on an ATS Mini was found and none has been tried here: whether its clip makes metal contact, whether 7 m overloads this radio, and what it does on mediumwave, longwave and FM are open. Compare rod and wire at the same window ([procedure](/learn/antennas/reel-wire#procedure)) and keep the wire only if the second `SIGNAL` number rises by 3 or more.

## Connecting coax {#coax}

A coaxial cable from an outdoor antenna, a loop on the ground or a 50 ohm antenna cannot simply be screwed on.

- **Terminate it at the radio.** Neufeld: "a proper termination at the MiniRadio is needed – by a transformer or at least a 75 or 50 ohm resistor". The options he names:

  | Termination                                  | Effect                                                                                                   |
  | -------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
  | A transformer                                | Terminates the cable. A step-up type also raises the voltage into the high-impedance input.              |
  | A resistor of 50 or 75 ohms across the input | Terminates the cable. No voltage gain.                                                                   |
  | A 3 dB attenuator                            | Named in the [table above](#external). It evens out the level and costs 3 dB of station and noise alike. |

- **Do not hang a cable on the socket.** The SMA socket is small and soldered to the board. Use a short piece of thin coax (RG-174 or RG-316) with an SMA plug as an adapter, and fix the heavy cable to the table, not to the radio (general advice, not from the sources).
- **Ground the shield and add a choke** as for any receiver ([feed line and chokes](/learn/antennas/design-rules#feed)). The cable's shield is now the radio's ground, with everything that is connected to it.
- **No amplifier at the radio's end.** It does not improve the SNR (Neufeld; [why](/learn/antennas/design-rules#amplifiers)).

None of this has been tried for these pages.

A tinySA on a T adapter shows the band while you listen, and its 50 ohm input can serve as the termination (inferred, not tried): [Measuring with a tinySA](/learn/antennas/tinysa#together). The same page shows how its test signal turns the uncalibrated `SIGNAL` numbers into a table of your own. What an antenna analyser can check on this radio's antennas (a loop's inductance, the 9:1 board, a choke, the capacitance of the telescopic antenna): [Measuring with a NanoVNA](/learn/antennas/nanovna#ats-mini).

## The Theremin effect and Neufeld's adapter {#theremin}

In USB and LSB, touching the base of the telescopic antenna or changing what is connected to the socket makes the pitch of a signal wobble slowly. Neufeld calls this the Theremin effect, after the musical instrument that is played without touching it.

- **Cause (Neufeld).** A 3.4 GHz oscillator signal from the radio chip leaks to the antenna socket. A change of capacitance or load at the socket pulls the oscillator off tune.
- **How much.** He measured -34 dBm of leakage at the socket of a V4 and calls the V4 "significantly worse than V3S".
- **His remedy.** A small coil in series between antenna and radio. Together with the capacitance of the input it forms a low-pass filter that blocks the 3.4 GHz signal and lets everything a listener wants pass. With it he measured -57 dBm, and "the effect almost disappears".

| Variant           | Coil                                                                                   | Diodes                                       | For                                                   |
| ----------------- | -------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------- |
| Universal adapter | 8 turns of 0.2 mm wire on a 1.5 mm ferrite core, or 10 to 12 turns on a 2 mm toothpick | Two 1N4148, connected in opposite directions | All versions; the diodes are needed only on V1 to V3S |
| V4 adapter        | 10 turns of 0.2 mm wire on a 2 mm toothpick                                            | None: the V4 has its own protection diode    | V4                                                    |

The universal adapter is built between two SMA sockets for circuit boards, with an SMA plug-to-plug adapter to the radio; the radio is on one side and the telescopic antenna on the other. The two diodes also protect the input of the versions that have no protection: they short anything above about 0.7 V.

If you only listen to broadcasters in AM, you do not need the adapter: the effect concerns SSB. Not built here.

## What is not known {#unknown}

- **The reference radio.** The length of its telescopic antenna and its V4 revision are open points on the [checklist](./check-on-your-radio.md#check-length). No antenna on this page has been tried on it, and the length table above is a calculation.
- **A reel wire.** Nothing about the XHDATA AN-80 on this radio has been reported or tried ([above](#reel-wire)).
- **FM through coax.** Which impedance the FM input expects, and whether a terminated cable helps or hurts on FM, is not documented.
- **Loops made for 50 ohm receivers** (YouLoop, loop on the ground): whether the radio gets enough signal from them is not documented.
- **The Tecsun loop.** How the firmware author connects his mediumwave loop is not documented.

## Sources {#sources}

- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (March 2026; read on 1 December 2026): the input of about 1 megohm and 25 pF, the loop, the termination of coax, the comparison with the YouLoop.
- Peter Neufeld: [Anti-Theremin antenna adapter for MiniRadios](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) (December 2025; read on 1 December 2026): the 3.4 GHz leakage, the coil and diode values, the measurements. His text says "eliminated" in one place and "almost disappears" in another; this page uses the weaker one.
- Peter Neufeld: [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (the radio as a capacitive probe, the counterpoise, the length of 60 cm to 5 m), [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) and [V4XXL](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/) (protection, headphone cable, cases).
- Peter Neufeld, in a comment under [V1 v V3 v PL-330: ATS Mini sensitivity](https://www.blogordie.com/2025/06/v1-v-v3-v-pl-330-ats-mini-sensitivity/) (blogordie.com, 2025): the input is meant for a capacitive probe, "not with a long wire antenna".
- Skyworks (Silicon Labs): [AN383, Si47xx antenna, schematic, layout and design guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the FM rod as a capacitive source resonated by a coil at the chip's input, the broad resonance, "Maximize whip antenna length", 12 pF for a 56 cm rod. Whether the ATS Mini follows that reference circuit is not documented.
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the capacitance and effective-height formulas behind the length table (after ANSI C63.5 and CISPR 16-1-6).
- XHDATA: [AN-80 product page](https://www.xhdata.com.cn/products/xhdata-an-80-sw-antenna): the bands claimed, the clip adapter. All sources for the reel wire: [the Learn page](/learn/antennas/reel-wire#sources).
- Airspy: [YouLoop](https://airspy.com/youloop/): the warning about other radios.
- The firmware author on his own antennas: a Tecsun loop for mediumwave ([Everyday use](./everyday-use.md)) and a Sony AN-1 on the roof edge ([TinySA link](./tinysa.md#settings), [Files and formats](./files.md#station-list)).
- The table under [More than the telescopic antenna](#external) was moved here from [Signal and noise](./signal.md#external). The general antenna pages and their sources: [Antenna basics](/learn/antennas/#sources).
