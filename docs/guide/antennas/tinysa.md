# Measuring with a tinySA

What a tinySA, a small handheld spectrum analyser, can tell you about an antenna or a listening place, what it cannot, and five procedures. The methods that need only the radio are on [Measuring antennas](./measuring.md); read that page first.

## In short {#short}

- **Yes, for four things:** how much noise an antenna or a place collects across a whole band; where a noise source is; whether strong signals are overloading the radio; and, as a signal generator, what the radio's own meter readings mean.
- **No, for three things:** it does not measure the antenna itself (resonance, impedance, SWR: that is a [NanoVNA](./nanovna.md)); it cannot judge a telescopic rod as a portable radio uses it; and the Basic model does not see weak stations.
- **It compares, like every method here.** Same settings, same hour, antenna A then antenna B.
- **Its input is fragile.** Discharge a wire before you connect it, and never feed it the supply voltage of an active antenna ([limits](#limits)).
- **Nothing on this page has been tried for this site yet.** The figures are from the tinySA documentation; the examples are calculations.

## The instrument {#instrument}

A spectrum analyser sweeps across a range of frequencies and draws the strength at each one. The tinySA can also do the opposite and send a weak test signal of a known level.

|                          | tinySA Basic                              | tinySA Ultra                                       |
| ------------------------ | ----------------------------------------- | -------------------------------------------------- |
| Range for antenna work   | 100 kHz to 350 MHz (low input)            | 100 kHz to 800 MHz                                 |
| Narrowest filter (RBW)   | 3 kHz                                     | 0.2 kHz                                            |
| Weakest signal it shows  | -102 dBm with the 30 kHz filter           | -145 dBm with the 0.2 kHz filter and its amplifier |
| Built-in amplifier (LNA) | No                                        | Yes, 20 dB                                         |
| Input                    | 50 ohms, at most +10 dBm                  | 50 ohms, at most +6 dBm, at most 5 V DC            |
| Test signal              | 100 kHz to 350 MHz, -76 to -6 dBm, AM, FM | 100 kHz to 800 MHz, -115 to -19 dBm, AM, FM        |
| Level accuracy           | 2 dB                                      | 2 dB                                               |

From the tinySA specification pages. **RBW** (resolution bandwidth) is the width of the filter that sweeps across the band: a narrower one shows less noise and sweeps more slowly.

## Three limits to know first {#limits}

**1. Its input is 50 ohms.** A short rod is a tiny capacitor, and a 50 ohm input almost shorts it out ([short antennas](./design-rules.md#short-antennas)):

| Frequency | A 1 m rod into the tinySA | The same rod into a 25 pF radio input | Difference |
| --------: | ------------------------: | ------------------------------------: | ---------: |
|     1 MHz |                    -50 dB |                                -11 dB |      39 dB |
|     6 MHz |                    -35 dB |                                -11 dB |      24 dB |
|    15 MHz |                    -27 dB |                                -11 dB |      16 dB |

Calculated with 10 pF for the rod; not a measurement. So the tinySA sees far less from a telescopic rod than a portable radio does, and it says nothing about how well the rod works on that radio. Use it for antennas that are made for a cable (a loop or a wire with a transformer, an active antenna), or to compare **places** with one and the same simple wire.

**2. It has a noise floor of its own.** The Basic with its 3 kHz filter shows signals down to about -112 dBm (calculated from the table: a filter ten times narrower lowers the floor by 10 dB). On the classic signal meter, where S9 is -73 dBm and each S-unit 6 dB, that is about S3. Stations weaker than that do not show, though a receiver hears them. The Ultra with its amplifier goes far lower. Always check which floor you are looking at: unplug the antenna. If the trace does not drop, you were looking at the instrument, not at the band.

**3. Its input is easy to destroy.**

- **Static.** A long wire collects charge. Touch its end to ground before you plug it in, and prefer antennas whose transformer connects the wire to ground ([protection](./design-rules.md#protection)). Never connect an outdoor antenna when a thunderstorm is near.
- **Direct current.** An active antenna gets its supply through the coax. That voltage must never reach the tinySA: connect only the output of the antenna's power feed unit, the side meant for the receiver.
- **Strong signals.** Leave the input attenuator on automatic for the first look.

## Settings for antenna work {#settings}

The menus differ between models and firmware versions, so this table names functions, not buttons. The menu tree is in the [tinySA wiki](https://tinysa.org/wiki/).

| Setting      | Choose                                                                                                       | Why                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Mode         | Low input                                                                                                    | It covers longwave to FM.                                                     |
| Frequencies  | One band: for example 5.8 to 6.3 MHz for the 49 m band. For an overview 0.1 to 30 MHz, for FM 87 to 108 MHz. | A narrow span shows single stations; a wide one shows where the noise is.     |
| RBW          | The narrowest: 3 kHz on the Basic, 1 kHz or 0.2 kHz on the Ultra                                             | Lowest noise floor. The sweep gets slower.                                    |
| Attenuator   | Automatic at first. 0 dB for weak signals, once you have seen that nothing strong is there.                  | 0 dB gives the lowest floor, but the input then is no longer a clean 50 ohms. |
| Amplifier    | On, for weak signals (Ultra only)                                                                            | Lowers the floor.                                                             |
| Averaging    | On, over 8 to 16 sweeps, when you compare noise                                                              | Noise flickers; the average is steady enough to compare.                      |
| Maximum hold | On, when you look for stations that fade                                                                     | It keeps the highest value of each point.                                     |
| Stored trace | Store the trace of antenna A before you connect antenna B                                                    | Both are then on the screen together.                                         |
| Unit         | dBm                                                                                                          | The same unit as in the tables here.                                          |

The settings the ATS Mini firmware author used are on [TinySA link](/receivers/ats-mini-berndt/tinysa#settings).

## 1. The noise of a place or an antenna, across a band {#band-noise}

The best use of the instrument: the whole band at a glance, not one frequency at a time.

![A spectrum with frequency from left to right and level upwards. A red trace, A, has a high ragged floor with three station peaks. A green trace, B, has the same three peaks and a clearly lower floor. A dashed white line below both marks the analyser's own noise. Two yellow arrows from the top of the first peak down to each floor show that the peak stands further above the green floor.](./img/tinysa-two-traces.svg)

_The peaks are the stations, the ragged line between them is the noise. A lower floor under the same peaks is the better antenna or place. Illustration, not a measurement._

1. Set one band and the narrowest RBW, averaging on.
2. Connect antenna A, or go to place A. Wait until the trace is steady.
3. **Check the floor:** unplug the antenna. The trace between the stations must drop. If it does not, the antenna delivers too little for this instrument ([limit 2](#limits)).
4. Store the trace.
5. Connect antenna B, or go to place B, without changing a setting.
6. Compare.

| What you see                                   | Meaning                                                          |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| Same peaks, lower floor                        | Less noise: B is better.                                         |
| Peaks and floor up by the same amount          | B delivers more of everything. No gain for listening.            |
| Peaks up, floor the same                       | More station: B is better. Or the floor is the instrument's own. |
| Regular peaks at equal spacing, or broad humps | Man-made noise ([procedure 2](#noise-hunt)).                     |

The height of a station's peak above the floor next to it is how far that station stands above the noise, in the filter width you chose: the nearest thing to an SNR that the instrument gives. Shortwave stations fade, so compare floors, which are steadier, or use a ground-wave station ([test signals](./measuring.md#test-signals)).

## 2. Hunting a noise source {#noise-hunt}

1. Make a probe: a short wire, or a few turns of wire about 10 cm across on a piece of coax. It should be a poor antenna, so that it responds only to what is near.
2. Set a wide span, 0.1 to 30 MHz.
3. Walk the probe along cables, chargers, lamps and screens. The trace rises near a source.
4. Switch the suspect off. If the pattern disappears, you have found it.

Typical patterns (general experience, not from the sources): a comb of peaks at equal spacing is a switching power supply; a broad plateau over several MHz with sharp gaps is data on power or telephone lines. Then confirm on the radio that the SNR of a station rises when the source is off.

## 3. Is the radio being overloaded? {#overload}

A larger antenna also delivers more of the strongest signals in the air, and those are often not in the band you listen to: local FM and mediumwave transmitters.

1. Connect the antenna, attenuator on automatic.
2. Sweep the instrument's whole range.
3. Put a marker on the highest peak and note its frequency and level.

There is no documented overload level for the ATS Mini, so the number is useful only as a comparison: if a new antenna raises the strongest signal by 20 dB and the radio's SNR falls, overload is the likely reason. Lower the radio's gain, or shorten the antenna.

## 4. The tinySA as a test signal {#generator}

Switched to output, the tinySA sends a steady signal of a known level. Two uses.

**What do the radio's numbers mean?** A radio's signal meter is usually not calibrated ([limits of the ATS Mini's numbers](/receivers/ats-mini-berndt/signal#limits)). With a known signal you can make your own table:

1. Connect the tinySA's output to the radio's antenna socket with a short coax. On a high-impedance radio, add a 50 ohm terminator at the radio ([matching](./design-rules.md#matching)). Without it the voltage at the radio is up to twice as high (6 dB).
2. Set the frequency to an empty channel in the band, the level to the lowest value, AM with a 1 kHz tone so that you hear it.
3. Tune the radio to it. Raise the level in steps of 10 dB and note the radio's reading at each step.

| tinySA level | On a 50 ohm scale   | Radio shows (your reading) |
| -----------: | ------------------- | -------------------------- |
|      -73 dBm | S9, 34 dBµV         |                            |
|      -63 dBm | S9 + 10 dB, 44 dBµV |                            |
|      -53 dBm | S9 + 20 dB, 54 dBµV |                            |
|      -43 dBm | S9 + 30 dB, 64 dBµV |                            |

dBµV is dBm plus 107 at 50 ohms. The Basic starts at -76 dBm, so it reaches only the upper part of the scale; the Ultra goes down to -115 dBm.

**A steady signal for A against B.** A short wire of 10 to 20 cm on the tinySA's output, a few metres away, gives a signal that does not fade. Antennas can be compared on it at any hour.

- It shows how sensitive an antenna is and where its nulls are. It does not show how the antenna does on a sky wave from far away, and it says nothing about noise.
- **It is a transmitter, however weak.** Use the lowest level that the radio still shows, a frequency on which nobody transmits, and switch it off when you are done. What is allowed differs by country; you are responsible for it.

## 5. One antenna for the radio and the tinySA {#together}

With a T adapter one antenna feeds both, and you see the band while you listen. The ATS Mini firmware supports this: the tinySA follows the radio's frequency, or the radio follows a marker ([TinySA link](/receivers/ats-mini-berndt/tinysa)). For a high-impedance radio the tinySA's 50 ohm input is at the same time the termination that the cable needs (inferred from the two input impedances, not tried).

## Reading it from a computer {#usb}

The tinySA shows up as a serial port over USB and takes text commands. That makes it possible to record traces and compare them later, or to let a program do the comparison.

| Command                                     | Does                                                                  |
| ------------------------------------------- | --------------------------------------------------------------------- |
| `version`, `info`                           | Shows the model and firmware.                                         |
| `sweep {start} {stop}`                      | Sets the range, in Hz. `k` and `M` are accepted: `sweep 5800k 6300k`. |
| `rbw 3`                                     | Sets the filter, in kHz. `rbw auto` returns to automatic.             |
| `attenuate auto`, `attenuate 0`             | Sets the input attenuator.                                            |
| `scan {start} {stop} {points} 3`            | Sweeps once and prints frequency and level for each point.            |
| `frequencies`, `data 2`                     | Print the frequencies and the levels of the last sweep.               |
| `marker 1 peak`                             | Puts marker 1 on the highest peak.                                    |
| `mode low output`, `level -73`, `output on` | Switch to the test signal.                                            |

From the tinySA wiki. There is no script for this in the repository yet.

## What to write down {#log}

A trace without its settings cannot be compared with anything. Note with every measurement: date and UTC, place, antenna, frequency range, RBW, attenuator, amplifier on or off, averaging, and the level of the floor and of one or two reference stations. The [log on Measuring antennas](./measuring.md#log) has room for it.

## Sources {#sources}

- tinySA wiki: [specification of the tinySA Basic](https://tinysa.org/wiki/pmwiki.php?n=Main.Specification), [specification of the tinySA Ultra](https://tinysa.org/wiki/pmwiki.php?n=TinySA4.Specification) and [USB interface](https://tinysa.org/wiki/pmwiki.php?n=Main.USBInterface), read on 1 December 2026: ranges, filters, weakest signal, input limits, test signal levels, accuracy, the commands.
- Wikipedia: [S meter](https://en.wikipedia.org/wiki/S_meter) (S9 as -73 dBm below 30 MHz, 6 dB per S-unit), [Spectrum analyzer](https://en.wikipedia.org/wiki/Spectrum_analyzer).
- The rod table, the Basic's floor with the 3 kHz filter and the dBµV column are calculations. The noise patterns and the two-trace drawing are illustrations. No procedure on this page has been carried out for this site.
