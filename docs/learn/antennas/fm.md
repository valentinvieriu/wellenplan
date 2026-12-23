---
description: What to do when an FM station hisses, sounds harsh or will not go to stereo, in the order that usually helps most.
---

# Better FM reception

An FM station hisses, sounds harsh, or will not go to stereo. These steps work with any radio that has a telescopic rod.

## The short version {#short}

1. **Lay the rod flat, fully out.** Nearly all German FM is sent with a flat wave. Upright costs 10 to 18 dB outdoors. If the rod is longer than about 60 cm, also try it a section shorter.
2. **Turn it side-on to the transmitter.** A rod hears almost nothing off its tip.
3. **Move the radio 10 to 30 cm at a time.** Indoors, a weak spot costs 6 to 26 dB and is only centimetres wide.
4. **Go to the window that faces the transmitter,** two or three metres from chargers, screens and LED lamps.
5. **Switch to mono.** It removes about 20 dB of hiss and costs only the stereo effect.

Change one thing at a time and keep it only if it brings 3 dB or more ([how to compare](./measuring.md#a-b)).

## Flat and side-on {#polarisation}

Open the station in the [Planner](/planner/using-the-planner#drawer) for its bearing, the compass direction to the transmitter. Lay the rod flat and at right angles to it.

A rod picks up only the part of the wave's electric field that runs along it, and the direction of that field is the wave's **polarisation**. In Bavaria it is horizontal on about 97 % of the FM frequencies; the few vertical ones are fill-in transmitters of 0.5 kW or less, mostly in the Allgäu and the Oberland. In all of Germany nearly every transmitter of 10 kW or more is horizontal. DAB+ is vertical, so the habit from a DAB radio is wrong here.

![Three positions of a radio, seen from the transmitter, each under a horizontal arrow for the wave's field. Flat and side-on, the rod lies along the field: full signal. Upright, it stands across the field: 10 to 18 dB less. With its tip at the transmitter you see only a dot: the dead direction.](./img/fm-polarisation.svg)

_Seen from the transmitter: only the length that lies left to right counts._

![A radio with its rod laid flat, seen from above. Two round lobes stand left and right of the rod. A transmitter at the rod's side is marked best. An arrow arriving at the rod's tip is marked almost nothing. Turned 30 degrees from the best position the rod loses 1 dB, turned 60 degrees 6 dB.](./img/fm-pattern.svg)

_Seen from above. Roughly sideways is good enough: it only gets expensive when the tip points almost straight at the transmitter._

**Then give the radio a quarter turn as a check.** If the reading hardly changes, reflections bring the signal in from several sides. The exact spot then matters more than the angle, and even upright may win.

How far out the rod should be, and what your hand and cables do: [the rod on FM](./telescopic.md#fm-length).

## It changes when you move: reflections {#multipath}

Shift the radio in steps of 10 to 30 cm: along the sill, into the room, up and down. Wait a few seconds after each step.

![Chart of the signal level along 3 m of a room. Broad hills up to 5 dB above the direct wave alternate with narrow holes 14 dB below it, 1.5 m apart. An arrow shows that moving 30 cm from the bottom of a hole brings the level back above zero.](./img/fm-multipath.svg)

_One strong reflection at 100 MHz. 0 dB is the direct wave alone. Calculated._

The wave bounces off walls, radiators and the steel in concrete. Where direct and reflected wave arrive in step they add, where they arrive opposed they cancel. From the bottom of a hole like this one, 10 cm bring back about 6 dB and 20 cm about 12 dB. Every frequency has its own pattern, so each station has its own best spot, and people who walk through the room change it.

### Harsh sound on a strong signal {#late-reflections}

A reflection from a hillside or a large building kilometres away arrives late and distorts the sound, worst in stereo and on music. (A station that is only weak sounds clean under its hiss.) Try another side of the building, or point the rod's tip at the reflector. If that fails, switch to mono or take another transmitter.

## Go where the wave gets in {#place}

The last ten metres cost about 20 dB: 10 dB from the roof down to head height, and another 10 dB to get into a house. So try the window, then a higher floor, then outdoors.

![A house in section, with the wave arriving from the left. An antenna on the roof gets the full signal. A radio outdoors at head height gets 10 dB less. Indoors the place at the window that faces the transmitter is the best. A radio in the middle of the room gets 20 dB less, and a charger beside it adds noise.](./img/fm-place.svg)

_Planning figures for an average house._

- **Open the window.** Metal-coated glass and foil-backed insulation can cost tens of dB more.
- **Keep away from electronics.** Three metres instead of one can save about 10 dB of noise.
- **Unplug the USB cable,** and compare the radio in your hand with the radio put down.
- **Try another transmitter.** The Planner lists the same programme on other frequencies. One on a mountain that you can see beats a nearer one behind a hill: a ridge costs about 6 dB if the sight line just grazes it and about 15 dB if it stands 100 m above the line. A 100 m mast reaches about 46 km, one 1,300 m above the plain about 154 km.
- **Still noisy in mono?** Put an [FM dipole](./types.md#fm-dipole) at the window.

## Hiss only in stereo {#threshold}

For speech, switch to mono and be done. For music, every 3 dB you win with the steps above removes 3 dB of hiss.

![Chart of how far the sound stands above the hiss, against the signal at the receiver. The mono line rises with the signal and levels off at 63 dB. The stereo line runs parallel, about 20 dB of signal further to the right. Below about 7 dBµV the mono line breaks off steeply: below the threshold there is only a roar.](./img/fm-threshold.svg)

_Schematic, drawn from the data sheet of a common receiver chip._

Noise in an FM receiver gets stronger with pitch. Mono uses the range up to 15 kHz, the extra signal for stereo sits at 23 to 53 kHz, where the noise is far stronger. Below the **threshold** the sound breaks up into clicks and then a roar, because the receiver starts to follow the noise instead of the station.

## A long wire is not better {#wire}

On FM a 7 m wire is more than two wavelengths long. It hears well in a few narrow directions and badly between them, different for every station. It also collects every strong local station, which invites phantoms. It wins only when it reaches a better place than the radio does.

## Phantom stations: too much signal {#overload}

Near a strong transmitter, stations can appear where none broadcasts. The cure is less antenna:

1. Push the rod in by a few sections. A real station drops a little, a phantom vanishes.
2. Or point the rod's tip at the strong transmitter, or move away from the window that faces it.

![Two bar charts of signal levels on three frequencies. With the rod fully out, two real stations on 88.4 and 91.3 MHz stand at 80 dBµV and a phantom on 94.2 MHz at 30. With 10 dB less antenna the stations stand at 70 and the phantom is gone.](./img/fm-overload.svg)

_10 dB less antenna takes 30 dB from the phantom. Calculated for a common receiver chip._

Two strong stations mix in the receiver's first amplifier and make new signals beside them, at twice one frequency minus the other: here 2 × 91.3 − 88.4 = 94.2 MHz. This is **intermodulation**. One very strong station can also make the radio deaf to weak ones beside it. Indoors on a rod both are uncommon. Expect them in sight of a big transmitter or with a long wire.

## Two stations on one frequency {#capture}

An FM receiver follows the stronger of two stations and suppresses the weaker: the **capture effect**. Point the rod's tip at the one you do not want, or move until yours is clearly stronger. 1.5 dB of difference can be enough to hold your station, but good sound needs 36 dB in mono and 45 dB in stereo.

## Stations from far away {#distant}

Sometimes FM reaches far beyond the horizon and puts a stranger on top of a local station. The Planner cannot forecast it.

- **Tropo.** In settled high-pressure weather a warm layer of air bends FM back down. Stations a few hundred kilometres away slowly grow stronger and stay for hours or days, mostly in summer and autumn.
- **Sporadic E.** Dense patches about 100 km up reflect FM. Stations 800 to 2,200 km away appear suddenly, for minutes to hours, mostly from mid-May to early August.

## At your radio {#at-your-radio}

On the ATS Mini the best meter for all these steps is the stereo percentage: the radio blends towards mono as the signal gets worse.

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/learn-fm.png', alt: 'FM screen on 94.5 MHz with a large clock 09:20, the name ROCKANBY, SIGNAL:37/12 and a small 0% STEREO', do: '94.5 MHz: 0% STEREO', text: 'SIGNAL:37/12. Stereo is sent, but you hear mono.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'FM screen on 101.7 MHz with the name DLF, SIGNAL:58/27 and a large red STEREO', do: '101.7 MHz: full STEREO', text: 'SIGNAL:58/27, a stronger station. Stereo is complete from about 27.' },
  ]"
/>

- **Mono:** set Backlight (menu 12) to 46.
- **A neighbour breaks through:** Bandwidth (menu 5) from AUT to 110 or 84.
- **Phantoms:** in Gain/AGC (menu 6) a lower number is less gain. It does the same as a shorter rod, in finer steps.
- **Headphones:** try with and without. On some versions their cable is part of the FM antenna, as on many pocket radios.

What every percentage means and how to raise it: [stereo on the display](/receivers/ats-mini-berndt/signal#fm-stereo).

## Sources {#sources}

- ITU-R, [Report BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): losses by height and buildings, noise near electronics, crossed polarisation. [Recommendation P.1406](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1406-2-201507-I!!PDF-E.pdf): measured polarisation losses. [Recommendation P.2109](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.2109-2-202308-I!!PDF-E.pdf): loss into buildings.
- ITU-R, [Recommendation BS.412](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.412-9-199812-I!!PDF-E.pdf): 36 and 45 dB between stations on one channel. [Recommendation P.526](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.526-16-202511-I!!PDF-E.pdf): loss behind a ridge.
- Silicon Labs, [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf) and [Si4730/31/34/35 data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the headphone cable as an FM antenna, sensitivity and overload.
- Wikipedia, [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland): polarisation, counted on 1 December 2026.
- David Hershberger, [Elevated HD Power, Part II](https://www.radioworld.com/tech-and-gear/elevated-hd-power-part-ii), Radio World, 2010, and Leonard Feldman, [FM Specifications Revisited](https://gammaelectronics.xyz/audio_04-1978_fm.html), Audio, 1978: 20 to 23 dB between mono and stereo.
- H. Ward Silver, [About FM](https://www.arrl.org/files/file/General%20Class%20License%20Manual/About-FM-Silver-QST.pdf), QST, 2004: the capture effect.
- WWUH, [FM reception tips](http://wwuh.org/00489-fm-reception-tips), and Radio Spectrum Management New Zealand, [What interference sounds like](https://www.rsm.govt.nz/business-individuals/interference/radio-interference/sounds-like): how to tell the problems apart by ear.
- Wikipedia, [Tropospheric propagation](https://en.wikipedia.org/wiki/Tropospheric_propagation) and [Sporadic E propagation](https://en.wikipedia.org/wiki/Sporadic_E_propagation): FM from far away.
