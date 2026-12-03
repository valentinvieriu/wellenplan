# Controlling FM reception

An FM station hisses, or it will not go to full stereo. This page explains what happens between the transmitter and the rod of a portable radio, and which of the few things in your hands will change it. It is for any portable with a rod and a signal reading; the ATS Mini is the example. Nothing here was measured for this site: each number is sourced or calculated, and the text says which.

## In short {#short}

- FM travels in a nearly straight line. A hill in the way costs 6 dB or more, and no trick with the rod wins that back ([The path](#path)).
- From a roof to a table indoors the signal loses about 20 dB in planning figures. Height, the window on the transmitter's side and distance from electronics give part of it back ([Height, walls and windows](#place)).
- In Bavaria nearly every FM transmitter is horizontally polarised, so the rod belongs **flat** and **across** the direction to the transmitter ([Polarisation](#polarisation)).
- Pull the rod out fully. Its length is not a tuning knob on a small portable ([The rod](#antenna)).
- Indoors, reflections make weak spots 1.5 m apart and only centimetres wide. A move of 10 to 30 cm leaves one ([Reflections](#multipath)).
- Below a threshold FM sound collapses, and stereo needs about 20 dB more signal than mono for the same hiss ([Threshold](#threshold)).
- Too much signal makes phantom stations. It is the one case where a shorter rod helps ([Overload](#overload)).
- All levers with their sizes: [one table](#levers). The order to try them in: [a procedure](#procedure).

## The path: nearly a straight line {#path}

**An FM signal reaches you along a nearly straight line, so the first question is whether your radio can "see" the transmitter.**

Above about 30 MHz a wave neither follows the ground nor comes back from the ionosphere ([propagation](/learn/day-night-and-the-sun#propagation)). It travels like light, bent down a little by the air, until the curve of the earth is in the way. The distance to that horizon grows with the square root of the height: `d = 4.12 × (√h1 + √h2)` km, with both antenna heights in metres above the land between them. A town mast of 100 m and a radio at 1.5 m give 46 km. A transmitter that stands 1,300 m above the plain, roughly as the Wendelstein does above the country around Munich, gives 154 km. Raising the radio from 1.5 m to 10 m adds only 8 km: the transmitter's height does the work, which is why the big Bavarian transmitters stand on mountains.

A hill does not cut the signal off as it would cut off light. The wave is 3 m long and bends over an edge (**diffraction**), and the price rises smoothly. A sight line that just grazes a sharp ridge loses about 6 [dB](./measuring.md#decibels). A ridge 30 m above the line, 5 km from you and 50 km from the transmitter, costs about 9 dB; at 100 m above the line, about 15 dB.

![Side view, not to scale. On the left a transmitter on a mountain, in the middle a ridge, on the right three radios at different heights behind it. Radio A stands high: a straight yellow line from the transmitter clears the ridge, "in sight: full signal". Radio B is lower: its line just touches the ridge top, "grazing: about 6 dB less". Radio C is down in the valley: its line bends over the ridge top and continues thinner, "ridge 100 m above the sight line: about 15 dB less". Below, two bars to the same scale: "100 m mast: horizon 46 km" and "1,300 m mountain: horizon 154 km", for a radio at 1.5 m.](./img/fm-path.svg)

_A ridge dims the signal, it does not switch it off. Horizon calculated from `4.12 × (√h1 + √h2)`, ridge loss from the single-ridge approximation of ITU-R P.526 at 100 MHz with the ridge 5 km from the radio and 50 km from the transmitter; not measured._

**What to do.** Look the transmitter up before you touch the rod: the Planner's detail view gives its distance, power and bearing, and the other frequencies of the same programme ([drawer](/planner/using-the-planner#drawer)). A transmitter you can see beats a nearer one behind a hill. A shadowed station shows a low signal reading and a steady hiss everywhere in the room.

**The model's limits.** Smooth earth and one sharp edge. Real hills are round and wooded, so the horizon is an upper bound and the ridge numbers show the size of the effect, not a forecast.

### Height, walls and windows {#place}

**The last ten metres cost as much as a ridge: about 10 dB from the roof down to head height, and about 10 dB more to get into a house.**

Near the ground the wave has to pass houses and trees, and a raised antenna climbs out of them. Broadcast planners take off 10 dB at 100 MHz between a roof antenna at 10 m and a portable at 1.5 m (ITU-R BS.2214; an assumption scaled from 200 MHz). It is no smooth law: the direct wave and the one reflected from the ground form strong and weak layers, so the signal can also fall with height (ITU-R P.1406). Entering a traditional building costs 9 to 10 dB on average, with a wide spread; metallised glazing and foil-backed insulation cost tens of dB (ITU-R P.2109).

Inside, the loss is smallest where the wave passes the least material: at the wall or window that faces the transmitter. That is reasoning; no measured figure for window against room at 100 MHz was found. Coated glass can make a window disappointing, and opening it takes the coating out of the path.

The house also adds noise: at 100 MHz electrical devices, not the receiver, usually set the noise floor ([signal and noise](./index.md#noise)). Indoor measurements quoted by the ITU found about 10 dB more noise at 1 m from electronics than at 3 m (at 200 MHz; take the trend, not the figure).

![On the left, a side view of a house with four numbered positions: 1, an antenna on the roof at 10 m; 2, a radio outdoors at 1.5 m; 3, a radio indoors at the window that faces the transmitter; 4, a radio in the middle of the room next to a red charger. On the right, a level bar for each position on one dB scale. 1: full bar, "0 dB, where coverage is planned". 2: "about 10 dB less". 3: a bar that ends in a hatched part between the levels of 2 and 4, "no figure found, least material in the way". 4: "about 20 dB less", with an arrow to the left, "behind metallised glazing: tens of dB more". Below in red: "noise: about 10 dB more at 1 m than at 3 m".](./img/fm-place.svg)

_Where the signal is lost on the last metres. The steps are ITU planning figures and a model for average buildings, not measurements of any house. Illustration._

**Worked number.** Roof to table: about 20 dB, which is also what stereo needs more than mono ([below](#threshold)). A station that is clean stereo on a roof antenna can be no more than clean mono on your table.

**What to do.** Go to the window on the transmitter's side, to an upper floor, and two or three metres from chargers and screens. In a better place, signal and SNR (signal-to-noise ratio: how far the station stands above the noise) rise together. If you only left a noise source behind, SNR rises alone.

## Polarisation: how the rod lies {#polarisation}

**The rod must lie along the wave's electric field. In Bavaria that means flat, not upright.**

**Polarisation** is the direction of the wave's electric field. A transmitter with horizontal antennas sends a field that lies parallel to the ground. A rod responds only to the part of the field that points along it: that part pushes the electrons along the metal, and a field across the rod has nowhere to push them. Tilt the rod by an angle ψ out of the field's direction and the fraction `cos ψ` is left, a loss of `20 × log10(cos ψ)` dB.

![Graph. Horizontal axis: angle between the rod and the wave's field, 0 to 90 degrees. Vertical axis: loss in dB, 0 to minus 30. A yellow curve starts flat at 0 dB, passes minus 1.2 dB at 30 degrees, minus 3 dB at 45, minus 6 dB at 60, minus 11.7 dB at 75 and drops steeply towards 90 degrees. A grey band between minus 10 and minus 18 dB is labelled "a fully crossed rod in practice, outdoors (ITU figures)". A note on the flat part: "roughly right is enough".](./img/fm-angle.svg)

_Loss against the angle between rod and field. Calculated from `20 × log10(cos ψ)` for a thin rod in a clean wave, not measured; the band marks ITU figures for crossed antennas._

The curve starts flat: 30° off costs 1.2 dB, 45° costs 3 dB, and only the last 15° before "crossed" are expensive. In theory a crossed rod receives nothing. In practice reflections turn part of the wave into the other polarisation. The ITU gives 10 dB in broadcast planning for roof antennas, and measured averages of about 18 dB at 35 MHz and 5 to 8 dB in towns at 900 MHz. Nothing was found for 100 MHz: 10 to 15 dB outdoors is an estimate. Indoors, after several reflections, expect a few dB, sometimes in the other direction (reasoning, no measurement).

**Bavaria.** In the German Wikipedia's list of FM transmitters, 570 of the 590 Bavarian entries are horizontal (97 %; counted on 1 December 2026). The 17 vertical ones all have 0.5 kW or less: fill-in transmitters, mostly in the Allgäu and the Oberland. In all of Germany, 537 of the 538 entries with 10 kW or more are horizontal. Volunteers maintain the list, and no regulator's or broadcaster's source was found; Bayerischer Rundfunk's frequency table states no polarisation. DAB+ is sent vertically, so the habit from a DAB radio is wrong for FM.

### Flat is not enough: broadside {#broadside}

**A flat rod must also lie across the direction to the transmitter. Pointing at it is, in theory, as bad as standing upright.**

The field of a horizontal wave lies flat and at right angles to the direction of travel. A rod that points at the transmitter is flat, yet still across the field. Both rules are one: look at your rod from the transmitter, and only the length you would see lying left to right counts. Turned away from **broadside** (side-on to the transmitter), the rod follows the same curve as above: 30° off costs about 1 dB, and the dead direction off its tip is narrow ([pattern](./telescopic.md#fm-pattern)).

![Three panels, each showing the rod as seen from the transmitter, with the wave's field drawn as a horizontal double arrow, and below it a small view from above with an arrow for the direction to the transmitter. Panel 1, rod flat and side-on: it appears as a long horizontal line along the field, and a green bar of the same length below it reads "this length counts"; "full signal". Panel 2, rod upright: a long vertical line across the field, and the bar has shrunk to a red dot, "no length along the field"; "crossed: 10 to 18 dB less outdoors". Panel 3, rod flat but pointing at the transmitter: it appears as a dot, again with a red dot below it; "end-on: in the rod's dead direction".](./img/fm-polarisation.svg)

_Seen from the transmitter, only the part of the rod that lies along the field counts. Illustration._

**What to do.** Take the bearing from the Planner's detail view and lay the rod flat, at right angles to it. Roughly right is enough. Then turn the radio a quarter turn as a check. If the reading hardly changes, reflections bring the signal in from several sides, and the exact spot matters more than the angle ([reflections](#multipath)).

**The model's limits.** A thin rod in the open. The case, your hand and the room fill the dead directions in.

## The rod itself {#antenna}

**On FM the rod is about as long as a quarter of the wave, so its direction matters. Its length is still not a tuning knob: pull it out fully.**

At 100 MHz a quarter wave is 75 cm. A rod of 50 to 76 cm spans 0.15 to 0.27 of the wave, enough to have good and dead directions. On shortwave the same rod is about a hundredth of the wave and only samples the field at one point ([one rod, two antennas](./telescopic.md#two-antennas)).

A small portable does not use the rod as a matched, tuned quarter-wave antenna. Silicon Labs' antenna guide for the Si47xx receiver chips, the family in the reference radio (AN383), treats the FM rod as a small capacitor that a coil at the chip brings to resonance in the FM band, and says "Maximize whip antenna length". So a 50 cm rod is electrically short and delivers less than a 76 cm one: a few dB as an estimate, no measurement was found. That matters only for weak stations. No source supports better reception from pushing one section in, except against [overload](#overload). Whether the ATS Mini has the coil that AN383 describes is not documented. The full explanation: [the rod's length on FM](./telescopic.md#fm-length).

The other half of the antenna is the radio's case and whatever touches it: a hand, a USB cable, a headphone cable. Each can move the reading up or down, so compare the radio held and put down. Many pocket radios use the headphone cable as their FM antenna (AN383 recommends 1.1 to 1.45 m); for the reference radio see [which radio you have](/receivers/ats-mini-berndt/signal#hardware).

### A long wire on FM {#wire}

A 7 m wire is 2.3 wavelengths long at 98 MHz. A straight wire of that length hears in several narrow lobes with dead directions between them. The strongest lobes point about 30° off its ends, and the pattern differs from station to station (calculated for a straight wire in free space). No measured comparison of wire and rod on FM was found. A wire also brings in every strong local station, which invites [overload](#overload). It can still win by reaching a better place than the radio does. Details: [the reel wire on FM](./reel-wire.md#fm).

## Reflections: why 20 cm matter {#multipath}

**Indoors the signal has fixed strong and weak spots. The weak spots are at least half a wavelength apart but only centimetres wide.**

The wave comes in through the window and bounces off the back wall, a radiator, the steel in a concrete ceiling. The direct and the reflected wave have the same frequency. Where their crests meet they add; where crest meets trough they cancel. Both are steady, so these places do not move: a **standing wave**. For two waves that meet head-on, weak spots repeat every half wavelength: 1.5 m at 100 MHz, 1.4 to 1.7 m across the band. If the waves cross at an angle the spacing is larger, never smaller. With a reflection of relative strength ρ (0 to 1), the level at position d along the room, compared with the direct wave alone, is `10 × log10(1 + ρ² + 2ρ × cos(4π × d / λ))` dB.

![Graph. Horizontal axis: position along the room, 0 to 3 m. Vertical axis: level relative to the direct wave alone, plus 10 to minus 30 dB. Three yellow curves for reflections of strength 0.5, 0.8 and 0.95. All have broad, flat hills of plus 3.5 to plus 6 dB and narrow holes at 0.75 m and 2.25 m, which are 6, 14 and 26 dB deep. The hills are labelled "broad and flat", the holes "narrow and deep". An arrow 30 cm long starts at the bottom of the first hole and ends where the curve is back above 0 dB: "30 cm: out of the hole". A bracket between the holes reads "1.5 m, half a wavelength".](./img/fm-multipath.svg)

_The level along a room with one reflection, at 100 MHz. Calculated from the two-wave formula above for three reflection strengths, not measured._

The hills are broad and flat, the holes narrow and deep. With ρ = 0.8 the hole is 14 dB deep, but the level is more than 10 dB down over only 13 cm of every 1.5 m. From the bottom of that hole, 10 cm bring back about 6 dB, 20 cm about 12 dB, and after 30 cm the level is above that of the direct wave alone. This is the whole mechanism behind "move the radio a little".

**What to do.** Move the radio in steps of 10 to 30 cm, along the sill, into the room, up and down, and give the reading a few seconds after each step. The pattern differs for every frequency, so the best spot for one station is not the best for the next. People walking through the room change it too.

**The model's limits.** A real room has many reflections: the pattern is irregular, but its grain stays about half a wavelength. How strongly ordinary walls reflect at 100 MHz was not found; metal reflects almost fully.

**A second kind of reflection** comes from a hillside or a large building kilometres away and arrives late. It distorts: a harsh, scratchy sound, worst in stereo and on music, with the stereo indicator flickering, where a merely weak station sounds clean under a steady hiss (WWUH; RSM New Zealand). That only the late reflections distort is textbook reasoning, not a quoted source. Against them, try another spot, point the rod's tip at the reflector, or choose another transmitter. Mono eases both.

## The threshold, stereo and capture {#threshold}

**FM does not get worse gradually. It is clean down to a certain signal and collapses below it, and stereo needs about 20 dB more signal than mono for the same hiss.**

An FM receiver reads the wave's frequency, not its strength. While the station is clearly stronger than the noise, the noise can only nudge that frequency a little, and each extra dB of signal gives one dB less hiss. When the noise peaks reach the station's own strength, the receiver follows the noise for moments: clicks, then a roar. This is the **FM threshold**; a US federal glossary puts the audio at about 30 dB above the noise there. The threshold of the chip in the reference radio is not documented.

Stereo pays extra because noise in an FM receiver rises with pitch. The mono signal uses the range up to 15 kHz. The difference signal that turns mono into stereo travels at 23 to 53 kHz, where the noise is far stronger. In theory stereo is 23 dB noisier at the same signal (Hershberger); hi-fi tuners needed "at least 20 dB" more signal (Feldman).

![Schematic graph. Horizontal axis: signal at the receiver input, rising to the right, with marks at 7, 30, 49 and 60 dBµV. Vertical axis: audio signal-to-noise ratio, with marks at 26, 58 and 63 dB. A solid yellow line labelled mono rises one dB per dB from 26 dB at 7 dBµV and flattens at 63 dB; left of 7 dBµV it falls off steeply, labelled "below the threshold: collapse". A dashed yellow line labelled stereo runs parallel, about 20 dB to the right, and flattens at 58 dB. A horizontal arrow between them: "20 to 23 dB more signal for the same hiss". A blue band from 30 to 49 dBµV: "the chip blends from mono to stereo here by default".](./img/fm-threshold.svg)

_Mono and stereo against signal level. A schematic built from datasheet values of the Si473x family, the chip's default blend range and the one-dB-per-dB rule; no measured curve exists for this chip. Illustration._

**Worked number.** On the ideal slope, a signal that gives mono 46 dB gives stereo 26 dB: clean against clearly hissy, from the same rod in the same place.

**What to do.** Every lever on this page that adds 3 dB of signal removes 3 dB of hiss. Mono removes about 20 dB at once and costs only the stereo image. Most radios do part of this themselves by blending towards mono as the signal falls; on the reference radio that is [the stereo percentage](/receivers/ats-mini-berndt/signal#fm-stereo).

**Two stations on one frequency.** An FM receiver follows the stronger one and suppresses the weaker, the **capture effect**; a good tuner needs about 1.5 dB of difference (Silver). Captured is not clean: for good sound, planners want the other station 36 dB down in mono and 45 dB in stereo (ITU-R BS.412). The chip's capture ratio is not in its datasheet. Your lever is the rod's dead direction: point its tip at the station you do not want.

## Too much signal {#overload}

**A radio can get too much signal. Then stations appear where none broadcasts, and less antenna is the cure.**

The first amplifier in a receiver is not perfectly linear. Two strong stations on f1 and f2 mix in it and make new signals on `2 × f1 − f2` and `2 × f2 − f1`, inside the FM band: **intermodulation**. Two programmes from Ismaning near Munich, on 91.3 and 88.4 MHz, give a phantom on 94.2 MHz. Its level grows three times as fast as the stations': `3 × P − 2 × IP3`, where P is the level of each station and IP3 a datasheet figure for the amplifier, typically 105 dBµV (decibels above one microvolt) for the Si473x family.

![Graph. Horizontal axis: level of each of two strong stations at the receiver input, 60 to 95 dBµV. Vertical axis: level in dBµV, 0 to 100. A yellow line "the two stations" rises 1 dB per dB. A red line "the phantom they create" rises 3 dB per dB and passes 0 at 70, 30 at 80 and 60 at 90 dBµV. A grey horizontal line at 20 dBµV: "from here a seek accepts a station by default". An arrow from 80 back to 70 dBµV: "10 dB less antenna: stations minus 10 dB, phantom minus 30 dB".](./img/fm-overload.svg)

_Why less antenna removes a phantom and keeps the stations. Calculated from `3 × P − 2 × IP3` with the datasheet's typical IP3 of 105 dBµV and its automatic gain control switched off, the worst case; not measured._

**Worked number.** Two stations at 80 dBµV each make a phantom at 30 dBµV, as strong as a real station. Take 10 dB off: the stations stand at 70 dBµV, still far more than needed, and the phantom falls to 0 dBµV and is gone. Indoors on a rod such levels are uncommon; outdoors in sight of a big transmitter, or on a long wire, they are realistic (an estimate). One very strong station also makes the radio deaf to weak ones beside it.

**What to do.** Suspect overload when a station sits where nothing is listed, or two programmes are mixed. Test it by reducing the input: a real station's reading falls by what you took away, a phantom falls three times as fast. Then push the rod in by a few sections, point its tip at the strong transmitter, or move away from the window that faces it. This follows from the arithmetic; no source states it outright.

## Distant FM {#distant}

Now and then the band behaves differently, and it helps to recognise it.

- **Tropo** (tropospheric bending). In settled high-pressure weather a warm layer of air bends FM back down. Stations from beyond the horizon, typically a few hundred kilometres away, grow stronger slowly and stay for hours or days, mostly in summer and autumn.
- **Sporadic E.** Dense patches at about 100 km height in the ionosphere sometimes reflect FM. Stations from 800 to 2,200 km away (the figure for sporadic E in general) appear suddenly, strong and fading, for minutes to hours, mostly from mid-May to early August. FM lies near the top of what these patches reflect, so openings are rarer here than on lower frequencies.

Both can put a stranger on top of a local station. Neither can be forecast from the Planner's data.

## The levers {#levers}

| Lever                                                           | What it changes              | How big                                                                                                         | Basis                                  |
| --------------------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| A transmitter in sight instead of one behind a ridge            | The path                     | 6 dB at grazing, 15 dB and more deep in the shadow                                                              | Calculated, idealised ridge            |
| Height                                                          | Houses and trees in the path | About 10 dB between 1.5 m and 10 m; can be negative at single spots                                             | ITU planning assumption                |
| Out of the building, or to the window on the transmitter's side | Material in the path         | About 10 dB on average for a whole building; tens of dB with metallised glazing; no figure for the window alone | ITU model; window: reasoning           |
| Distance from electronics                                       | Noise                        | About 10 dB between 1 m and 3 m                                                                                 | Measured at 200 MHz, quoted by the ITU |
| Rod flat instead of upright                                     | Polarisation                 | 10 to 18 dB outdoors; a few dB indoors, sometimes reversed                                                      | ITU figures; indoors: estimate         |
| Rod side-on instead of end-on                                   | The rod's dead direction     | 1 dB at 30° off, very large within a few degrees of end-on                                                      | Calculated, thin rod in the open       |
| The spot, in steps of 10 to 30 cm                               | Reflections                  | 6 to 26 dB at the bottom of a hole, won back within 30 cm                                                       | Calculated, one reflection             |
| Rod fully out (76 cm against 50 cm)                             | Signal collected             | A few dB                                                                                                        | Estimate, no measurement found         |
| Mono instead of stereo                                          | Hiss                         | 20 to 23 dB                                                                                                     | Theory and tuner tests                 |
| Less antenna, against overload only                             | Phantom stations             | 3 dB of phantom for each dB of signal                                                                           | Calculated from a datasheet value      |

## One station that will not come in {#procedure}

Change one thing at a time, and count only changes of 3 dB or more ([A against B](./measuring.md#a-b)).

1. **Know the target.** In the Planner's detail view, read the transmitter's distance, power, polarisation and bearing, and check whether a stronger transmitter carries the same programme.
2. **Listen and read.** A steady hiss, low signal and low SNR: too little signal, steps 3 to 6. A harsh, scratchy sound on a strong signal: late reflections, steps 3 and 4. A station where none is listed, or two programmes mixed: overload, step 7.
3. **Rod.** Fully out, flat, at right angles to the bearing. Compare with upright and keep the better.
4. **Spot.** Move in steps of 10 to 30 cm in every direction. Wait a few seconds after each.
5. **Place.** The window on the transmitter's side, also opened; higher up; two or three metres from chargers and screens.
6. **The other half.** Hold the radio, then put it down. Unplug the charger cable. Try with and without headphones.
7. **Overload.** Push the rod in by a few sections or point its tip at the strong transmitter. Keep it if the phantom goes and the station stays.
8. **Mono.** If stereo still hisses, switch to mono. If mono is still noisy, the path is the limit: take another transmitter of the same programme, or put an [FM dipole](./types.md#fm-dipole) at the window.

The signal reading is a voltage at the receiver's input, not a field strength: use it to compare, not against published coverage values. On the reference radio the stereo percentage is the finest meter for these steps: [raising it](/receivers/ats-mini-berndt/signal#stereo-raise).

## Sources {#sources}

- ITU-R, [Report BS.2214-4](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf) (2019): the 10 dB between 10 m and 1.5 m, building entry loss, indoor noise near electronics, 10 dB for crossed polarisation in planning.
- ITU-R, [Recommendation P.1406-2](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1406-2-201507-I!!PDF-E.pdf) (2015): measured losses of crossed antennas at 35 and 900 MHz; height gain that can be negative.
- ITU-R, [Recommendation P.2109-2](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.2109-2-202308-I!!PDF-E.pdf) (2023): the building entry model, traditional against thermally efficient buildings. 100 MHz is at the bottom of its range.
- ITU-R, [Recommendation BS.412-9](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.412-9-199812-I!!PDF-E.pdf) (1998): the 36 and 45 dB a station must stand above another on the same channel.
- ITU-R, [Recommendation P.526-16](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.526-16-202511-I!!PDF-E.pdf): the approximation for the loss behind a single sharp ridge. The formula is the standard one; its text was checked through a search summary only, and the numbers were calculated for this page.
- Silicon Labs (Skyworks), [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the FM rod as a capacitive source, "Maximize whip antenna length", the headphone cable's length. [AN332, programming guide](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf): the default blend range of 30 to 49 dBµV and the default seek threshold of 20 dBµV. [Si4730/31/34/35-D60 datasheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): sensitivity, audio signal-to-noise ratios, IP3, blocking. It is the family datasheet; one for the Si4732 itself was not found.
- Wikipedia: [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland), the polarisation count; [Sender Wendelstein](https://de.wikipedia.org/wiki/Sender_Wendelstein), DAB+ sent vertically; [Line-of-sight propagation](https://en.wikipedia.org/wiki/Line-of-sight_propagation), the horizon formula; [Preemphasis improvement](https://en.wikipedia.org/wiki/Preemphasis_improvement), the FM threshold as defined in US Federal Standard 1037C; [FM broadcasting](https://en.wikipedia.org/wiki/FM_broadcasting), noise rising with pitch; [Capture effect](https://en.wikipedia.org/wiki/Capture_effect); [Intermodulation](https://en.wikipedia.org/wiki/Intermodulation); [Random wire antenna](https://en.wikipedia.org/wiki/Random_wire_antenna), the lobes of a long wire; [Tropospheric propagation](https://en.wikipedia.org/wiki/Tropospheric_propagation) and [Sporadic E propagation](https://en.wikipedia.org/wiki/Sporadic_E_propagation), distant FM.
- Bayerischer Rundfunk, [FM frequencies in Upper Bavaria](https://www.br.de/unternehmen/inhalt/technik/ukw-oberbayern100.html): checked for polarisation; it gives none.
- David Hershberger, ["Elevated HD Power, Part II"](https://www.radioworld.com/tech-and-gear/elevated-hd-power-part-ii), Radio World, 2010: the 23 dB between mono and stereo. Leonard Feldman, ["FM Specifications Revisited"](https://gammaelectronics.xyz/audio_04-1978_fm.html), Audio, April 1978: "at least 20 dB" for hi-fi tuners.
- H. Ward Silver, ["About FM"](https://www.arrl.org/files/file/General%20Class%20License%20Manual/About-FM-Silver-QST.pdf), QST, July 2004: the capture ratio.
- WWUH, [FM reception tips](http://wwuh.org/00489-fm-reception-tips), and Radio Spectrum Management New Zealand, [what interference sounds like](https://www.rsm.govt.nz/business-individuals/interference/radio-interference/sounds-like): how a weak signal and reflections sound.
- General antenna theory for the `cos ψ` rule, the standing-wave formula, the intercept formula and the long wire's pattern. All graphs on this page are calculated or schematic. Nothing was measured.
