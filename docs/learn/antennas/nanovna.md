# Measuring with a NanoVNA

A NanoVNA is a pocket antenna analyser. It sends a small signal of its own and measures what comes back or passes through. Use it to see where an antenna is tuned, and to check coils, transformers, chokes and cables. It says nothing about noise or reception: that takes the [radio](./measuring.md) or a [tinySA](./tinysa.md). The steps come from the user guide and were not tried on an instrument for this page.

::: warning Protect the ports
Static destroys them. Touch a wire's end to ground before you connect it, and never connect an outdoor antenna with a thunderstorm near.
:::

## Calibrate first {#calibration}

Calibration tells the instrument where its cable ends. Without it the readings mean nothing. Repeat it whenever you change the frequency range or the cable. The three small parts are in the box; menu names can differ slightly between firmware versions.

1. Set the range with `STIMULUS / START` and `STOP`.
2. Choose `CAL / RESET`, then `CAL / CALIBRATE`.
3. Put the OPEN part on the end of the cable at port **CH0**. Wait until the trace is steady, tap `OPEN`.
4. Put on the SHORT part, tap `SHORT`. Put on the LOAD part, tap `LOAD`.
5. **Only if you will use CH1:** with a LOAD on each port, tap `ISOLN`. Then join the two cables and tap `THRU`.
6. Tap `DONE` and save to a memory.

## Which display {#numbers}

| Display | Port | Shows                                                    | Use it for               |
| ------- | ---- | -------------------------------------------------------- | ------------------------ |
| SWR     | CH0  | The match to 50 ohms. 1 is perfect.                      | The dip of an antenna    |
| LOGMAG  | CH0  | The reflection in dB. More negative is better.           | Dips too shallow for SWR |
| SMITH   | CH0  | Resistance, and inductance or capacitance, at the marker | Coils, rods, capacitors  |
| LOGMAG  | CH1  | What gets through, in dB. 0 dB is everything.            | Chokes                   |

**Do not chase a low SWR.** It costs station and noise alike: 0.5 dB at an SWR of 2, 1.2 dB at 3, 3 dB at 6. Even at 3 the loss is less than you can hear. For listening, SWR only shows where an antenna is tuned. On a short rod or a random wire it means nothing.

