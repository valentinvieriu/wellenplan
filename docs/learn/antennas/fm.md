# Better FM reception

An FM station hisses, sounds harsh, or will not go to stereo. Find out which problem you have, then try the steps for it in the order given. They work with any portable that has a telescopic rod and shows a signal strength.

Start with the three moves that fix most stations: pull the rod out and lay it **flat**, turn it **side-on** to the transmitter, and shift the radio by **10 to 30 cm** at a time.

## Which problem do you have? {#problem}

| You notice                                                          | It is probably                         | Go to                                  |
| ------------------------------------------------------------------- | -------------------------------------- | -------------------------------------- |
| A steady hiss, in mono too. The signal reading is low.              | Too little signal                      | [A steady hiss](#weak)                 |
| A hiss that goes when you switch to mono                            | Stereo needs more signal than you have | [Hiss only in stereo](#threshold)      |
| Good and bad change within centimetres, or when somebody walks past | Reflections in the room                | [It changes when you move](#multipath) |
| Harsh, scratchy sound on a strong signal. The stereo sign flickers. | A late reflection from a hill or tower | [Harsh sound](#late-reflections)       |
| A station where none is listed, or two programmes mixed             | Too much signal                        | [Phantom stations](#overload)          |
| Another programme breaks in on the same frequency                   | Two transmitters on one channel        | [Two on one frequency](#capture)       |
| A buzz or crackle that stops when you switch a device off           | Noise from electronics                 | [Go where the wave gets in](#place)    |
| Unknown stations, strong for minutes or days, then gone             | Unusual weather or ionosphere          | [Stations from far away](#distant)     |

## A steady hiss: too little signal {#weak}

Change one thing at a time, and count only changes of 3 [dB](./measuring.md#decibels) or more ([how to compare](./measuring.md#a-b)).

1. **Check the transmitter.** Open the station in the [Planner](/planner/using-the-planner#drawer). It shows distance, power, polarisation and bearing (the compass direction to the transmitter), and the same programme on other frequencies. If a stronger or nearer transmitter carries it, tune to that one.
2. **Pull the rod out fully** and lay it flat, side-on to the bearing. Outdoors, flat instead of upright is worth 10 to 18 dB.
3. **Move the radio** in steps of 10 to 30 cm: along the sill, into the room, up and down. Wait a few seconds after each step. A weak spot costs 6 to 26 dB.
4. **Go to the window** on the transmitter's side, and open it. Then try a higher floor, or outdoors, which is worth about 10 dB over a room.
5. **Keep two or three metres away** from chargers, screens and LED lamps.
6. **Try the other half of the antenna.** Hold the radio, then put it down. Unplug the charger cable. Try with and without headphones.
7. **Switch to mono.** It removes about 20 dB of hiss and costs only the stereo effect.
8. **Still noisy in mono?** The path is the limit. Put an [FM dipole](./types.md#fm-dipole) at the window.

### Flat, not upright {#polarisation}

**The rod must lie along the wave's electric field. In Bavaria that means flat.**

The direction of that field is the wave's **polarisation**. A rod picks up only the part of the field that runs along it.

About 97 % of the Bavarian FM frequencies in the German Wikipedia's list are sent horizontally. The few vertical ones are small fill-in transmitters of 0.5 kW or less, mostly in the Allgäu and the Oberland. In all of Germany nearly every transmitter of 10 kW or more is horizontal. DAB+ is sent vertically, so the habit from a DAB radio is wrong for FM.

![Three positions of a radio, seen from the transmitter, each under a horizontal arrow for the wave's field. Flat and side-on, the rod lies along the field: full signal. Upright, it stands across the field: 10 to 18 dB less. With its tip at the transmitter you see only a dot: the dead direction.](./img/fm-polarisation.svg)

_Look at your rod from the transmitter: only the length you see lying left to right counts. 10 to 18 dB is for outdoors._

Roughly right is enough. A rod 30° off loses about 1 dB and one 45° off loses 3 dB. Only the last 15° before "crossed" are expensive.

### Side-on, not pointing {#broadside}

A flat rod that points at the transmitter is deaf in that direction, because the field runs across it. Take the bearing from the Planner and lay the rod at right angles to it, **broadside** to the transmitter ([the rod's pattern](./telescopic.md#fm-pattern)).

Then give the radio a quarter turn as a check. If the reading hardly changes, reflections bring the signal in from several sides. In that case the exact spot matters more than the angle, and upright may even win. Keep what reads best.

### Go where the wave gets in {#place}

**The last ten metres cost about 20 dB: 10 dB from the roof down to head height, and another 10 dB to get into a house.**

![A house in section, with the wave arriving from the left. An antenna on the roof gets the full signal. A radio outdoors at head height gets 10 dB less. Indoors the place at the window that faces the transmitter is the best. A radio in the middle of the room gets 20 dB less, and a charger beside it adds noise.](./img/fm-place.svg)

_Planning figures for an average house. Behind metal-coated glass or foil-backed insulation the loss can be tens of dB more._

- **Coated windows** can make a window seat disappointing. Opening the window takes the coating out of the path.
- **Height** helps because the wave no longer has to pass houses and trees. Single spots can still be worse than lower ones.
- **Electronics** add noise at 100 MHz. Three metres away instead of one can be worth about 10 dB. How to find the culprit: [finding a household source](/learn/signal-and-noise#noise-hunt).

### The rod's length, and what touches the radio {#antenna}

On FM a longer rod is better up to about a fifth of the wave, which is about 60 cm. Past that the best length depends on the radio's input circuit and on what touches its case, so it cannot be calculated. Start fully out. If your rod is longer than 60 cm, also try it a section or two shorter, down to about 60 cm, and keep the length with the best SNR, the signal-to-noise ratio ([more on length](./telescopic.md#fm-length)).

The other half of the antenna is the radio's case with your hand, a USB cable or a headphone cable. Each can move the reading up or down. Many pocket radios even use the headphone cable as their FM antenna.

### A long wire is not better {#wire}

A 7 m wire is more than two wavelengths long on FM. It hears well in a few narrow directions and badly between them, and the directions differ from station to station. It also collects every strong local station, which invites [phantoms](#overload). It wins only when it reaches a better place than the radio does ([the reel wire on FM](./reel-wire.md#fm)).

### Hills and distance {#path}

FM travels in a nearly straight line, so a hill in the way costs signal that no position of the rod wins back. If the sight line just grazes a ridge you lose about 6 dB. If the ridge stands 100 m above the line, you lose about 15 dB.

How far a transmitter reaches depends mostly on its own height: about 46 km for a 100 m mast, about 154 km for one 1,300 m above the plain. So a transmitter on a mountain that you can see beats a nearer one behind a hill.

## Hiss only in stereo {#threshold}

**Stereo needs about 20 dB more signal than mono for the same hiss.** If the programme is speech, switch to mono and be done. For music, every 3 dB you win with the [steps above](#weak) removes 3 dB of hiss.

![Chart of how far the sound stands above the hiss, against the signal at the receiver. The mono line rises with the signal and levels off at 63 dB. The stereo line runs parallel, about 20 dB of signal further to the right. Below about 7 dBµV the mono line breaks off steeply: below the threshold there is only a roar.](./img/fm-threshold.svg)

_The same signal that is clean in mono hisses in stereo. Schematic, drawn from the data sheet of a common receiver chip._

Noise in an FM receiver gets stronger with pitch. The mono sound uses the range up to 15 kHz. The extra signal that makes stereo sits at 23 to 53 kHz, where the noise is far stronger. Most radios fade towards mono by themselves as the signal falls. The ATS Mini shows how far, as [the stereo percentage](/receivers/ats-mini-berndt/signal#fm-stereo): the finest meter for all these steps.

FM also has a **threshold**. Above it, a weaker signal only means more hiss. Below it the sound breaks up into clicks and then a roar, because the receiver starts to follow the noise instead of the station.

## It changes when you move: reflections {#multipath}

**Indoors, weak spots are only centimetres wide. Move the radio 10 to 30 cm and you are out.**

![Chart of the signal level along 3 m of a room. Broad hills up to 5 dB above the direct wave alternate with narrow holes 14 dB below it, 1.5 m apart. An arrow shows that moving 30 cm from the bottom of a hole brings the level back above zero.](./img/fm-multipath.svg)

_Signal along a room with one strong reflection, at 100 MHz. 0 dB is the direct wave alone. Calculated._

The wave comes in through the window and bounces off walls, radiators and the steel in concrete. Where the direct and the reflected wave arrive in step they add. Where they arrive opposed they cancel. These places stand still, at least half a wavelength apart: about 1.5 m on FM.

- From the bottom of a hole like the one in the chart, 10 cm bring back about 6 dB, 20 cm about 12 dB.
- The pattern is different for every frequency, so the best spot for one station is not the best for the next.
- People who walk through the room change the pattern.

### Harsh sound on a strong signal {#late-reflections}

A reflection from a hillside or a large building kilometres away arrives late. It distorts the sound: harsh and scratchy, worst in stereo and on music. A station that is only weak sounds clean under its hiss.

1. Try another spot, and another side of the building.
2. Turn the rod until its tip points at the reflector: that is its dead direction.
3. Switch to mono.
4. Take another transmitter of the same programme.

## Phantom stations: too much signal {#overload}

**Near a strong transmitter, stations can appear where none broadcasts. The cure is less antenna.**

- Push the rod in by a few sections. A real station drops a little, a phantom vanishes.
- Or point the rod's tip at the strong transmitter.
- Or move away from the window that faces it.

Keep the change if the phantom goes and your station stays.

![Two bar charts of signal levels on three frequencies. With the rod fully out, two real stations on 88.4 and 91.3 MHz stand at 80 dBµV and a phantom on 94.2 MHz at 30. With 10 dB less antenna the stations stand at 70 and the phantom is gone.](./img/fm-overload.svg)

_10 dB less antenna takes 10 dB from the stations and 30 dB from the phantom. Calculated for a common receiver chip._

Two strong stations mix in the receiver's first amplifier and make new signals beside them, at `2 × f1 − f2` and `2 × f2 − f1`. This is **intermodulation**. In the example, 91.3 and 88.4 MHz give a phantom on 94.2 MHz. It falls three times as fast as the stations that make it. One very strong station can also make the radio deaf to weak ones beside it.

Indoors on a rod this is uncommon. Expect it in sight of a big transmitter or with a long wire.

## Two stations on one frequency {#capture}

An FM receiver follows the stronger of two stations and suppresses the weaker: the **capture effect**. If they are nearly equal, they take turns. Point the rod's tip at the station you do not want, or move until yours is clearly stronger. 1.5 dB of difference can be enough to hold your station. Good sound needs far more: 36 dB in mono, 45 dB in stereo.

## Stations from far away {#distant}

Sometimes FM reaches far beyond the horizon and puts a stranger on top of a local station. The Planner cannot forecast it.

- **Tropo.** In settled high-pressure weather a warm layer of air bends FM back down. Stations a few hundred kilometres away grow stronger slowly and stay for hours or days, mostly in summer and autumn.
- **Sporadic E.** Dense patches about 100 km up reflect FM. Stations 800 to 2,200 km away appear suddenly, strong and fading, for minutes to hours, mostly from mid-May to early August.

## Sources {#sources}

- ITU-R, [Report BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): losses by height and buildings, noise near electronics, crossed polarisation. [Recommendation P.1406](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1406-2-201507-I!!PDF-E.pdf): measured polarisation losses. [Recommendation P.2109](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.2109-2-202308-I!!PDF-E.pdf): loss into buildings.
- ITU-R, [Recommendation BS.412](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.412-9-199812-I!!PDF-E.pdf): 36 and 45 dB between stations on one channel. [Recommendation P.526](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.526-16-202511-I!!PDF-E.pdf): loss behind a ridge.
- Silicon Labs, [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf) and [Si4730/31/34/35 data sheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the rod and the headphone cable as FM antennas, sensitivity and overload.
- Wikipedia, [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland): polarisation, counted on 1 December 2026.
- David Hershberger, [Elevated HD Power, Part II](https://www.radioworld.com/tech-and-gear/elevated-hd-power-part-ii), Radio World, 2010, and Leonard Feldman, [FM Specifications Revisited](https://gammaelectronics.xyz/audio_04-1978_fm.html), Audio, 1978: 20 to 23 dB between mono and stereo.
- H. Ward Silver, [About FM](https://www.arrl.org/files/file/General%20Class%20License%20Manual/About-FM-Silver-QST.pdf), QST, 2004: the capture effect.
- WWUH, [FM reception tips](http://wwuh.org/00489-fm-reception-tips), and Radio Spectrum Management New Zealand, [What interference sounds like](https://www.rsm.govt.nz/business-individuals/interference/radio-interference/sounds-like): how to tell the problems apart by ear.
- Wikipedia, [Tropospheric propagation](https://en.wikipedia.org/wiki/Tropospheric_propagation) and [Sporadic E propagation](https://en.wikipedia.org/wiki/Sporadic_E_propagation): FM from far away.
