# Antennas on the ATS Mini

What to connect to this radio, where, and what to keep away from it. How antennas work, on any radio, is in Learn: [Antenna basics](/learn/antennas/).

## What to connect {#types}

Do the free steps first: battery, hand, window ([step by step](./signal.md#antenna-session)). They usually bring more than a new antenna. Then take the smallest one that raises the second **SIGNAL** number by 3 or more.

| Antenna                                                                | How it goes on                                            | Watch out                                                                                     |
| ---------------------------------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| [The supplied rod](/learn/antennas/telescopic)                         | Screw it on finger-tight                                  | It is a long lever on a small socket                                                          |
| [A longer rod](/learn/antennas/types#whip), up to 1 m                  | The same SMA thread                                       | "RP-SMA" Wi-Fi antennas look alike and do not fit                                             |
| [2 to 5 m of wire](/learn/antennas/build-sheets#window-wire)           | Clip it to the rod, far end out of the window             | More noise, or too much signal                                                                |
| [A reel wire](/learn/antennas/reel-wire), 7 m                          | Its clip goes on the rod; there is no 3.5 mm antenna jack | The same, and [static](#safety)                                                               |
| [A small loop](/learn/antennas/build-sheets#broadband-loop) by Neufeld | Straight into the socket: it was designed for this radio  | Turn its deaf side to the noise                                                               |
| [A tuned loop](/learn/antennas/types#tuned-loop) for mediumwave        | By a cable or a pick-up turn                              | Standing the radio beside it does nothing                                                     |
| Anything on a [coaxial cable](#coax)                                   | With a resistor or transformer at the radio               | Not straight into the socket. On FM it is not documented whether the resistor helps: try both |

**Do not connect:**

- a cable that also leads to a **transmitter**: its power can destroy the receiver;
- an **amplifier at the radio's end**. It raises station and noise alike ([why](/learn/antennas/design-rules#amplifiers));
- the rod at the end of an **extension cable**. Half a metre of coax costs more than half of the voltage. Carry the whole radio instead;
- the side of an active antenna's power feed that carries the **supply voltage**;
- the earth contact of a **mains socket**.

## Where the two halves of the antenna are {#ground}

The radio measures the voltage between the antenna and its own metal parts. Those metal parts are the second half of the antenna, the **ground side**. Alone on a wooden table the radio has almost none, and the signal is weak.

![The ATS Mini as a box with a rod on its antenna socket. The rod or a wire on the centre pin is the antenna side. The ground side is the ring of the antenna socket, the case if it is metal, the shell of the USB-C socket and, except on a V4 or V4a, the sleeve of the headphone plug.](./img/antenna-ground.svg)

_Schematic. All points on the ground side are connected inside, so one of them is enough._

- **Your hand is a good ground.** With the aluminium case it is enough to hold the radio. With the plastic case, also touch the ring at the foot of the antenna.
- **A loose wire does the same on a table:** a USB cable whose other end hangs free, or 1 to 5 m of wire clipped to the ring ([counterpoise](/learn/antennas/build-sheets#counterpoise)).
- **A charger or a computer is a bad ground.** It brings its own noise ([the USB cable](./signal.md#usb-cable)).

How much it matters, with numbers: [Give the radio a ground](/learn/antennas/telescopic#ground).

### The headphone cable {#hardware}

It is a ground on some versions and an antenna on others. So try with and without it, and keep what the SNR likes.

| Version                  | Protection against static | Headphone cable                                               |
| ------------------------ | ------------------------- | ------------------------------------------------------------- |
| V1 to V3S                | None                      | Ground only                                                   |
| V4, V4a (to end of 2025) | Diodes                    | FM antenna, always joined to the socket                       |
| V4b (from January 2026)  | Diodes                    | FM antenna, through its own shielded lead; otherwise a ground |

On the V4 and V4a it can also work against the rod, or bring noise from the processor into FM. [Which version do I have?](./troubleshooting.md#revision)

## The socket {#input}

- **SMA, one socket for everything** from longwave to FM. There is no ferrite antenna inside, so mediumwave comes in here as well.
- **High impedance:** about 1 megohm and 25 pF below FM. That suits a rod or a few metres of wire. Antennas made for 50 ohms need a [termination](#coax).
- **More wire is not automatically clearer.** It brings more station and more noise. Peter Neufeld found that beyond about 1 m straight on this input the SNR rarely improves. That fits a noisy room, where a wire helps only if its far end is outside. Outdoors a few metres can still help.
- **No best length.** On a socket like this a rod or a wire has no length that can be calculated as the best one. The case, your hand, cables and the radio's input circuit decide it together ([the calculation](/planner/how-we-calculate#high-impedance)).

## Band by band {#telescopic}

| Band                 | Rod                                          | What else helps                                                |
| -------------------- | -------------------------------------------- | -------------------------------------------------------------- |
| Longwave, mediumwave | Fully out, upright                           | Ground, outdoors, on mediumwave the dark. Indoors mostly noise |
| Shortwave            | Fully out, upright                           | Ground, window, then wire                                      |
| FM                   | Fully out, flat, sideways to the transmitter | Moving the radio by 10 to 30 cm                                |

- **A rod longer than about 60 cm on FM:** start fully out, then try it a section or two shorter and keep the length with the best SNR ([on FM: how far out](/learn/antennas/telescopic#fm-length)).
- **Wire on the higher bands:** the same holds. More length means more signal up to about 10 m on 49 m, but only up to about 4 m on 19 m. Beyond that, compare lengths. The Planner's [antenna section](/planner/using-the-planner#antenna) says it for each station.
- **Push the rod in on purpose** only against overload: a strong station distorts, or turns up where it does not belong. [Lowering the gain](./controls.md#gain-agc) does the same in finer steps.

The supplied rods differ. 70 and 76 cm are reported, and yours may be shorter, so measure it.

## Connect a coaxial cable {#coax}

A cable from an outdoor antenna must end in its own impedance at the radio, 50 or 75 ohms. Otherwise the level swings from frequency to frequency.

| At the radio's end                     | Effect                                                          |
| -------------------------------------- | --------------------------------------------------------------- |
| Step-up transformer                    | Ends the cable properly and raises the voltage. The best choice |
| 50 or 75 ohm resistor across the input | Ends the cable properly                                         |
| 3 dB attenuator                        | Evens out the level, costs 3 dB of station and noise alike      |

1. Use a short, thin adapter cable (RG-174 or RG-316) with an SMA plug, and fix the heavy cable to the table. The socket is only soldered to the board.
2. Join the shield to the ring of the socket, and put a [choke](/learn/antennas/design-rules#feed) into the cable. Its shield is now the radio's ground, with everything connected to it.

A tinySA on a T adapter can show the band [while you listen](/learn/antennas/tinysa#together).

## The pitch wobbles in SSB {#theremin}

In USB and LSB the tone wavers when you touch the antenna or come close to it. An oscillator signal at 3.4 GHz leaks from the receiver chip to the socket, and your hand pulls it off tune. It is worse on the V4 than on the V3S. AM and FM are not affected.

- Keep your hand away from the foot of the rod while you tune.
- Peter Neufeld's cure is a [small adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/) between socket and rod. For the V4 it is one coil: 10 turns of 0.2 mm wire, wound on a 2 mm toothpick.

## Safety {#safety}

::: danger Wires and thunderstorms

- **No wire in or near a thunderstorm.** Take it off, and do not touch it.
- **Stay away from power lines,** also with anything that could fall onto one.
- **Discharge a wire before you connect it:** touch its end to the ring of the antenna socket first. Rain, wind and snow charge a wire without any lightning.
- **Take the wire off after listening.** V1 to V3S have no protection at all, and Neufeld lost a receiver chip that way. The diodes of the V4 do not survive everything.

:::

More: [Antenna safety](/learn/antennas/#safety).

## Sources {#sources}

- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the input, coax), [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) and [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (ground, length, damage by static), [V4XXL](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/) (the V4 versions), [Anti-Theremin adapter](https://peterneufeld.wordpress.com/2025/12/06/anti-theremin-antenna-adapter-for-miniradios/).
- Silicon Labs: [AN383, antenna guidelines for the Si47xx](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf).
- Lengths and their limits: the simulation under [The antenna's size](/planner/how-we-calculate#antenna-size).
