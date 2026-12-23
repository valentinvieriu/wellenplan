# Backlight and SoftMute Numbers

Many extra functions have no menu item of their own. You choose them with the **Backlight** number, and **SoftMute** adds a detail. Below: how to run one, then all numbers to look up.

A number can work in three ways:

- **at once**, as long as it is set, for example 90 for the plot,
- **when a scan starts** (menu 22), for example 32 for the waterfall,
- **on Freeze**, a hold of the knob, for example 51 for the memory list.

The same number may do different things in each of the three. The radio prints a hint beside it:

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-backlight.png', alt: 'Backlight 90 with the small word Plotter below the number', do: '90: Plotter', text: 'Works at once: the plot of the last minute.' },
    { src: '/receivers/ats-mini-berndt/screens/bl-32.png', alt: 'Backlight 32 with ETM Waterfall below the number', do: '32: ETM Waterfall', text: 'Works when you start a scan.' },
    { src: '/receivers/ats-mini-berndt/screens/bl-38.png', alt: 'Backlight 38 with AM/SSB above and ETM Monitor below the number', do: '38: ETM Monitor', text: 'The line above says where: only in AM and SSB.' },
    { src: '/receivers/ats-mini-berndt/screens/bl-51.png', alt: 'Backlight 51 with SoftMute above and Freeze memo.txt below the number', do: '51: Freeze memo.txt', text: 'Works on Freeze. SoftMute above means: that number counts too.' },
  ]"
/>

## Run a Freeze action {#freeze}

Example: write your memories to the file `memo.txt`.

1. Finish tuning first. In AM and FM, every change of frequency sets SoftMute to 5.
2. Set **SoftMute** (menu 7): any number but 0 writes the file, **0 only shows it**.
3. Set **Backlight** (menu 12) to **51** and click.
4. Hold the knob. Volume, TuneLock and TuneFast pass by.
5. Let go as soon as **Freeze** appears, after 3 seconds. You have half a second.
6. Set Backlight back to your usual number, for example 90.

Too early runs the shortcut that is on the screen, too late cancels.

::: warning Set Backlight back
As long as 51 is set, every later Freeze writes `memo.txt` again and replaces the old one.
:::

## Backlight {#backlight}

The number is also the brightness. An odd number dims the display after a minute without a turn; a turn brings it back.

### At once {#at-once}

| Number     | Effect                                                                                                                      |
| ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| 20, 50, 90 | [Plot](./screen.md#status-box) of the last minute                                                                           |
| 22, 52, 92 | [Sound spectrum and waterfall](./image-decoders.md#spectrum), needs the I2S microphone and a click after you set the number |
| 46, 47     | FM in mono: less hiss on a weak station                                                                                     |
| 48         | FM: one channel off                                                                                                         |
| 49         | FM: the other channel off                                                                                                   |
| 66, 68, 70 | Decoder text small, medium, large                                                                                           |

With 48 on one radio and 49 on another, both tuned to the same station, the pair plays stereo.

### When a scan starts {#scan}

| Number         | What runs instead of the normal scan                                         |
| -------------- | ---------------------------------------------------------------------------- |
| 30             | AM: scans again and again until it finds a station, and stops there          |
| 32, 33, 82, 83 | Waterfall                                                                    |
| 34, 35         | Scanner: listens up to 8 seconds at each station                             |
| 36, 37         | The same through a list: the memories in TUNE MEM, the scan hits in TUNE ETM |
| 38, 39         | Band monitor for hours, AM and SSB                                           |
| 66             | FM: the scan starts at 65 MHz                                                |

How to use each of them: [Scanning](./scanning.md). For a normal scan use a number that is not in this list, for example 90.

### On Freeze {#on-freeze}

| Number     | Action                                                                 |
| ---------- | ---------------------------------------------------------------------- |
| 43         | Bluetooth build only: [USB or Bluetooth](./remote-control.md#ble)      |
| 44         | [Processor](#slow-fast) slow or fast                                   |
| 50         | Screenshot to the drive: `hardcopy.bmp`                                |
| 51         | Memories: `memo.txt`                                                   |
| 52         | Station directory: `stations.txt`                                      |
| 53         | Hits of the last scan: `etm.txt`                                       |
| 54         | Settings: `settings.txt`                                               |
| 55         | [Playlist](./files.md#playlist-txt) on or off; with SoftMute 0 show it |
| 56         | [tinySA](./tinysa.md): pause or go on                                  |
| 60, 61, 62 | [Colours](#display): tint, inverse, grey                               |
| 63         | [SEEK](./controls.md#seek) as a TUNE state, on or off                  |
| 64         | Decoder tone 1000 or 880 Hz                                            |
| 66         | Decoder log: `logfile.txt`                                             |
| 67         | AGC on or off                                                          |
| 68         | Noise threshold of the decoder on or off                               |
| 69         | List of the files on the drive, until a turn or click                  |

51 to 54 write only when SoftMute is not 0. Which file does what: [Files and formats](./files.md).

## SoftMute {#softmute}

In AM the number sets [how far weak signals are turned down](./controls.md#softmute). Its other jobs:

| Number    | Effect                                                                   |
| --------- | ------------------------------------------------------------------------ |
| 0         | Freeze 51 to 55 shows the file instead of writing it                     |
| any other | Freeze 51 to 54 writes the file, 55 switches the playlist                |
| 2         | AM: a map of the last scan at the bottom of the screen                   |
| 3         | The [tinySA](./tinysa.md) follows the radio                              |
| 4         | The radio follows the tinySA                                             |
| any       | Threshold for [AutoMute](./controls.md#automute) SNR and RSSI            |
| any       | With Backlight 22, 52 or 92: sensitivity of the microphone, 15 is normal |

**Tuning in AM or FM sets SoftMute to 5**, which ends 2, 3 and 4. In TUNE MEM, TUNE ETM and SSB the number stays.

## Colours {#display}

If the colours tire you, set Backlight to one of these and run Freeze:

- **62**: grey or colour.
- **61**: inverse, dark on light. Berndt describes it for the grey display, so switch to grey (62) first.
- **60**: a tint for the grey display. The frequency you are tuned to in AM (150 to 30000) sets the colour.

They last until power-off. To start this way each time, put `greyscale`, `inverse` or `tint` into [`setting.txt`](./files.md#setting-txt).

## Slow processor {#slow-fast}

Backlight **44** and Freeze switches the processor to slow, a second time back to fast. Slow saves battery: in one test the same small drop in voltage took 21 minutes instead of 13. The decoders do not work until you switch the radio off and on.

To start slow every time, put `slow 1` into [`setting.txt`](./files.md#setting-txt).

## Sources {#sources}

- H. J. Berndt, [Pocket SI4735 Dual Core Decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), the firmware author's development log, and his [tinySA page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).
- Firmware image and screenshots of the build of 19 November 2026: [Inside the firmware image](./firmware-image.md).
