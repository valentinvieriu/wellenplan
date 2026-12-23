---
description: What to do when a longwave, mediumwave or shortwave station is weak, noisy, fading or distorted.
---

# Better AM reception

For broadcasts on longwave, mediumwave and shortwave, heard with a rod or a few metres of wire. A station can be weak for four reasons, and the cure for one makes another worse.

## The short version {#short}

1. **Check the hour and the band first.** No antenna brings in a station that does not arrive.
2. **Find the quietest place, on battery.** The noise comes from metres away, so a few steps change it and leave the station as it was.
3. **Rod fully out and upright, radio in your hand.** The hand is the missing half of the antenna and wins about 8 dB, by calculation.
4. **Narrow the filter one step.** Half the width is 3 dB less noise.
5. **Add wire last,** and only if the radio hears too little outside noise.

After each step watch the SNR, not the signal strength, and count only 3 dB or more ([how to compare](./measuring.md#a-b)).

## Which problem do you have? {#four}

![Four small level drawings. Too little signal: the station stands lower than the receiver's own noise. Outside noise: the noise from outside is far above the receiver's own, and the station only just clears it. Fading: the station swings between a high and a low level within seconds. Too much signal: strong stations reach past a limit, and ghosts appear between them.](./img/am-four-problems.svg)

| You notice                                                                              | It is probably                                                   |
| --------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Hiss, buzz or crackle that grows clearly when you pull the rod out                      | [Noise from outside](#place)                                     |
| Even hiss that hardly changes with the rod                                              | [Too little signal](#weak)                                       |
| The station swells and sinks, and distorts in the dips                                  | [Fading](#fading)                                                |
| A steady whistle, or a second programme beside yours                                    | [A neighbouring station](#receiver)                              |
| Stations where they do not belong, one programme riding on another, a volume that pumps | [Too much signal](#overload)                                     |
| Nothing at all                                                                          | [The wrong hour or band](/learn/finding-a-station#nothing-there) |

To tell the first two apart, do the one-minute test in [is more antenna worth it?](./index.md#enough)

## Noise from outside {#place}

A bigger antenna does not help here. A quieter place does.

1. **Run on battery** and unplug every cable. Noise also arrives along cables, and you cannot walk away from it.
2. **Switch off** chargers, LED lamps and screens, or move away from them ([find the source](/learn/signal-and-noise#noise-hunt)).
3. **Get away from the house,** or at least to the window. If the house is the main source, there is 8 to 13 dB less of its noise at 20 m than at 10 m.
4. **On longwave and mediumwave, step outdoors.** Walls take most of the station there: at 400 kHz one brick house took 31.5 dB from a rod's signal, one concrete building 40 dB. In one test the noise of the house was almost gone 5 m outside it.

If a station stays weak at the quietest place, the limit is in the air. In a residential street the median noise on mediumwave is about as strong as a station of 5.5 µV/m. Anything weaker is lost there with any rod or wire.

### Which noise is the limit, band by band {#noise}

![Chart from 1 to 20 MHz of the outside noise that three antennas deliver, compared with the receiver's own noise at 0 dB. A 7 m wire lies 26 to 16 dB above it, where only a quieter place helps. A 76 cm rod with an earth lead falls from 10 dB above to zero. The bare rod lies 1 to 12 dB below, where more antenna helps.](./img/am-noise-budget.svg)

_Outdoors in a residential area, by day. A model, good to about 10 dB either way._

Outdoors, a rod usually delivers less outside noise than the receiver makes itself, so a lead to earth or some wire still improves the SNR. With 7 m of wire the outside noise is the limit on every band.

- **In the country** all lines lie about 5 dB lower, far from any house about 19 dB. The quieter the place, the more a bigger antenna is worth.
- **Indoors at a desk** the noise of the house is far above these values, and more wire in the room gains nothing.
- **At night** distant lightning adds noise on mediumwave and the lower shortwave bands.
- **A 50 cm rod** lies 6 dB below the 76 cm one. On a radio alone on a table it is about 8 dB lower again.

## Too little signal {#weak}

1. **Pick the radio up.** If the SNR rises, the radio was missing a ground.
2. **Give it a ground of its own:** a few metres of loose wire along the floor. Outdoors a lead to a metal stake does more, about 11 dB from a table 1 m high ([why](./telescopic.md#height)).
3. **Go to a window, higher up, or outdoors.**
4. **Add wire.** A few metres clipped to the rod are plenty: [a reel wire](./reel-wire.md). Never near a power line or a thunderstorm ([safety](./index.md#safety)).

## Fading {#fading}

Both numbers rise and fall together, and the sound turns harsh in the dips. The station cancels itself on its way to you, so no antenna prevents it.

1. **Try another frequency of the same broadcaster.** Different frequencies fade at different moments. The [Planner](/planner/) lists them.
2. **Listen to one sideband,** USB or LSB. The receiver then supplies its own carrier, and you pick the side that sounds better. Tune exactly.
3. **Judge everything else by the dips,** not the peaks.

![Two moments of fading. Left: the notch lies beside the station, carrier and sidebands arrive, and a test tone sounds as a clean wave. Right: the notch sits on the carrier, the carrier is lost while the sidebands remain, and the tone turns into harsh humps.](./img/am-selective-fading.svg)

_The curve is what two paths together let through. Calculated for a delay of 0.1 ms and one test tone._

Two paths of different length add at some frequencies and cancel at others: 30 km of extra path puts a notch every 10 kHz. As the ionosphere moves, the notches drift through the station. When one takes the carrier but leaves the [sidebands](/learn/modes-and-filters#modes), the sound turns harsh: **selective fading**. The receiver follows the outline of both together, which is a copy of the sound only while the carrier is the strongest part.

Dips of 20 dB and more are normal. On shortwave they last from a fraction of a second to a few seconds. On mediumwave at night they are slow, about ten an hour, and deepest where a station's ground wave and sky wave arrive about equally strong. Automatic gain control evens out the volume but raises the noise in the dip.

## A whistle or a neighbour {#receiver}

1. **Narrow the filter** step by step until the whistle or the neighbour is gone.
2. **Listen to the sideband** on the far side of the neighbour.
3. **If the whistle stays with the rod pushed in,** the radio makes it itself. Take another frequency of the broadcaster.

A narrower filter also lowers the noise: 6 kHz to 3 kHz is worth 3 dB, 6 kHz to 2 kHz nearly 5 dB. The price is treble. Speech stays clear while tones up to about 3 kHz pass, as on a telephone.

## Too much signal {#overload}

The usual sign: you connect a bigger antenna, the signal reading goes up and the SNR goes **down**.

Lower the gain a few steps, or shorten the antenna:

- **The SNR comes back:** it was overload. Stay with less gain or less antenna.
- **The SNR stays where it is:** the wire brought noise in. Lead it away from the house, or take it off.

Less antenna costs almost nothing here. When the outside noise stands 20 dB above the receiver's own, giving away 10 dB costs 0.4 dB of SNR.

In a small receiver the first amplifier gets every station from longwave to 30 MHz at once, and the filter that selects yours comes after it. When the total is too large, the strong stations mix and make new signals: ghosts, a mediumwave programme in the middle of shortwave, extra hiss. A narrower filter does not cure it. A rod alone rarely does this; the reported cases come from amplifiers and outdoor antennas.

## Longwave and mediumwave: look for a ferrite rod {#bands}

Man-made noise is highest on these bands, and walls take most of the field a rod can pick up. Most portables therefore have a **ferrite rod**, a coil on a magnetic core inside the case. It senses the magnetic field, which passes walls with little loss, and it needs no ground.

- **With a ferrite rod,** the telescopic rod and the antenna socket usually serve only shortwave and FM. Turn the whole radio, so that its deaf side points at the noise.
- **Without one,** as on the ATS Mini, all bands come in through the one socket. Go outdoors, add a ground, then wire. The next step up is a [tuned loop](./types.md#tuned-loop).

## At your radio {#at-your-radio}

When both numbers after SIGNAL swing together, that is fading: try another frequency or one sideband. These two settings are for the other problems:

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-bandwidth.png', alt: 'Bandwidth list on 17490 kHz: 2.0, 2.5, 3.0, 4.0, 6.0, with 3.0 highlighted', do: 'Bandwidth (menu 5)', text: '2.5 or 3.0 against noise or a neighbour, 4.0 for a clean station, 6.0 for a strong one with music.' },
    { src: '/receivers/ats-mini-berndt/screens/learn-agc.png', alt: 'Gain/AGC on 17490 kHz with a large 30', do: 'Gain/AGC (menu 6)', text: 'A number is a fixed gain, and lower is less. Use it only against overload. AGC On is the normal setting.' },
  ]"
/>

- **One sideband:** Mode (menu 3), USB or LSB. The SNR stays at 00 there, so go by ear.
- **The radio goes quiet in a deep dip:** that may be SoftMute (menu 7). A low number keeps weak stations louder, together with their noise.

The same steps as one session with the plot: [make it better](/receivers/ats-mini-berndt/signal#antenna-session).

## Sources {#sources}

- ITU-R, [Recommendation P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372/en): the outside noise in the model.
- Silicon Labs, [Si4730/31/34/35 data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the receiver's own noise and its wide-open shortwave input.
- ITU-R handbooks, [The ionosphere and its effects on radiowave propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-32-1998-PDF-E.pdf) and [Ground wave propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-59-2014-PDF-E.pdf): fading, and the magnetic field in buildings.
- Roelof Bakker, PA0RDT, [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf): walls, and the noise around a house.
- K. Fockens and others, University of Twente: [Propagation measurements in urban areas](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf) (noise against distance).
- Pieter-Tjerk de Boer, PA3FWM, [Selective fading](https://www.pa3fwm.nl/technotes/tn19b.html).
- Peter Neufeld, [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/): the input of the ATS Mini and overload with an external antenna.
