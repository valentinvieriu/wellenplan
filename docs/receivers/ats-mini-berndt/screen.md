# Reading the Screen

What each part of the display tells you, first in FM, then on shortwave. All pictures show the **Info** view, which is the normal one ([Classic](./controls.md#classic) shows less).

## FM {#fm}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/fm-main.png"
  alt="FM screen on 101.7 MHz: TUNE FREQ and VOL 30 in a box at the top left, a green plot below it, PI and AF codes, the programme type News, the station name DLF with an orange line below, the clock 7:03, a box with STEREO in red, SIGNAL:58/27 with bars, and a scale from 100 to 103 MHz with yellow marks"
  caption="A strong FM station with RDS, the data that travels with the sound."
  :marks="[
    { x: 0.213, y: 0.20, label: 'Status box', text: 'what the knob does now (TUNE) and the volume.' },
    { x: 0.253, y: 0.48, label: 'Plot', text: 'the last minute. Green is strength, yellow is quality.' },
    { x: 0.325, y: 0.175, label: 'RDS data', text: 'PI is the station’s code, AF another frequency with the same programme. Under the band: the programme type.' },
    { x: 0.315, y: 0.35, label: 'Band and frequency', text: 'MHz in FM, kHz everywhere else.' },
    { x: 0.395, y: 0.58, label: 'Station name', text: 'sent by the station, with its text in orange below.' },
    { x: 0.773, y: 0.06, label: 'Clock and battery', text: 'local time, set by RDS or by hand.' },
    { x: 0.733, y: 0.175, label: 'Stereo box', text: 'MONO, or how much of the stereo is left.' },
    { x: 0.733, y: 0.30, label: 'SIGNAL', text: 'strength / quality, with bars and tuning arrows below.' },
    { x: 0.565, y: 0.955, label: 'Scale', text: 'the red pointer is your frequency, yellow marks are hits of the last scan. Brighter is stronger.' },
  ]"
/>

The small text on the battery symbol comes from the computer that took these pictures. You will not see it on your radio.

### The large clock {#clock}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/fm-clock.png"
  alt="The same station: a large orange clock 06:59 in the centre, 101.7 small at the top left and the date 23.12.26 at the top right"
  caption="The same station with the large clock."
/>

FM stations send the time once a minute. When it arrives, a large clock takes the place of the frequency. The frequency moves to the top left, the date to the top right. Turn the knob and the large frequency is back. There is no setting for this.

## Shortwave and mediumwave {#shortwave}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/sw-main.png"
  alt="Shortwave screen on 6070 kHz: band SW2, a small orange t below it, the name GER Ch292, an orange line with 0000-2400, CAN CFRX Toronto, CFRB 1010, E and NAm, the mode box with AM, UTC time and date 23.12.2026-4 at the right, yellow marks on the scale and a green line at the bottom edge"
  caption="Only what differs from FM is numbered."
  :marks="[
    { x: 0.265, y: 0.585, label: 'Station name', text: 'from the station directory, which knows the frequency, not the hour.' },
    { x: 0.25, y: 0.70, label: 'EiBi line', text: 'who should be on the air now by the EiBi schedule: hours in UTC, country, station, language, target.' },
    { x: 0.55, y: 0.19, label: 'Transmitter site', text: 'from the same schedule: a code, or the name if README.txt is on the drive.' },
    { x: 0.733, y: 0.175, label: 'Mode', text: 'AM, USB or LSB. The thin green line below shows the gain: shorter means turned down.' },
    { x: 0.733, y: 0.585, label: 'UTC and date', text: 'schedules use UTC. The last digit is the weekday.' },
    { x: 0.655, y: 0.91, label: 'Yellow marks', text: 'stations of the directory near your frequency.' },
    { x: 0.875, y: 0.91, label: 'Coloured line', text: 'who uses this range.' },
  ]"
/>

