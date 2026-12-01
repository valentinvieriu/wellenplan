# Controlling AM reception

"AM" on this page means broadcast listening on longwave, mediumwave and shortwave with a small portable: a telescopic rod, or a reel wire of about 7 m. When a station is weak, noisy, fading or distorted, one of four different things is wrong, and each answers to a different lever. This page shows how to tell them apart and what each lever is worth. The ideas common to all antennas are on [Antenna basics](./index.md); FM has [its own page](./fm.md).

## In short {#short}

- Bad AM reception is one of four problems: too little signal for the receiver, noise from outside, fading, or too much signal. A signal and an SNR reading tell them apart ([Four problems](#four)).
- The ratio of station to noise in the air at your place is the ceiling. Antenna and receiver can only lose from it ([What arrives](#arrives)).
- In a model, a bare rod outdoors delivers less outside noise than the receiver makes itself, so a ground or more wire still helps there. A 7 m wire is far above that line, and indoors even the rod is ([The noise budget](#noise)).
- More rod or wire raises station and outside noise together. It helps only as far as the receiver was the limit ([The antenna](#antenna)).
- A ground is the largest free gain for a radio that stands alone, and it brings its own noise with it ([The ground](#ground)).
- Against outside noise only the place helps: away from houses and cables, and with a rod on longwave and mediumwave out from behind walls ([The place](#place)).
- Fading is made in the ionosphere. No antenna, gain control or filter repairs it; another frequency of the same broadcaster can ([Fading](#fading)).
- A long wire can deliver too much. Then less gain or less antenna is better ([Overload](#overload)).
- Half the filter width removes 3 dB of noise and half the treble. The right hour and band are worth more than everything else ([Receiver-side levers](#receiver)).
- Nothing here was measured for this site. The [table of levers](#levers) gives the status of every number, and the [procedure](#procedure) puts the levers in order.

## Four problems, four answers {#four}

Three levels decide what you hear: the station, the noise that arrives from outside with it, and the noise the receiver makes itself. What counts is the **signal-to-noise ratio (SNR)**: how far the station stands above the noise, in [decibels](./measuring.md#decibels) (dB).

![Four small level drawings in two rows, each with a blue line for the receiver's own noise, a red block for outside noise and a yellow bar for the station, and under each drawing how the problem shows and what helps. Too little signal: station and outside noise both lie below the blue line, and the station is drawn faint. Outside noise: the red block stands far above the blue line and the station only just above the red block. Fading: the station is drawn twice, as a tall bar and as a faint bar in a dip that lies inside the red block, with an arrow between the two heights. Too much signal: tall white bars of other stations reach past a dashed line marked as the first stage's limit, and red ghost bars stand between them.](./img/am-four-problems.svg)

_The same weak station, four different reasons. Find the drawing that matches what your readings do. Illustration._

| Problem                            | What happens                                                                                  | How it shows                                                                                                         | What acts on it                                  |
| ---------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Too little signal for the receiver | Station and outside noise both arrive below the receiver's own noise.                         | On an empty channel the hiss hardly changes when the antenna is connected. The SNR rises when you pick the radio up. | [Ground](#ground), then [more antenna](#antenna) |
| Noise from outside                 | The outside noise arrives well above the receiver's own, and the station is not far above it. | The hiss rises clearly with the antenna. More antenna raises the signal reading and leaves the SNR where it was.     | [Place](#place), [bandwidth](#receiver)          |
| Fading                             | The station swings in strength. The noise does not.                                           | Signal and SNR rise and fall together. The sound distorts in the dips.                                               | [Another frequency](#fading)                     |
| Too much signal                    | All stations together deliver more than the receiver's first stage can handle.                | A bigger antenna raises the signal reading and lowers the SNR. Stations appear where they do not belong.             | [Less gain or less antenna](#overload)           |

Two can be present at once. The [procedure](#procedure) at the end takes them in order.

## What arrives {#arrives}

**Station and noise are both in the air before any antenna is involved. Their ratio there is the best any setup can deliver at that place.**

Longwave and mediumwave arrive along the ground by day and, after dark, also from the sky over far longer distances. Shortwave arrives from the sky, on bands that change with the hour. [Radio basics](/guide/radio-basics#propagation) explains why and the [Planner](/tools/planner) estimates it for your place. If the station does not arrive, nothing on this page helps.

What arrives has a **field strength**: the voltage the wave produces across one metre of space, in microvolts per metre (µV/m). Noise can be written in the same unit. ITU-R P.372 gives man-made noise as a noise figure `F_a` in dB ([graph](./index.md#noise)) and the conversion `E_n = F_a + 20·log10(f) + 10·log10(b) - 95.5`, in dB above 1 µV/m, with `f` in MHz and the filter width `b` in Hz. For a 6 kHz filter:

| Surroundings |     1 MHz |     6 MHz |    15 MHz |
| ------------ | --------: | --------: | --------: |
| Residential  |  5.5 µV/m |  2.8 µV/m |  1.9 µV/m |
| Rural        |  3.0 µV/m |  1.5 µV/m |  1.1 µV/m |
| Quiet rural  | 0.62 µV/m | 0.29 µV/m | 0.19 µV/m |

_Calculated from P.372-18, not measured. Outdoor medians; a tenth of the time the noise is some 10 dB higher._

So in a residential street a mediumwave station that arrives with 55 µV/m is ten times the noise, 20 dB. One that arrives with 5.5 µV/m is level with it. No bigger antenna lifts it out; only a quieter place can. After dark, distant lightning adds natural noise on mediumwave and the lower shortwave bands that is about as strong as the residential line (read by eye from the ITU's world maps, to about 5 dB). The table is for outdoors: P.372 has no figures for a room on these bands.

## The noise budget, band by band {#noise}

**Which problem you have depends on how much of the outside noise your antenna brings to the receiver's input, compared with the noise the receiver makes itself.**

A rod turns a field into a voltage in two steps. It picks up the field over its effective height, for a short rod over ground half its length: `V = E × h/2`. Then the rod's small capacitance shares that voltage with the receiver's input capacitance, and `C_a / (C_a + C_in)` of it arrives ([the divider](./telescopic.md#divider)). Station and outside noise pass through both steps alike, so their ratio is untouched. The receiver then adds its own noise, a fixed amount. If the outside noise arrives above that amount, it sets the limit and only a quieter place helps. If it arrives below, the receiver's hiss covers the weak stations, and more voltage helps.

A worked number: 6 MHz, residential surroundings, a 0.76 m rod of about 9 pF on an input of 25 pF (the round figure Peter Neufeld gives for the reference radio). In a 2 kHz filter the noise field is 1.6 µV/m. Times 0.38 m is 0.60 µV, and `9 / (9 + 25) = 0.26` of that arrives: 0.16 µV. The receiver's own noise follows from the datasheet of the Si473x, the receiver chip in the reference radio and many small portables. It needs 25 µV for a tone at 30 % modulation to stand 26 dB above the noise in that filter: `0.3 × 25 µV / 10^(26/20) = 0.38 µV`. So the outside noise is 7 dB below the receiver's. A vertical 7 m wire in the same place delivers `1.6 µV/m × 3.5 m × 0.65 = 3.6 µV`: 20 dB above it.

![Three panels with the same axes: frequency from 1 to 20 MHz across, and up the side the outside noise at the receiver's input in dB relative to the receiver's own noise, from 40 below to 40 above, with a blue line at zero. The area above the blue line is tinted red and marked as the zone where outside noise is the limit and only the place helps; the area below is tinted blue and marked as the zone where the receiver is the limit and a ground or more wire helps. The panels are residential, rural and quiet rural. Each has four red lines that fall gently to the right, labelled at their right ends. In the residential panel the 0.5 m rod runs from 7 dB below the blue line to 17 below, the 0.76 m rod from 1 below to 12 below, the same rod with an earth lead from 10 above to zero, and the 7 m wire from 26 above to 16 above; two dots mark the worked example at 6 MHz, 20 dB above for the wire and 7 dB below for the rod. In the rural panel every line is 5 dB lower. In the quiet rural panel every line is about 19 dB lower, so only the wire reaches the blue line. A bar 10 dB long shows how far the model can be off either way.](./img/am-noise-budget.svg)

_Above the blue line the outside noise sets the limit and only the place helps. Below it the receiver does, and a ground or more wire still helps. A model, good to about 10 dB either way: calculated from P.372 outdoor medians and the Si473x datasheet sensitivity, not measured._

The lines fall only gently, because as a field strength the noise is nearly the same on every band. An antenna moves its whole line: from a 0.5 m rod to 0.76 m by 6 dB, an earth lead from table height by another 11 dB, a 7 m wire by 27 dB over the 0.76 m rod. The surroundings do the same: rural is 5 dB below residential, quiet rural 19 to 20 dB. What the model says:

- **A bare rod outdoors is below the line** on every shortwave band, and near it only on mediumwave in residential surroundings. There a ground or more wire does improve the SNR.
- **An earth lead or a few metres of wire cross the line** in residential surroundings.
- **A 7 m wire is 16 to 26 dB above it** in residential surroundings and 10 to 20 dB in rural ones. From there on only the place matters.
- **Indoors the picture turns round.** At a desk the noise of the house is far above these outdoor medians, so even the rod is limited by outside noise.

What it leaves out: the medians move by 5 to 10 dB with the hour and the street. The sensitivity is the chip's, tested at 520 kHz, not a finished radio's. The rod stands on a perfect ground; a radio alone on a table is about 8 dB lower ([the ground model](./telescopic.md#ground)). The wire is treated as a short vertical probe, which understates it above about 10 MHz, and a sloping wire is about 5 dB lower. Night-time lightning noise is not included.

So the model says what to expect and the **noise test** decides: on an empty channel, does the hiss rise when the antenna is connected? ([Is the antenna big enough?](./measuring.md#enough-antenna)) A rise of 3 dB leaves 3 dB of SNR to gain with more antenna, 6 dB leaves 1.3 dB, 10 dB leaves 0.5 dB ([graph](./index.md#enough)).

## The antenna as a lever {#antenna}

**More rod or wire multiplies station and outside noise by the same factor. It improves the SNR only as far as the receiver's own noise was the limit** ([why a bigger antenna stops helping](./index.md#enough)).

A longer antenna gains twice: more effective height, and a larger share at the divider. From a 0.5 m rod to 0.76 m that is 3.6 dB plus 2.2 dB, about 6 dB. From the 0.76 m rod to a vertical 7 m wire it is 19 dB plus 8 dB, 27 dB (calculated; [the divider](./telescopic.md#divider)).

A worked number: at 6 MHz in residential surroundings the rod leaves the outside noise 7 dB below the receiver's, which costs 8 dB of SNR. The wire delivers 27 dB more signal and wins those 8 dB back. The other 19 dB lift station and noise together and change nothing you can hear ([drawn as levels](./reel-wire.md#enough)). Indoors, where the rod is already above the line, the same wire adds 27 dB to the signal reading and nothing to the SNR.

More antenna does not reduce noise and does not touch [fading](#fading). The stretch of wire between the radio and the window is antenna too, in the noisiest place ([the noise a wire brings in](./reel-wire.md#noise)). And enough of it causes [overload](#overload).

What to do: pull the rod out fully, since that part is free ([when the rod is enough](./telescopic.md#enough)). Run the noise test before adding wire. After adding it, read both numbers: signal up and SNR up means the receiver was the limit; signal up and SNR unchanged means you are at the ceiling. No band is "tuned" for 7 m on an input of this kind ([7 m on each band](./reel-wire.md#bands)).

## The ground as a lever {#ground}

**For a radio that stands alone, a ground is the largest gain that costs nothing.**

The receiver measures between the rod and its own ground side. If that side floats, most of the voltage is lost between the case and the room: about 8 dB for a small radio alone on a table, by the simplified model on [The telescopic antenna](./telescopic.md#ground). A hand or a few metres of loose wire recover nearly all of it. A lead that reaches real earth does more. The radio's height above the earth is then added to the rod's effective height (DL4ZAO): from a table 1 m high, 0.38 m becomes 1.38 m, which is 11 dB. That is the "earth lead" line in the model figure, and in residential surroundings it carries the rod across the blue line.

Try, in this order: hold the radio; lay a loose wire of a few metres from the radio's ground side along the floor ([counterpoise](./build-sheets.md#counterpoise)); outdoors, run a lead to a stake in the soil.

The limit: whatever is on the ground side is part of the antenna, and its noise comes in at full strength. Roelof Bakker (PA0RDT) measured 7 dB more noise when he connected his receiver's ground to the mains earth, on longwave at his house. A cable to a charger does the same. So judge a ground by the SNR, not by the signal reading, and do not use a mains earth ([safety](./index.md#safety)).

## The place as a lever {#place}

**Once the outside noise is the limit, moving is the only lever left on the antenna side.**

The station comes from hundreds of kilometres away, the man-made noise from metres away, so a few steps change one and not the other. Beyond 10 m from houses a test signal in Dutch residential areas fell by 27 to 43 dB for every tenfold distance (Fockens and others, 2022): 8 to 13 dB per doubling. The graph, the reasons and what is known about walls are on [Antenna basics](./index.md#place). For AM listening that means:

- **On shortwave, distance from houses.** 20 m from the nearest house instead of 10 m is worth 8 to 13 dB of SNR, if that house was your main source. No antenna change does that once you are above the line.
- **On longwave and mediumwave with a rod, out of the building.** A rod senses the electric field, and at 400 kHz Bakker measured 31.5 dB less of it inside a brick house and 40 dB inside a concrete building (one measurement each). The magnetic field, which a ferrite rod uses, loses about 7 dB on mediumwave on average (ITU handbook). With a short whip he found the noise of his house "virtually gone" 5 m from it, on 150 to 500 kHz, while a loop, which senses the magnetic part, heard it unchanged from 1 m to 7 m (one house, not a law). So outdoors a rod can gain the station and lose the noise in one step. For shortwave no wall figure was found.
- **Cables first.** Some noise arrives along cables, not through the air. P.372's lines leave it out, and walking away does not shake it off. Bakker had 8 dB more noise with a cable run through the house; John Doty found conducted noise 18 dB above what his antenna picked up, at 10 MHz. Run on battery and unplug every cable before you judge a place.

## Fading {#fading}

**Fading is the station cancelling itself on the way to you. It happens before the antenna, so nothing at the antenna or in the receiver undoes it.**

A sky wave usually arrives over two or more paths of different length. The paths add where their waves arrive in step and cancel where they arrive opposed, and which of the two happens depends on the frequency: a path difference that is a whole number of wavelengths at one frequency is half a wavelength off at another. The result is a row of notches across the spectrum, `1 / delay difference` apart: 0.1 ms of delay (30 km of extra path) puts a notch every 10 kHz, 1 ms one every 1 kHz. As the ionosphere moves, the notches drift. A wide dip takes the whole station down. A narrow notch takes out part of it: **selective fading**.

![Three rows, one for each of three moments. On the left of each row is the spectrum of an AM signal as it arrives, a tall carrier in the middle with a sideband on either side, under a white curve for what the two paths together let through, which has deep notches 10 kHz apart. Grey shapes show the signal as sent wherever less of it arrives. On the right of each row is the sound the receiver makes of a single test tone. First row: the notches lie on either side of the signal and the tone is a clean wave. Second: a notch has moved into the upper sideband and the tone is weaker and bent. Third: a notch sits on the carrier, the sidebands are still there, and the tone has turned into a row of humps at twice its pitch.](./img/am-selective-fading.svg)

_Selective fading: a notch drifts through the signal. The worst moment is when it takes the carrier. Shapes computed from the two-path formula for a delay difference of 0.1 ms and one test tone; the notch depth and the three moments are chosen for the drawing. Illustration._

This is why AM distorts in a fade and does not only get quieter. An AM signal is a [carrier with two sidebands](/guide/radio-basics#modes), and a simple AM detector follows the outline of their sum. That outline is a copy of the sound only while the carrier is the strongest part. When a notch removes the carrier and leaves the sidebands, the outline folds over and the sound turns harsh (the textbook explanation; the ITU handbook states the effect: the sidebands "fade independently, giving rise to distortion of the modulation envelope").

On shortwave such a fade lasts "a fraction of a second to a few seconds" (ITU handbook). On mediumwave it is slow, about ten fades an hour at 1 MHz in Europe. Dips of 20 dB and more are normal (an estimate from the statistics the handbook gives). On the readings, signal and SNR swing together.

| Lever                                     | Effect on fading                                                                                                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A bigger antenna                          | None. Peaks and dips rise together, and the outside noise with them.                                                                                                |
| AGC (automatic gain control)              | Evens out the volume of a plain fade and raises the noise in the dip. Cannot repair a selective one.                                                                |
| A narrower filter                         | Less noise in the dip. Cannot bring back a carrier.                                                                                                                 |
| Another frequency of the same broadcaster | Helps: separate frequencies fade at different moments. The [Planner](/tools/planner) lists them. Practice, not a measurement.                                       |
| Listening to one sideband (USB or LSB)    | Where the radio offers it: the receiver supplies its own carrier, and you choose the sideband the notch is not in. Practice, not a measurement; needs exact tuning. |

A radio may also turn its volume down by itself in a deep dip (soft mute). That is a setting, not a fault: on the reference radio see [Settings](/receivers/ats-mini-berndt/signal#settings).

## Overload {#overload}

**A receiver has a ceiling as well as a floor, and the ceiling applies to the sum of everything the antenna delivers, not to the one station you tuned.**

In a small receiver the antenna signal reaches the first amplifier unfiltered. The Si473x datasheet says shortwave signals are "fed directly into the AMI pin in a wide band configuration"; the filter that selects your station comes later. So the first stage carries every station from longwave to 30 MHz at once. An amplifier stays proportional only for small voltages. When the total grows too large, two things happen. The stage starts to multiply the strong stations with each other (**intermodulation**), which makes new signals at the sums and differences of their frequencies: stations where there are none, a mediumwave programme in the middle of shortwave, a hiss that was not there. And the gain control turns the input down to protect the stage, which pushes your weak station back towards the receiver's own noise.

![Two columns with a level scale. Left, within range: at the input several tall white stations, one small yellow station and a low red noise floor, all below a dashed line marked as the limit of the first stage; what the receiver makes of it is the same picture, with the yellow station clear of the noise. Right, too much: everything is higher by the same step and two of the tall stations reach past the dashed line; in what the receiver makes of it, red ghost signals have appeared between the stations, the floor is higher and ragged, and the yellow station barely shows. Between input and result a bar stands for the first stage, which every station passes at once, before the filter that selects one. A scale at the side marks 25 µV, where a station is 26 dB above the chip's noise, and 300 mV, where one station alone distorts: 82 dB apart.](./img/am-overload.svg)

_Overload is made in the first stage, before the filter that selects your station, so every strong station on any band counts. The two voltages are from the Si473x datasheet; the rest is a sketch. Illustration._

What is documented: the chip needs 25 µV for a station 26 dB above its noise and distorts a single station at 300 mV, 82 dB higher. In the model above, the 0.76 m rod delivers about 0.1 mV for every mV/m of field and a vertical 7 m wire about 2.3 mV, for every station on every band at once. One station alone would need 3 V/m to bring the rod to 300 mV, and 130 mV/m with the wire. Intermodulation starts below that point. How far below is not documented for AM, but Silicon Labs' own shortwave circuit puts a trap against mediumwave ahead of the chip. Not documented either is how well the chip rejects its image, a false copy of a very strong station 90 kHz from its real frequency (the intermediate frequency is 45 kHz). Reports of overload on this chip come from setups that deliver far more than a rod: a 25 dB amplifier, or an outdoor antenna on a cable (Neufeld). For 7 m of wire it depends on the transmitters near you ([overload with a reel wire](./reel-wire.md#overload)).

How to recognise it: the signal reading goes up and the SNR goes down when the antenna gets bigger. A noisy wire does the same, and one test separates the two. Lower the receiver's gain a few steps, or shorten the antenna. If the SNR recovers, it was overload. If it stays where it is, station and noise fell together: it was noise. Other signs, as Neufeld reports them: "ghost signals", one programme riding on another, and a volume that pumps.

The remedy is less: less gain, an attenuator, a shorter rod, fewer metres of wire. It costs almost nothing while the outside noise stays above the receiver's own. With the wire of the worked example, 20 dB above the line, taking 10 dB away costs 0.4 dB of SNR.

## Receiver-side levers {#receiver}

**Bandwidth.** Noise is spread evenly over frequency, so the noise power that passes a filter is proportional to its width: `change in dB = 10·log10(new width / old width)`. Half the width is 3 dB less noise, whether the noise is the receiver's or from outside. The price is treble: the highest tone that passes falls in the same proportion. As a rule of thumb, speech stays clear while tones up to about 3 kHz pass, which is what a telephone line carries; below that it turns dull, then hard to follow. An AM signal carries every tone twice, above and below the carrier, so the strip of spectrum is twice as wide as the sound in it. Radios differ in which of the two widths they show; the ratio is the same. A narrow filter also cuts off a [neighbouring station](/guide/radio-basics#bandwidth), which can be worth far more than 3 dB. It does nothing against overload, which happens ahead of the filter.

![Graph. Across, on a logarithmic axis: the filter width from 1 to 6 kHz, with marks at the seven widths a common receiver chip offers. Up the side: the noise that passes, relative to the 6 kHz filter. A straight line falls from 0 dB at 6 kHz to 1.8 dB less at 4 kHz, 3 dB less at 3 kHz, 4.8 dB less at 2 kHz and 7.8 dB less at 1 kHz. A step from 6 to 3 kHz is marked: half the width, 3 dB less noise, half the treble. A second scale under the axis gives the highest tone that still passes, as a share of what the 6 kHz filter passes: two thirds at 4 kHz, half at 3 kHz, a third at 2 kHz, a sixth at 1 kHz.](./img/am-bandwidth.svg)

_Each halving of the filter width removes 3 dB of noise and half of the treble. Calculated from `10·log10(width / 6 kHz)`, not measured._

**Time and frequency.** The largest lever is not on the radio. The same broadcaster can be absent at noon and strong after dark, or weak on one band and clear on its other frequency in the same hour. The [Planner](/tools/planner) lists what is likely now and [How we calculate](/guide/how-we-calculate) says why.

**Gain.** Lowering it helps only against [overload](#overload). It does not make a clean signal better.

The reference radio's menu items are on its [Settings](/receivers/ats-mini-berndt/signal#settings).

## Band specifics {#bands}

|                                          | Longwave                                                           | Mediumwave                                                    | Shortwave                                  |
| ---------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------- | ------------------------------------------ |
| A 0.76 m rod is                          | 0.0005 wavelengths at 200 kHz                                      | 0.0025 wavelengths at 1 MHz                                   | 0.006 to 0.07 wavelengths                  |
| Man-made noise, residential median `F_a` | No figure: P.372's formula starts at 300 kHz                       | The highest: 72.5 dB at 1 MHz                                 | 64 dB at 2 MHz, falling to 37 dB at 20 MHz |
| Bare rod outdoors, in the model          | Not modelled                                                       | Near the line in residential surroundings, below it elsewhere | Below the line everywhere                  |
| Fading                                   | Slow: a notch can take 20 minutes to pass (de Boer, one recording) | At night, about ten fades an hour                             | Fractions of a second to a few seconds     |

**Mediumwave: why the rod seems so weak.** As a voltage probe the rod is no worse at 1 MHz than at 10 MHz: the divider has no frequency in it, and a station of 1 mV/m gives about 0.1 mV on a 0.76 m rod on either band. What differs is everything around it. The noise is highest here. Indoors the walls remove 30 to 40 dB of the electric field at 400 kHz ([above](#place)), while the house's own noise is at its strongest. Most portables do not use the rod on mediumwave and longwave at all. They have a **ferrite rod**, a coil on a magnetic core inside the case: it senses the magnetic field, which passes walls with little loss, it needs no ground, and it has two blind directions to turn towards a noise source. The receiver chip tunes that coil with a built-in capacitor (the Si473x expects 180 to 450 µH on mediumwave), and a tuned circuit steps the voltage up. A radio without a ferrite rod has nothing to tune and gets no such gain (an inference from the datasheet, not a measurement).

Such a radio can go outdoors or to an open window and get a [ground](#ground). A wire helps only where it is connected: on the reference radio one socket serves all bands ([its input](/receivers/ats-mini-berndt/antennas#input)), while on a radio with a ferrite rod the telescopic rod and the antenna socket usually serve shortwave and FM only. The step beyond is a [tuned loop](./types.md#tuned-loop).

**Mediumwave by day and by night.** By day only stations within about a hundred to a few hundred kilometres arrive, steadily, which makes them the best [test signals](./measuring.md#test-signals) there are. After dark stations from all over Europe arrive, and with them distant lightning noise, and fading wherever a station's ground wave and sky wave are about equally strong.

**Longwave** is steady: the ground wave carries for hundreds of kilometres by day and night. Bakker's measurements in [The place](#place) were made on and just above this band, so with a rod, listen outdoors or at an open window. **Shortwave:** in the model the bare rod is below the line on every band outdoors, so the ground comes first; after that the hour and the band decide more than any antenna.

## The levers at a glance {#levers}

| Lever                                                        | Acts on                                     | Expected size                                                                        | Status of the number                                                    |
| ------------------------------------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| Another hour or band                                         | A station that does not arrive              | From nothing to comfortable                                                          | The Planner's model: rules of thumb                                     |
| Another frequency of the same broadcaster                    | Fading                                      | Not known                                                                            | Practice                                                                |
| Distance from houses                                         | Outside noise                               | 8 to 13 dB per doubling, beyond 10 m                                                 | Measured (Fockens and others, a test signal in Dutch residential areas) |
| Out from behind walls, with a rod on longwave and mediumwave | Too little signal, outside noise            | 31.5 and 40 dB of electric field at 400 kHz                                          | Measured once each (Bakker). Shortwave: not known                       |
| Battery, no cables                                           | Outside noise that arrives by cable         | 8 dB (Bakker), 18 dB at 10 MHz (Doty)                                                | Measured, one site each                                                 |
| A ground: hand or counterpoise                               | Too little signal                           | About 8 dB for a radio alone on a table                                              | Simplified model                                                        |
| An earth lead from 1 m height                                | Too little signal                           | 11 dB more signal                                                                    | Calculated (DL4ZAO's formula)                                           |
| Rod of 0.76 m instead of 0.5 m                               | Too little signal                           | 6 dB more signal                                                                     | Calculated                                                              |
| 7 m of wire instead of a 0.76 m rod                          | Too little signal. Makes overload likelier  | 27 dB more signal; in SNR at most what the receiver was costing, 8 dB in the example | Model, about 10 dB either way                                           |
| Half the filter width                                        | Noise of both kinds, a neighbouring station | 3 dB, for half the treble                                                            | Calculated                                                              |
| Less gain, an attenuator, less antenna                       | Too much signal                             | Restores the SNR; no figure                                                          | Reported (Neufeld); size not known                                      |
| Listening to one sideband                                    | Selective fading                            | Not known                                                                            | Practice                                                                |
| AGC, a bigger antenna                                        | Fading                                      | None                                                                                 | From the mechanism                                                      |

"More signal" is not "more SNR": a lever that raises the signal raises the SNR only while the receiver is the limit ([worked number](#antenna)).

## A procedure for one station {#procedure}

For any radio that shows a signal strength and an SNR. Use AM, automatic gain and a wide filter, and watch for a minute before you note anything. Treat 3 dB as the smallest real change ([A against B](./measuring.md#a-b)).

1. **Should it be there?** Check the hour and the frequency in the [Planner](/tools/planner). Tune exactly onto the station.
2. **Is it fading?** If signal and SNR swing together, it is. Try the broadcaster's other frequencies, and judge every later step by the dips, not the peaks.
3. **Run the noise test** on an empty channel next to the station: antenna in, antenna out ([how](./measuring.md#enough-antenna)).
4. **The hiss hardly changes: too little signal.** Pick the radio up. If the SNR rises, the ground was missing: keep a counterpoise. Then go higher or outdoors, then add wire. Keep each step only if the SNR rises.
5. **The hiss rises clearly: outside noise.** Run on battery and unplug every cable. Walk away from devices, then from the house; with a rod on mediumwave or longwave, go outdoors. Narrow the filter. More antenna will not help.
6. **You added wire, the signal went up and the SNR went down.** Lower the gain a few steps or shorten the wire. SNR back: it was overload, so stay with less. SNR unchanged: the wire brought noise, so route it away from the house or take it off.
7. **Still weak at the best place with a clean ground:** the limit is in the air. Choose another hour or frequency.

On the reference radio the same steps, with its display and menus, are [one antenna session](/receivers/ats-mini-berndt/signal#antenna-session).

## Sources {#sources}

- ITU-R Recommendation [P.372-18, Radio noise](https://www.itu.int/rec/R-REC-P.372/en) (2026): the man-made noise medians and their spread, the conversion to a field strength (equation 7), the note that noise conducted along cables and indoor noise below 80 MHz are not covered, and the world maps of lightning noise.
- Skyworks (Silicon Labs) [Si4730/31/34/35-D60 datasheet](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/data-sheets/Si4730-31-34-35-D60.pdf), revision 1.2: AM sensitivity of 25 µV and its test conditions, 300 mV large-signal handling, the wide-band shortwave input, the ferrite rod inductances. [AN332](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf): the 45 kHz intermediate frequency, the filter widths of 1 to 6 kHz, soft mute. [AN383](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN383.pdf): the rod as a capacitance, the mediumwave trap in the shortwave circuit.
- ITU-R Handbook [The ionosphere and its effects on radiowave propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-32-1998-PDF-E.pdf) (1998): the causes and time scales of fading, selective fading and the distorted envelope, ten fades an hour at 1 MHz. ITU-R [Handbook on Ground Wave Propagation](https://www.itu.int/dms_pub/itu-r/opb/hdb/R-HDB-59-2014-PDF-E.pdf) (2014): building loss of the magnetic field on mediumwave, mean 6.7 dB, and its spread.
- K. Fockens, R. Vogt-Ardatjew, F. Leferink: [Propagation Measurements and Analysis on MF and HF Bands in Urban Areas in The Netherlands](https://ris.utwente.nl/ws/files/300194531/Propagation_Measurements.pdf), IEEE Transactions on Electromagnetic Compatibility 64(3), 2022: 26.6 to 43.1 dB per decade of distance.
- Roelof Bakker, PA0RDT: [The pa0rdt-Mini-Whip](https://dl1dbc.net/SAQ/Mwhip/Article_pa0rdt-Mini-Whip_English.pdf) (a translation of his Dutch article): noise against distance with a whip and with a loop, 31.5 and 40 dB of wall loss at 400 kHz, 7 dB from the mains earth, 8 dB from the cable indoors. All on 150 to 500 kHz, single measurements.
- Pieter-Tjerk de Boer, PA3FWM: [Selective fading](https://www.pa3fwm.nl/technotes/tn19b.html) (notch spacing of one over the delay, the slow notch on longwave) and [Fundamentals of the MiniWhip antenna](https://www.pa3fwm.nl/technotes/tn07.html) (the rod as a probe with a capacitive divider). The fading figure here is drawn from the formula, not from his pictures.
- Günter Fred Mandel, DL4ZAO: [Whip-Tipps](http://www.sonic.net/~n6gn/OSHW/BB/Whip-Tipps-EN.pdf) (2023, machine-translated): effective height, and the mounting height that is added to it.
- John Doty: posts in rec.radio.shortwave, 1993 to 1996 ([archive](https://www.byan-roper.org/steve/steve-at-play/shortwave-radio/)): conducted noise 18 dB above the antenna's own at 10 MHz.
- Peter Neufeld: [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/) (the input of about 1 megohm and 25 pF, overload with an external antenna, "ghost signals") and [Mr Orange (V3X) vs Mr Black (V4B)](https://peterneufeld.wordpress.com/2026/02/08/mrorangev3x-vs-mrblackv4b/) (overload behind a 25 dB amplifier: cross-modulation, pumping).
- Wikipedia: [Medium wave](https://en.wikipedia.org/wiki/Medium_wave) (ferrite rods, day and night), [Fading](https://en.wikipedia.org/wiki/Fading) (separate channels fade independently), [Voice frequency](https://en.wikipedia.org/wiki/Voice_frequency) (the telephone band).
- The model of the noise budget, its figure and all worked numbers are calculations made for this page from the sources above. Why an AM detector distorts without its carrier, and the remedies of another frequency and of one sideband, are general radio knowledge and practice. Nothing on this page was measured for this site.
