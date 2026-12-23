# Mini Radio Script

[RadioScript](http://www.hjberndt.de/soft/espbasic/espRadioScript.html) is a different firmware by H. J. Berndt. It turns the ATS Mini into a small computer that you program in BASIC, in the browser, over Wi-Fi. One line is enough to hear something:

```vb
RX 104.2
```

![The radio's own display running a RadioScript program: 104.2 in large digits, the station name ANTENNE, a signal meter and a frequency scale](./img/script/FM-Radio-Script.png)

_A complete FM radio, written as a script. Image: H. J. Berndt._

::: warning It replaces the normal firmware
Menus, decoders, USB drive and memories are gone while RadioScript is installed. [Back up the whole chip](./flashing.md#backup-original) and [export your lists](./quick-start.md#backup) first. To tune from a computer you do not need it: the normal firmware has [remote control](./remote-control.md).
:::

## Try it {#download-and-flash}

1. Download [MiniRadioScript for the ESP32-S3 Mini Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#download) and unpack the `.bin`. The other versions there are for different boards.
2. Install it at address `0x0` with one of the [other tools](./flashing.md#esptool-js).
3. Switch the radio off and on. After about 20 seconds it opens its own Wi-Fi network and shows the name and the address. The network has no password.
4. Join that network with your computer or phone and open `192.168.4.1`.
5. Choose **Edit**, open a new file such as `test.bas` and type `RX 104.2`, or `RX 6085` for shortwave in kHz.
6. Choose **Save**, then **Run**. Run always uses the saved copy.

To use your home network instead, enter its name and password under **Options** and restart.

## Go back {#going-back}

Save your scripts on the computer first. Then [restore your full backup](./flashing.md#going-back), or [install the normal firmware](./flashing.md) and [import your lists](./quick-start.md#restore).

## Useful commands {#commands}

| Command              | Effect                                                    |
| -------------------- | --------------------------------------------------------- |
| `RX 88.8`, `RX 5955` | Switch on and tune. The number decides between FM and AM. |
| `Freq 88.8`          | Tune without switching RDS on.                            |
| `FreqUp`, `FreqDn`   | One step up or down                                       |
| `Seek`, `SeekDn`     | Next or previous station                                  |
| `Vol 50`             | Volume, 0 to 63                                           |
| `AM`, `USB`, `LSB`   | Mode. Tune to a frequency in the AM range first.          |
| `BFO 100`            | Fine tuning in USB and LSB, in Hz                         |
| `TTY "Hello"`        | Print on the radio's display                              |

| Function                 | Returns                                    |
| ------------------------ | ------------------------------------------ |
| `Rx.Freq()`              | Frequency                                  |
| `Rx.RSSI()`, `Rx.SNR()`  | Strength and clarity of the signal         |
| `Rx.Station()`           | RDS station name                           |
| `Rx.Text()`              | RadioText                                  |
| `Rx.Stereo()`, `Rx.TA()` | 1 for stereo, 1 for a traffic announcement |

The [command reference](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm#miniradio) has the rest, down to the registers of the receiver chip.

## Ready-made scripts {#sample-scripts}

Open a listing, copy it into a new file in the editor, save and run.

- [Simple3Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple3Radio.txt): buttons for frequency and volume. A good first script.
- [Simple5Radio](http://www.hjberndt.de/soft/espbasic/espRadioScript32/Simple5Radio.txt): adds a scan, the station name and RadioText.
- [NumericComplete](http://www.hjberndt.de/soft/espbasic/espRadioScript32/NumericComplete.txt): a number pad for the phone, for FM, AM and SSB.
- [BrowserRadioLogo](http://www.hjberndt.de/soft/espbasic/espRadioScript32/BrowserRadioLogo.txt): the full panel in the picture below.
- [TFT_FM_RADIO](http://www.hjberndt.de/soft/espbasic/espRadioScript32/TFT_FM_RADIO.txt): the FM radio in the picture at the top. It needs no browser once it runs.

![A page in a web browser with fields for frequency and BFO, buttons for LSB, AM and USB, a volume slider, meters for signal, audio, Wi-Fi and battery, and lists of stations](./img/script/BrowserRadio.png)

_The radio as a web page. Image: H. J. Berndt._

All others are in [Berndt's collection](http://www.hjberndt.de/soft/espbasic/espRadioScript.html#source).

## If something hangs {#limits-and-known-issues}

- **The browser loses contact:** the Wi-Fi is too weak. Some boards have only a socket for a Wi-Fi antenna, so check that one is connected.
- **Stop does not work:** the script has a `Delay` or `Timer` below 20 ms. Keep them at 20 or more.
- **No buttons appear in the browser:** the script must reach a `Wait` line.
- **The radio restarts:** the script uses too much memory. Use fewer variables and buttons.
- **A script starts by itself:** `default.bas` runs 30 seconds after power-on if **Options** says so. Press the knob during the countdown to stop it.

## Sources {#sources}

- H. J. Berndt, [RadioScript](http://www.hjberndt.de/soft/espbasic/espRadioScript.html), [command reference](http://www.hjberndt.de/soft/espbasic/espScript32ReferenzH.htm) and [editor guide](http://www.hjberndt.de/soft/espbasic/Programmierumgebung.htm).
