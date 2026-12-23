# Signal and Noise on the Display

How to read the numbers, bars and curves that tell you how good a signal is, and how to make it better. What signal and noise are, on any radio: [Signal and noise](/learn/signal-and-noise).

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/fm-main.png"
  alt="FM screen on 101.7 MHz. On the right STEREO in a box, below it SIGNAL:58/27, a full green bar, two arrows with a green dot and a row of small bars, ten green and four red. On the left a green plot with a green curve at the top and a yellow curve in the middle."
  :marks="[
    { x: 0.735, y: 0.295, label: 'SIGNAL', text: 'strength / clarity, in numbers.' },
    { x: 0.735, y: 0.378, label: 'Wide bar', text: 'strength, updated fast.' },
    { x: 0.735, y: 0.457, label: 'Arrows and dot', text: 'are you on the station or beside it?' },
    { x: 0.735, y: 0.54, label: 'Small bars', text: 'strength as an S-meter.' },
    { x: 0.258, y: 0.5, label: 'Plot', text: 'both numbers over the last minute.' },
    { x: 0.735, y: 0.19, label: 'Stereo box', text: 'in FM, how much stereo is left.' },
  ]"
/>

## The two numbers {#numbers}

`SIGNAL:58/27` means:

- **58 is the RSSI**, the strength of everything that arrives on this frequency, station and noise together, in dBµV.
- **27 is the SNR**, how far the station stands above the noise, in dB.

**Judge by the second number.** A laptop beside the radio raises the first one just as a stronger station does. `25/20` is easy to listen to. `40/05` is not, although more arrives.

On an empty channel the first number is your noise level. Lower is better there.

