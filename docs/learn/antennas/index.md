# Antenna basics

What an antenna does for a receiver, and the few ideas that decide whether another antenna will help: why each is so, how big the effect is, and what to do with it. Nothing here depends on one particular radio. For the reference radio see [Antennas on the ATS Mini](/receivers/ats-mini-berndt/antennas).

## In short {#short}

- A receiving antenna has one job: deliver **more station than noise**. Station and outside noise come through the same antenna, so a bigger antenna raises both together ([Signal and noise](#noise)).
- Below about 30 MHz a modest antenna lifts the outside noise above the receiver's own. From there a bigger antenna gains nothing; only a **quieter place** or a direction helps. A short rod on a radio without a ground may not be there yet, and a two-minute test tells you ([Why a bigger antenna stops helping](#enough)).
- A rod or wire much shorter than the wave is a **probe**, not a tuned antenna. Where it stands matters; its exact length and shape hardly do ([Size](#size)).
- The receiver measures a voltage between **two terminals**. The second one, the ground side, must reach the surroundings through something, and whatever that is brings its noise along ([The ground](#ground)).
- Rods and wires sense the electric part of the wave, loops the magnetic part. A loop has two blind directions that you can turn towards a noise source ([Two families](#families)).
- Noise from a house falls quickly with distance, and a distant station does not. The place is the strongest lever ([Place and height](#place)).
- The lead from the antenna to the radio is part of the antenna, unless it is a shielded cable that is kept from carrying noise ([The feed line](#feed-line)).
- A rod hears the part of the wave that lies along it, and nothing off its ends ([Direction and polarisation](#direction)).

The pages of this section:

| Page                                            | Answers                                                                                                         |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Antenna basics (this page)                      | What matters, and why                                                                                           |
| [The telescopic antenna](./telescopic.md)       | What the rod on a portable is on each band, what its length, height and ground are worth, and when it is enough |
| [A reel wire: the XHDATA AN-80](./reel-wire.md) | What about 7 m of wire on a reel adds, how to connect and hang it, and what it brings in besides stations       |
| [Controlling FM reception](./fm.md)             | Why FM changes over 20 cm, what polarisation, reflections and the stereo threshold do, and which lever to pull  |
| [Controlling AM reception](./am.md)             | What limits longwave, mediumwave and shortwave band by band with a rod and with a wire, and which lever to pull |
| [Measuring antennas](./measuring.md)            | Is my antenna big enough? Is setup A better than setup B? Which instruments tell me what?                       |
| [Measuring with a tinySA](./tinysa.md)          | What a handheld spectrum analyser adds: band noise, noise hunting, overload, a test signal                      |
| [Measuring with a NanoVNA](./nanovna.md)        | What an antenna analyser adds: resonance, inductance and capacitance, transformers, chokes, cables              |
| [Antenna design rules](./design-rules.md)       | The numbers: lengths, transformers, loops, feed lines, chokes, protection                                       |
| [Antenna types](./types.md)                     | Whip, wire, loops, active antennas, FM dipole: what each is good for and which one to try                       |
| [Antenna build sheets](./build-sheets.md)       | Concrete designs with parts and dimensions, and a log for your own results                                      |

## What an antenna does {#what}

An antenna is a piece of metal that turns a little of a passing radio wave into a small voltage at the receiver's input.

A radio wave is an electric and a magnetic field that travel together and swing back and forth at the station's frequency. The electric field is a force on electric charge; its strength is given in volts per metre. Metal is full of charges that are free to move. When the wave passes a rod, the field pushes them towards one end and, half a cycle later, towards the other. So a voltage appears between the rod and anything the field does not push in the same way, such as the ground below it. The receiver measures that voltage.

![A radio wave, drawn as a row of yellow arrows that point up, then down, then up again, moves from left to right past an upright yellow rod. Plus and minus signs on the rod show charge pushed towards its top. A blue meter between the foot of the rod and the ground line below, joined to the ground by a green lead, reads the voltage. A label says: voltage = field strength × effective height.](./img/antennas-wave.svg)

_The wave's electric field pushes the charges in the rod up and down. The receiver measures the voltage between the rod and its ground side. Illustration._

For a rod that is short against the wave, `voltage = field strength × effective height`. The **effective height** of a short rod standing on the ground is half its length (DL4ZAO): the rod takes on the average of the field's voltage along its length. A strong station of 1 mV/m gives `1 mV/m × 0.38 m = 0.38 mV` on a 76 cm rod and 0.25 mV on a 50 cm rod, before the receiver's input takes its share ([the divider](./telescopic.md#divider)). The noise at the same spot goes through the same multiplication.

Two kinds of people build antennas, and their goals differ:

| Goal            | Transmitting                                              | Receiving                                                               |
| --------------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| What counts     | Getting the power out: an efficient, well matched antenna | The signal-to-noise ratio (SNR): how far the station is above the noise |
| A small antenna | Wastes most of the power                                  | Can be as good as a big one, if it stands in a quiet place              |
| A poor match    | Can damage the transmitter                                | Costs a little of station and noise alike                               |

Most antenna advice is written for transmitting. Much of it (exact lengths, a perfect match, low loss) matters far less when you only listen. These pages are about listening.

## Signal and noise {#noise}

The antenna cannot tell a station from noise. It delivers both, and the receiver adds a little noise of its own. What you hear is decided by the SNR, in [decibels](./measuring.md#decibels) (dB). Three kinds of noise are in play:

| Noise              | Where it comes from                                                                                      | What the antenna can do about it                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Natural noise      | Thunderstorms around the world, the atmosphere, the galaxy. Strongest on the low bands, weaker higher up | Nothing. It arrives the same way the stations do. It is the floor every listener has.                                           |
| Man-made noise     | Chargers, LED lamps, screens, routers, solar inverters, power and data lines                             | A lot: it is strong close to its source and fades quickly with distance ([how quickly](#place)). Move the antenna away from it. |
| The receiver's own | Its amplifier, its processor, its display                                                                | Deliver enough signal that the outside noise covers it. More than that gains nothing ([why](#enough)).                          |

### How much noise arrives from outside {#outside-noise}

Below about 30 MHz far more noise arrives from outside than a good receiver adds itself.

The ITU publishes typical levels in its Recommendation [P.372](https://www.itu.int/rec/R-REC-P.372). On its scale 0 dB is the thermal noise that no receiver at room temperature can get below. A receiver's own noise sits some dB above that, at its **noise figure**, drawn here as a band from 10 to 20 dB (John Doty calls 10 dB "mediocre for a solid state receiver").

![Graph of outside noise against frequency from 0.15 to 150 MHz on a logarithmic axis. Three red lines fall from upper left to lower right: residential, rural and, lowest, quiet rural, which ends at 30 MHz. Below 0.3 MHz they are dotted. A fourth line, galactic noise, starts at 10 MHz. A blue horizontal band between 10 and 20 dB marks a receiver's own noise. At 6 MHz the residential line is at 51 dB, far above the blue band; the lines come down to the band between 30 and 100 MHz. Vertical bars at 1, 5, 10 and 20 MHz show the range of lightning noise in central Europe, from 37 to 74 dB at 1 MHz. Longwave, mediumwave, the shortwave broadcast bands and FM are marked along the frequency axis.](./img/antennas-noise-frequency.svg)

_Typical noise from outside, against a receiver's own (blue band). Lines calculated from the formulas of ITU-R P.372-18: medians for an outdoor antenna. The lightning bars are read by eye from its maps, ±5 dB. Not measured._

The man-made noise of a residential area follows `72.5 − 27.7 × log10(frequency in MHz)`: 72.5 dB at 1 MHz, 51 dB at 6 MHz, 40 dB at 15 MHz. In the 49 m band that is 30 to 40 dB above the receiver. All lines fall by about 28 dB for each factor of ten in frequency. They come down to the receiver's band near 30 MHz in the quietest places (quiet rural 11 dB, galactic 18 dB) and near 100 MHz in a residential area (17 dB). Hence the rule "below 30 MHz the outside noise is the limit", and hence [FM](./fm.md) is different: there the receiver's own noise counts.

The natural part travels the way stations do: lightning crackle from thousands of kilometres away is carried by the ionosphere at night and absorbed by day ([propagation](/learn/day-night-and-the-sun#propagation)). For central Europe the ITU's maps give about 50 to 75 dB at 1 to 5 MHz late in the evening, as much as residential man-made noise, and by day no more than the quiet rural line. Galactic noise shows only above about 10 MHz, where the ionosphere lets it through.

What the graph leaves out:

- **The lines are medians.** In one hour out of ten the noise is about 10 dB higher, and from place to place it differs by 6 to 8 dB (P.372, table 2).
- **They describe an outdoor antenna at a normal distance from houses,** without noise that arrives along cables. There is no ITU model for a room on these bands.
- **The formula starts at 0.3 MHz.** The longwave part of the lines is an extrapolation.
- **The scale assumes an antenna that delivers everything it collects.** The graph shows what is on offer, not what a short rod hands to the receiver ([below](#enough)).

### Why a bigger antenna stops helping {#enough}

Once the outside noise at the receiver's input is clearly above the receiver's own noise, a bigger antenna no longer improves the SNR.

Station and outside noise come through the same antenna. Anything that changes what the antenna delivers (length, height, ground, a lossy connection) multiplies both by the same factor, so their ratio stays what it was. The receiver's own noise is added afterwards and does not change. A growing antenna therefore lifts station and outside noise together out of a fixed floor. While the outside noise is below that floor, each dB of antenna is nearly a dB of SNR. Once it is above, the noise you hear _is_ the outside noise, and it grows as fast as the station.

![Two panels. Top: a graph of the levels at the receiver's input for a small, a medium and a large antenna, each delivering 12 dB more than the one before. A blue horizontal line marks the receiver's own noise, the same for all three. A red line for the outside noise and a yellow line for the station rise in parallel, the station always 10 dB higher. The outside noise is 6 dB below the blue line for the small antenna, 6 dB above it for the medium one and 18 dB above it for the large one. A pale band shows the noise you hear, the two noises added: it follows the blue line at first and the red line later. The gap between the station and that band is the SNR: 3 dB, 9 dB and 9.9 dB. Bottom: a curve of the SNR still to be gained against the rise of the noise when the antenna is connected. It falls steeply: 6.9 dB at a rise of 1 dB, 3 dB at 3 dB, 1.3 dB at 6 dB, 0.5 dB at 10 dB. The three antennas are marked on the curve.](./img/antennas-snr-gain.svg)

_Top: station and outside noise rise together, the receiver's noise stays. Bottom: what a still bigger antenna could add. Calculated by adding noise powers, not measured._

Take a station 10 dB above the outside noise, and three antennas, each delivering four times the voltage of the one before (12 dB). With the small one the outside noise is 6 dB below the receiver's own: SNR 3 dB. With the medium one it is 6 dB above: SNR 9 dB. With the large one: 9.9 dB. The first 12 dB of antenna were worth 6 dB, the second 0.9 dB, and no antenna gets past 10.

One observation places you on the curve: by how many dB the noise on an empty channel rises when the antenna is connected. Noise powers add, so `SNR still to gain = −10 × log10(1 − 10^(−rise / 10))`, in dB:

| Noise rises by | SNR a bigger antenna could still add |
| -------------: | -----------------------------------: |
|           1 dB |                               6.9 dB |
|           3 dB |                               3.0 dB |
|           6 dB |                               1.3 dB |
|          10 dB |                               0.5 dB |
|          20 dB |                              0.04 dB |

The RSGB's EMC committee asks for at least 6 dB. At 10 dB less than half a dB is left, which nobody hears. Other authors give the rule without a number (DL4ZAO: "significantly higher").

**What to do.** Run the test: [Is the antenna big enough?](./measuring.md#enough-antenna) If the noise hardly rises, more antenna helps: a ground first, then height, then length. If it rises clearly, only two things still help: a position with **less man-made noise** ([Place](#place)), and an antenna that **prefers the station's direction** over the noise source's ([Direction](#direction)).

**Is a telescopic rod enough?** The noise graph does not say so. A simplified model, good to about ±10 dB ([the noise budget](./am.md#noise)), puts the bare rod of a small radio without a ground _below_ the receiver's own noise outdoors, by the ITU's medians, on every band from 1 to 20 MHz. In residential surroundings a lead to earth or a few metres of wire lifts it above. Indoors at a desk the local noise is far above the ITU's outdoor values, and even the bare rod is expected to hear mostly that noise. So the outside noise is high enough for a modest antenna to reach it; whether yours does is decided by the test.

All this is about noise that enters through the antenna, like the station. Noise that comes in over the ground side or the feed line (below) is another matter, and so is a receiver that distorts because the antenna delivers too much ([overload](./am.md#overload)).

## Size against wavelength {#size}

What kind of antenna a piece of metal is depends on its length compared with the wave ([wavelength](/learn/radio-basics#frequency)), not on its length in metres.

What the wave drives runs along the metal as a wave of its own, is reflected at the open end and runs back. If the rod is about a quarter of the wavelength long, the returning wave arrives in step with the next push, and the current builds up over many cycles, like a swing pushed in its own rhythm. That is a **resonant antenna**: strong on its own band, with a clear direction, and sensitive to its exact length. In a rod much shorter than a quarter wave nothing builds up. The field is practically the same along all of it at any moment, and the rod takes on the voltage of the field at the spot where it stands. That is a **short antenna**: a probe.

![Graph of antenna length as a fraction of the wavelength, against frequency from 0.15 to 108 MHz, both axes logarithmic. Three rising lines: a 50 cm rod, a 76 cm rod and a 7 m wire. Horizontal lines mark a tenth, a quarter and a half of the wavelength. Both rods stay far below a tenth on longwave, mediumwave and shortwave and reach 0.16 and 0.25 only in the FM band. The 7 m wire crosses a tenth at 4.3 MHz, a quarter at 10.7 MHz and a half at 21.4 MHz.](./img/antennas-size-wavelength.svg)

_Below a tenth of the wave (the grey zone) an antenna is a probe. The rods leave that zone only on FM, the 7 m wire above about 4 MHz. Calculated from `length × frequency in MHz / 300`, not measured._

| Band                  | Wavelength | A quarter of it | A 50 cm rod is | A 76 cm rod is | A 7 m wire is |
| --------------------- | ---------: | --------------: | -------------: | -------------: | ------------: |
| Longwave, 200 kHz     |    1,500 m |           375 m |         0.0003 |         0.0005 |         0.005 |
| Mediumwave, 1,000 kHz |      300 m |            75 m |         0.0017 |         0.0025 |         0.023 |
| 49 m band, 6,100 kHz  |       49 m |            12 m |          0.010 |          0.016 |          0.14 |
| 31 m band, 9,600 kHz  |       31 m |           7.8 m |          0.016 |          0.024 |          0.22 |
| 19 m band, 15,400 kHz |     19.5 m |           4.9 m |          0.026 |          0.039 |          0.36 |
| FM, 98 MHz            |      3.1 m |          0.77 m |           0.16 |           0.25 |           2.3 |

The last three columns give the length as a fraction of the wavelength (calculated).

A telescopic rod is a probe on every band below FM: well under a tenth of the wave. Three things follow:

- **Its place and height decide what it delivers.** When the ground side is tied to the earth, the effective height is the height of the rod's foot above the ground plus half the rod, so mounting it twice as high gives about twice the voltage, 6 dB (DL4ZAO). A radio that floats, with no connection to the earth, does not gain 6 dB by this rule when it is lifted ([height](./telescopic.md#height)).
- **Its shape hardly matters** (de Boer), and its angle only a little as long as it is not laid flat: upright is the safe choice ([the probe](./telescopic.md#probe)).
- **It is a small capacitor,** about 10 pF per metre, and needs a receiver input that does not load it: a "high-impedance" input ([the probe](./telescopic.md#probe), [design rules](./design-rules.md#short-antennas)).

On FM the same rod is 0.16 to 0.25 of the wave, the size of a resonant antenna. That does not make it an antenna to tune by its length: Silicon Labs' guideline for receiver chips of this kind treats the FM rod as a capacitive source and says to maximise its length ([length on FM](./telescopic.md#fm-length)). A 7 m wire is a probe up to about 4 MHz and passes a quarter wave near 10 MHz and a half wave near 21 MHz ([7 m on each band](./reel-wire.md#bands)).

The probe picture holds while the antenna with its ground lead is small against the wave, up to about 15 % of the wavelength (DL4ZAO). Near a quarter wave it "becomes very bad" (de Boer).

## Two families: electric and magnetic {#families}

![Three sketches above a ground line. A short rod stands on a radio that has a green ground connection. A slanted wire runs from a radio to a tall support; the radio also has a ground connection. A round loop sits on a small transformer box above a radio, with no ground connection.](./img/antennas-kinds.svg)

_Rod, wire and loop. The first two need a ground as their second side; the loop is complete in itself. Illustration._

A rod or wire responds to the wave's electric field: it takes on a voltage against its surroundings. A loop responds to the magnetic field: the changing field through its area drives a voltage around the turn, as in a transformer winding. The loop's two ends are its two terminals, so it needs nothing else.

| Family   | Examples                                        | Second side                                 | Direction                                                         |
| -------- | ----------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------- |
| Electric | Telescopic rod, wire, active whip               | The ground, or a wire that stands in for it | A short one hears equally from all sides                          |
| Magnetic | Loop of wire, the ferrite rod inside a portable | None: the loop is a closed circuit          | Two blind directions (nulls), at right angles to the loop's plane |

A common claim is that a "magnetic" loop ignores electrical noise. That is not how it works: far from its source every radio signal, noise included, has both parts in a fixed ratio, so neither family can sort stations from noise. Close to a source one part can dominate, and that does not always favour the loop. Roelof Bakker (PA0RDT) found at 150 to 500 kHz that for a loop outside his house the distance from the wall, 1 to 7 m, "made almost no difference" to the house's noise, while for a whip the noise was "virtually gone" at 5 m (one house). What a small loop really offers is practical ([W8JI](https://www.w8ji.com/magnetic_receiving_loops.htm)):

- **Its nulls.** Turn the loop until a noise source lies in a blind direction ([drawing](./types.md#loop)).
- **Its balance.** A symmetric loop on a transformer needs no ground, so the feed line and the house wiring do not become part of the antenna.
- **Its size.** It fits on a table or a balcony and can be carried to the quietest spot.

Indoors on longwave and mediumwave it has one more advantage: walls weaken the electric part far more than the magnetic part ([walls](#walls)).

## The ground is half of the antenna {#ground}

A rod or a wire is only one terminal. The receiver measures the voltage **between the rod and its own ground**, and it gets that voltage only if its ground side reaches the surroundings through something.

A voltmeter needs two probes, and so does a receiver input. The wave sets up a voltage between the place where the rod is and the surroundings. For the input to see it there must be a closed path: from the surroundings through the air to the rod, through the input to the radio's ground side (its circuit ground: the sockets, a metal case), and from there back to the surroundings. Every part of that path takes its share of the voltage, and the weakest link takes the most. For a small radio alone on a wooden table the way back is only the tiny capacitance between its case and the room, so most of the voltage lies across that gap and not across the input. Bakker tried the extreme case, an active whip with nothing conductive on its ground side: "he received nothing" (de Boer).

![A closed loop drawn as a circuit. A yellow source at the top stands for the voltage the wave makes between the rod's place and the surroundings. From it the loop runs through the yellow rod, then through a blue box labelled receiver input: measures the voltage here, then to the green ground side of the radio: its case and whatever is attached. From there a link leads back to the surroundings. The link is shown three ways: a dotted gap for a radio alone on a table, a hand, and a ground wire. A red source labelled noise of whatever is on the ground side sits in the same loop, in series.](./img/antennas-ground-circuit.svg)

_The input measures only what the loop lets through. A weak link on the ground side takes the voltage away from the input, and a noise source on the ground side is in series with the station. Illustration._

In a simplified model with assumed capacitances, a small radio alone on a table delivers about 8 dB less than the same radio held in the hand, and a hand or a few metres of wire recover nearly all of it ([the model](./telescopic.md#ground)). The link need not be metal to metal: a large piece of metal nearby "may have enough capacitance to serve as ground" (de Boer).

- **Anything conductive on the ground side works as ground:** your body when you hold the radio, a metal case, a loose wire of a few metres (a **counterpoise**), a ground stake outdoors.
- **Whatever hangs on the ground side is part of the antenna.** The input measures the difference between its two terminals, so a noise voltage on the ground terminal counts exactly like one on the rod ([de Boer](https://www.pa3fwm.nl/technotes/tn09d.html)). A cable to a charger or a computer gives the radio a ground and brings that device's noise with it. Bakker measured 7 dB more noise at longwave when he joined his receiver's ground to the mains earth.
- **A clean ground is one that is far from noise sources**, not one with a low resistance. Outdoors, a stake at the foot of the antenna is clean. Indoors, a loose wire is often cleaner than a heating pipe or a mains earth.

On the radio's readings: if a missing ground was the problem, signal strength and SNR both rise when you pick the radio up or attach a loose wire. If the new ground is dirty, the signal strength rises and the SNR falls. On the reference radio this is the first thing to try: [how its whip works](/receivers/ats-mini-berndt/signal#how-whip-works), with a drawing.

The picture is for antennas that are small against the wave. On FM the other half of the rod is the radio's case and whatever touches it; a lead to earth plays no part ([the FM antenna](./fm.md#antenna)).

## Place and height {#place}

Before changing the antenna, change where it is. A few metres can change the noise by tens of dB and leave a distant station as it was.

The transmitter is hundreds or thousands of kilometres away, so ten metres more or less mean nothing to its signal. A noise source in the house is metres away, and close to a source the field falls much faster than further out. Around every source lies a zone, the **near field**, in which the fields still cling to the source, like the field around a magnet, and have not yet become a travelling wave. It reaches to about `wavelength / 2π`: 48 m at 1 MHz, 8 m at 6 MHz, 3 m at 15 MHz. Inside it the field of an ideal small source falls by up to 18 dB for every doubling of the distance; outside, in open space, by 6 dB.

![Graph of the noise from one source against distance from 1 to 100 m on a logarithmic axis, in dB relative to the level at 10 m. Left of 10 m there are two lines: a grey one for the slowest case in open space, 20 dB higher at 1 m, and a steep red curve for an ideal small source at 6 MHz, 57 dB higher at 1 m. Right of 10 m a red wedge shows measured residential areas: 27 to 43 dB lower at 100 m, against 20 dB for the grey line. A yellow horizontal line stands for a distant station, the same at every distance. Marks on the distance axis show where the near field ends: 3 m at 15 MHz, 8 m at 6 MHz, 48 m at 1 MHz.](./img/antennas-noise-distance.svg)

_Distance counts most in the first metres. The curve is an ideal small source and the grey line open space, both calculated; the wedge is measured (University of Twente, 1.8 to 28 MHz). A real house falls more slowly in the first metres than the curve. Nothing here was measured for this site._

A house is not an ideal small source. Its wiring is metres long, so the first metres give less than the curve, and no measured rule for them was found. Beyond 10 m there are measurements: in 16 residential areas in the Netherlands a test signal between 1.8 and 28 MHz fell by 27 to 43 dB for each tenfold distance, more steeply at the higher frequencies (open space would give 20). That is 8 to 13 dB for each doubling. By that measure an antenna 20 m from the houses instead of 10 m gets 8 to 13 dB less of their noise, and the station is unchanged. John Doty's account fits: 12 m from his house the noise was "greatly reduced", and at 28 m he could "no longer identify any noise from the house".

Two things limit the rule. Much household noise does not cross the air at all: it runs along mains, telephone and antenna cables and goes wherever they go ([the feed line](#feed-line)). And at longwave and mediumwave the magnetic part may not fade near the house ([Bakker's loop](#families)).

Your ears tell the cases apart. An even hiss is the sum of many distant sources, and you cannot walk away from it. Steady whistles and humps that stand out point to "a single nearby source, or a limited number of them" (P.372), which you can leave behind. On an empty channel, carry the radio away from the suspect: the signal strength should fall. Then check on a station that the SNR rose ([A against B](./measuring.md#a-b)).

| Place                                         | Station                     | Man-made noise                             |
| --------------------------------------------- | --------------------------- | ------------------------------------------ |
| Desk, next to computer and chargers           | Weak, shielded by the house | Strong                                     |
| Window, upper floor                           | Better                      | Less                                       |
| Balcony, outdoors near the house              | Good                        | Much less, but house wiring is still close |
| Garden, field, park, 10 m or more from houses | Good                        | Low: often only natural noise is left      |

The table is an illustration, not a measurement.

### Walls {#walls}

Concrete and steel walls block, and how much depends on the band and on which part of the wave your antenna uses. What is known:

| Band       | Part of the wave             | Loss on the way in                                                              | Status                       |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------- | ---------------------------- |
| Mediumwave | Magnetic (loop, ferrite rod) | About 7 dB on average. Spots inside one building differ by up to 50 dB          | ITU handbook, 21 buildings   |
| 400 kHz    | Electric (rod, wire)         | 31.5 dB in a brick house, 40 dB in a concrete building                          | Bakker, one measurement each |
| Shortwave  | Either                       | No figure found. Bakker: "The higher the frequency, the lower the attenuation." | Not documented               |

So a radio with only a rod is at its worst indoors on longwave and mediumwave, and gains most from the window or the open air ([AM, the place](./am.md#place)). For FM, where the loss is about 10 dB and windows matter, see [height, walls and windows](./fm.md#place).

Height helps in two ways. It lifts the antenna clear of walls and noise sources, and on a system tied to the earth it adds effective height ([above](#size)). The quietest spot differs from band to band, so test on the band you want to hear.

## The feed line {#feed-line}

The **feed line** is the lead between antenna and receiver. A plain wire is antenna along its whole length; a shielded cable is not, as long as its outside is kept quiet.

Each metre of a bare lead does what the antenna does: it takes on the field where it runs. The metres in the garden take on stations and little noise, the metres in the house take on the house's noise, and the receiver gets the sum. In John Doty's words: "Any unshielded conductor in your antenna/ground system is capable of picking up noise." A plain wire into his room raised his signals over the whip and "increased the noise level almost as much".

A **coaxial cable (coax)** has an inner wire inside a tube of braid, the shield. The signal travels as a voltage between the inner wire and the inside of the shield, where outside fields cannot reach. At radio frequencies current flows only in the surface of a conductor, so the inside and the outside of the shield behave like two separate wires. This lets the antenna stand in a quiet place while the radio stays at the desk.

![Two panels, each with a house on the left that holds a radio at a desk and red noise sources, and a garden on the right. Top: one plain yellow wire runs from a support in the garden through the wall to the radio; red arrows show the house's noise entering the part of the wire that is indoors. Bottom: a short yellow wire stands in the garden and a grey coaxial cable leads from it to the radio, with the signal inside. Red arrows show noise current on the outside of the cable's shield. A green ground stake where the cable enters the house leads this current to ground, and a choke, drawn as a ring on the cable in front of the radio, blocks what is left.](./img/antennas-feed-line.svg)

_A plain wire is antenna all the way to the radio. Coax carries the signal inside; its outside is still a wire and needs a ground and a choke. Illustration._

**The outside of the shield is still a wire.** The house's noise drives a current along it (**common-mode current**), and at either end that current meets a ground terminal, the radio's or the antenna's, where [noise counts in full](#ground). Two reports give the size, each from one house: Bakker measured about 8 dB more noise with his receiver indoors than outdoors and put it down to the cable inside the house; Doty found the noise conducted along his cable 18 dB above his antenna's own noise at 10 MHz. Three remedies ([design rules](./design-rules.md#feed)):

- **Connect the shield to ground where the cable enters the house.** The current gets a short way to earth before it reaches the radio.
- **Lay or bury the cable on the ground.**
- **Add a choke:** ferrite that blocks current on the outside of the cable and lets the signal inside pass. It needs a ground at the antenna end to work against: on a mast that is not grounded "the common-mode choke will not help" (de Boer).

A short rod is the exception: it must sit directly on the receiver, because a cable's capacitance takes its voltage away ([design rules](./design-rules.md#short-antennas)).

## Direction and polarisation {#direction}

A rod or wire responds to the part of the wave's electric field that lies along it.

The field can only move charges along the metal. A field at right angles to a thin rod pushes them across it, where they have nowhere to go, and no voltage appears between its ends. Two things follow.

**Polarisation** is the direction of the wave's electric field: horizontal means parallel to the ground, vertical means upright. A rod turned by an angle against the field gets the share `cos(angle)`, a loss of `20 × log10(cos(angle))` dB: 1.2 dB at 30°, 3 dB at 45°, 6 dB at 60°, and in theory everything at 90° (**crossed**). The maximum is broad; only the last degrees are expensive. In practice reflections turn part of the wave, and a crossed rod still hears something: where broadcast planners counted on the loss at all, they took 10 dB, for roof antennas (ITU-R BS.2214).

**Nulls.** A wave's electric field is always at right angles to its direction of travel. A rod that points at the transmitter is therefore at right angles to the field, whatever the polarisation: a rod hears nothing off its ends and best **broadside**, sideways on.

![A view from above. A transmitter on the left sends a horizontally polarised wave to the right; short double arrows across the direction of travel show its electric field. Three rods lie in the wave. The first lies flat and sideways to the transmitter, along the field arrows: full signal. The second lies flat and points at the transmitter: a null, off the end of the rod. The third stands upright and is seen as a dot: crossed, little signal.](./img/antennas-polarisation.svg)

_A rod hears the part of the field that lies along it. For a horizontal transmitter, flat and sideways is right; pointing at it is the worst case. Illustration._

What this means on each band:

- **FM.** Transmitters send a fixed polarisation, in Bavaria almost always horizontal, and here the rod itself is the antenna. Lay it flat and sideways to the transmitter, then let the SNR decide, because indoors reflections mix everything ([polarisation on FM](./fm.md#polarisation)).
- **Shortwave.** A signal that came back from the ionosphere arrives with its polarisation turned and changing, so no position is "matched", and tilting a short rod changes little. But a short upright probe is deaf straight up (de Boer, DL4ZAO). The nearer a station, the more steeply its wave comes down, so nearby stations on the low bands are weaker on a rod than their distance suggests. De Boer's example: Dutch listeners who could hardly hear Dutch stations on 80 m.
- **Loops** have two nulls ([above](#families)).
- **Resonant antennas** have a clear direction. A half-wave dipole (two rods in a line) hears best at right angles to itself and worst off its ends.

A hand, the radio's case and nearby objects fill the nulls in. Treat the patterns as tendencies and confirm with the SNR.

## Safety {#safety}

- **Thunderstorms.** Do not connect or touch an outdoor antenna or a long wire when a thunderstorm is near. Disconnect it from the radio when you are not listening, and leave the plug outside or grounded.
- **Static.** A long wire collects charge from wind, rain and snow even in fine weather. It can destroy a receiver's input. A transformer or a resistor that connects the wire to ground for direct current lets the charge flow away ([design rules](./design-rules.md#protection)).
- **Power lines.** Never run a wire over, under or near a power line, or where it could fall onto one.
- **Mains earth.** Do not use the earth contact of a mains socket as a radio ground.
- **Reception rules.** Listen to what is meant for the public: broadcasting, public weather services, amateur radio. In Germany other radio traffic is protected by law.

## Terms {#terms}

| Term                 | Meaning                                                                                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Counterpoise         | A wire or metal surface that serves as the ground side where there is no real earth connection.                                                                                                                                                                          |
| Coax                 | Coaxial cable: an inner wire inside a shield of braid. Usual types have 50 or 75 ohms.                                                                                                                                                                                   |
| Impedance            | The resistance a source or an input shows to a radio signal, in ohms. Cables and many receiver inputs are built for 50 ohms.                                                                                                                                             |
| High-impedance input | An input of many thousand ohms. It takes almost no current, so it does not load a short rod. Portable radios with a rod usually have one.                                                                                                                                |
| Balanced, unbalanced | A balanced antenna has two equal halves (loop, dipole). An unbalanced one works against ground (rod, wire). Coax is unbalanced.                                                                                                                                          |
| Balun, unun          | Small transformers. A balun joins a balanced antenna to coax; an unun joins an unbalanced wire to coax. Both can change the impedance, for example 9:1.                                                                                                                  |
| Common-mode current  | Current on the outside of a cable's shield. It turns the cable into part of the antenna.                                                                                                                                                                                 |
| Choke                | Ferrite around a cable that blocks common-mode current and lets the signal inside pass.                                                                                                                                                                                  |
| Resonance            | The frequency at which an antenna or a tuned circuit responds most strongly.                                                                                                                                                                                             |
| Null                 | A direction from which an antenna hears almost nothing.                                                                                                                                                                                                                  |
| Active antenna       | A small antenna with an amplifier built in at the antenna itself. It needs a power supply.                                                                                                                                                                               |
| Near field           | The zone close to a source, out to about the wavelength divided by 2π (48 m at 1 MHz, 3 m at 15 MHz), where its fields fall much faster with distance than further out. Household noise reaches you partly this way, partly as an ordinary wave and partly along cables. |
| Effective height     | The length that turns a field strength into a voltage: volts per metre times metres. Half the length for a short rod on the ground.                                                                                                                                      |
| Noise figure         | A receiver's own noise, in dB above the thermal noise that nothing at room temperature can get below.                                                                                                                                                                    |
| Probe, short antenna | A rod or wire much shorter than a quarter of the wave. It takes on the voltage of the field where it stands and does not resonate.                                                                                                                                       |
| Polarisation         | The direction of a wave's electric field: horizontal or vertical. Crossed means at right angles to the antenna.                                                                                                                                                          |
| Broadside            | Sideways on: at right angles to a rod or wire. The direction from which it hears best.                                                                                                                                                                                   |

## Sources {#sources}

- ITU-R Recommendation [P.372, Radio noise](https://www.itu.int/rec/R-REC-P.372) (edition P.372-18, 2026): natural and man-made noise against frequency, the formulas and constants of the noise graph, their spread and limits, the maps of lightning noise; the basis for "outside noise is the limit below 30 MHz".
- Pieter-Tjerk de Boer, PA3FWM: [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) (what a short rod measures, why its shape does not matter, the limit of the probe picture, no reception without a ground side, no response straight up), [Grounding of MiniWhip and other active whip antennas](https://www.pa3fwm.nl/technotes/tn09d.html) (the ground as part of the antenna, noise on the ground side, when a choke helps) and [Near and far field](https://www.pa3fwm.nl/technotes/tn25b-near-far-field.html) (the boundary at the wavelength divided by 2π, how fast fields fall inside it).
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf) (2023, machine-translated): effective height, signal against mounting height and its 15 % limit, and when more antenna stops improving the SNR. His [Miniwhip compendium](https://www.dl4zao.de/_downloads/miniwhip-compendium_dl4zao.pdf) (2025): the null of a short vertical antenna for waves from above.
- RSGB EMC Committee: [The Background Noise on the HF Amateur Bands](https://rsgb.org/main/files/2017/12/221216-Noise-leaflet-issue-2.pdf) (2017): the 6 dB by which the outside noise should exceed the receiver's.
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf) (translated from Dutch): his measurements at 150 to 500 kHz of noise against distance from a house with a whip and with a loop, of walls (31.5 and 40 dB), of the mains earth (7 dB) and of a cable inside the house (8 dB). One site each.
- K. Fockens, R. Vogt-Ardatjew, F. Leferink, University of Twente: [Propagation Measurements and Analysis on MF and HF Bands in Urban Areas in The Netherlands](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf), IEEE Transactions on Electromagnetic Compatibility 64(3), 2022: the fall of 27 to 43 dB per tenfold distance between 10 m and 1 km.
- ITU-R [Handbook on Ground Wave Propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-59-2014-PDF-E.pdf) (2014): what buildings take from a mediumwave signal. ITU-R Report [BS.2214](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2214-4-2019-PDF-E.pdf): the 10 dB that planners allow for crossed polarisation.
- Silicon Labs (Skyworks) [AN383, antenna guidelines](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the telescopic rod as a capacitive source on FM too, "Maximize whip antenna length".
- Tom Rauch, W8JI: [Magnetic receiving loops](https://www.w8ji.com/magnetic_receiving_loops.htm): a small loop does not sort signals from noise by field type; balance and symmetry are what count.
- John Doty: [Low noise antenna connection](https://groups.google.com/g/rec.radio.shortwave/c/O4NvXCQT748/m/OrJkJ7aL3hwJ) (rec.radio.shortwave, 1993) and his other posts there, [archived](https://www.byan-roper.org/steve/steve-at-play/shortwave-radio/): the unshielded lead-in and the ground wire as noise antennas, coax and two ground stakes as the remedy, his noise against distance from the house, a receiver's noise figure.
- Wikipedia for the general terms: [Antenna](<https://en.wikipedia.org/wiki/Antenna_(radio)>), [Loop antenna](https://en.wikipedia.org/wiki/Loop_antenna), [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna), [Counterpoise](<https://en.wikipedia.org/wiki/Counterpoise_(ground_system)>), [Balun](https://en.wikipedia.org/wiki/Balun), [Skywave](https://en.wikipedia.org/wiki/Skywave), [Near and far field](https://en.wikipedia.org/wiki/Near_and_far_field), [Liste der UKW-Hörfunksender in Deutschland](https://de.wikipedia.org/wiki/Liste_der_UKW-H%C3%B6rfunksender_in_Deutschland) (polarisation of FM transmitters).
- General radio knowledge, not tied to one source: the polarisation loss `cos(angle)`, the pattern of a rod with nulls off its ends, current flowing only in the surface of a conductor, a resonant antenna as a standing wave.
- The place table and the drawings are illustrations written for this page; the graphs are calculated from the formulas named in their captions. Nothing on these pages was measured for this site.
