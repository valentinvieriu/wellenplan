# TinySA Link

Join the ATS Mini to a [tinySA Basic](https://www.tinysa.org/wiki/), a pocket spectrum analyser, and the two tune each other: the tinySA shows the band around the station you hear, and a marker on its screen tunes the radio. It needs three wires, one shared antenna and no computer. The feature is experimental and works in the AM range only. The steps follow Berndt's description and were not tried for this page.

![The radio on top of the tinySA. A yellow and a green wire join them on the left. On the right one antenna cable feeds both through a T adapter](./img/miniv4SAfoto.jpg)

_The finished link. Only the two data wires are visible: the antenna cable joins the grounds. Image: H. J. Berndt._

::: warning Before you solder

- Both serial ports work at **3.3 V**. Connect nothing with a higher voltage, and leave the tinySA's **VDD** pin open.
- Berndt built this on a **V3**. Where the pads are on a V4, and whether you can reach them, is not confirmed. Identify TX, RX and ground on your own board first.
- A short circuit can damage the radio's processor. Check for shorts before you switch on.

:::

## Wiring {#wiring}

The link uses the serial ports on the two circuit boards, **not USB**. You have to open both devices.

![Wiring diagram. One antenna with a T adapter feeds the radio's antenna socket and the tinySA's LOW socket. The radio's TX goes to the tinySA's RX and carries the radio's frequency. The tinySA's TX goes to the radio's RX and carries marker 1. The two GND pins are joined. VDD on the tinySA stays open.](./img/tinysa-link.svg)

| ATS Mini | tinySA, header P3 | Carries                                                    |
| -------- | ----------------- | ---------------------------------------------------------- |
| TX       | RX                | Pause, and the radio's frequency                           |
| RX       | TX                | The frequency of marker 1                                  |
| GND      | GND               | Ground. The shared antenna cable's shield can do this too. |
| Nothing  | VDD               | Leave it open                                              |

In the two board photos the arrows of the same colour belong together: green to green, yellow to yellow.

![The ATS Mini board from above. Next to the ESP32 module, a green arrow marks TX, a yellow arrow marks RX, and a ground symbol marks GND](./img/miniv4SAesp.jpg)

_The radio's pads, beside the ESP32 module. Image: H. J. Berndt._

![The edge of the tinySA board with a four-pin header labelled P3 UART: VDD, TX, RX and GND from top to bottom](./img/miniv4SAtiny.jpg)

_The tinySA's header P3 sits at the edge of the board. Single Dupont sockets without their plastic shell fit through a small cut-out in the case. Image: H. J. Berndt._

Use an antenna made for a coax cable. The tinySA's 50 ohm input would take most of the signal of a [telescopic rod](/learn/antennas/tinysa#limits).

## Start it up {#start-up}

You need the [current firmware](./flashing.md#builds), November 2026 or later.

1. Switch the radio on **first**. It sends start-up messages on the same port, and the tinySA should not see them.
2. Switch the tinySA on.
3. On the tinySA choose `CONFIG / MORE / CONNECTION / SERIAL`. A computer can no longer control it over USB until you set this back to USB.
4. Tune the radio to an AM frequency.
5. Test the link: set **Backlight** to **56** and hold the knob until **Freeze** appears, after 3 seconds, then let go at once. The tinySA pauses. Do it again and it sweeps.

If nothing happens, check that TX goes to RX and that the grounds are joined.

## Tune one with the other {#control-keys}

| You want                     | On the radio                                                     | Then                                                                |
| ---------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------- |
| The tinySA follows the radio | **SoftMute 3**                                                   | Set the tinySA's span by hand. 400 kHz matches the radio's scale.   |
| The radio follows the tinySA | **SoftMute 4**, or send `SM4` over [serial](./remote-control.md) | Touch the trace or move the jog switch: the radio goes to marker 1. |
| Stop following               | Turn the knob                                                    | **SoftMute** changes to 5.                                          |
| Pause or sweep               | **Backlight 56**, then **Freeze**                                | A short message appears on the radio.                               |

Tune first, then set SoftMute to 3. In AM the next turn in **TUNE FREQ** ends the link, so set 3 again after each change. In **TUNE M** or **E** and in USB and LSB the number stays, and the tinySA should keep following.

![A tinySA screen with the 49 m band from 5.9 to 6.3 MHz: a trace with stations as peaks and four numbered markers, a blue waterfall below it and the menu on the right](./img/miniv4tinySA.jpg)

_The 49 m band on the tinySA. The numbers are markers; marker 1 tunes the radio. Image: H. J. Berndt._

Set **SoftMute** and **Backlight** back to your [listening values](./controls.md#backlight) afterwards.

With marker 1 on `TRACKING`, the radio always goes to the strongest station in view. If it jumps about too much, choose `TRACE / CALC / MAX DECAY`.

## Settings for the 49 m band {#settings}

| tinySA menu                          | Value                                    |
| ------------------------------------ | ---------------------------------------- |
| `FREQUENCY / START`                  | 5800 kHz                                 |
| `FREQUENCY / STOP`                   | 6200 kHz                                 |
| `LEVEL / REF LEVEL / MANUAL`         | -20                                      |
| `DISPLAY / WATERFALL`                | On, small (a second tap enlarges it)     |
| `DISPLAY / SWEEP ACCURACY`           | `FAST`, otherwise it causes interference |
| `MARKER / MODIFY MARKERS / MARKER 1` | `TRACKING`                               |
| `CONFIG / MORE / MINIMUM GRIDLINES`  | 4                                        |

This is the same range as in the [band monitor example](./scanning.md#band-monitor). On mediumwave set the radio's **Step** to 9 kHz, so that it lands on the channels.

`DISPLAY / ROTATE DISPLAY` turns the picture by 180 degrees, so that the antenna sockets are on the right as in the photo at the top.

To measure antennas and noise with the tinySA alone, see [Measuring with a tinySA](/learn/antennas/tinysa).

## Sources {#sources}

- H. J. Berndt: [TinySA meets Mini-Radio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html), wiring, control keys and settings.
- [tinySA wiki](https://www.tinysa.org/wiki/): menus and markers.
