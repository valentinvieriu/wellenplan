# Radio basics

Start here if radio is new to you. This page explains the numbers on the dial, the settings you change, and why shortwave sounds different at noon and at night. It is true for any radio.

## Frequency {#frequency}

A radio signal is a wave that swings very fast. Its **frequency** is the number of swings per second, in hertz (Hz). A station transmits on one frequency, and tuning means choosing it.

Shortwave and mediumwave are written in kHz (thousands of hertz), FM in MHz (millions). 6150 kHz and 6.15 MHz are the same place on the dial.

The **wavelength** is the length of one swing in metres. The higher the frequency, the shorter the wave:

`wavelength in metres = 300,000 / frequency in kHz`

So 6000 kHz is a wave of 50 m, and 100 MHz (100,000 kHz) is one of 3 m. Shortwave bands are named after their wavelength, and [antennas](/learn/antennas/) are measured against it.

**What to do:** when a schedule gives a bare number such as 6150, read it as kHz and tune to it.

## Bands {#bands}

A **band** is a range of frequencies set aside for one purpose. Most radios receive some or all of these four, and they behave very differently:

![Frequency axis from 100 kHz to 200 MHz, with the wavelength from 3 km to 3 m above it. From left to right: a longwave block, a mediumwave block, a wide shortwave block from 2 to 30 MHz, and a narrow FM block near 100 MHz.](./img/radio-basics-spectrum.svg)

_Each line to the right is ten times the frequency and a tenth of the wavelength._

| Band            | Range           | Reach                                        | In central Europe                         |
| --------------- | --------------- | -------------------------------------------- | ----------------------------------------- |
| LW (longwave)   | 148 to 283 kHz  | Hundreds of kilometres, day and night        | A few stations                            |
| MW (mediumwave) | 526 to 1606 kHz | Nearby by day, Europe at night               | Few by day, many after dark               |
| SW (shortwave)  | 2 to 30 MHz     | Across continents                            | Broadcasters, amateurs, weather, aircraft |
| FM              | 87.5 to 108 MHz | Tens of kilometres, over 100 from a mountain | Local radio in stereo                     |

### Shortwave broadcast bands {#shortwave-broadcast-bands}

Shortwave broadcasters use 14 narrow bands. Each is named by its rounded wavelength, so the names count down as the frequency goes up.

![Frequency axis from 2 to 30 MHz with three rows. Top: the 14 broadcast bands from 120 m to 11 m, each a thin block. Middle: the amateur bands, which lie between them. Bottom: time signals at 5, 10 and 15 MHz.](./img/radio-basics-shortwave.svg)

_The broadcast bands are small islands. Other services use the space between them._

| Band  | kHz         | Best time in central Europe          |
| ----- | ----------- | ------------------------------------ |
| 120 m | 2300-2495   | Night, tropical band                 |
| 90 m  | 3200-3400   | Night, tropical band                 |
| 75 m  | 3900-4000   | Night                                |
| 60 m  | 4750-5060   | Night, tropical band                 |
| 49 m  | 5900-6200   | Evening and night                    |
| 41 m  | 7200-7450   | Evening and night                    |
| 31 m  | 9400-9900   | Around sunrise and sunset, often day |
| 25 m  | 11600-12100 | Day, sometimes early evening         |
| 22 m  | 13570-13870 | Day                                  |
| 19 m  | 15100-15800 | Day                                  |
| 16 m  | 17480-17900 | Day, better with an active sun       |
| 15 m  | 18900-19020 | Day, needs an active sun             |
| 13 m  | 21450-21850 | Day, needs an active sun             |
| 11 m  | 25670-26100 | Day, needs a very active sun         |

The tropical bands are meant for listeners in the tropics. Little of that reaches Europe.

