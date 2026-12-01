# Measuring with a NanoVNA

What a NanoVNA, a small vector network analyser, can tell you about an antenna and the parts around it, what it cannot, and six procedures. It is the counterpart of the [tinySA](./tinysa.md): the tinySA looks at what an antenna **receives**, the NanoVNA at what the antenna **is**.

## In short {#short}

- **It measures the antenna itself,** and cables, transformers and chokes: it sends a small signal of its own and measures what comes back or what passes through.
- **Good for six things here:** trimming an FM dipole; finding the resonance of a tuned loop; measuring the inductance of a loop or the capacitance of a rod; checking a transformer; checking a choke; checking a cable.
- **Not for noise or reception.** A perfectly matched antenna in a noisy place still receives noise. The verdict stays with [A against B](./measuring.md#a-b) on the radio.
- **A bad SWR on a short rod or a random wire means nothing.** Those antennas are not tuned and are not meant to match 50 ohms ([why SWR rarely matters](./measuring.md#swr)).
- **Calibrate first,** for the frequency range you measure, at the end of the cable you measure with ([calibration](#calibration)).
- **Nothing on this page has been tried for this site yet.**

## The instrument {#instrument}

|                  | NanoVNA-H                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Port CH0         | Sends the test signal and measures what is **reflected** (S11): one cable to the thing under test                                      |
| Port CH1         | Measures what **passes through** from CH0 (S21): the thing under test sits between the two ports                                       |
| Frequency range  | The design starts at 50 kHz; sellers of hardware version 3.7 name 9 kHz. Up to 1.5 GHz, above 300 MHz with harmonics of its oscillator |
| Points per sweep | 101                                                                                                                                    |
| Displays         | SWR, LOGMAG (dB), Smith chart, phase, resistance, reactance, and others                                                                |
| In the box       | Three calibration parts (OPEN, SHORT, 50 ohm LOAD), a through connector, two short cables                                              |

From the NanoVNA project site and user guide. For this site's antennas only the range from longwave to FM matters, and every version covers it.

## Reading the numbers {#numbers}

| Display              | Says                                                                                                                 | Use it for                         |
| -------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| SWR (on CH0)         | How well the thing matches 50 ohms. 1 is perfect.                                                                    | Finding the dip of a tuned antenna |
| LOGMAG of CH0, in dB | The same as "return loss": how much weaker the reflection is than the signal sent. More negative is better.          | Shallow dips that SWR hides        |
| SMITH (on CH0)       | Resistance and reactance at the marker. Current firmware also shows the reactance as an inductance or a capacitance. | Measuring L and C                  |
| LOGMAG of CH1, in dB | How much of the signal gets through. 0 dB is everything.                                                             | Chokes, cable loss                 |

What an SWR costs a listener:

| SWR | Reflected |   Lost |
| --: | --------: | -----: |
| 1.5 |       4 % | 0.2 dB |
|   2 |      11 % | 0.5 dB |
|   3 |      25 % | 1.2 dB |
|   6 |      51 % | 3.1 dB |
|  10 |      67 % | 4.8 dB |

Calculated. Even an SWR of 3 costs only about 1 dB, far below the 3 dB that a listener can notice, and it costs station and noise alike. For listening, SWR is a way to **find where an antenna is tuned**, not a grade.

## Calibration {#calibration}

The NanoVNA must be told where its cable ends and what "open", "short" and "50 ohms" look like there. Without it the readings are meaningless.

1. Set the frequency range: `STIMULUS`, then `START` and `STOP`.
2. `CAL`, then `RESET`.
3. Put the OPEN part on the end of the cable at CH0: `CAL`, `CALIBRATE`, `OPEN`.
4. Put the SHORT part on: `SHORT`.
5. Put the LOAD part on: `LOAD`.
6. For measurements through CH1 only: both ports on a load, `ISOLN`; then join the two cables with the through connector, `THRU`.
7. `DONE`, then `SAVE` and a memory number.

- **Redo it whenever you change the frequency range** (the user guide), and when you change the cable.
- **Wait until the trace is steady** before you press each button.
- For procedures that use only CH0, steps 3 to 5 are enough: skip step 6 and press `DONE`.

## Limits {#limits}

- **It measures the antenna as it stands.** Your hand, the table and the measuring cable are part of the result. Measure an antenna where it will be used, step back, and put a [choke](./design-rules.md#feed) on the measuring cable if the trace moves when you touch the cable.
- **It knows nothing about noise.** See [the tinySA](./tinysa.md) and the radio for that.
- **Its reference is 50 ohms.** For parts of a high-impedance system, such as a rod on a portable radio, read the capacitance or inductance, not the SWR.
- **Static destroys it.** Touch a wire's end to ground before you connect it. Never connect an outdoor antenna when a thunderstorm is near.
- **A big antenna brings stations in.** Strong broadcasters received by the antenna under test show as small spikes or ripples on the trace (general experience). Ignore them, or measure by day.

## 1. Trimming an FM dipole {#dipole}

![A graph of SWR against frequency from 80 to 120 MHz, with the FM band shaded. A red curve dips to 1.5 at 90 MHz, a green curve dips to 1.5 at 98 MHz, in the middle of the band.](./img/nanovna-swr-dip.svg)

_Before and after: the dip moved from 90 MHz into the middle of the band. Illustration, not a measurement._

1. Calibrate for 80 to 120 MHz.
2. Put the [dipole](./build-sheets.md#fm-dipole) where it will hang and connect its cable to CH0. Display SWR.
3. Find the dip with a marker. That is the frequency the dipole is tuned to.
4. **Dip below the band or the station you want:** the dipole is too long. Shorten both halves by the same amount. **Dip above:** too short.
5. The new length is `old length x dip frequency / wanted frequency`. A dipole that dips at 90 MHz with halves of 80 cm needs `80 x 90 / 98`, about 73 cm, for 98 MHz.

A plain dipole on 50 ohm cable bottoms out near SWR 1.5; that is normal. Cut less than the formula says and measure again.

## 2. The resonance of a tuned loop {#tuned-loop}

A [tuned loop](./types.md#tuned-loop) is measured without touching it.

1. Make a coupling loop: one turn of stiff wire, about a fifth of the big loop's width, on the end of the cable at CH0.
2. Calibrate for the band, for example 400 kHz to 2 MHz for mediumwave.
3. Hold the coupling loop inside the big loop, in the same plane. Display LOGMAG or SWR.
4. A sharp dip appears at the resonance. Turn the loop's capacitor: the dip moves.
5. Note the lowest and the highest frequency the capacitor reaches. That is the loop's range.

A narrow, deep dip means a sharp loop: strong, and in need of retuning often. Check the result against [the formula](./design-rules.md#loops).

## 3. Inductance and capacitance {#lc}

1. Calibrate at the end of a short cable, for a range that includes the frequency of step 3, for example 100 kHz to 30 MHz.
2. Connect the part between the centre pin and the ground of CH0. Display SMITH.
3. Put the marker at a frequency well below any resonance of the part, for example 1 or 2 MHz (for the coil of a mediumwave loop, 100 to 200 kHz), and read the value.

| Part                                   | Expect                                          | Tells you                                                                     |
| -------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- |
| An untuned loop, both ends on the port | A few µH. Peter Neufeld's two-turn loop: 5.6 µH | Whether your loop matches the [build sheet](./build-sheets.md#broadband-loop) |
| The coil of a tuned loop               | A few hundred µH for mediumwave                 | Which capacitor it needs ([formula](./design-rules.md#loops))                 |
| A telescopic rod on the centre pin     | Roughly 10 pF per metre                         | A check of the rule of thumb behind the [length table](./types.md#whip)       |

If the firmware shows only reactance X in ohms: `L = X / (2 x pi x f)` and `C = 1 / (2 x pi x f x X)`.

A rod's capacitance is measured against whatever the instrument's ground is connected to, so the reading changes when you hold the NanoVNA or lay it down. That is the [ground question](./index.md#ground) again, made visible.

## 4. Checking a transformer {#transformer}

A transformer is right when a resistor on one side looks like 50 ohms on the other.

1. Solder a small resistor across the high-impedance side, with leads as short as possible:

   | Transformer        | Resistor                      |
   | ------------------ | ----------------------------- |
   | 4:1 (turns 2:1)    | 200 ohms                      |
   | 6.25:1 (turns 5:2) | 312 ohms; 330 is close enough |
   | 9:1 (turns 3:1)    | 450 ohms; 470 is close enough |

2. Calibrate for 100 kHz to 30 MHz, connect the low-impedance side to CH0, display SWR.
3. Read the range over which the SWR stays low, say under 2. That is the range over which the transformer works.

A transformer that is fine at 7 MHz and poor below 1 MHz has too few turns or the wrong core material for the low bands ([transformers](./design-rules.md#transformers)).

## 5. Checking a choke {#choke}

A [choke](./design-rules.md#feed) should block current on the outside of a cable. Measure exactly that path.

1. Calibrate with both ports, including `THRU`.
2. Connect the **shield** at one end of the choked cable to the centre pin of CH0, and the shield at the other end to the centre pin of CH1. The inner wire stays unconnected.
3. Display LOGMAG of CH1.

| Reading | The choke is worth about |
| ------: | -----------------------: |
|  -10 dB |                 220 ohms |
|  -20 dB |                 900 ohms |
|  -30 dB |               3,100 ohms |
|  -40 dB |               9,900 ohms |

Calculated from `ohms = 100 x (10^(dB / 20) - 1)`, with the reading taken as a positive number. More is better; read it in the band where the noise is. Jim Brown's guide ([K9YC](http://audiosystemsgroup.com/RFI-Ham.pdf)) says what to aim for and how turns and material shift the range.

## 6. Checking a cable {#cable}

- **Is it whole, and how long?** `DISPLAY`, `TRANSFORM`, `TRANSFORM ON`, and set `VELOCITY FACTOR` (66 for ordinary solid coax, about 85 for foam TV cable; the cable's data sheet has the figure). With the far end open, a peak appears at the length of the cable. A peak that is nearer than the cable is long is a break or a bad plug.
- **How much does it lose?** Leave the far end open and display LOGMAG of CH0. The reading is the loss there and back: half of it is the loss of the cable.

## With the ATS Mini {#ats-mini}

- **Worth measuring:** the inductance of [Neufeld's loop](./build-sheets.md#broadband-loop) when you build it; the 9:1 board before and after its modification; the capacitance and length of the supplied telescopic antenna; any choke and cable you add.
- **Not worth measuring:** the SWR of the telescopic antenna. It is a short probe on a high-impedance input ([the antenna input](/receivers/ats-mini-berndt/antennas#input)).
- **An idea, not tried:** the radio's own antenna input should read as a small capacitor, about 25 pF by Neufeld's figure. The NanoVNA's test signal is a very strong signal for a receiver, so this is left open here.

## Reading it from a computer {#usb}

Like the tinySA, the NanoVNA is a serial port over USB with a text console; `help` lists its commands. The free program [NanoVNA Saver](https://github.com/NanoVNA-Saver/nanovna-saver) uses it to show sweeps with more points and to save them. There is no script for it in this repository.

## Sources {#sources}

- [NanoVNA project site](https://nanovna.com/): the frequency range and how it is reached, 40 dB of dynamic range up to 1.5 GHz from revision 3.4, the mixer change in revision 3.7, 101 points, the contents of the kit.
- [NanoVNA User Guide](https://cho45.github.io/NanoVNA-manual/) by cho45 (in Japanese): CH0 and CH1, the display formats, the calibration steps and when to repeat them, the STIMULUS and TRANSFORM menus. Read on 1 December 2026.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/): 5.6 µH, confirmed with a NanoVNA; the input of about 25 pF.
- Jim Brown, K9YC: [A ham's guide to RFI, ferrites, baluns and audio interfacing](http://audiosystemsgroup.com/RFI-Ham.pdf): chokes.
- Wikipedia: [Standing wave ratio](https://en.wikipedia.org/wiki/Standing_wave_ratio), [Return loss](https://en.wikipedia.org/wiki/Return_loss), [Scattering parameters](https://en.wikipedia.org/wiki/Scattering_parameters), [Smith chart](https://en.wikipedia.org/wiki/Smith_chart), [Time-domain reflectometer](https://en.wikipedia.org/wiki/Time-domain_reflectometer), [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna).
- The SWR table, the choke table and the dipole example are calculations. The coupling loop, the resistor test for transformers and the choke measurement are standard workshop methods, described from general knowledge; the 9 kHz lower limit is a seller's figure. The Smith marker showing L or C is the behaviour of current firmware, not stated in the user guide. No procedure here has been carried out for this site.