**Your hand, the table and the cable are part of the measurement.** Measure an antenna where it will be used, and step back. If the trace moves when you touch the cable, put a [choke](./design-rules.md#feed) on it. Strong stations show as small spikes: ignore them.

## Trim an FM dipole {#dipole}

![SWR against frequency from 80 to 115 MHz for a wire dipole, with the FM band shaded. Before trimming the curve dips to 1.5 at 90 MHz. After trimming it dips to 1.5 at 98 MHz, in the middle of the band, and stays below SWR 2 for 6 MHz.](./img/nanovna-swr-dip.svg)

_The bottom of the dip is the frequency the dipole is tuned to. Shorter halves move it up. Calculated for thin wire._

1. Calibrate for 80 to 120 MHz.
2. Hang the [dipole](./build-sheets.md#fm-dipole) where it will be used, connect its cable to CH0 and show SWR.
3. Put the marker on the dip and read its frequency.
4. Dip too low: the dipole is too long. Dip too high: it is too short.
5. Work out the new length of each half: `old length x dip / wanted frequency`. With halves of 80 cm and a dip at 90 MHz, 98 MHz needs `80 x 90 / 98`, about 73 cm.
6. Cut both halves equally, a little less than calculated, and measure again.

A plain dipole on 50 ohm cable gets down to about SWR 1.5. That is normal.

## Find the resonance of a tuned loop {#tuned-loop}

![Two ways to connect. Left: a tuned loop with its tuning capacitor, and a single small turn of wire from port CH0 held inside it without contact. Right: a choke whose cable shield goes from the centre pin of CH0 to the centre pin of CH1.](./img/nanovna-connect.svg)

_Left: the small loop does not touch the big one. Right: for [the choke](#choke)._

1. Calibrate for the band, for example 400 kHz to 2 MHz for mediumwave.
2. Put one turn of stiff wire, about a fifth as wide as the big loop, on the cable at CH0.
3. Hold it inside the [tuned loop](./types.md#tuned-loop), in the same plane, and show LOGMAG.
4. Turn the loop's capacitor. A sharp dip moves with it: that is the resonance.
5. Note the lowest and the highest frequency you reach. That is the loop's range.

A narrow, deep dip means a strong loop that needs retuning often. Compare the range with [the formula](./design-rules.md#loops).

## Measure a coil or a capacitance {#lc}

1. Calibrate at the end of a short cable, for 100 kHz to 30 MHz.
2. Connect the part between the centre pin and the ground of CH0 and show SMITH.
3. Put the marker well below any resonance: 1 or 2 MHz, or 100 to 200 kHz for the coil of a mediumwave loop. Read the value.

| Part                                                          | Expect                |
| ------------------------------------------------------------- | --------------------- |
| [Broadband loop](./build-sheets.md#broadband-loop), two turns | 5.6 µH (Neufeld)      |
| Coil of a mediumwave loop                                     | A few hundred µH      |
| Telescopic rod on the centre pin                              | About 10 pF per metre |

If the display shows only the reactance X in ohms: `L = X / (2 x pi x f)`, `C = 1 / (2 x pi x f x X)`. A rod's reading changes when you pick the instrument up, because your body becomes part of its [ground](./index.md#ground).

## Check a transformer {#transformer}

A good transformer makes a resistor on one side look like 50 ohms on the other.

1. Solder a resistor across the high-impedance side, with short leads: 200 ohms for 4:1, 330 for 6.25:1, 470 for 9:1.
2. Calibrate for 100 kHz to 30 MHz, connect the low-impedance side to CH0 and show SWR.
3. Read where the SWR stays under 2. That is the range the transformer works over.

If it is good at 7 MHz and poor below 1 MHz, it has too few turns or the wrong core for the low bands ([transformers](./design-rules.md#transformers)).

## Check a choke {#choke}

A choke should block current on the **outside** of a cable, so measure along the shield ([drawing](#tuned-loop)).

1. Calibrate both ports, including `ISOLN` and `THRU`.
2. Connect the shield at one end of the choked cable to the centre pin of CH0, and the shield at the other end to the centre pin of CH1. Leave the inner wire open.
3. Show LOGMAG of CH1 and read it in the band where your noise is.

| Reading | The choke is worth |
| ------: | -----------------: |
|  -10 dB |           220 ohms |
|  -20 dB |           900 ohms |
|  -30 dB |         3,100 ohms |
|  -40 dB |         9,900 ohms |

More is better. [K9YC's guide](http://audiosystemsgroup.com/RFI-Ham.pdf) says what to aim for, and how turns and core material shift the range.

## Check a cable {#cable}

- **Is it whole?** Leave the far end open. Set `DISPLAY / TRANSFORM / VELOCITY FACTOR` to 66 for solid coax or about 85 for foam TV cable, then `TRANSFORM ON`. A peak appears at the cable's length. If it comes sooner, there is a break or a bad plug.
- **What does it lose?** Leave the far end open and show LOGMAG of CH0. Half the reading is the cable's loss.

## With the ATS Mini {#ats-mini}

Worth measuring: the coil of a [loop](./build-sheets.md#broadband-loop) you build, its transformer, and any choke or cable you add. Not worth measuring: the SWR of the telescopic antenna, which is a short probe on a [high-impedance input](/receivers/ats-mini-berndt/antennas#input). Leave the radio's own antenna socket alone: the NanoVNA's test signal is very strong for a receiver.

## Save the curves {#usb}

The free program [NanoVNA Saver](https://github.com/NanoVNA-Saver/nanovna-saver) reads the instrument over USB, shows more than its 101 points per sweep, and saves them.

## Sources {#sources}

- [NanoVNA project site](https://nanovna.com/).
- cho45: [NanoVNA User Guide](https://cho45.github.io/NanoVNA-manual/) (in Japanese), displays, calibration and menus.
- Peter Neufeld: [Broadband magnetic loop for the MiniRadio](https://peterneufeld.wordpress.com/2026/03/16/broadband-magnetic-loop-for-the-miniradio/).
- Jim Brown, K9YC: [A ham's guide to RFI, ferrites, baluns and audio interfacing](http://audiosystemsgroup.com/RFI-Ham.pdf).
- Wikipedia: [Standing wave ratio](https://en.wikipedia.org/wiki/Standing_wave_ratio), [Smith chart](https://en.wikipedia.org/wiki/Smith_chart), [Dipole antenna](https://en.wikipedia.org/wiki/Dipole_antenna).
