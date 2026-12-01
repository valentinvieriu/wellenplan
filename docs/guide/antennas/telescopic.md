# The telescopic antenna

The rod that comes with a portable radio is the antenna you will use most. This page explains what it is electrically on each band, so that you can predict what a change will do: a longer or shorter rod, a hand on the case, a table, more height, flat or upright.

It applies to any portable with a rod on a high-impedance input. The ATS Mini is the worked example. Its rod is 70 or 76 cm long depending on the seller and may be shorter ([the supplied antenna](/receivers/ats-mini-berndt/antennas#telescopic)), so the examples use 50 and 76 cm. Nothing was measured for this site: numbers are calculated from the formula shown or quoted from a named source.

## In short {#short}

- **One rod, two antennas.** From longwave to shortwave the rod is far shorter than the wave: a probe for the electric field. On FM it is about a quarter wave long and has a direction ([two antennas](#two-antennas)).
- **The probe delivers field strength times half its length.** Efficiency and resonance do not matter for listening ([the probe](#probe)).
- **Only a share arrives:** 21 % from a 50 cm rod and 26 % from a 76 cm rod on a 25 pF input, at every frequency. A cable in between ruins it ([the divider](#divider)).
- **The ground side is a third capacitor.** By a simplified model a radio alone on a table is about 8 dB ([decibels](./measuring.md#decibels)) below one held in the hand ([the ground](#ground)).
- **Height counts only with a ground that reaches down.** Then twice the height is about 6 dB. A floating radio gains nothing by this rule ([height](#height)).
- **On FM, pull the rod out fully.** A small radio does not tune the rod by its length. A 50 cm rod gives about 5 dB less than a 76 cm one (calculated), which matters only for weak stations ([length on FM](#fm-length)).
- **On FM the rod hears sideways.** Flat and sideways to a horizontal transmitter is best, the tip towards it worst ([pattern on FM](#fm-pattern)).
- **Every lever with its size** is in one table ([levers](#levers)).
- **The noise test decides whether the rod is enough.** Outdoors in a quiet place a bare rod often is not; indoors the local noise is the limit ([enough](#enough)).

## One rod, two antennas {#two-antennas}

What a rod does depends on its length counted in wavelengths, and between longwave and FM that number changes by a factor of 500.

The wavelength in metres is `300 / frequency in MHz` ([Radio basics](/guide/radio-basics#frequency)). A conductor about a quarter of a wave long is **resonant**: the charge that the wave pushes back and forth along it reaches the ends in step with the wave, so the movement builds up. Such an antenna is tuned, and it prefers some directions. A conductor far shorter than that cannot build anything up. At any instant the field is practically the same along its whole length, and all it can do is take on a voltage. That is a **probe**: a sensor for the electric field at the spot where it stands.

![A graph with frequency from 150 kHz to 150 MHz on a logarithmic horizontal axis and rod length in wavelengths on a logarithmic vertical axis. Two rising parallel lines, one for a 50 cm rod and one for a 76 cm rod. Across longwave, mediumwave and shortwave both lines lie in a shaded zone below one tenth of a wavelength. Only in the FM band do they come up to a horizontal line at one quarter of a wavelength.](./img/telescopic-wavelengths.svg)

_The same rod in wavelengths, from longwave to FM. Below FM it is a small fraction of the wave; on FM it is comparable to it. Calculated from `rod length × frequency in MHz / 300`, not measured._

A 76 cm rod is 0.0025 wavelengths long on mediumwave (1 MHz), 0.015 in the 49 m band (6 MHz) and 0.066 at the top of shortwave (26 MHz). In the figure both lines stay far below the quarter-wave mark on these bands and reach it only on FM: at 98 MHz the 76 cm rod is 0.25 wavelengths long, the 50 cm rod 0.16.

So the rod follows two sets of rules. From longwave to shortwave its [length](#divider), its [ground](#ground) and its [height](#height) set a voltage, and which way the radio faces does not count. On FM [length](#fm-length) still counts, and now [direction](#fm-pattern) does too. The probe picture becomes "very bad" near a quarter wave ([de Boer](https://www.pa3fwm.nl/technotes/tn07.html)), so the next four sections are about longwave to shortwave only.

## The probe {#probe}

Below FM the rod delivers a voltage of field strength times half its length.

A station's **field strength** is given in volts per metre, and the unit can be taken literally: in a field of 100 µV/m, two points one metre apart along the field differ by 100 µV. Close to the ground the field stands nearly upright, because the conducting earth cancels its horizontal part (de Boer for longwave and mediumwave; general radio knowledge for shortwave). So the voltage of the air, so to speak, rises with height. A metal rod cannot follow that rise: a conductor has one voltage along its whole length. It settles at the average of its surroundings (de Boer), which is the value at its middle. The radio's own ground, here called its **ground side**, sits at the rod's foot. Between the two lies half the rod's length, the **effective height**:

`open-circuit voltage = field strength × effective height`, with `effective height = rod length / 2` (DL4ZAO; "open-circuit" means with nothing connected that draws current)

![A side view with dashed horizontal lines of equal voltage every 25 cm, labelled 0, 25, 50 and 75 microvolts, and upward arrows for a field of 100 microvolts per metre. Two radios stand at the zero line. The left one has a 76 cm rod with a dot at its middle, at 38 cm, labelled 38 microvolts. The right one has a 50 cm rod with a dot at 25 cm, labelled 25 microvolts.](./img/telescopic-probe.svg)

_The rod takes the voltage of the field at its own middle, and the radio measures it against the rod's foot. Half the rod's length is what counts. Illustration._

In a field of 100 µV/m a 76 cm rod gives `100 µV/m × 0.38 m = 38 µV`, a 50 cm rod 25 µV, which is 3.6 dB less.

For transmitting, this rod would be hopeless: at 6 MHz the part of it that could deliver power is worth 0.09 ohms, in series with a capacitor of about 3,000 ohms. For listening that does not matter. The receiver reads the rod's voltage and draws no power from it, and the station and the outside noise come through the same rod, so their ratio, the SNR (signal-to-noise ratio), is untouched. A small voltage costs only margin above the receiver's own noise ([When the rod is enough](#enough)).

What to do with it: pull the rod out fully, and keep it upright. In an upright field only the rod's vertical extent counts: tilted by 45 degrees it has 71 % of its height, 3 dB less, and laid flat only the height of the ground side remains ([Height](#height)). This follows from the model and is not measured. De Boer's remark that a whip's orientation does "not matter" is about a probe on a mast, whose height dominates.

The picture assumes open, flat ground. Indoors the walls weaken and bend the field ([Controlling AM reception](./am.md#place)).

## The capacitive divider {#divider}

Only a share of the probe's voltage reaches the receiver: about a fifth to a quarter with a rod.

The rod has no wire to the world it senses. What links it to its surroundings is **capacitance**: two conductors separated by air pass alternating current, the more easily the larger their surfaces. A rod has only a few picofarads (pF) of it. The receiver's input has more, between the rod's terminal and the ground side: the socket, the track on the board, the first transistor. The probe's voltage stands across both in series, and of two capacitors in series the smaller takes the larger part of the voltage. The input gets

`share = C_rod / (C_rod + C_input)`

Both arms are capacitors, so a change of frequency changes both in the same proportion and the share stays put, from longwave to shortwave. The input's resistance `R` takes over only below `1 / (2π × R × (C_rod + C_input))`: 4.7 kHz with the reference radio's megohm, far under longwave. At radio frequencies "high impedance" means "a small capacitor".

For a thin upright rod of length `h` and diameter `d` in metres, `C_rod in pF = 55.6 × h / (ln(2h / d) - 1)`, the formula of the antenna calibration standards ([A.H. Systems](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf)).

![Top, a circuit drawn as a loop: a probe voltage of 38 microvolts feeds a small yellow capacitor marked rod, 9 pF, in series with a larger blue capacitor marked input, 25 pF, whose far side is the ground side. A bar inside the loop splits the voltage: 74 % stays on the rod, and the receiver measures only the other 26 %, 10 microvolts. Below, two graphs of the share that arrives against length. For a rod up to 1.2 m: a rising curve with marked points at 50 cm 21 %, 76 cm 26 % and 1 m 31 %, and a red curve for the rod behind 3 m of coaxial cable that stays at the bottom, near 3 %. For a wire from 1 to 10 m: a curve that keeps rising but flattens, with marked points at 5 m 58 % and 7 m 65 %.](./img/telescopic-divider.svg)

_The rod and the input form a voltage divider. A longer antenna gets a larger share, but the curve flattens; a cable between rod and radio takes almost everything. Calculated from the two formulas above with a 5 mm rod, a 1 mm wire and a 25 pF input, not measured._

With a rod 5 mm thick and the 25 pF that Peter Neufeld gives, "approximately", for the ATS Mini's input, a 50 cm rod has 6.5 pF and a share of 21 %, a 76 cm rod 9.0 pF and 26 %, a 1 m rod 11 pF and 31 %. The curve keeps rising but flattens: 5 m of wire reaches 58 %, 7 m 65 %. In the running example the 76 cm rod's 38 µV become 10 µV at the input and the 50 cm rod's 25 µV become 5 µV. Between the two rods lie 5.8 dB: 3.6 dB from the height and 2.2 dB from the divider. A 70 cm rod is 1.1 dB behind a 76 cm one, which nobody can hear.

Real rods spread around the formula, which describes a bare thin rod. Silicon Labs gives 12 pF for a 56 cm whip on shortwave, Neufeld about 15 pF for the rod on this radio, and the usual rule of thumb is 10 pF per metre (de Boer). With 12 or 15 pF the share is 32 or 38 %, 2 to 3 dB more, so treat every share here as good to about 3 dB. [Design rules](./design-rules.md#short-antennas) uses the same formula.

The divider also shows why nothing may sit between rod and radio. Coax has about 100 pF per metre, and that lies across the input. Behind 3 m of it the 76 cm rod's share is `9 / (9 + 25 + 300)`, 2.7 %, the red curve in the figure: 20 dB below the rod plugged straight in. Half a metre still costs 8 dB. If the rod must be somewhere else, carry the whole radio there.

How to see it: a lever worth 6 dB moves a signal-strength reading in dBµV (the first `SIGNAL` number on the [reference radio](/receivers/ats-mini-berndt/signal#numbers)) by about 6, on a station and on an empty channel alike. Whether the SNR moves too is the subject of [the last section](#enough).

## The ground {#ground}

The divider assumed that the radio's ground side is firmly tied to its surroundings. For a radio that stands alone it is not, and by a simplified model that costs about 8 dB.

The receiver measures between the rod and its ground side: its circuit ground, the shells of its sockets, a metal case. Current flows through the input only if the circuit closes: from the surroundings through the rod's capacitance, through the input, into the case, and from the case back to the surroundings. That last link is one more capacitor, and for a pocket-sized object alone on a wooden table it is the smallest of the three. Capacitors in series share the voltage, and the smallest takes the most:

`share = 1 / (1 + C_input / C_rod + C_input / C_ground)`

So most of the probe's voltage ends up between the case and the room, where nothing measures it. With a large `C_ground` the formula turns into the divider above. With none, nothing is received: Roelof Bakker tried an active whip with no conductive connection on its ground side and, as de Boer reports, "received nothing".

![Top, a loop of three capacitors fed by a probe voltage of 38 microvolts and closed through the surroundings: a yellow one marked rod, 9 pF, a blue one marked input, 25 pF, where the receiver measures, and a small green one marked ground side, from the case to the room, here 4 pF. A bar inside the loop splits the voltage for a radio alone on a table: 28 % on the rod, 10 % at the input, 62 % between case and room. Below, four horizontal bars for the share that arrives: radio alone on a wooden table 10 %, with 3 m of loose wire 22 %, held in the hand 25 %, perfect ground 26 %.](./img/telescopic-ground.svg)

_The ground side is the third capacitor in the loop. When it is small, it takes the voltage that the input should get. A simplified model with assumed capacitances for the ground side, calculated from the formula above, not measured._

For a 76 cm rod (9 pF) on a 25 pF input, with assumed values for the ground side: a radio of about 8 cm alone on a table (4 pF) gets 10 %; with 3 m of loose wire on its ground side (30 pF) 22 %; held in the hand (a body is about 100 pF) 25 %; with a perfect ground 26 %. The radio standing alone is 8 dB below the held one (7 dB with a 50 cm rod). The hand recovers all but 0.6 dB and the wire all but 1.7 dB, so a "better" ground than a hand adds nothing to this divider.

What to do with it: hold the radio, or give its ground side a few metres of loose wire, a **counterpoise** ([build sheet](./build-sheets.md#counterpoise)), and expect about 8 dB more signal strength. Neufeld reports that with such a wire "the signal level and SNR increase significantly", without a figure. On the reference radio these are steps 1 to 3 of the [antenna session](/receivers/ats-mini-berndt/signal#antenna-session).

Four things are outside this model:

- **The capacitances are assumed,** to an order of magnitude. The aluminium case of an ATS Mini V4 has not been measured.
- **A lead that reaches the earth** does more than close the loop: it adds height ([next section](#height)).
- **The ground side brings its own noise in full.** Any noise voltage between it and the surroundings sits in series with the signal ([de Boer](https://www.pa3fwm.nl/technotes/tn09d.html)). Bakker measured 7 dB more noise after connecting his receiver's ground to the mains earth (longwave, his house). A USB cable to a charger is a ground with noise attached.
- **It is a low-frequency picture,** valid while everything is far shorter than a quarter wave.

## Height {#height}

Height adds voltage only when the ground side reaches down to the ground. Then twice the height gives about twice the voltage, 6 dB.

The probe measures the difference between the voltage at the rod's middle and the voltage of whatever its ground side is tied to. A radio that floats (alone on a table, on a stand, carried upstairs) has its ground side at its own height. Lift it, and both ends of the measurement rise together: the difference stays at half a rod's length of field. Now tie the ground side to the earth with a lead, or stand the radio on something conductive that reaches the ground. The reference stays down while the rod goes up, and the whole height counts:

`effective height = rod length / 2 + mounting height` (DL4ZAO, for a rod on a grounded mast)

![Two panels with the same height scale and dashed lines of equal voltage. Left, floating: a radio at 1 m and the same radio at 2 m, each measuring only from its case to the middle of its rod, 38 cm, 38 microvolts both times. Right, ground side tied to the earth by a green lead: the radio at 1 m measures from the ground to the middle of its rod, 1.38 m, 138 microvolts; at 2 m it measures 2.38 m, 238 microvolts.](./img/telescopic-height.svg)

_Lifting a floating radio lifts both ends of its measurement. With the ground side tied to the earth, the whole height counts. Illustration for a 76 cm rod in a field of 100 µV/m, calculated from the formula above, not measured._

A 76 cm rod on a garden table 1 m high, with a lead from the ground side to the earth, has an effective height of 1.38 m in place of 0.38 m: 11 dB more. With a 50 cm rod it is 1.25 m against 0.25 m, 14 dB. Going from 1 m to 2 m adds another 4.7 dB, and the higher the mounting, the closer each doubling comes to 6 dB. The rule holds while the total height stays under about 15 % of the wavelength (DL4ZAO): 7.5 m at 6 MHz, 3 m at 15 MHz.

"Twice as high, 6 dB" is often quoted without its condition. For a floating radio it does not apply. A window or an upper floor can still help such a radio, for other reasons: fewer walls in the way and more distance from noise sources ([place and height](./index.md#place)). A radio held by a person who stands on the ground lies between the two cases: the body is a conductor that reaches the ground, so part of the height may count. No source read for this page puts a number on that.

What to do with it: outdoors, let a wire hang from the radio's ground side down to the ground and lie along it for a few metres, or clip it to a stake. That closes the loop of the previous section and ties the reference to the ground. Together the two models put the gain over a radio alone on the table at up to about 20 dB: the size of the prize, not a prediction. Indoors the earth within reach is a heating pipe or the mains earth, which can bring more noise than signal, so let the SNR decide. Like every lever so far, height raises station and outside noise by the same factor (DL4ZAO).

## Length on FM {#fm-length}

On FM the rod is about as long as a quarter of the wave, but a small portable does not use it as a tuned quarter-wave antenna. Pull it out fully.

A quarter of the wave is `75 / frequency in MHz` metres: 86 cm at 87.5 MHz, 77 cm at 98 MHz, 69 cm at 108 MHz. A thin rod is resonant about 5 % below that, at `71.5 / frequency in MHz` ([lengths](./design-rules.md#lengths)).

![A graph of length in centimetres against frequency from 87.5 to 108 MHz. A band that falls from about 82 to 86 cm at the low end to about 66 to 69 cm at the high end marks a quarter of the wave. Three horizontal lines mark rods of 76, 70 and 50 cm. The 76 cm line crosses the band between 94 and 99 MHz, the 70 cm line between 102 and 107 MHz, and the 50 cm line lies below the band everywhere.](./img/telescopic-quarter-wave.svg)

_Geometry only: where a rod's line crosses the band, the rod is a quarter wave long. It does not mean that a small radio receives best there. Calculated from `75 / f` (free space) and `71.5 / f` (thin rod), not measured._

In the figure a 76 cm rod crosses the quarter-wave band in the middle of the FM band and a 70 cm rod near its top. A 50 cm rod lies below it everywhere, at 0.15 to 0.18 wavelengths. Those crossings would matter for a rod over a large metal ground that feeds a matched 50 ohm input. A pocket radio has neither.

Its ground side is a case of a few centimetres and perhaps a hand, so the rod's resonance is damped and shifted. And its input does not ask for a matched antenna. Silicon Labs' design guide for the Si47xx radio chips, the family in the reference radio, treats the FM whip as a capacitor (22 pF for a 56 cm whip at 98 MHz) and brings it to resonance in the FM band with a small coil at the chip's input. Its checklist says: "Maximize whip antenna length for optimal performance." Its appendix on the headphone cable as an antenna, for the same kind of input, asks for a flat response across the band and states that "performance is optimized by maximizing input voltage, not power". In that design the coil does the tuning, not the rod's length. Whether the ATS Mini's board has such a coil is not documented.

What a short rod costs can only be calculated. For an ideal rod over a large ground, the effective height at 98 MHz is 0.48 m for 76 cm, 0.43 m for 70 cm and 0.27 m for 50 cm (`(λ / 2π) × tan(π × h / λ)`). The 50 cm rod starts 5 dB below the 76 cm one, and its smaller capacitance costs a little more. No measurement of FM reception against rod length on a hand-held radio was found. Five decibels are nothing for a strong local station, and can decide between clean and hissing stereo for a weak one ([the threshold](./fm.md#threshold)).

What to do with it:

- **Pull the rod out fully,** whatever its length and whatever the frequency.
- **Do not push a section in to "tune" it.** No source supports that, and it only lowers the voltage. The one good reason to shorten the rod is overload by a very strong transmitter nearby ([overload](./fm.md#overload)).
- **Expect the ground side to count here too.** The case and whatever touches it are the rod's other half, so a hand or a plugged-in cable changes the reading. This is reasoning; no measurement on such a radio was found.

## Pattern on FM {#fm-pattern}

Where the rod is comparable to the wave it has a direction: it hears best at right angles to its own length and nothing along it.

A wave in free flight has its electric field at right angles to its direction of travel, and the field moves charge along the rod only with the part that lies along the rod. A wave that arrives at right angles to the rod, **broadside**, can have its whole field along it. A wave that arrives along the rod's axis has none. In between, the response follows the sine of the angle θ between the rod's axis and the direction to the transmitter: `20 × log10(sin θ)` in dB. In space that is a doughnut with the rod through the hole.

![Two top views with rings at 0, 6 and 12 dB below the maximum. Left, the rod upright, seen as a dot: its pattern is a full circle, the same in every direction, with a note that an upright rod is crossed with a horizontal transmitter's field. Right, the rod flat, seen as a bar: its pattern is a figure of eight with the two lobes at right angles to the bar and a gap off each end. A yellow arrow from a transmitter arrives at right angles to the bar, marked best; a red arrow arrives along the bar, marked null.](./img/telescopic-pattern.svg)

_Seen from above: an upright rod hears the same all round, a flat rod hears sideways and is deaf off its ends. Calculated for a thin rod in free space from `20 × log10(sin θ)`, not measured; a hand, the case and a room blur it._

Stand the rod upright and the doughnut lies flat: the same all round the compass, deaf straight up and down. Lay the rod flat and the doughnut stands on edge: seen from above it is a figure of eight, with a **null**, a deaf direction, off each end of the rod. The maximum is broad and the nulls are narrow. Turned 30 degrees away from broadside the rod loses 1.2 dB, turned 60 degrees 6 dB, and with its tip within 15 degrees of the transmitter 12 dB or more.

Direction is half of it. The rod must also lie along the wave's field, and nearly all German FM transmitters send a horizontal one: an upright rod is crossed with it in every direction, and only flat and broadside has both right ([polarisation](./fm.md#polarisation)).

Below FM none of this shows. The rod, the radio and the hand together are a small probe in a field that the nearby ground holds upright, whichever way the wave came, and such a probe responds the same all round. At 100 MHz a radio at table height is already half a wavelength above the ground: the wave passes as a free wave with its own field direction, and the rod's direction counts.

What to do with it: lay the rod flat, turn the radio a quarter turn at a time, and keep the position in which the rod is sideways to the transmitter, not pointing at it (the [Planner](/tools/planner) gives the bearing). Take the pattern as a tendency: a hand, the case and reflections fill the nulls in, and indoors the wave arrives from several directions at once ([reflections](./fm.md#multipath)).

## What each lever is worth {#levers}

"Calculated" means from the formulas on this page. Nothing was measured for this site.

| Lever                                                  | Mechanism                       | LW, MW                                                                                                  | SW                                             | FM                                                                                                                 |
| ------------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Rod fully out, not half out                            | Taller probe, larger capacitor  | 10 dB more (calculated)                                                                                 | Same                                           | About 8 dB more (calculated for an ideal rod; not measured)                                                        |
| A 76 cm rod in place of a 50 cm one                    | Taller probe, larger capacitor  | 6 dB more (calculated)                                                                                  | Same                                           | About 5 dB more (calculated for an ideal rod; not measured)                                                        |
| A hand or a loose wire on the ground side              | Closes the capacitor loop       | 8 dB more than standing alone (simplified model); "significantly" (reported by Neufeld)                 | Same                                           | Changes the reading; size and direction not known                                                                  |
| A lead from the ground side to the earth, radio 1 m up | Reference stays at the ground   | 11 dB more with a 76 cm rod (calculated with DL4ZAO's formula); the noise on that earth comes in too    | Same                                           | Not expected to matter (reasoning; not measured)                                                                   |
| Twice the height                                       | Field voltage grows with height | Up to 6 dB more with a grounded ground side (reported by DL4ZAO); nothing by this rule when floating    | Same, up to a total height of 0.15 wavelengths | Usually more, by another mechanism: 10 dB between 1.5 m and 10 m in ITU planning ([FM](./fm.md#place))             |
| Upright, not flat                                      | Field near ground is upright    | About 3 dB more with an earth lead at 1 m, more when floating (calculated from the model; not measured) | Same                                           | Reversed for a horizontal transmitter: flat. 10 dB in ITU planning, indoors not known ([FM](./fm.md#polarisation)) |
| Turning the radio                                      | Rod hears sideways, not endways | None expected                                                                                           | None expected                                  | Flat rod: up to 6 dB within 60 degrees of broadside, a null off the ends (calculated for an ideal rod)             |
| A cable between rod and radio                          | Cable capacitance loads the rod | 20 dB less with 3 m of coax (calculated)                                                                | Same                                           | Not calculated here                                                                                                |
| Outdoors, not indoors                                  | Walls screen the electric field | 30 to 40 dB more field at 400 kHz outside two buildings (measured once each by Bakker)                  | Less than that; no figure found                | About 10 dB for a traditional building, tens of dB behind metallised glazing (ITU; [FM](./fm.md#place))            |
| Away from noise sources                                | Noise fades faster than signal  | Not a property of the rod: [AM](./am.md#place)                                                          | Same                                           | [FM](./fm.md#place)                                                                                                |

All rows except the last two move the station and the outside noise together. They improve what you hear only while the receiver's own noise is the limit, which is the subject of the last section.

## When the rod is enough {#enough}

The rod is enough when it delivers the noise of the outside world clearly above the receiver's own noise. Outdoors in a quiet place a bare rod often does not. Indoors near electronics it nearly always does.

More voltage improves the SNR only while the receiver's own noise is larger than the outside noise that the rod delivers ([signal and noise](./index.md#noise)). Which case applies can be estimated with a model made for these pages: the median outdoor noise of ITU-R P.372, passed through the probe and the divider above, against the radio chip's own noise from its datasheet. It is good to about 10 dB either way, and it describes an outdoor place, not a desk ([the model band by band](./am.md#noise)).

By that model a 76 cm rod with a perfect ground side, in a residential area, delivers outside noise that is 1 dB below the receiver's own at 1 MHz, 7 dB below at 6 MHz and 12 dB below at 20 MHz. A 50 cm rod is 6 dB lower still, and a radio standing alone another 8 dB. At 6 MHz this means: pulling the rod out raises the noise by less than 1 dB, and more antenna can still add up to 8 dB of SNR. With the earth lead from table height ([Height](#height)) the outside noise is 4 dB above the receiver's own: the noise rises by about 5 dB when the rod comes out, and 1.5 dB are left to gain.

Indoors the picture turns round. Close to chargers, lamps and screens the noise is far above those outdoor medians, so even a short rod delivers more noise than the receiver makes, and more rod raises station and noise together. Neufeld's remark that extending the rod "beyond about 100 cm rarely improves the signal-to-noise ratio" (stated without a measurement) fits this case.

The model cannot know your place, so let the [noise test](./measuring.md#enough-antenna) decide: tune to an empty channel, push the rod in, pull it out, and compare the noise.

| Noise on an empty channel when the rod comes out | Meaning                                                  | Do this                                                                                                                                             |
| ------------------------------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hardly rises                                     | The receiver is the limit. The rod delivers too little.  | The [ground side](#ground) first, then a lead to the earth outdoors ([Height](#height)), then more wire ([A reel wire](./reel-wire.md#electrical)). |
| Rises clearly                                    | The outside noise is the limit. The rod is all you need. | Leave the rod as it is and find a quieter place ([AM](./am.md#place)).                                                                              |

"Clearly" has a number: the RSGB uses 6 dB, and after a rise of 10 dB a bigger antenna can add less than half a decibel. Repeat the test for each band, by day and after dark, because the outside noise differs.

## Sources {#sources}

- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) (the short rod takes on the average voltage of its surroundings, the capacitive divider, the missing ground and Bakker's test without one, the limit near a quarter wave, the upright field near the ground on longwave and mediumwave, the orientation of a probe on a mast); [Capacitance of antenna elements](https://www.pa3fwm.nl/technotes/tn08b.html) (10 pF per metre, the capacitance of small objects); [Grounding of MiniWhip and other active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html) (noise on the ground side).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf), a machine translation of the German original (open-circuit voltage as field strength times effective height, half the rod's length, the mounting height added on a grounded mast, 6 dB for twice the height, the limit of 15 % of the wavelength), and [Miniwhip compendium](https://www.dl4zao.de/_downloads/miniwhip-compendium_dl4zao.pdf) (height raises signal and outside noise by the same factor).
- A.H. Systems: [Active monopole antennas, operation manual](https://www.ahsystems.com/manuals/Active_Monopole_Antennas_Operation_Manual.pdf): the formulas for the effective height and the capacitance of a rod over ground, per ANSI C63.5 and CISPR 16-1-6.
- Silicon Labs (Skyworks) [AN383, antenna guidelines for the Si47xx](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the whip as a capacitive source (12 pF on shortwave and 22 pF at 98 MHz, for 56 cm), the matching coil on FM, "Maximize whip antenna length", voltage and not power, the flat response in the headphone appendix. [Si4730/31/34/35-D60 datasheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf): the sensitivity behind the receiver noise in the model.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/) (the input of approximately 1 megohm and 25 pF), [SI4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (the rod as a capacitive probe of about 15 pF, the ground reference, "beyond about 100 cm") and [ATS Mini Radio V3XXL](https://peterneufeld.wordpress.com/2025/09/22/ats-mini-radio-v3xxl/) (the counterpoise, the loose wire on the ground side). He states these without measurements.
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf): 7 dB more noise with the mains earth connected, 31.5 and 40 dB less field inside two buildings at 399.5 kHz. Single measurements at his sites.
- ITU-R [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372): the outdoor noise medians in the model. ITU-R [Report BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): the planning figures for height, crossed polarisation and building entry on FM.
- RSGB EMC Committee: [The background noise on the HF amateur bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf): the 6 dB criterion.
- Wikipedia: [Whip antenna](https://en.wikipedia.org/wiki/Whip_antenna) and [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna) (the pattern of a rod), [Body capacitance](https://en.wikipedia.org/wiki/Body_capacitance) (about 100 pF for a person).
- The share and height figures are calculations from the formulas shown. The ground model with its three capacitors and the model of outside noise against receiver noise were made for these pages from the sources above. Nothing on this page was measured or built for this site.
