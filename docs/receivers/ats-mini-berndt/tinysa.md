# TinySA link

## In short {#short}

The [tinySA](https://www.tinysa.org/wiki/) shows the spectrum around the ATS Mini’s tuned frequency. You can also move a marker on the analyser to tune the radio. This experimental feature works on AM.

You need a [build with tinySA support](./flashing.md#builds), a tinySA Basic, a shared antenna and a three-wire serial connection. The devices can work together without a computer.

::: warning Check the pads on your board
Berndt tested this on a V3. The location and accessibility of the UART0 pads on a V4 are unconfirmed. Identify TX, RX and ground on both devices and verify the 3.3 V signal levels before [wiring](#wiring).
:::

Once connected, follow the [start-up sequence](#start-up), then test the link with [Backlight 56 and Freeze](#control-keys).

![Block diagram: one antenna feeds the SMA socket of the Mini-Radio and the SMA LOW socket of the tinySA. The radio's TX goes to the tinySA RX carrying Pause/Resume and the centre frequency. The tinySA TX goes to the radio RX carrying the frequency of marker 1. A common ground joins the two.](./img/tinysa-link.svg)

_Who sends what. The radio does the listening; the tinySA draws the spectrum and supplies a marker position. Illustration, after the author's block diagram below._

### Terms used on this page {#terms}

| Term                  | Meaning                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spectrum analyser     | An instrument that shows signal strength against frequency over a range, here from 0 Hz to just under 1 GHz.                                        |
| Sweep                 | One pass of the analyser from the start to the stop frequency. Pause stops the sweeps and keeps the last picture.                                   |
| Span, centre (CENTER) | The width of the range shown and the frequency in its middle. A 400 kHz span matches the radio's scale.                                             |
| Marker                | A pointer on the trace that reads out the frequency and level at one point. Marker 1 steers the radio.                                              |
| Waterfall             | The sweeps drawn one under the other over time, brightness or colour for strength.                                                                  |
| UART, serial, TX, RX  | A simple two-wire data link: each device's TX output goes to the other's RX input. Here it replaces USB.                                            |
| SMA, SMA LOW          | The antenna sockets. On the tinySA, LOW is the input for the lower frequency range.                                                                 |
| SoftMute, Backlight   | Radio settings that the firmware also uses as function selectors, see [Controls](./controls.md#backlight) and [Two numbers](./concepts.md#numbers). |
| AM, FM                | Reception modes. See [radio basics](/learn/radio-basics#modes). The link works in the AM range only.                                                |

## What the link does {#functions}

![A tinySA screen showing a spectrum trace with four markers and a blue waterfall below it, 5.900 to 6.300 MHz, paused, with the tinySA menu on the right](./img/miniv4tinySA.jpg)

_The tinySA waterfall shows signals in the 49 m band. The numbered markers indicate selected frequencies. Image: H. J. Berndt._

- **Pause and resume** to check the connection from the radio to the analyser or freeze a sweep.
- **Follow the radio** to centre the analyser on the current AM frequency. A 400 kHz span matches the radio’s scale.
- **Follow marker 1** to tune the radio by touching the trace or moving the tinySA jog control. With tracking enabled, the radio follows the strongest peak. If it switches too often, try `TRACE / CALC / MAX DECAY`.

## Wiring {#wiring}

Both devices work at 3.3 V logic level and have compatible serial ports on their boards. The link uses UART (serial), **not USB**. Three wires are needed: TX, RX and ground.

![Block diagram: the Mini-Radio TX goes to the tinySA RX and the tinySA TX to the Mini-Radio RX, with a common ground; one antenna AN-1 feeds the radio SMA socket and the tinySA SMA LOW socket](./img/miniv4SAtinyBlock.jpg)

_Block diagram. TX of one device goes to RX of the other, with a ground wire. The same antenna (a Sony AN-1) feeds the radio's SMA socket and the tinySA's SMA LOW input. Image: H. J. Berndt._

| Signal | Mini-Radio                                                                                                     | tinySA Basic                     |
| ------ | -------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| TX     | Output, connects to the tinySA RX                                                                              | Output, connects to the ESP32 RX |
| RX     | Input, connects to the tinySA TX                                                                               | Input, connects to the ESP32 TX  |
| GND    | Reference. May also be provided through other grounds (USB or the SMA shield), but a common ground must exist. | Reference                        |

### Mini-Radio side {#radio-side}

- The radio uses **UART0** of the ESP32-S3 on the pads marked in the author's board picture. That port prints status messages at boot and is not needed afterwards. The firmware uses it independently of the USB serial port.
- A minimal test is possible with only the TX line plus the SMA antenna cable (for the pause test). The ground then runs through the shields.
- The author's page and the devlog state neither GPIO numbers nor the baud rate in text. The picture marks the pads only with TX, RX and GND arrows. Do not guess them; look at the picture on the [original page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html#uart) and check the board before soldering.

![A 3D render of the ATS Mini board with a green arrow labelled TX, a yellow arrow labelled RX and a GND symbol near the top edge of the ESP32 module](./img/miniv4SAesp.jpg)

_Where the serial pads of the radio board are, as marked by the author (TX, RX, GND). Image: H. J. Berndt._

### tinySA Basic side {#tinysa-side}

The tinySA is built professionally, and its communication lines sit at the board edge, so access is easy. The author connected it with Dupont sockets (without the plastic shell), one contact per line, through a minimal cut-out in the case.

![The tinySA board edge with a four-pin header labelled P3 UART: VDD, TX, RX, GND, with coloured arrows at TX and RX and a ground symbol](./img/miniv4SAtiny.jpg)

_The UART header P3 on the tinySA board: VDD, TX, RX, GND from top to bottom. Image: H. J. Berndt._

- tinySA TX goes to the ESP32 RX, tinySA RX goes to the ESP32 TX, and ground goes to ground. VDD is not mentioned as a connection.
- In his test set-up the author mostly ran the tinySA display upside down (`DISPLAY / ROTATE DISPLAY`). The SMA sockets are then on the right and the controls at the bottom, and the UART pins are at the bottom left.

![A small ATS Mini in a red-striped case on top of a tinySA, joined by a green and yellow ground wire; an antenna cable runs to both devices via a T adapter](./img/miniv4SAfoto.jpg)

_The test set-up: radio on top of the tinySA, a single ground wire, one antenna feeding both. Image: H. J. Berndt._

## Start-up and setting up the tinySA {#start-up}

1. Build the connection and check there is no short circuit at the ESP.
2. Start the radio firmware (November 2026 version or later).
3. **Then** switch on the tinySA, so it skips the ESP32 boot messages on UART0.
4. On the tinySA, switch the serial connection: `CONFIG / MORE / CONNECTION / SERIAL`. From then on the tinySA is no longer controlled via USB serial.

## Control keys on the radio {#control-keys}

All functions run with the radio in the AM range.

| Function               | Radio setting                      | Behaviour                                                                                                                           |
| ---------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Pause / Resume         | Backlight 56 + Freeze              | Toggles between Pause and Sweep, with a short message on the radio.                                                                 |
| tinySA follows radio   | SoftMute 3 (any Backlight)         | The radio sends its current AM frequency to the tinySA as CENTER frequency. Set SPAN on the tinySA by hand, for example to 400 kHz. |
| Radio follows marker 1 | SoftMute 4                         | The radio follows the AM frequency of marker 1. See the [tinySA manual](https://www.tinysa.org/wiki/) for the marker options.       |
| Stop following         | Turn the knob (SoftMute becomes 5) | Interrupts the tracking.                                                                                                            |

SoftMute is used here as a mode selector (see [Backlight and SoftMute](./controls.md#backlight)). Restore your normal SoftMute value afterwards.

Over [USB serial or BLE](./remote-control.md), send `SM4` to follow marker 1.

## Example settings for the 49 m band {#settings}

These settings cover the same range as the [ATS Mini band monitor example](./scanning.md#band-monitor).

| Menu                                 | Value                                    |
| ------------------------------------ | ---------------------------------------- |
| `FREQUENCY / START`                  | 5800 kHz                                 |
| `FREQUENCY / STOP`                   | 6200 kHz (so SPAN 400 kHz, CENTER 6 MHz) |
| `LEVEL / REF LEVEL / MANUAL`         | -20                                      |
| `DISPLAY / WATERFALL`                | single                                   |
| `DISPLAY / SWEEP ACCURACY`           | FAST (otherwise interference appears)    |
| `MARKER / MODIFY MARKERS / MARKER 1` | TRACKING                                 |
| `CONFIG / MORE / MINIMUM GRIDLINES`  | 4                                        |
| `CONFIG / MORE / CONNECTION`         | SERIAL (required for the link)           |

![The radio screen on 5955 kHz, AM Softrock, with the info panel and signal bar](./img/miniv4SAtinySR.jpg)

_The radio during the test: 5955 kHz, SW band, AM, volume 44. Image: H. J. Berndt._

## Limits and cautions {#limits}

Serial mode disables PC control of the tinySA over USB. Frequency following and marker tuning are unavailable in FM. For standalone antenna measurements see [Measuring with a tinySA](/learn/antennas/tinysa).

## Sources {#sources}

- [TinySA meets Mini-Radio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html), the author's page (hardware modification III): functions, wiring, control keys, the tinySA settings. Checked against the page on 1 December 2026.
- Devlog: [#latest](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest), the short section on the link.
- The [tinySA wiki](https://www.tinysa.org/wiki/), for the marker options and menus.
- The official ATS Mini hardware notes, for the GPIO43 and GPIO44 remark (our inference, see above).
- Other pages: [Remote control](./remote-control.md) for the `SMnn` command, [Controls](./controls.md#backlight) for Backlight and SoftMute.