Two dots in place of the EiBi line mean: no entry for this frequency and hour. Name and EiBi line can disagree, as in this picture: they come from [two different lists](./concepts.md#lists).

The colours of the line at the bottom edge: green is broadcasting, pink amateur radio, blue CB, light blue air traffic, red military, dark blue shipping ([frequencies](./bands.md#labels)).

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/sw-search.png', alt: 'Shortwave screen on 6155 kHz with the word SEARCH in orange in the mode box and two dots above the scale', do: 'SEARCH', text: 'You stopped turning, and the radio looks through eibi.txt.' },
  ]"
/>

## SSB {#ssb}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/usb-main.png"
  alt="USB on 6070 kHz: the frequency has a small .059 after it, the mode box reads USB, there is no orange line and no arrow row"
  caption="USB on 6070 kHz. The small digits are the hertz: 6070.059 kHz."
/>

The box at the right reads **USB** or **LSB**. The EiBi line and the tuning arrows are missing, and the second SIGNAL number says little: tune by ear ([how](./controls.md#ssb-tuning)).

## The parts in detail {#parts}

### Status box and plot {#status-box}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'Status box with TUNE FREQ and VOL 30, and below it the green plot', do: 'Backlight 20, 50 or 90', text: 'Two lines and the plot. 90 is set after a fresh install.' },
    { src: '/receivers/ats-mini-berndt/screens/status-list.png', alt: 'Status box with six lines: TUNE FREQ, VOL 30, BKLT 32, STEP 100, BW AUT, BFO Off', do: 'Most other Backlight numbers', text: 'Volume, Backlight, step, bandwidth and Bfo instead of the plot.' },
  ]"
/>

The first line names what the knob walks through ([how to switch](./concepts.md#tune)):

- **TUNE FREQ**: the frequency.
- **TUNE M01**: the memories, here slot 1.
- **TUNE E01**: the hits of the last scan, here number 1.
- **TUNE SEEK**: a turn starts a search.
- **TUNE LOCK**: the knob is locked.

The volume turns red while the sound is muted. A letter after it means that [AutoMute](./controls.md#automute) is on.

The plot shows the last 60 seconds: strength (RSSI) in green, quality (SNR) in yellow. The grey dots mark 30, the orange dots 12. In FM, RDS works while yellow is above the orange dots. More: [Read the plot](./signal.md#plotter).

### SIGNAL {#signal}

`58/27` is strength, then quality: RSSI and SNR. Quality decides how good it sounds. Below the numbers:

- **Wide bar:** strength. Two green halves grow towards the middle and meet at about 50.
- **Arrows and dot:** tuning. The dot is green when the station is tuned properly, an arrow is green when you are beside it ([more](./signal.md#afc)).
- **Small bars:** strength again, 16 steps, red from step 11.

What counts as good: [Signal and noise on the display](./signal.md#numbers).

### The colon after SIGNAL {#colon}

`SIGNAL:` with a colon means that your settings are saved. Without the colon they are not saved yet: wait up to 30 seconds after the last turn before you switch off ([what is saved](./controls.md#saved)).

### Stereo box {#stereo-box}

| The box shows             | Meaning                                                        |
| ------------------------- | -------------------------------------------------------------- |
| **MONO**                  | No stereo signal, or one too weak to use.                      |
| **84% STEREO**, red       | Stereo, partly blended to mono because the signal is too weak. |
| **STEREO**, large and red | More than 95 % stereo.                                         |
| orange frame              | The station carries traffic announcements at times.            |
| **TRAFFIC**, yellow       | A traffic announcement is running now.                         |

### Date and red clock {#date}

In AM and SSB the small grey lines at the right show UTC and the date. The digit after the date is the weekday, counted from Sunday: `-1` is Sunday, `-7` is Saturday.

The clock at the top right turns red on Sundays and German public holidays, and on 24 and 31 December.

If the time or date is wrong, the radio read it from a weak station. Tune a strong FM station and wait a minute. If you have none, switch the radio off and on, then [set it by hand](./controls.md#time-date).

### Build date {#build}

Tune FM above 107.00 MHz, or AM to 200 kHz or lower. The build date of the firmware appears at the bottom of the screen.

## Sources {#sources}

- Screenshots of an ATS Mini V4, build of 19 November 2026.
- H. J. Berndt, [Pocket SI4735 Dual Core Decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), the firmware author's development log.
