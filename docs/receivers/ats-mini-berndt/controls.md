# Knob and Menu

The radio has one control: a knob you can turn, click and hold. Below: what each hold does, what the 22 menu items do, and the settings that need more than a line.

## Turn, click, hold {#long-press}

- **Turn:** changes the frequency, or whatever [TUNE](#tune) says.
- **Click:** opens the menu.
- **Hold:** four shortcuts. The name appears while you hold. The action starts when you **let go**.

![Time line of a hold: under 0.35 seconds is a click, 0.35 to 1 second Volume, 1 to 2 seconds TuneLock, 2 to 3 seconds TuneFast, 3 to 3.5 seconds Freeze, longer is cancelled. Best moments to let go: 0.7, 1.5, 2.5 and 3.2 seconds](./img/controls-knob-hold.svg)

_Freeze lasts only half a second: let go as soon as you read the word._

- **Volume:** turn to set it, click to leave.
- **TuneLock:** the knob no longer tunes, the menu still works. Hold again to unlock ([where you land](./concepts.md#lock)).
- **TuneFast:** switches [Fast Tune](#fast-tune) off or on.
- **Freeze:** runs the action of the [Backlight number](./hidden-functions.md#freeze), for example a file export.

Held too long? The name disappears. Let go, and only the menu opens.

In some places a hold does something else:

| Where                 | A hold                                                        |
| --------------------- | ------------------------------------------------------------- |
| Menu, on **= TUNE =** | opens the [NumPad](#numpad)                                   |
| NumPad                | deletes the last character                                    |
| Running text decoder  | lets the knob set the volume. Five seconds leaves the decoder |
| Classic view          | nothing, it counts as a click                                 |

## The menu {#menu}

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/menu-13.png', alt: 'Menu box at the top left with MENU 13 and the items Mute, Backlight, Timer, Battery and AutoMute; Timer is highlighted in blue', do: 'Click, then turn to an item', text: 'MENU 13 is the number of the blue item. Here you see items 11 to 15.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-timer.png', alt: 'The same box now reads Timer with a large 0', do: 'Click again', text: 'The item opens. Turn: the new value works at once. Click to close.' },
  ]"
/>

Without the click the item closes after 5 seconds, and the new value stays. Only **Store** and **Station** need the click. After power-on the menu opens on **= TUNE =**.

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/menu-03.png', alt: 'MENU 3 with VOLUME, Step, Mode, Bfo and Bandwidth', do: 'Items 1 to 5' },
    { src: '/receivers/ats-mini-berndt/screens/menu-08.png', alt: 'MENU 8 with Gain/AGC, SoftMute, Seek Up, Seek Dn and BAND', do: 'Items 6 to 10' },
    { src: '/receivers/ats-mini-berndt/screens/menu-18.png', alt: 'MENU 18 with Classic, Store, Recall, = TUNE = and Decoder', do: 'Items 16 to 20' },
    { src: '/receivers/ats-mini-berndt/screens/menu-22.png', alt: 'MENU 22 with Decoder, Station and - ETM -, followed by VOLUME and Step', do: 'Items 20 to 22, then 1 again' },
  ]"
/>

### All 22 items {#menu-numbered}

|   # | On the screen                     | What it does                                                         |
| --: | --------------------------------- | -------------------------------------------------------------------- |
|   1 | VOLUME                            | Volume. A change also ends any muting                                |
|   2 | [Step](#step)                     | How far one step of the knob tunes                                   |
|   3 | [Mode](#mode)                     | AM, USB or LSB                                                       |
|   4 | [Bfo](#ssb-tuning)                | Fine tuning in SSB                                                   |
|   5 | [Bandwidth](#bandwidth)           | Width of the reception filter                                        |
|   6 | [Gain/AGC](#gain-agc)             | Automatic or fixed gain                                              |
|   7 | [SoftMute](#softmute)             | How far weak signals are turned down, and more                       |
|   8 | [Seek Up](#seek)                  | Search for the next station upwards                                  |
|   9 | [Seek Dn](#seek)                  | The same downwards                                                   |
|  10 | [BAND](./bands.md#presets)        | Tuning range: FM, mediumwave, shortwave                              |
|  11 | Mute                              | Sound off, choose it again for sound on                              |
|  12 | [Backlight](#backlight)           | Brightness, and a switch for many functions                          |
|  13 | [Timer](#timer)                   | Sleep timer                                                          |
|  14 | [Battery](#battery)               | What the battery field shows                                         |
|  15 | [AutoMute](#automute)             | Mutes by rule, for example pop music                                 |
|  16 | [Classic](#classic)               | Switches between the Classic and Info views                          |
|  17 | [Store](#store-recall)            | Saves this station in a memory                                       |
|  18 | [Recall](#store-recall)           | Walks through the memories                                           |
|  19 | [= TUNE =](#tune)                 | What the knob does: frequency, memories, scan hits                   |
|  20 | [Decoder](./decoders.md)          | Text (RTTY, Morse) and [pictures](./image-decoders.md) (SSTV, WeFax) |
|  21 | [Station](./concepts.md#stations) | Picks a station by name                                              |
|  22 | [- ETM -](./scanning.md#etm)      | Scans the band                                                       |

### Reading the screen {#reading-the-screen}

Every part of the display is explained on [Reading the screen](./screen.md).

### TUNE {#tune}

TUNE decides what a turn does. Choose the item again and again to step through **MEM**, **FREQ** and **ETM**: [TUNE and the four lists](./concepts.md#tune).

## Step, Mode, Bandwidth {#tuning-settings}

### Step {#step}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-step.png', alt: 'Step-kHz list in FM: 10, 50, 100, 200, 500, with 100 highlighted', do: 'In FM', text: '10, 50, 100, 200, 500 or 1000 kHz. Use 100.' },
    { src: '/receivers/ats-mini-berndt/screens/am-step.png', alt: 'Step-kHz list in AM: 1000, 1, 5, 9, 10, with 5 highlighted', do: 'In AM', text: '1, 5, 9, 10, 50, 100 or 1000 kHz. Use 5 on shortwave, 9 on mediumwave in Europe.' },
  ]"
/>

SSB has nine steps, from 10 Hz to 10 kHz ([SSB tuning](#ssb-tuning)). Each band keeps its own step and bandwidth.

### Mode {#mode}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/am-mode.png', alt: 'Mode list on 15000 kHz: LSB, USB, AM, FM, LSB, with AM highlighted', do: 'In AM and SSB', text: 'AM for broadcasters, USB and LSB for amateur radio and services.' },
  ]"
/>

What the modes are: [Modes and filters](/learn/modes-and-filters#modes). To get from shortwave to FM and back, change the band (menu 10): in FM the mode is fixed. The list also shows FM, but turning goes from AM on to LSB. Changing the mode sets TUNE to FREQ.

### Bandwidth {#bandwidth}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-bandwidth.png', alt: 'Bandwidth list in FM: 60, 40, AUT, 110, 84, with AUT highlighted', do: 'In FM', text: 'AUT, 110, 84, 60 or 40 kHz. Leave it on AUT; go narrower only when a neighbour breaks through.' },
    { src: '/receivers/ats-mini-berndt/screens/am-bandwidth.png', alt: 'Bandwidth list in AM: 2.0, 2.5, 3.0, 4.0, 6.0, with 3.0 highlighted', do: 'In AM', text: '1.0, 1.8, 2.0, 2.5, 3.0, 4.0 or 6.0 kHz. Narrow for less noise, wide for better sound.' },
  ]"
/>

In SSB: 0.5, 1.0, 1.2, 2.2, 3.0 or 4.0 kHz.

## Finding the frequency {#tuning}

### Fast Tune {#fast-tune}

Turn quickly and the frequency jumps in bigger steps, up to 64 times the set step. Turn slowly for single steps. Fast Tune works in TUNE FREQ and is on after power-on. If the knob jumps when you do not want it to, hold it for 2 to 3 seconds (**TuneFast**) to switch it off.

### NumPad: type a frequency {#numpad}

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/numpad.jpg"
  alt="The NumPad: on the left the keys 7 8 9, 4 5 6, 1 2 3, then 0, a point and Enter; the 8 has a yellow frame. On the right the field with 102.8, and below it examples for AM, FM, time and date"
  caption="The NumPad with an FM frequency typed in. A photo, because the radio cannot send this screen over USB."
  :marks="[
    { x: 0.232, y: 0.285, label: 'Yellow frame', text: 'the key you type with a click. Turn to move it.' },
    { x: 0.93, y: 0.17, label: 'Field', text: 'what you have typed so far.' },
    { x: 0.93, y: 0.52, label: 'Examples', text: 'how to write AM, FM, the time and the date.' },
    { x: 0.46, y: 0.87, label: 'Enter', text: 'accepts the number and closes the NumPad.' },
  ]"
/>

1. Click, and turn to **= TUNE =**.
2. Hold the knob for half a second, then let go. The NumPad opens.
3. Turn to a key and click to type it. A hold deletes the last character.
4. Click **Enter**, the key at the bottom right.

Type kHz in AM and SSB (`6090`), MHz in FM (`94.5`). The frequency must lie inside the current band. If it does not, the NumPad closes and nothing changes: choose band **SW** (menu 10, [also called ALL](./bands.md#presets)), which covers 145 to 30000 kHz, and try again.

::: warning In FM, open it on an empty frequency
On a clear FM station the NumPad can vanish right after it opens. This is a fault in the firmware: when the station sends its name, the radio redraws the screen over the NumPad. Turn to a frequency with only noise first (the second **SIGNAL** number below 12), then open it. [It has vanished already?](./troubleshooting.md#numpad)
:::

::: warning Do not type a point in AM
`7.20` means twenty past seven: the NumPad sets the clock. The frequency is `7200`.
:::

### Set time and date by hand {#time-date}

FM stations set the clock for you, so do this only where you receive none. Use the same NumPad:

- **Time:** `21.30`, or `21.30.15` with seconds.
- **Date:** `23.12.2026`, exactly in this form. The clock appears once the time is set.

Enter **UTC**, not local time, if you use the [EiBi line](./concepts.md#eibi): without RDS the radio takes the typed time as UTC ([UTC and local time](/learn/finding-a-station#time)).

### Seek {#seek}

**Seek Up** and **Seek Dn** mute the radio and step on until a station stands out. A turn or a click stops the search. It also stops at the end of the band.

You can put Seek on the knob as well. Set Backlight to 63 and run [Freeze](./hidden-functions.md#freeze): TUNE then has one more state, **SEEK**, where every turn starts a search in that direction. It lasts until power-off; `seek 1` in [`setting.txt`](./files.md#setting-txt) makes it permanent.

### SSB tuning and Bfo {#ssb-tuning}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/usb-step.png', alt: 'Step-kHz list in USB: 0.1, 0.5, 1, 5, 9, with 1 highlighted. The frequency reads 6070 with a small .059 after it', do: 'Step list in USB', text: 'The small digits after the frequency are hertz.' },
  ]"
/>

In USB and LSB the step can be 10, 25, 50, 100 or 500 Hz, or 1, 5, 9 or 10 kHz.

A good way to tune a voice: search with step 1 kHz, then open **Bfo** (menu 4) and turn until the voice sounds natural. Bfo moves 10 Hz with each step of the knob and works only in USB and LSB. Turning right lowers it, the opposite of tuning.

## Store and Recall {#store-recall}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/store.png', alt: 'Store list with slots 63, 64, 1, 2 and 3 and their frequencies; slot 1, 94.5, is highlighted', do: 'Store (menu 17)', text: 'Turn to a free slot, click to save. A free slot shows only its number.' },
    { src: '/receivers/ats-mini-berndt/screens/recall.png', alt: 'Recall list with the same slots; slot 1, 94.5, is highlighted', do: 'Recall (menu 18)', text: 'Turning tunes each memory at once. Click to stay there.' },
  ]"
/>

::: danger Store overwrites without asking
The list opens on the slot used last, not on a free one, and a click replaces what is in it. Turn to a free slot first. To leave Store without saving, do nothing for 5 seconds.
:::

A memory keeps frequency, band, mode and Bfo. To empty a slot, store 9999 kHz in it ([how](./memories-and-stations.md#store)). More on lists: [Memories and stations](./memories-and-stations.md).

## Sound {#sound}

### Gain/AGC {#gain-agc}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/agc-on.png', alt: 'Gain/AGC with the text AGC On, shortwave 15000 kHz; a green line runs under the AM box', do: 'AGC On', text: 'The radio sets its gain by itself. Leave it here.' },
    { src: '/receivers/ats-mini-berndt/screens/agc-manual.png', alt: 'Gain/AGC with a large 29 in FM', do: 'A number', text: 'Fixed gain: a lower number is less gain.' },
  ]"
/>

Lower the gain only when a very strong station or a long wire overloads the radio: distortion, or stations where they do not belong. In AM the thin green line under the mode box shows the gain. Full width is full gain.

### SoftMute {#softmute}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-softmute.png', alt: 'SoftMute with a large 05 while tuned to 94.5 MHz', do: 'After tuning: 5', text: 'Every turn that changes the frequency sets this number.' },
  ]"
/>

SoftMute (0 to 32) sets how far weak AM signals are turned down. The number is also a switch for [other functions](./hidden-functions.md#softmute) and the threshold for AutoMute. In AM and FM, tuning puts it back to 5, so tune first and set SoftMute afterwards.

### AutoMute {#automute}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-automute.png', alt: 'AutoMute list with Time, On, Off, Pop/TA and SNR; Off is highlighted', do: 'Normally Off', text: 'Turn for Pop, News, RSSI and the rest.' },
  ]"
/>

| Option     | What you hear                                                                  |
| ---------- | ------------------------------------------------------------------------------ |
| **Off**    | everything                                                                     |
| **Pop/TA** | all but pop music. Traffic announcements come through                          |
| **SNR**    | only stations with [SNR](./signal.md#numbers) above the SoftMute number        |
| **RSSI**   | only stations with [RSSI](./signal.md#numbers) at or above the SoftMute number |
| **Pop**    | all but pop music                                                              |
| **News**   | only news                                                                      |
| **Time**   | 5 minutes from every full hour, and from the half hours in the daytime         |
| **On**     | nothing                                                                        |

Pop, News and traffic need FM with RDS, that is an SNR of 12 or more. **Time** needs them and the clock, and starts only on the hour or half hour: switched on at 10:02, it stays silent until 10:30. The half hours run from 6:30 to 19:30 on weekdays, 7:30 to 12:30 on Saturdays, 9:30 to 11:30 on Sundays and holidays.

The volume turns red while the sound is muted, and the option's first letter stands beside it. Changing the volume switches AutoMute off.

## Display and power {#display-power}

### Battery {#battery}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-battery.png', alt: 'Battery list with CpuTemp, Off, Icon, Percent and Voltage; Icon is highlighted', do: 'Icon, or a number', text: 'The choice changes the field at the top right.' },
  ]"
/>

- **Icon:** full from 50 %, half from 5 %, then empty.
- **Percent** and **Voltage:** green from 51 %, yellow from 6 %, red below. On a charger Voltage shows **USB**.
- **CpuTemp:** temperature of the processor in °C, yellow above 50, red above 80.

### Timer {#timer}

Sleep timer, 5 to 90 minutes. 0 is off. The minutes left stand at the top of the screen. When it ends, the radio goes to sleep. To wake it, switch it off and on.

### Classic and Info {#classic}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/classic.png', alt: 'Classic view: a box with BAND, MODE, STEP, BW, AGC and BFO, the band name VHF, 101.7, the station name DLF, FM Stereo, the small signal bars and VOL: 30', do: 'Classic', text: 'No clock, no numbers, no plot.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'Info view of the same station with clock, SIGNAL numbers, plot and scan marks', do: 'Info', text: 'The normal view.' },
  ]"
/>

**Classic** is the plain display of the original firmware. A click opens BAND, a second click the menu. Holding the knob does nothing special there. Use Store and Station in the Info view. Menu 16 brings you back.

### Backlight {#backlight}

Brightness, 0 to 99. An odd number dims the display after a minute without a turn, which saves battery. Many numbers also start a function: [Backlight and SoftMute numbers](./hidden-functions.md#backlight).

## What is saved, and when {#saved}

| Saved                          | What                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| At once                        | memories                                                                                      |
| 30 seconds after the last turn | volume, band, mode, Bfo, Backlight, Gain/AGC; for each band its frequency, step and bandwidth |
| Never                          | SoftMute, AutoMute, Battery, Classic/Info, TUNE state, TuneFast, Timer, decoder               |

`SIGNAL:` with a colon means saved. Without it, wait before you switch off. To start with your own values for the third row, use [`setting.txt`](./files.md#setting-txt).

## Sources {#sources}

- H. J. Berndt, [Pocket SI4735 Dual Core Decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), the firmware author's development log.
- Firmware image and screenshots of the build of 19 November 2026: [Inside the firmware image](./firmware-image.md).
