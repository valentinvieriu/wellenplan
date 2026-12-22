# Tuning AM with a tinySA

## Do I need the link? {#short}

**You can use a tinySA alongside any ATS Mini.** Look for a peak on the analyser and tune the radio to that frequency by hand. This is a useful way to find stations on a crowded shortwave band or [compare antennas](/learn/antennas/tinysa).

Berndt’s experimental link automates the frequency changes. Turn the radio knob to move the analyser’s view, or touch a peak on the tinySA to hear it on the radio.

::: warning Before connecting a V4
Berndt used a **V3** and a **tinySA Basic**. The serial pads and their accessibility on a V4 remain unverified. If you cannot identify the pads and confirm 3.3 V logic on both boards, keep the devices separate and tune by hand.
:::

## Find a station in the 49 m band {#why}

On the tinySA set **FREQUENCY → START** to **5800 kHz** and **STOP** to **6200 kHz**. Turn on **DISPLAY → WATERFALL → single**. Try this in the morning or evening. On the ATS Mini select **AM** and start near 6000 kHz.

### Read the trace and the waterfall {#terms}

![tinySA showing the 49 m band from 5.900 to 6.300 MHz with four numbered peaks and the sweep paused](./img/miniv4tinySA.jpg)

_This example covers the same width, shifted 100 kHz higher. Marker 1 is near 5959.5 kHz. Try 5960 kHz in AM and listen. Image by H. J. Berndt._

- **Trace.** Read frequency from left to right. Higher peaks mean stronger signals. A **marker** is a movable pointer that gives a peak’s frequency and level.
- **Sweep.** Each pass across the band produces another trace. The **waterfall** stacks the passes over time. Look for a lasting stripe under a peak. A brief spike may be gone before you tune it.
- **SPAN** is the width of the view. From 5800 to 6200 kHz the span is 400 kHz. **CENTER** is the midpoint, 6000 kHz. Move the centre to 6100 kHz at the same span and you get the view in the picture.

### What changes with the link {#background}

The link works in the **AM range**. The tinySA shows the band and the ATS Mini supplies the sound. Berndt’s November 2026 [firmware package](./flashing.md) is named `targetTinySA.zip`. The radio works on its own with that build too.

## Choose which device controls tuning {#functions}

![A common antenna feeds the radio and the tinySA. The radio sends pause and centre commands. The tinySA sends the frequency of marker 1 back.](./img/tinysa-link.svg)

_Read each arrow from its TX output to the other device’s RX input. These wires carry commands. The antenna feeds each receiver separately._

### Radio controls {#control-keys}

With the [serial link connected](#wiring) and [tested](#start-up), try the two directions separately.

| To do this                     | On the ATS Mini                                                       | On the tinySA                                                          |
| ------------------------------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Keep the station in the middle | Set **07 SoftMute → 3** and tune the radio.                           | Set **SPAN** to 400 kHz manually. **CENTER** now follows the radio.    |
| Listen to a peak               | Set **07 SoftMute → 4**.                                              | Move **marker 1** by touch or with the jog control. The radio retunes. |
| Hold the trace still           | Set **12 Backlight → 56**, then [Freeze](./controls.md#freeze-steps). | The display pauses. Repeat to resume sweeps.                           |
| Stop following marker 1        | Turn the radio knob. SoftMute changes to **5**.                       | Moving the marker now leaves the radio alone.                          |

For a steady station, place marker 1 by hand. To follow the strongest signal, enable **MARKER → MODIFY MARKERS → MARKER 1 → TRACKING**. If the receiver jumps between stations as they fade, try **TRACE → CALC → MAX DECAY** to let recent peaks fade more slowly.

When finished, restore the previous [SoftMute and Backlight settings](./controls.md#backlight). With an existing [remote connection](./remote-control.md), `SM4` selects marker following as well.

## Connect a verified pair of boards {#wiring}

This requires access to the boards inside both cases. Switch both devices off, unplug USB and isolate the batteries before working on the pads. Use a common ground and cross the two data lines. Leave the power pin **VDD disconnected**. Each unit uses its own supply.

| ATS Mini UART0 | tinySA Basic P3 | What crosses the wire              |
| -------------- | --------------- | ---------------------------------- |
| TX             | RX              | Pause, resume and centre frequency |
| RX             | TX              | Marker 1 frequency                 |
| GND            | GND             | Common reference                   |

Use a receiving antenna. Berndt used a T adapter to feed the radio’s **SMA** and the tinySA’s **SMA LOW** input. Keep any transmitter disconnected from this arrangement.

![Receiver on 6160 kHz above the tinySA. A coaxial jumper loops from the top of the radio to the T adapter on the right of the analyser.](./img/miniv4SAfoto.jpg)

_Trace the black cable from the ATS Mini to the T adapter on the right. It carries the antenna signal. The separate thin wires on the left carry the serial connection. Photo by H. J. Berndt._

### ATS Mini side {#radio-side}

The radio uses **UART0**, a serial port separate from its USB connection. Berndt’s [board notes](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html#uart) label TX, RX and ground but give neither GPIO numbers nor a baud rate. Do not infer the V4 pinout from these arrows.

![Berndt’s board drawing with a green TX arrow, a yellow RX arrow and a ground symbol near the ESP32 module](./img/miniv4SAesp.jpg)

_The arrows identify the signals on Berndt’s test layout. Image by H. J. Berndt._

### tinySA Basic side {#tinysa-side}

![P3 header on the tinySA Basic labelled VDD, TX, RX and GND](./img/miniv4SAtiny.jpg)

_Check the P3 labels on the board. In this orientation the unused VDD pin is at the top. Image by H. J. Berndt._

## Start up and test both directions {#start-up}

1. After checking for shorts, power up the **ATS Mini first**. Wait for it to finish booting before starting the tinySA. This keeps the radio’s startup messages out of the analyser.
2. On the tinySA select **CONFIG → MORE → CONNECTION → SERIAL**. This switches control away from the tinySA’s computer USB port.
3. Tune the radio to AM. Set **12 Backlight → 56**. Return to the listening screen and hold the knob for about **3.5 seconds** for Freeze. Look for **Pause** on the tinySA. Repeat to resume.
4. Set **07 SoftMute → 4** and move marker 1 between two AM peaks. Check that the frequency changes on the radio. Turn the radio knob to stop following.

### If only one direction works {#limits}

A successful pause test proves the path **from the radio** works. If marker 1 cannot steer the radio, first check AM mode, SoftMute 4 and the marker number. Then power down before checking the return wire from tinySA TX to radio RX.

If neither direction works, check the firmware build, SERIAL selection and common ground. FM following is unsupported. To use the tinySA with a computer again, restore its **CONNECTION** setting to USB.

### Berndt’s 49 m settings {#settings}

| tinySA menu                        | Value               |
| ---------------------------------- | ------------------- |
| FREQUENCY → START / STOP           | 5800 / 6200 kHz     |
| LEVEL → REF LEVEL → MANUAL         | −20                 |
| DISPLAY → WATERFALL                | single              |
| DISPLAY → SWEEP ACCURACY           | FAST                |
| MARKER → MODIFY MARKERS → MARKER 1 | TRACKING            |
| CONFIG → MORE → MINIMUM GRIDLINES  | 4                   |
| CONFIG → MORE → CONNECTION         | SERIAL for the link |

## Sources {#sources}

- H. J. Berndt’s [TinySA meets Mini-Radio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html) and [firmware notes](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#latest).
- [tinySA manual](https://www.tinysa.org/wiki/) for sweeps, markers and input limits.
