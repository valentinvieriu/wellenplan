# ATS Mini V4 with H. J. Berndt Firmware

A pocket radio for FM, medium wave, shortwave and amateur radio. With this firmware it finds the stations on a band by itself, shows who is on a shortwave frequency, turns radio signals into text, and shares its files with your computer.

::: tip Not installed yet?
Open the **[Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/)** in Chrome or Edge, on a computer or an Android phone. Plug in the radio, click through, and the firmware is on it in about two minutes. It fits every ATS Mini. Follow it [step by step](./flashing.md#berndt-flasher): an install resets your memories, so make a copy first.
:::

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/fm-main.png"
  alt="The normal FM screen: a status box and a green plot on the left, 101.7 in large digits with the station name DLF in the middle, stereo and signal on the right, a frequency scale with yellow marks along the bottom"
  caption="Deutschlandfunk on 101.7 MHz. If your radio looks like this, you are in the right place."
  :marks="[
    { x: 0.215, y: 0.205, label: 'Status box', text: 'what the knob does now, and the volume.' },
    { x: 0.325, y: 0.36, label: 'Frequency', text: 'MHz in FM, kHz on the other bands.' },
    { x: 0.395, y: 0.585, label: 'Station', text: 'the name and a line of text, sent by the station.' },
    { x: 0.735, y: 0.3, label: 'Signal', text: 'strength, then clarity. The second number matters more.' },
    { x: 0.255, y: 0.5, label: 'Last minute', text: 'both signal numbers over the last 60 seconds.' },
    { x: 0.54, y: 0.93, label: 'Scale', text: 'the red pointer is you, the yellow marks are stations.' },
  ]"
/>

## Where to start {#start}

**You just got it.** A new ATS Mini comes with a different firmware, so [install this one](./flashing.md#berndt-flasher) first. Then take the radio through [your first hour](./everyday-use.md): FM, a scan, a stored station, shortwave in the evening.

**You want to tune and find stations.** Learn [the knob and the menu](./controls.md), pick [a band](./bands.md) and let the radio [scan it](./scanning.md). To know what is on the air tonight, ask the [Planner](/planner/).

**You want to keep stations.** [Store them as memories, or name them on the shortwave scale](./memories-and-stations.md).

**You want to connect it to the computer.** [Open the radio as a USB drive](./quick-start.md#usb-drive) to back up and exchange [its files](./files.md), or [control it over the cable](./remote-control.md).

**Something is wrong.** Start with [Troubleshooting](./troubleshooting.md). If the radio works but you hear mostly noise, read [Signal and Noise on the Display](./signal.md).

## What it can do {#what-the-radio-offers}

- Receive FM with station names, and long wave to shortwave (150 to 30000 kHz) in AM and [SSB](/learn/modes-and-filters#ssb), the mode of amateur radio.
- [Scan a band](./scanning.md#etm) in under a minute, then step from station to station.
- Keep [64 memories](./concepts.md#lists), and show names for more than 500 AM frequencies.
- Look up who is on a frequency in the [EiBi schedule](./concepts.md#eibi), once you copy it to the radio.
- Decode [teletype and Morse](./decoders.md), and [pictures and weather maps](./image-decoders.md), if your board has the parts.

::: warning Know your board
V4, V4a and V4b differ only in parts on the board. Text decoding needs an audio connection that only the V4b (from January 2026) is known to have [from the factory](./decoders.md#hardware). Do not follow wiring instructions for a V1 or V3 without checking your own board.
:::

## About this firmware {#about}

H. J. Berndt writes it for his own listening and describes it in a [German development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). It is separate from the [official ATS Mini firmware](https://atsmini.github.io/): menus, settings and files differ, so a guide for one does not fit the other. This handbook describes the build of 19 November 2026. Development has been [paused](./changelog.md) since December 2026. How it compares with the official one and four more: [Other Firmware](./other-firmware.md).