**What to do:** start with 49 m in the evening, or with 25 m and 19 m by day. If your radio has a band menu, its entries are tuning ranges of the device and need not match these bands ([the ATS Mini's presets](/receivers/ats-mini-berndt/bands#broadcast)).

### Who else is there {#who-else-is-there}

- **Amateurs** talk, send Morse code and exchange data, for example on 3500 to 3800 kHz (80 m), 7000 to 7200 kHz (40 m) and 14000 to 14350 kHz (20 m).
- **Utility stations** are not meant for the public: weather services, aircraft, ships, the military.
- **Time signals** send the exact time, such as WWV in the USA on 5, 10 and 15 MHz.
- **CB radio** is around 27 MHz.

### Channel spacing {#channel-spacing}

Broadcasters sit on a regular grid. Set your radio's **tuning step** to it, and every turn lands on a possible station:

- **Shortwave:** 5 kHz (6140, 6145, 6150).
- **Mediumwave:** 9 kHz (531, 540, 549). The Americas use 10 kHz, so a radio set up for that market misses most European stations by a few kHz.
- **FM:** 100 kHz (101.7, 101.8 MHz).

## Modes {#modes}

The **mode** is how the sound is put onto the wave. The radio must be set to the mode the station uses, or you hear garble.

![Three signals drawn against frequency. AM: a tall carrier with a sideband on each side, 9 kHz wide. LSB: one sideband below the place of the missing carrier, 3 kHz wide. USB: one sideband above it, 3 kHz wide. Below, on one common scale, an FM station of 200 kHz dwarfs an AM and an SSB signal.](./img/radio-basics-modes.svg)

_AM sends the programme twice, plus a carrier. SSB sends it once, without the carrier. FM takes about twenty times the room of AM._

- **AM** (amplitude modulation) is used by longwave, mediumwave and shortwave broadcasters. The strength of a steady wave, the **carrier**, follows the sound. This puts two mirrored copies of the programme beside it, the **sidebands**. AM forgives a tuning error of a few hundred hertz.
- **FM** (frequency modulation) is used from 87.5 to 108 MHz. The strength stays the same and the frequency swings. That needs a wide channel, but static hardly matters, and there is room for stereo and for **RDS**, a small data stream with the station's name.
- **SSB** (single sideband) is used by amateurs, aircraft and ships. One sideband without a carrier saves power and space. **LSB** is the lower sideband, used by amateurs below 10 MHz. **USB** is the upper one, used by amateurs above 10 MHz and by most other services, and for data modes such as FT8.

In SSB the radio has to put the missing carrier back. It does so with its own tone, the **BFO** (beat frequency oscillator). If that tone is 100 Hz off, voices sound like Donald Duck.

**What to do:**

1. Use AM for broadcasts on longwave, mediumwave and shortwave.
2. If you hear quacking voices, switch to LSB below 10 MHz or USB above it.
3. Fine-tune with the BFO until the voice sounds natural.

## Bandwidth {#bandwidth}

A radio does not listen to a single frequency but to a strip around it. The width of that strip is the **bandwidth**. What is inside is heard, what is outside is blocked.

![The same station twice, with a neighbour 5 kHz higher. With a bandwidth of 6 kHz the filter passes most of the station and a clear slice of the neighbour. With 3 kHz it passes the middle of the station and almost nothing of the neighbour.](./img/radio-basics-bandwidth.svg)

_A narrow filter keeps the neighbour out. It also cuts off the station's own high tones._

A wide filter sounds natural but lets in more noise and more of the neighbours. A narrow one sounds dull, like a telephone, but cleaner. Half the width lets in half the noise.

**What to do:**

1. Start wide on an AM broadcast, about 4 to 6 kHz.
2. Narrow it step by step, down to 2 or 3 kHz, when noise or a neighbour spoils the programme.
3. For SSB voices use about 2 to 3 kHz.

## Why shortwave changes with the hour {#day-and-night}

FM travels roughly in a straight line, so its reach ends near the horizon. Shortwave goes up, and the **ionosphere**, electrically charged layers high in the atmosphere, bends it back down far away. The sun controls those layers, so the bands that work change during the day.

**What to do:** after dark, use the low bands (49 m and 41 m). By day, use the high ones (25 m, 22 m and 19 m). Around sunrise and sunset, try 31 m. The chart for every hour is on [Day, night and the sun](./day-night-and-the-sun.md#evening-bands).

## Signal against noise {#signal}

A strong signal is not enough. What you understand depends on how far the station stands above the noise, the **signal-to-noise ratio** (SNR). Indoors, most of that noise comes from chargers, LED lamps and screens.

**What to do:** before you change any setting, take the radio to a window, away from other devices, and run it on battery. [Signal and noise](./signal-and-noise.md) shows how to go on from there.

## Time {#time}

Shortwave crosses time zones, so schedules use one clock for the whole world: **UTC** (Coordinated Universal Time, practically the same as GMT).

| Central Europe | Local time is | 19:00 UTC is |
| -------------- | ------------- | ------------ |
| Winter (CET)   | UTC + 1 hour  | 20:00        |
| Summer (CEST)  | UTC + 2 hours | 21:00        |

Broadcasters change their schedules on the days the European clocks change. The **A season** (summer) starts on the last Sunday of March, the **B season** (winter) on the last Sunday of October. Many stations then move to another frequency or time.

**What to do:** convert your local time to UTC first, and use a schedule of the current season. [Reading a schedule](./reading-a-schedule.md) shows how.

## Words you will meet {#glossary}

- **AGC** (automatic gain control): the radio turns itself down on strong signals and up on weak ones, so the volume stays even.
- **DX:** listening to distant stations.
- **Fading:** a signal that slowly rises and falls ([why](./day-night-and-the-sun.md#propagation)).
- **PI code:** four characters in the RDS data that identify an FM station, for example `D312`.
- **QRM:** interference made by people, including other stations. **QRN:** natural noise, mainly lightning.
- **RSSI:** received signal strength, station and noise together ([how to use it](./signal-and-noise.md#goal)).

::: tip Try it
Open the [Planner](/planner/) and change the hour: you can watch the bands open and close. On the ATS Mini, tuning, mode and bandwidth are explained under [Controls](/receivers/ats-mini-berndt/controls).
:::

## Sources {#sources}

- Wikipedia: [Wavelength](https://en.wikipedia.org/wiki/Wavelength), [Shortwave radio](https://en.wikipedia.org/wiki/Shortwave_radio), [Medium wave](https://en.wikipedia.org/wiki/Medium_wave), [Single-sideband modulation](https://en.wikipedia.org/wiki/Single-sideband_modulation), [Coordinated Universal Time](https://en.wikipedia.org/wiki/Coordinated_Universal_Time).
- Eike Bierwirth: [EiBi schedules](http://www.eibispace.de/), for the seasons.
- Band limits: the ones the [Planner](/planner/) uses.