The colon after SIGNAL has nothing to do with reception. It shows that your [settings are saved](./screen.md#colon).

### How good is good? {#good-snr}

In AM, on shortwave and mediumwave:

|        SNR | What you hear                 |
| ---------: | ----------------------------- |
|     0 to 3 | No words                      |
|     4 to 9 | Words come and go             |
|   10 to 19 | You can follow it, with noise |
| 20 or more | Comfortable                   |

In FM the station's name and text (RDS) work from about 12, and stereo is complete from 27.

The AM figures are rules of thumb. A change of 3 is worth keeping, 1 or 2 is flicker ([decibels](/learn/antennas/measuring#decibels)).

### The bars {#bars}

**The wide bar** is the RSSI. Its two green halves grow from the ends and meet at about 50. It moves faster than the number, so it shows fading well.

**The small bars** are the RSSI again, as an S-meter, the traditional scale for reports. Ten green bars are S9, and each red bar adds 10 dB.

| Bars          | S-meter    | RSSI in AM and SSB | RSSI in FM |
| ------------- | ---------- | -----------------: | ---------: |
| 6             | S5         |           11 to 16 |   not used |
| 8             | S7         |           23 to 28 |     3 to 8 |
| 9             | S8         |           29 to 34 |    9 to 14 |
| 10, all green | S9         |           35 to 44 |   15 to 24 |
| 11, one red   | S9 + 10 dB |           45 to 54 |   25 to 34 |
| 13, three red | S9 + 30 dB |           65 to 74 |   45 to 54 |
| 16, all       | S9 + 60 dB |         95 or more | 75 or more |

**The thin green line** under the mode box, in AM only, is the gain. Shorter means that a strong signal makes the radio turn itself down.

### The arrows and the dot {#afc}

They help you to tune. The **dot** is green when the receiver accepts the signal as a proper station. An **arrow** is green when the station lies beside your frequency: more than about 9 kHz in FM, 3 kHz in AM. Turn one step to either side and stay where the dot lights up.

### What the numbers cannot tell you {#limits}

- **They do not compare radios.** The scale is not calibrated. Compare only readings from your own radio on the same frequency.
- **The SNR does not work in USB and LSB.** It stays at 00 there; only the strength is shown. Test antennas in AM.
- **One reading is one moment.** Shortwave fades within seconds. Use the plot.

## Read the plot {#plotter}

The plot shows with **Backlight** 90, 20 or 50, as long as no decoder runs. It holds the last 60 seconds, with now at the right edge. Green is the RSSI, yellow the SNR, and both use the same scale: the **grey dots are 30, the orange dots 12**. The white vertical line is only a second hand.

Change one thing, wait half a minute and look at the two curves:

![Three plots of one minute, scale 0 to 60 with lines at 12 and 30. Fading: RSSI and SNR swing up and down together, which is the path, so wait it out. Charger unplugged: RSSI stays the same and SNR jumps from 5 to 16, better, keep it. Long wire added: RSSI rises from 38 to 47 and SNR falls from 16 to 6, worse, undo it.](./img/signal-plot.svg)

_Colours as on the radio: green is the RSSI, yellow the SNR. Drawn examples._

- **Both swing together:** [fading](/learn/day-night-and-the-sun#propagation) on the way to you. Nothing at your end causes it. When you compare two places, compare the dips.
- **Only the SNR rises:** you have removed noise. Keep the change.
- **The RSSI rises and the SNR falls:** you have added noise, or the signal is now too strong for the radio. Undo it, or [lower the gain](#settings).
- **A ragged yellow curve** often means that something electrical is close by.

## The USB cable {#usb-cable}

A cable to a computer or charger can bring noise into the radio. Here are two cables on the same station and in the same place, two minutes apart:

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screen-fm-94-5.png', alt: 'FM 94.5 MHz with the first cable: SIGNAL:28/04 and MONO. The curves in the plot drop twice.', do: 'First cable: 28/04, MONO', text: 'The dot is grey: barely a station.' },
    { src: '/receivers/ats-mini-berndt/screen-fm-94-5-cable2.png', alt: 'The same station with the second cable: SIGNAL:26/12 and 0% STEREO. The curves in the plot drop once.', do: 'Second cable: 26/12, 0% STEREO', text: 'The same strength, but 8 dB more SNR, and the radio finds the stereo signal.' },
  ]"
/>

The plots also show why one reading is not proof: with either cable both curves also dropped by 15 to 20 dB within the same minute, for a reason that was not found. So test your own:

1. Unplug the cable and watch the plot for a minute.
2. Plug it in again and compare. If the SNR falls by 3 or more, listen on battery.
3. If you need the cable, for example for [Radio Control](/radio-control/using), try another one, or one with a ferrite core. A [USB isolator](./remote-control.md#usb-isolation) stops most of the noise.

## FM: the stereo percentage {#fm-stereo}

Stereo needs a much better signal than mono. When the signal gets weaker, the radio blends the two channels together to keep the hiss down. The percentage says how much stereo is left.

| The box shows     | Seen at SIGNAL   | Meaning                                           |
| ----------------- | ---------------- | ------------------------------------------------- |
| **MONO**          | `28/04`, `38/11` | No stereo signal: none is sent, or it is too weak |
| **0% STEREO**     | `38/14`          | Stereo is sent, you hear mono                     |
| **84% STEREO**    | `57/25`          | Nearly there                                      |
| **STEREO**, large | `58/27`          | Full stereo                                       |

The blend starts at an SNR of about 14 and ends at 27. If the SNR is above 27 and the percentage is still low, reflections are the likely cause: the same signal arrives twice, the second time from a wall or a hill.

### Raise it {#stereo-raise}

Use the percentage as your meter:

1. Pull the antenna out fully and lay it flat, sideways to the transmitter. [Why flat](/learn/antennas/fm#polarisation).
2. Move the radio by 10 to 30 cm at a time. Wait two or three seconds each time, because the percentage falls fast and comes back slowly.
3. Go to a window on the transmitter's side.
4. Try with and without headphones. On some versions the [headphone cable is part of the antenna](./antennas.md#hardware).

For speech simply force mono: [Backlight 46](./hidden-functions.md#backlight).

## Make it better, step by step {#antenna-session}

Take a steady AM station, in the evening on 49 m for example, and set **Backlight** to 90. Do the steps in this order, watch the plot for a minute after each, and keep a change only if the SNR rises by 3 or more.

1. **Start.** Put the radio on a table, on battery, with nothing plugged in and the antenna fully out. Note **SIGNAL**.
2. **Pick it up.** If the case is plastic, also touch the metal ring at the foot of the antenna. The SNR usually rises: your body is the [missing half of the antenna](./antennas.md#ground).
3. **Give it a ground for the table.** Plug in a USB cable and let the other end hang free. If that comes close to step 2, leave it there.
4. **Move.** Try the window, another room, a higher floor, the balcony. After step 2 this is usually the biggest gain.
5. **Plug in the headphones** and compare.
6. **Add wire last.** Clip 2 to 5 m to the antenna and lead it out of the window. If the RSSI rises and the SNR falls, take it off again.

If the best place stays below 10, the band is the limit and not your room. Take another time or another frequency from the [Planner](/planner/).

### Settings that help {#settings}

- **Bandwidth:** 4.0 for a clean AM station, 2.5 or 3.0 against noise or a neighbour, 6.0 for a strong one with music.
- **Gain/AGC:** leave it on **AGC On**. Lower the gain by hand only when a strong station or a long wire overloads the radio: it distorts, or stations appear where they do not belong.
- **SoftMute:** a low number keeps weak AM stations louder, together with their noise. It does not change the SNR.
- **Mode:** AM for broadcasters. USB and LSB are for amateurs and services.

## Sources {#sources}

- Screenshots of an ATS Mini V4 on 3 and 23 December 2026. The S-meter table and the plot's scale were read from the firmware of 19 November 2026.
- Silicon Labs: [AN332, Si47xx Programming Guide](https://www.skyworksinc.com/-/media/Skyworks/SL/documents/public/application-notes/AN332.pdf), for RSSI, SNR and the stereo blend.
- [ATS Mini manual](https://esp32-si4732.github.io/ats-mini/manual.html) of the official firmware, for the limits of both numbers.
- Peter Neufeld: [Si4732A MiniRx modifications](https://peterneufeld.wordpress.com/2025/06/13/si4732a-minirx-modifications/), for the ground, the hand and the noise from cables.
- H. J. Berndt: [devlog of the firmware](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), section `#plotter`.
