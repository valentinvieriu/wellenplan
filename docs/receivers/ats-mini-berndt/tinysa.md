# TinySA link

Since November 2026 the firmware can talk to a [tinySA](https://www.tinysa.org/wiki/) spectrum analyser over a plain serial (UART) link. The two devices then work together without a PC: the radio can park the tinySA on its frequency, and the tinySA can tune the radio. The author calls the concept preliminary and experimental. It mainly supports broadcast (AM) reception.

Source: [TinySA meets Mini-Radio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html) (hardware modification III in the author's numbering) and the short section in the [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest). The firmware build with this feature is a separate zip on the author's site (`targetTinySA.zip`, named in the devlog); it is not rehosted here.

![A tinySA screen showing a spectrum trace with four markers and a blue waterfall below it, 5.900 to 6.300 MHz, paused, with the tinySA menu on the right](./img/miniv4tinySA.jpg)

_The 49 m band on a tinySA at about 6 MHz in the morning: four lines at 6130, 6140, 6150 and 6160 kHz. The display is paused, which is how the author takes a clean screenshot over the PC link. Image: H. J. Berndt._

## Why a tinySA

- The tinySA Basic costs a little under 50 euro, which the author notes is less than some ATS Mini V4 units.
- It covers 0 Hz to just under 1 GHz. The radio covers only 150 to 30000 kHz and 64 to 108 MHz.
- The author considers its waterfall excellent and says that alone justifies the purchase for a shortwave listener.
- With this link a tinySA without the ULTRA mode can also "listen": the radio and its loudspeaker supply the audio.

## What the link does

Three functions are built in, to find out in practice what is useful:

| #   | Function                 | What happens                                                                                                                                       |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Pause and Resume         | The radio presses Pause on the tinySA. Mostly useful to test the tinySA RX to ESP32 TX connection and to get a still picture without the menu.     |
| 2   | tinySA follows the radio | The radio sends its current frequency to the tinySA as CENTER frequency. With the tinySA SPAN set to 400 kHz, the scales of the two devices match. |
| 3   | Radio follows marker 1   | The radio takes over the frequency of tinySA marker 1.                                                                                             |

Function 3 works in both directions of control. You can tune the radio from the tinySA: touch the screen to place marker 1, or use the tinySA jog control to set and move it. The tinySA also has a marker tracking mode, so the radio can always lock onto the strongest signal. If that switches too hectically on a restless band, enable a decaying peak function on the tinySA under `TRACE / CALC / MAX DECAY` (the author's text says "MAX DECRAY", a typo) for calmer "wave riding".

::: warning FM is not supported yet
Functions 2 and 3 currently do not work in the FM range (author, November 2026).
:::

## Wiring

Both devices work at 3.3 V logic level and have compatible serial ports on their boards. The link uses UART (serial), **not USB**. Three wires are needed: TX, RX and ground.

![Block diagram: the Mini-Radio TX goes to the tinySA RX and the tinySA TX to the Mini-Radio RX, with a common ground; one antenna AN-1 feeds the radio SMA socket and the tinySA SMA LOW socket](./img/miniv4SAtinyBlock.jpg)

_Block diagram. TX of one device goes to RX of the other, with a ground wire. The same antenna (a Sony AN-1) feeds the radio's SMA socket and the tinySA's SMA LOW input. Image: H. J. Berndt._

| Signal | Mini-Radio                                                                                                     | tinySA Basic                     |
| ------ | -------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| TX     | Output, connects to the tinySA RX                                                                              | Output, connects to the ESP32 RX |
| RX     | Input, connects to the tinySA TX                                                                               | Input, connects to the ESP32 TX  |
| GND    | Reference. May also be provided through other grounds (USB or the SMA shield), but a common ground must exist. | Reference                        |

### Mini-Radio side

- The radio uses **UART0** of the ESP32-S3 on the pads marked in the author's board picture. That port prints status messages at boot and is not needed afterwards. The firmware uses it independently of the USB serial port.
- A minimal test is possible with only the TX line plus the SMA antenna cable (for the pause test). The ground then runs through the shields.
- The author's page and the devlog state neither GPIO numbers nor the baud rate in text. The picture marks the pads only with TX, RX and GND arrows. Do not guess them; look at the picture on the [original page](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html#uart) and check the board before soldering.

![A 3D render of the ATS Mini board with a green arrow labelled TX, a yellow arrow labelled RX and a GND symbol near the top edge of the ESP32 module](./img/miniv4SAesp.jpg)

_Where the serial pads of the radio board are, as marked by the author (TX, RX, GND). Image: H. J. Berndt._

### tinySA Basic side

The tinySA is built professionally, and its communication lines sit at the board edge, so access is easy. The author connected it with Dupont sockets (without the plastic shell), one contact per line, through a minimal cut-out in the case.

![The tinySA board edge with a four-pin header labelled P3 UART: VDD, TX, RX, GND, with coloured arrows at TX and RX and a ground symbol](./img/miniv4SAtiny.jpg)

_The UART header P3 on the tinySA board: VDD, TX, RX, GND from top to bottom. Image: H. J. Berndt._

- tinySA TX goes to the ESP32 RX, tinySA RX goes to the ESP32 TX, and ground goes to ground. VDD is not mentioned as a connection.
- In his test set-up the author mostly ran the tinySA display upside down (`DISPLAY / ROTATE DISPLAY`). The SMA sockets are then on the right and the controls at the bottom, and the UART pins are at the bottom left.

![A small ATS Mini in a red-striped case on top of a tinySA, joined by a green and yellow ground wire; an antenna cable runs to both devices via a T adapter](./img/miniv4SAfoto.jpg)

_The test set-up: radio on top of the tinySA, a single ground wire, one antenna feeding both. Image: H. J. Berndt._

## Start-up and setting up the tinySA

1. Build the connection and check there is no short circuit at the ESP.
2. Start the radio firmware (November 2026 version or later).
3. **Then** switch on the tinySA, so it skips the ESP32 boot messages on UART0.
4. On the tinySA, switch the serial connection: `CONFIG / MORE / CONNECTION / SERIAL`. From then on the tinySA is no longer controlled via USB serial.

## Control keys on the radio

All functions run with the radio in the AM range.

| Function               | Radio setting                         | Behaviour                                                                                                                           |
| ---------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Pause / Resume         | Backlight 56, then Freeze             | Toggles between Pause and Sweep, with a short message on the radio.                                                                 |
| tinySA follows radio   | SoftMute 3 (any Backlight)            | The radio sends its current AM frequency to the tinySA as CENTER frequency. Set SPAN on the tinySA by hand, for example to 400 kHz. |
| Radio follows marker 1 | SoftMute 4                            | The radio follows the AM frequency of marker 1. See the [tinySA manual](https://www.tinysa.org/wiki/) for the marker options.       |
| Stop following         | Turn the encoder (SoftMute becomes 5) | Interrupts the tracking.                                                                                                            |

SoftMute is used here as a mode selector (see [Backlight and SoftMute](./controls.md#backlight)). Restore your normal SoftMute value afterwards.

For this purpose the [remote control](./remote-control.md) gained the command `SMnn`. `SM4` sets SoftMute 4 immediately over BLE or USB serial. The author needed this because his test unit, an ATS Mini V3 with battery drain, has a second, defective rotary encoder (the one with the red stripes). Commands go in as raw characters without CR/LF, as described on the remote-control page.

## tinySA settings the author used

Used to watch and hear the 49 m band in the morning and evening (see also [49 m band notes](./band-notes.md)). The antenna is a Sony AN-1 with controller, on the roof edge of the second floor.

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

In the evening the mediumwave band is visible as well. Set the step to 9 kHz so the grid locks to the channel raster.

![The radio screen on 5955 kHz, AM Softrock, with the info panel and signal bar](./img/miniv4SAtinySR.jpg)

_The radio during the test: 5955 kHz, SW band, AM, volume 44. Image: H. J. Berndt._

## Limits and cautions

- Experimental firmware feature, a test of the concept. The author lists many more possible functions but implemented three.
- AM range only. FM is not supported for following and marker control.
- The tinySA must be put into SERIAL mode, so the PC USB control is not available while the link is in use.
- Do not connect hardware without confirming voltage level (3.3 V), pins and compatibility. The page does not name GPIO numbers or the baud rate in text.
- The radio, not the tinySA, does the listening. The tinySA only shows spectrum and supplies a marker position.

Related: [I2S spectrum and microphone](./image-decoders.md), [Remote control](./remote-control.md), [49 m band notes](./band-notes.md).
