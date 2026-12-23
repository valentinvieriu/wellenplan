# Better AM reception

For broadcasts on longwave, mediumwave and shortwave, heard on a small portable with a telescopic rod or a few metres of wire. When a station is weak, noisy, fading or distorted, first find out which problem you have. Each has its own cure, and the cure for one makes another worse.

## Which problem do you have? {#four}

![Four small level drawings. Too little signal: the station stands lower than the receiver's own noise. Outside noise: the noise from outside is far above the receiver's own, and the station only just clears it. Fading: the station swings between a high and a low level within seconds. Too much signal: strong stations reach past a limit, and ghosts appear between them.](./img/am-four-problems.svg)

_The same weak station, weak for four different reasons._

| You notice                                                                              | It is probably         | Go to                             |
| --------------------------------------------------------------------------------------- | ---------------------- | --------------------------------- |
| Even hiss that hardly changes when you pull the rod out                                 | Too little signal      | [Too little signal](#weak)        |
| Hiss, buzz or crackle that grows clearly with the antenna                               | Noise from outside     | [Noise from outside](#place)      |
| The station swells and sinks, and distorts in the dips                                  | Fading                 | [Fading](#fading)                 |
| Stations where they do not belong, one programme riding on another, a volume that pumps | Too much signal        | [Too much signal](#overload)      |
| A steady whistle, or a second programme beside yours                                    | A neighbouring station | [Whistle or neighbour](#receiver) |
| Nothing at all                                                                          | Wrong hour or band     | [Nothing there](#time)            |

**The test that separates the first two** takes a minute. Tune to an empty channel next to the station, push the rod in, and pull it out again. If the hiss hardly rises, the radio gets too little signal. If it rises clearly, the outside noise is the limit ([the test in detail](./measuring.md#enough-antenna)).

For every change below, watch the **SNR** (signal-to-noise ratio: how far the station stands above the noise), not the signal strength. Change one thing at a time, and count only 3 [dB](./measuring.md#decibels) or more as real ([how to compare](./measuring.md#a-b)).

## Too little signal {#weak}

Keep each step only if the SNR rises.

1. **Pull the rod out fully**, upright. A 76 cm rod delivers about 6 dB more than a 50 cm one.
2. **Pick the radio up.** If the SNR rises, the radio was missing a ground. Your hand is one.
3. **Give it a ground of its own:** a loose wire of a few metres from the radio's ground side along the floor ([counterpoise](./build-sheets.md#counterpoise)). Outdoors, a lead to a metal stake in the soil does more.
4. **Go higher, to a window, or outdoors.**
5. **Add wire.** A few metres clipped to the rod are plenty ([a reel wire](./reel-wire.md)). Never near a power line, and not when a thunderstorm is near ([safety](./index.md#safety)).

### Why the ground comes first {#ground}

A receiver measures the voltage between the rod and its own ground side. If that side hangs in the air, most of the voltage is lost: by calculation about 8 dB for a small radio alone on a table. A hand or a few metres of loose wire win nearly all of it back.

A lead to real earth does more, because the radio's height above the soil then counts as part of the antenna. From a table 1 m high that is about 11 dB for a 76 cm rod ([how it works](./telescopic.md#ground)).

The ground side brings its own noise with it. A mains earth or a charger cable is a noisy ground: one listener measured 7 dB more noise with the mains earth connected. Do not use the mains earth for this; it is not safe either.

### What more antenna can do {#antenna}

More rod or wire raises the station and the outside noise by the same amount. That helps only while the receiver's own noise is louder than the noise from outside. After that the signal reading climbs and the SNR stays where it is.

An example at 6 MHz, outdoors in a residential street: 7 m of wire delivers 27 dB more signal than a 76 cm rod. The first 8 dB of it improve the SNR. The other 19 dB lift station and noise together, and you hear no difference.

No length is "tuned" for these bands on a radio with a [high-impedance](./telescopic.md#divider) socket. Up to about a fifth of the wave, longer is better: that is 10 m at 6 MHz and 4 m at 15 MHz. Beyond that the best length is not known, so try a shorter one too ([7 m on each band](./reel-wire.md#bands)).

## Noise from outside {#place}

A bigger antenna does not help here. A quieter place does.

1. **Run on battery** and unplug every cable. Noise also arrives along cables, and you cannot walk away from it.
2. **Switch off** chargers, LED lamps and screens, or move away from them ([finding the source](/learn/signal-and-noise#noise-hunt)).
3. **Walk away from the house.** 20 m from the nearest house instead of 10 m is worth 8 to 13 dB, if that house is the main source.
4. **On longwave and mediumwave with a rod, go outdoors** or to an open window.
5. **Narrow the filter** one step ([what it costs](#receiver)).

The station comes from hundreds of kilometres away and the noise from metres away. A few steps change the noise and leave the station as it was ([noise against distance](./index.md#place)).

Walls matter most on the low bands. At 400 kHz a brick house took 31.5 dB and a concrete building 40 dB from the field that a rod picks up. In the same tests the noise of the house was almost gone 5 m outside it. So on longwave and mediumwave, stepping outdoors wins the station and loses the noise at once.

### Which noise is the limit, band by band {#noise}

Outdoors, the rod of a radio held in the hand usually delivers less outside noise than the receiver makes itself. A lead to earth or some wire then still improves the SNR. With 7 m of wire in a residential area, the outside noise is the limit on every band.

![Chart from 1 to 20 MHz of the outside noise that three antennas deliver, compared with the receiver's own noise at 0 dB. A 7 m wire lies 26 to 16 dB above it, where only a quieter place helps. A 76 cm rod with an earth lead falls from 10 dB above to zero. The bare rod lies 1 to 12 dB below, where more antenna helps.](./img/am-noise-budget.svg)

_Outside noise at the receiver's input against the receiver's own noise. Outdoors in a residential area, by day. A model, good to about 10 dB either way._

- **In the country** all lines lie about 5 dB lower, far from any house about 19 dB lower. The quieter the place, the more a bigger antenna is worth.
- **Indoors at a desk** the noise of the house is far above these outdoor values. Even a bare rod then hears mostly outside noise, and more wire in the room gains nothing.
- **At night** distant lightning adds noise on mediumwave and the lower shortwave bands.
- **A 50 cm rod** lies 6 dB below the 76 cm one, a rod on a radio alone on a table about 8 dB lower again.

The model says what to expect. The [test](#four) decides.

## Fading {#fading}

Signal and SNR rise and fall together, and the sound turns harsh in the dips. The station cancels itself on its way to you, so nothing at the antenna can prevent it.

1. **Try another frequency of the same broadcaster.** Different frequencies fade at different moments. The [Planner](/planner/) lists them.
2. **Listen to one sideband** (USB or LSB), if your radio has it. The receiver then supplies its own carrier, and you pick the side that sounds better. Tune exactly.
3. **Judge everything else by the dips**, not the peaks.

A bigger antenna raises peaks and dips alike. Automatic gain control evens out the volume but raises the noise in the dip. A narrower filter lowers the noise in the dip and cannot bring the station back. If the radio goes quiet in a deep dip, that may be its soft mute, which is a [setting](/receivers/ats-mini-berndt/signal#settings).

![Two moments of fading. Left: the notch lies beside the station, carrier and sidebands arrive, and a test tone sounds as a clean wave. Right: the notch sits on the carrier, the carrier is lost while the sidebands remain, and the tone turns into harsh humps.](./img/am-selective-fading.svg)

_The curve is what the two paths together let through. When its notch takes the carrier, the sound breaks. Calculated for a delay of 0.1 ms and one test tone._

A shortwave signal usually arrives over two or more paths of different length. At some frequencies they add, at others they cancel. The result is a row of notches: 30 km of extra path puts one every 10 kHz. As the ionosphere moves, the notches drift through the station.

An AM signal is a [carrier with two sidebands](/learn/radio-basics#modes). The receiver follows the outline of their sum, and that outline is a copy of the sound only while the carrier is the strongest part. When a notch takes the carrier alone (**selective fading**), the outline folds over and the sound turns harsh.

On shortwave such a dip lasts from a fraction of a second to a few seconds. On mediumwave at night it is slow, about ten fades an hour. Dips of 20 dB and more are normal.

## Too much signal {#overload}

A receiver has a ceiling as well as a floor. The usual sign: you connect a bigger antenna, the signal reading goes up and the SNR goes **down**.

1. **Lower the gain** a few steps, or shorten the antenna.
2. **The SNR comes back:** it was overload. Stay with less gain, a shorter rod or fewer metres of wire.
3. **The SNR stays where it is:** it was not overload. The wire brought noise in. Lead it away from the house, or take it off.

Less antenna costs almost nothing here. When the outside noise stands 20 dB above the receiver's own, giving away 10 dB costs 0.4 dB of SNR.

In a small receiver the first amplifier gets every station from longwave to 30 MHz at once. The filter that selects yours comes after it. When the total is too large, the strong stations mix and make new signals: ghosts, a mediumwave programme in the middle of shortwave, extra hiss. That is why a station on a band you are not listening to can cause it, and why a narrower filter does not cure it.

A rod alone rarely does this. The reported cases come from amplifiers and outdoor antennas. With 7 m of wire it depends on the transmitters near you ([overload with a reel wire](./reel-wire.md#overload)).

## A whistle or a neighbour: the filter {#receiver}

Two stations on neighbouring channels make a steady whistle, or you hear the neighbour's sound beside your station.

1. **Narrow the filter** step by step until the whistle or the neighbour is gone.
2. **Listen to the sideband** on the far side of the neighbour, if your radio has USB and LSB.
3. **If the whistle stays with the rod pushed in,** the radio makes it itself. Take another frequency of the broadcaster.

A narrower filter also lowers the noise. Half the width removes 3 dB of noise and half of the treble, so 6 kHz to 3 kHz is worth 3 dB and 6 kHz to 2 kHz nearly 5 dB. Speech stays clear while tones up to about 3 kHz pass, which is what a telephone carries. Below that it turns dull, then hard to follow. More about the filter: [bandwidth](/learn/radio-basics#bandwidth).

## Nothing there: the hour and the band {#time}

The largest lever is not on the radio. The same broadcaster can be absent at noon and strong after dark, or weak on one band and clear on another in the same hour. No antenna brings in a station that does not arrive.

Check the hour and the frequency in the [Planner](/planner/), and tune exactly. Why the bands change with the day: [Day, night and the sun](/learn/day-night-and-the-sun).

If a station stays weak at the quietest place with a good ground, the limit is in the air. In a residential street the median noise on mediumwave is about as strong as a station of 5.5 µV/m. A station that arrives no stronger than that is lost there with any rod or wire.

## Band by band {#bands}

- **Longwave** is steady. The ground wave carries for hundreds of kilometres by day and by night. With a rod, listen outdoors or at an open window.
- **Mediumwave by day** brings only stations within about a hundred to a few hundred kilometres. They are steady, which makes them good [test signals](./measuring.md#test-signals).
- **Mediumwave after dark** brings stations from all over Europe, with lightning noise from far away. Fading is strongest where a station's ground wave and sky wave arrive about equally strong.
- **Shortwave** depends on the hour and the band more than on any antenna. Outdoors with a bare rod, start with the ground.

**Why mediumwave is weak on a rod.** Man-made noise is highest here, and indoors the walls take most of the field a rod can pick up. Most portables therefore use a **ferrite rod** on longwave and mediumwave, a coil on a magnetic core inside the case. It senses the magnetic field, which passes walls with little loss. It needs no ground, and you can turn its deaf side towards a noise source.

Check which kind you have before you add wire:

- **With a ferrite rod,** the telescopic rod and the antenna socket usually serve only shortwave and FM. Turn the whole radio instead.
- **Without one,** as on the [ATS Mini](/receivers/ats-mini-berndt/antennas#input), all bands come in through the one socket. Go outdoors, add a ground, then wire. The next step up is a [tuned loop](./types.md#tuned-loop).

The same steps with the ATS Mini's display and menus: [one antenna session](/receivers/ats-mini-berndt/signal#antenna-session).

## Sources {#sources}

- ITU-R, [Recommendation P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372/en): the outside noise in the model.
- Silicon Labs, [Si4730/31/34/35 data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the receiver's own noise and its wide-open shortwave input.
- ITU-R handbooks, [The ionosphere and its effects on radiowave propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-32-1998-PDF-E.pdf) and [Ground wave propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-59-2014-PDF-E.pdf): fading, and the magnetic field in buildings.
- K. Fockens, R. Vogt-Ardatjew, F. Leferink, [Propagation Measurements and Analysis on MF and HF Bands in Urban Areas in The Netherlands](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf), 2022: noise against distance from houses.
- Roelof Bakker, PA0RDT, [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf): wall loss at 400 kHz, noise around a house, the mains earth.
- Pieter-Tjerk de Boer, PA3FWM, [Selective fading](https://www.pa3fwm.nl/technotes/tn19b.html) and [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html).
- Günter Fred Mandel, DL4ZAO, [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf), 2023: height and ground of a short rod.
- Peter Neufeld, [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/): the input of the ATS Mini and overload with an external antenna.
