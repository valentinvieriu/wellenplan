# Radio basics

The handful of general radio ideas you need before the rest of this site makes sense. Nothing here depends on one particular radio.

## In short {#short}

- A station is a **frequency**, a number you tune to. Bands are ranges of frequencies, named in metres (49 m) or by type (mediumwave, FM). See [Frequency](#frequency) and [Bands](#bands).
- A signal is sent in a **mode**: AM, FM or SSB. The mode decides how the receiver must demodulate it ([Modes](#modes)). The receiver's **bandwidth** setting trades sound quality against noise and neighbours ([Bandwidth](#bandwidth)).
- Shortwave travels far because the **ionosphere** reflects it. Which bands work depends on the sun, so on the time of day and the season ([Propagation](#propagation)).
- Schedules use **UTC**, one fixed clock for the whole world ([Time](#time)). A schedule line says when a station transmits, not whether you can hear it ([Reading a schedule](#reading-a-schedule)).
- What the antenna adds to all this has its own pages: [Antenna basics](/guide/antennas/).

## Frequency {#frequency}

A radio signal is a wave that swings up and down very fast. Its **frequency** is how many swings per second, in hertz (Hz). Tuning a radio means choosing one frequency out of many, the way you choose a channel.

| Unit      | Short | Means             | Convert           |
| --------- | ----- | ----------------- | ----------------- |
| hertz     | Hz    | swings per second | 1,000 Hz = 1 kHz  |
| kilohertz | kHz   | thousand hertz    | 1,000 kHz = 1 MHz |
| megahertz | MHz   | million hertz     | 1 MHz = 1,000 kHz |

Shortwave and mediumwave use kHz (6150 kHz), FM uses MHz (101.7 MHz). The same frequency can be written either way: 6150 kHz is 6.15 MHz.

**Wavelength.** A radio wave travels at about 300,000 km per second. The distance covered during one swing is the wavelength, in metres:

`wavelength in metres = 300,000 / frequency in kHz`

Old radio dials were marked in metres, and broadcast bands are still named that way. The band name is a rounded wavelength:

|             Frequency | Calculation       | Wavelength | Name                           |
| --------------------: | ----------------- | ---------: | ------------------------------ |
|               225 kHz | 300,000 / 225     |    1,333 m | longwave                       |
|             1,000 kHz | 300,000 / 1,000   |      300 m | mediumwave                     |
|             6,000 kHz | 300,000 / 6,000   |       50 m | in the 49 m band (5900-6200)   |
|             9,500 kHz | 300,000 / 9,500   |     31.6 m | in the 31 m band (9400-9900)   |
|            15,300 kHz | 300,000 / 15,300  |     19.6 m | in the 19 m band (15100-15800) |
| 100,000 kHz (100 MHz) | 300,000 / 100,000 |        3 m | FM                             |

A higher frequency means a shorter wavelength. The names count down as the frequency goes up: 120 m is the lowest shortwave broadcast band, 11 m the highest.

## Bands {#bands}

A **band** is a range of frequencies set aside for one purpose. A shortwave radio covers four families:

![One horizontal axis with four blocks from left to right: LW 148 to 283 kHz, MW 526 to 1606 kHz, SW about 2 to 30 MHz, FM 87.5 to 108 MHz. Small gaps between them stand for other services.](./img/radio-basics-spectrum.svg)

_Four families on one axis. The blocks are not drawn to scale (shortwave alone spans nearly 28 MHz). Illustration._

| Band            | Range          | Wavelength | In central Europe today                                                                                                     |
| --------------- | -------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| LW (longwave)   | 148-283 kHz    | 1-2 km     | A few stations. Mainly ground wave, which reaches hundreds of kilometres by day and night.                                  |
| MW (mediumwave) | 526-1606 kHz   | 190-570 m  | Local stations by day. At night, stations from all over Europe, because the sky wave returns ([Propagation](#propagation)). |
| SW (shortwave)  | about 2-30 MHz | 10-150 m   | International broadcasters, amateurs and utility stations. Reaches across continents.                                       |
| FM              | 87.5-108 MHz   | about 3 m  | The local radio of daily life: stereo, clean sound, reach of tens of kilometres.                                            |

Limits are the ones the [Planner](/tools/planner) uses. The radio may tune slightly beyond them.

### Shortwave broadcast bands {#shortwave-broadcast-bands}

International broadcasters do not use all of shortwave. They use 14 bands, named by wavelength:

![A logarithmic axis from 2 to 30 MHz with 14 green blocks, labelled 120, 90, 75, 60, 49, 41, 31, 25, 22, 19, 16, 15, 13 and 11 metres.](./img/radio-basics-shortwave.svg)

_The 14 shortwave broadcast bands. The axis is logarithmic and thin bands are drawn wider than they are. Illustration._

| Band  | kHz         | Rule of thumb                                                  |
| ----- | ----------- | -------------------------------------------------------------- |
| 120 m | 2300-2495   | Tropical band. Regional, mostly at night.                      |
| 90 m  | 3200-3400   | Tropical band. Regional, mostly at night.                      |
| 75 m  | 3900-4000   | Night, medium distances.                                       |
| 60 m  | 4750-5060   | Tropical band. Night.                                          |
| 49 m  | 5900-6200   | The classic evening and night band.                            |
| 41 m  | 7200-7450   | Evening and night, busy.                                       |
| 31 m  | 9400-9900   | The all-rounder: evening, night, and often day.                |
| 25 m  | 11600-12100 | Daytime, long distance. Often still open in the early evening. |
| 22 m  | 13570-13870 | Daytime, long distance.                                        |
| 19 m  | 15100-15800 | Daytime, long distance.                                        |
| 16 m  | 17480-17900 | Daytime, needs an active sun.                                  |
| 15 m  | 18900-19020 | Daytime, needs an active sun. Narrow band.                     |
| 13 m  | 21450-21850 | Daytime, needs an active sun.                                  |
| 11 m  | 25670-26100 | Daytime, needs an active sun. Narrow band.                     |

These are rules of thumb. The 120, 90 and 60 m bands are the "tropical bands", set aside for broadcasting in the tropics; in Europe they are mainly of interest to hobbyists. Band limits agree with [Bands and presets](/receivers/ats-mini-berndt/bands#broadcast). Do not confuse a band such as 49 m (a _metre band_) with a _BAND preset_ of your radio: a preset is a tuning range of the device, a metre band is an international convention ([both on the ATS Mini](/receivers/ats-mini-berndt/concepts#bands)).

### Who else is there {#who-else-is-there}

Between the broadcast bands the radio hears other services:

- **Amateurs** (hams): for example 3500-3800 kHz (80 m), 7000-7200 kHz (40 m) and 14000-14350 kHz (20 m). They talk in SSB, send Morse or digital modes.
- **Utility stations**: weather reports by radioteletype, aircraft, ships, the military. Not broadcasts to the public.
- **Time signals**: a station sending the exact time, such as WWV (USA) on 5, 10 and 15 MHz.
- **CB radio** around 27 MHz.

The Planner lists a few amateur and weather lanes as _activity_: stations come and go without a schedule.

### Channel spacing {#channel-spacing}

Broadcast stations sit on a fixed grid so that neighbours do not overlap. Your receiver's **tuning step** follows the grid:

| Band                | Spacing in Europe                  |
| ------------------- | ---------------------------------- |
| Mediumwave          | 9 kHz (531, 540, 549 ... 1602 kHz) |
| Shortwave broadcast | 5 kHz (6140, 6145, 6150 ...)       |
| FM                  | 100 kHz (101.7, 101.8 ... MHz)     |

In North America and parts of Asia mediumwave uses 10 kHz, which is why an imported radio can be off by a few kHz.

## Modes {#modes}

The **mode** is how the programme is put onto the wave. The receiver must use the same mode, or you hear nonsense.

![Three small spectrum drawings. AM: a tall yellow carrier in the middle with a green sideband on each side. LSB: only a green sideband below an empty, dashed carrier position. USB: only a green sideband above it.](./img/radio-basics-modes.svg)

_AM sends a carrier and two sidebands. SSB sends one sideband and drops the carrier. Illustration._

**AM** (amplitude modulation). The transmitter sends a steady **carrier** wave and changes its strength in step with the sound. This creates two copies of the programme, the **sidebands**, just above and below the carrier. The receiver follows the strength. AM is simple and forgiving: a tuning error of a few hundred hertz hardly matters. Mediumwave, longwave and shortwave broadcasts use it.

**FM** (frequency modulation). The transmitter keeps the strength constant and swings the frequency. FM needs a wide channel (about 200 kHz) but is nearly immune to static, and carries stereo and RDS data ([glossary](#glossary)). It is the mode of the 87.5-108 MHz band.

**SSB** (single sideband). Amateurs and utility stations save power and space by sending one sideband only and no carrier. By convention amateurs use **LSB** (lower sideband) below 10 MHz and **USB** (upper) above. The receiver must put the missing carrier back with a local oscillator, the **BFO** (beat frequency oscillator). If its pitch is wrong by even 100 Hz, voices sound like Donald Duck: higher or lower, never natural. You correct that with fine tuning in steps far smaller than 1 kHz, until the voice sounds right.

| Mode | Used by                                       | Sounds like, when right        | What you adjust                                 |
| ---- | --------------------------------------------- | ------------------------------ | ----------------------------------------------- |
| AM   | LW, MW and SW broadcasters                    | Natural speech and music       | Frequency (to the grid), bandwidth              |
| FM   | FM broadcast, 87.5-108 MHz                    | Clean, quiet stereo            | Frequency only                                  |
| LSB  | Amateurs below 10 MHz, some utility           | Natural voice, no carrier tone | Frequency and BFO fine tuning, narrow bandwidth |
| USB  | Amateurs above 10 MHz, aircraft, some utility | Natural voice, no carrier tone | Frequency and BFO fine tuning, narrow bandwidth |

The radio shows the mode with the frequency. In the Planner each broadcast carries the mode you should select.

## Bandwidth {#bandwidth}

The receiver does not listen to one frequency but to a strip around it: the **bandwidth** is the width of that strip, set by a filter. Think of a window. Everything inside is heard, everything outside is blocked.

![Two drawings of the same station with a neighbour 5 kHz above. A wide 6 kHz window includes the full station and a slice of the neighbour. A narrow 3 kHz window keeps only the centre of the station and no neighbour.](./img/radio-basics-bandwidth.svg)

_A wide window keeps the sound and lets in noise and the neighbour. A narrow one shuts both out and also cuts the high tones. Illustration._

|                      | Wide (about 4-6 kHz on AM)                 | Narrow (about 2-3 kHz or less)                |
| -------------------- | ------------------------------------------ | --------------------------------------------- |
| Sound                | Full, with high tones                      | Dull, "telephone"                             |
| Noise                | More (the window is bigger)                | Less                                          |
| Neighbour 5 kHz away | Leaks in                                   | Mostly gone                                   |
| Use for              | A strong station on a quiet channel, music | A weak station, a crowded band, SSB and Morse |

The widths are typical figures, not a standard. Your radio offers its own list. Start wide, and narrow the window when noise or a neighbour spoils the programme. See [Signal and noise](/receivers/ats-mini-berndt/signal#settings) for the settings on the ATS Mini.

## Propagation {#propagation}

**Propagation** is how a signal gets from transmitter to antenna.

- **Ground wave.** The signal follows the curve of the Earth near the surface. It works best on low frequencies (longwave, mediumwave) and reaches from tens to a few hundred kilometres. It is steady day and night.
- **Sky wave.** Part of the signal goes up. Shortwave signals meet the **ionosphere**, electrically charged layers of the upper atmosphere, and are bent back to Earth, like a mirror. One hop can cover 2,000 km or more, several hops cross the world.

![Side view of a curved Earth. A short green ground wave leaves a transmitter. A yellow dashed sky wave goes up to a blue band, the ionosphere, and comes down far away at a listener. The stretch between the end of the ground wave and the landing point is marked as the skip zone.](./img/radio-basics-propagation.svg)

_The ground wave dies out; the sky wave lands far away. In between lies the skip zone. Illustration._

The **skip zone** is the ring where neither wave arrives. A station 300 km away can be silent on a frequency while one 1,500 km away is loud. Because the layers move with the sun, the best band changes during the day. The sun's UV radiation makes the lowest layer (D) absorb low frequencies by day, while the high layer (F2) reflects higher frequencies better. At night the D layer disappears and the F2 layer thins.

![Two side views. Day: a low-band signal is absorbed in the D layer; a high-band signal passes through and bounces off a dense F2 layer. Night: the D layer is gone and the low-band signal bounces off the F2 layer; the high-band signal passes through the thin layer and escapes.](./img/radio-basics-daynight.svg)

_Low bands need the night, high bands need daylight. Illustration._

In central Europe in winter, as a general rule of thumb:

| Time of day (local)    | Usually open                                                            | Mostly closed                     |
| ---------------------- | ----------------------------------------------------------------------- | --------------------------------- |
| Morning, after sunrise | 31, 25, 22 m, and 19 m as the sun climbs; 49 and 41 m fade out          | 120 to 75 m                       |
| Midday                 | 25, 22, 19, 16 m (higher ones only with an active sun)                  | 90 to 41 m except nearby stations |
| Evening, around sunset | 31 m, 25 m while the path is still lit, and 49 and 41 m as it gets dark | 16 m and higher                   |
| Night                  | 75, 60, 49, 41 m, sometimes 31 m                                        | 25 m and higher                   |

It is a general pattern. The sun's 11-year cycle, the season, space weather, transmitter power and the direction of the beam all change it. [The challenge](./the-challenge.md) explains the physics and [How we calculate](./how-we-calculate.md) turns it into a score; use the [Planner](/tools/planner) for an estimate at your place and time ([how to use it](./using-the-planner.md)).

**Fading** is the other everyday effect. A sky wave often arrives over several paths that add up and cancel as the layer moves, so strength rises and falls over seconds to minutes. A brief dip is normal.

### Which bands are evening bands? {#evening-bands}

The evening bands are 49 m and 41 m: they open as the path goes dark and stay open at night. 31 m works at both ends of the day. 25 m and the bands above it are daytime bands; around sunset one may stay open for a while on a path that is still partly in daylight, until it goes dark. This follows the model: it penalises a frequency above the MUF, which falls after dark, and the D layer absorbs the lower bands by day ([How we calculate](./how-we-calculate.md#step-3-shortwave-1-710-to-30-000-khz)).

## Time {#time}

Shortwave reaches around the world, so a schedule must use a clock that is the same everywhere: **UTC** (Coordinated Universal Time, practically the same as GMT). Local time changes between countries and with daylight saving; UTC never does.

Convert for central Europe:

| Season | Local time zone                     | Offset  | 1900 UTC is local |
| ------ | ----------------------------------- | ------- | ----------------- |
| Winter | CET (Central European Time)         | UTC + 1 | 20:00             |
| Summer | CEST (Central European Summer Time) | UTC + 2 | 21:00             |

Broadcasters also change their schedule twice a year. The **A season** (summer) starts on the last Sunday of March, the **B season** (winter) on the last Sunday of October, the same days as the clock change. A transmission at 1900 UTC stays at 1900 UTC, but its local hour shifts by one, and many stations move frequencies at the season change because the best band changes with it.

## Reading a schedule {#reading-a-schedule}

One line of the [EiBi schedule](./sources.md) looks like this. It is an invented example, not a real broadcast:

```text
6150;1900-2000;1245;D;Example Radio Intl.;E;WEu;
```

| Part      | Value                 | Meaning                                                                   |
| --------- | --------------------- | ------------------------------------------------------------------------- |
| Frequency | `6150`                | kHz. In the 49 m band.                                                    |
| Time      | `1900-2000`           | 19:00 to 20:00 UTC, so 20:00 to 21:00 in winter.                          |
| Days      | `1245`                | Monday, Tuesday, Thursday and Friday (1 = Monday). Empty means every day. |
| Country   | `D`                   | Home country of the broadcaster, by ITU code.                             |
| Station   | `Example Radio Intl.` | Name of the broadcaster.                                                  |
| Language  | `E`                   | English.                                                                  |
| Target    | `WEu`                 | Aimed at Western Europe.                                                  |

What the line **does not** say: whether you can hear it. It does not give the transmitter power, the antenna direction or the weather in the ionosphere, and the station may have changed its plan since the file was written. A line is a plan. Whether you hear it is what [Propagation](#propagation) and the [Planner](/tools/planner) estimate, and what your own listening decides. The field list is on [Sources](./sources.md).

## Glossary {#glossary}

| Term            | Meaning                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Carrier         | The steady wave a transmitter sends. In AM it carries no programme itself. See [Modes](#modes).                                                                                                                           |
| Sideband        | A copy of the programme above (USB) or below (LSB) the carrier. See [Modes](#modes).                                                                                                                                      |
| BFO             | Beat frequency oscillator: the receiver's own tone that restores the missing carrier in SSB. Sets the pitch of voices.                                                                                                    |
| AGC             | Automatic gain control: the receiver turns its amplification down on strong signals and up on weak ones, so the volume stays even. On the ATS Mini see [Gain/AGC](/receivers/ats-mini-berndt/controls#gain-agc).          |
| RDS             | Radio Data System: a small data stream under the FM sound. It carries the station name and a few other items.                                                                                                             |
| PI code         | Programme identification: a 4-digit hexadecimal code in the RDS data that identifies a station (for example `D312`).                                                                                                      |
| SNR             | Signal-to-noise ratio: how far the station stands above the noise, in dB. See [Measuring antennas](/guide/antennas/measuring#what); on the ATS Mini, [Signal and noise](/receivers/ats-mini-berndt/signal#numbers).       |
| RSSI            | Received signal strength: everything arriving at the input, station plus noise. See [Measuring antennas](/guide/antennas/measuring#what); on the ATS Mini, [Signal and noise](/receivers/ats-mini-berndt/signal#numbers). |
| MUF             | Maximum usable frequency: the highest frequency the ionosphere still reflects on a given path. See [The challenge](./the-challenge.md#the-ionosphere-and-the-sun).                                                        |
| Skip zone       | The ring between the end of the ground wave and where the sky wave lands. See [Propagation](#propagation).                                                                                                                |
| Fading          | Signal strength rising and falling, usually from several paths adding and cancelling. See [Propagation](#propagation).                                                                                                    |
| DX              | Listening to distant stations. "DXing" is the hobby.                                                                                                                                                                      |
| QRM             | Man-made interference, including other stations on the same or a nearby frequency.                                                                                                                                        |
| QRN             | Natural noise, mainly thunderstorms (static). See [Antenna basics](/guide/antennas/#noise).                                                                                                                               |
| Utility station | A non-broadcast station: weather, aircraft, ships, military.                                                                                                                                                              |
| ETM             | The ATS Mini's scan that collects strong stations into a temporary list. See [the radio's lists](/receivers/ats-mini-berndt/concepts#etm).                                                                                |

## Sources {#sources}

- [Wavelength and frequency](https://en.wikipedia.org/wiki/Wavelength) and [Radio frequency](https://en.wikipedia.org/wiki/Radio_frequency): the relation between the two.
- [Mediumwave](https://en.wikipedia.org/wiki/Medium_wave) (9 kHz and 10 kHz spacing by region) and [shortwave](https://en.wikipedia.org/wiki/Shortwave_radio) (international broadcast bands, 5 kHz spacing).
- [Single-sideband modulation](https://en.wikipedia.org/wiki/Single-sideband_modulation) (carrier suppression, LSB below 10 MHz by convention).
- [Skywave](https://en.wikipedia.org/wiki/Skywave) and [Ionosphere](https://en.wikipedia.org/wiki/Ionosphere): D layer absorption by day, F2 reflection, skip zone.
- [Coordinated Universal Time](https://en.wikipedia.org/wiki/Coordinated_Universal_Time) and [Central European Time](https://en.wikipedia.org/wiki/Central_European_Time).
- [EiBi schedules](http://www.eibispace.de/): field layout and the A and B seasons.
- Band limits: `src/domain/bands.ts` and [Bands and presets](/receivers/ats-mini-berndt/bands).
