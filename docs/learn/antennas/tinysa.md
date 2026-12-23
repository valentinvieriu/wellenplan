# Measuring with a tinySA

A tinySA is a pocket spectrum analyser: it draws the strength of everything on a whole band at once. Use it to compare the noise of two antennas or places, to find a noise source, to spot a station that overloads the radio, and as a test signal. Do the [tests with the radio alone](./measuring.md) first. The steps come from the tinySA wiki and were not tried on an instrument for this page, so menu names may differ on yours.

::: warning Protect the input

- **Static:** touch a wire's end to ground before you plug it in. Never connect an outdoor antenna with a thunderstorm near.
- **Supply voltage:** an active antenna is fed through its coax. Connect the tinySA only to the receiver side of the antenna's power unit, never to the side that carries the voltage. The input stands 5 V at most.
- **Strong signals:** +10 dBm is the limit for the Basic, +6 dBm for the Ultra. Keep the attenuator on automatic for the first look, and stay away from transmitting antennas.

:::

## What it cannot tell you {#limits}

- **How well a telescopic rod works.** The input is 50 ohms, which almost shorts out a short rod. A 1 m rod delivers 39 dB less into it than into a portable radio at 1 MHz, 24 dB less at 6 MHz and 16 dB less at 15 MHz ([why](./design-rules.md#short-antennas)). Use antennas made for a cable, or compare **places** with one and the same wire.
- **Whether a weak station is there.** The Basic shows signals down to about -112 dBm, roughly S3. A radio hears weaker ones.
- **Where an antenna is tuned, or its SWR.** That is a job for a [NanoVNA](./nanovna.md).

## Set it up {#settings}

Menu names are those of the tinySA Basic.

1. Connect the antenna to the **LOW** socket and choose `MODE / LOW INPUT`. It covers longwave to FM.
2. Set one band with `FREQUENCY / START` and `STOP`, for example 5.8 and 6.3 MHz for 49 m. For an overview take 0.1 to 30 MHz, for FM 87 to 108 MHz.
3. Set `FREQUENCY / RBW` to 3 kHz. This is the width of the filter that sweeps across the band. A narrow one shows less noise and sweeps more slowly.
4. Leave `LEVEL / ATTENUATE` on `AUTO`. If nothing strong is there, set it to 0 dB for the lowest noise. The input is a true 50 ohms only from 10 dB up.
5. For noise choose `TRACE / CALC / AVER 16`, which averages the flicker. For stations that fade choose `MAX HOLD`.
6. **Unplug the antenna.** The trace between the stations must drop. If it does not, you are looking at the instrument's own noise, and the antenna delivers too little for it.

## Compare two antennas or places {#band-noise}

![A chart of level in dBm against frequency from 5.8 to 6.3 MHz with two traces. Both show the same five stations as peaks. Between the peaks antenna A lies at about minus 92 dBm and antenna B at about minus 102 dBm, 10 dB lower. A dashed line at minus 112 dBm shows the level with the antenna unplugged.](./img/tinysa-two-traces.svg)

_The peaks are stations, the ragged line between them is noise. B brings the same stations with 10 dB less noise, so B is better. Calculated example._

1. Set the instrument up as above, with averaging, and connect antenna A or go to place A.
2. Wait until the trace is steady. Keep it with `TRACE / TRACE->TRACE`, which copies it to a second trace.
3. Connect antenna B, or go to place B. Change no setting.
4. Compare the two traces.

| What you see                          | Meaning                                               |
| ------------------------------------- | ----------------------------------------------------- |
| Same peaks, lower floor               | B is better: less noise                               |
| Peaks up, floor the same              | B is better, if the floor is not the instrument's own |
| Peaks and floor up by the same amount | No gain: B delivers more of everything                |
| Regular peaks, or broad humps         | Man-made noise: [find the source](#noise-hunt)        |

Shortwave stations fade, so trust the floors more than the peaks, or use a [steady station](./measuring.md#test-signals).

Write down with each trace: date and UTC, place, antenna, frequency range, RBW, attenuator and averaging.

## Hunt a noise source {#noise-hunt}

1. Make a probe: a few turns of wire, about 10 cm across, on a piece of coax. It hears only what is near.
2. Set a wide span, 0.1 to 30 MHz, and `DISPLAY / SWEEP ACCURACY / NOISE SOURCE`.
3. Move the probe along cables, chargers, lamps and screens. The trace rises near a source.
4. Switch the suspect off. If the pattern disappears, you have found it.
5. Check on the radio that the SNR of a station has risen.

Peaks at equal spacing usually come from a switching power supply. A plateau several MHz wide with sharp gaps is typical of data on power or telephone lines.

## Find what overloads the radio {#overload}

A bigger antenna also brings more of the strongest signals around, often local FM or mediumwave transmitters outside the band you listen to.

1. Connect the antenna, with the attenuator on `AUTO`.
2. Sweep the whole range, 0.1 to 350 MHz.
3. Read the frequency and level of the highest peak at the marker.
4. Repeat with the old antenna.

If the new antenna raises the strongest signal a lot and the SNR on the radio falls, overload is the likely reason. Lower the radio's gain, or shorten the antenna.

## Use it as a test signal {#generator}

Switched to output, the tinySA sends a steady signal of a known level. It shows what your radio's uncalibrated numbers mean.

1. Connect the tinySA's **LOW** socket to the radio's antenna socket with a short coax. A radio with a high-impedance input, such as the ATS Mini, also needs a [50 ohm resistor](./design-rules.md#matching) across its input. Without it the readings are up to 6 dB too high.
2. In the `MODE` menu choose the low output. Set the frequency of an empty channel, the lowest level, and `MOD / AM` so that you hear a tone.
3. Tune the radio to it and switch the output on.
4. Raise the level in steps of 10 dB and note the radio's reading at each step.

To compare with the radio's scale: `dBµV = dBm + 107` at 50 ohms. S9 on shortwave is -73 dBm, or 34 dBµV. The Basic goes from -76 to -6 dBm, the Ultra from -115 to -19 dBm.

**For A against B** a wire of 10 to 20 cm on the output, a few metres from the antenna, gives a signal that never fades. It shows an antenna's sensitivity and its nulls, but not how it does on distant stations or against noise.

::: warning It is a transmitter
Use the lowest level that the radio still shows, on a frequency where nobody transmits, and switch it off afterwards. What is allowed differs by country.
:::

## One antenna for the radio and the tinySA {#together}

With a T adapter one antenna feeds both, and you see the band while you listen. Use an antenna made for a coax cable, not a rod: the tinySA's 50 ohms would take most of a rod's signal. For a radio with a high-impedance input, those 50 ohms are also the termination that the cable needs. Set the attenuator to 10 dB or more for that.

The ATS Mini and a tinySA Basic can also [tune each other](/receivers/ats-mini-berndt/tinysa).

## Read it from a computer {#usb}

Over USB the tinySA is a serial port that takes text commands (`help` lists them):

```text
sweep 5800k 6300k              set the range
rbw 3                          filter in kHz
attenuate 0                    or: attenuate auto
scan 5800k 6300k 290 3         sweep once, print frequency and level
```

## Basic or Ultra {#instrument}

|                         | tinySA Basic           | tinySA Ultra                        |
| ----------------------- | ---------------------- | ----------------------------------- |
| Range in normal mode    | 100 kHz to 350 MHz     | 100 kHz to 800 MHz                  |
| Narrowest filter (RBW)  | 3 kHz                  | 0.2 kHz                             |
| Weakest signal it shows | -102 dBm at 30 kHz RBW | -145 dBm at 0.2 kHz, with amplifier |
| Built-in amplifier      | No                     | 20 dB                               |

Either is enough to compare antennas. The Ultra also shows the weak stations.

## Sources {#sources}

- tinySA wiki: [Basic specification](https://tinysa.org/wiki/pmwiki.php?n=Main.Specification), [Ultra specification](https://tinysa.org/wiki/pmwiki.php?n=TinySA4.Specification), [safe operation](https://tinysa.org/wiki/pmwiki.php?n=Main.SafeOperation), [menu tree](https://tinysa.org/wiki/pmwiki.php?n=Main.MenuTree), [USB interface](https://tinysa.org/wiki/pmwiki.php?n=Main.USBInterface).
- Wikipedia: [S meter](https://en.wikipedia.org/wiki/S_meter), [Spectrum analyzer](https://en.wikipedia.org/wiki/Spectrum_analyzer).
