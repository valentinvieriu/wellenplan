# Remote Control over USB

With a USB cable and a terminal program you can work the radio without touching it: tune, change settings, read and write its lists, and take pictures of its screen. A terminal is a program that sends what you type and shows what comes back.

## The first five minutes {#first-steps}

1. Connect the radio with a USB **data** cable and switch it on normally, not in drive mode.
2. Open a [terminal program](#serial) and choose the radio's port. Set **9600 baud**, hardware handshaking (RTS/DTR) **off** and the line ending to **LF**.
3. Type `?` and press Enter. One line of numbers comes back: the [status](#status-line). The link works.
4. Wait 6 seconds. Then send `B0` for FM and `F10170` for 101.70 MHz, or a station near you.
5. Send `.10` and then `x`. The menu opens at item 10 and the click opens the BAND list. `R` moves down, `r` up, `x` chooses.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'The normal FM screen at 101.7 MHz with the station name DLF', do: 'Send B0, then F10170', text: 'The radio tunes to 101.7 MHz. In FM the number counts in steps of 10 kHz.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-band.png', alt: 'The BAND list in the red box with FM highlighted, over the same FM screen', do: 'Send .10, then x', text: 'The BAND list opens, as if you had turned and clicked.' },
  ]"
/>

::: danger Never send 2 on its own
The radio would answer "Radio will destroy in two seconds...". It is probably only a restart, which costs the clock and the scan list, but it is untested.
:::

## When the radio listens {#timing}

![Two rows of commands in time. First row: B0, F10170, V30 and a question mark follow each other 0.5 seconds apart; then come the reply and 5 seconds of quiet, and the next command, 4, is accepted. Second row: a question mark, 2 seconds later a 4 that is ignored; the 5 seconds start again, and only then is the 4 accepted.](./img/remote-control-timing.svg)

- **Letters and values** (the [first table](#commands)) can follow each other at once. Half a second apart is enough.
- **Questions and file commands** need a rest **after** them: `?`, `1`, `3`, `4`, `5`, `log`, `type`, `copy`, `remove`, `rename`, `9998` and `9999`. When the reply is complete, send nothing for a little more than 5 seconds.
- A command that comes too early is ignored without a message, and the 5 seconds start again. So do not repeat it quickly.
- `dir`, `ram`, `user`, `show`, `erase` and `del` always work.

End each command with a line feed (LF). A carriage return, which many terminals send with Enter, spoils it. Without any line ending the radio waits one second for more characters, so leave 1.5 seconds between commands.

A character sent during a scan or a seek stops it.

## Work the radio {#commands}

Upper and lower case matter. A value outside the range is ignored without a message.

The radio does not read commands while the [NumPad](./controls.md#numpad) is open or while you hold the knob. That is why neither can be photographed over USB.

| Send             | What it does                                                               | Values                           |
| ---------------- | -------------------------------------------------------------------------- | -------------------------------- |
| `R` `r`          | Turn the knob right, left                                                  |                                  |
| `x`              | Click                                                                      |                                  |
| `X`              | [Freeze](./hidden-functions.md#freeze): the action of the Backlight number |                                  |
| `.10`            | Open the menu at item 10                                                   | 1 to 22                          |
| `F9550`          | Tune: 9550 kHz in AM and SSB, 95.50 MHz in FM                              | Inside the band                  |
| `B19`, `B` `b`   | Band 19, next, previous                                                    | [0 to 20](./files.md#band-codes) |
| `M` `m`          | Next, previous mode: AM, LSB, USB                                          | Not in FM                        |
| `S` `s`, `W` `w` | Next, previous step; next, previous bandwidth                              |                                  |
| `V30`, `V` `v`   | Volume 30, up, down. Also switches AutoMute off                            | 0 to 62                          |
| `A` `a`          | Gain position down, up. 0 is automatic (AGC on)                            |                                  |
| `SM1`            | SoftMute 1                                                                 | 0 to 32                          |
| `D` `d`          | Next, previous AutoMute option                                             |                                  |
| `L50`, `L` `l`   | Backlight 50, up, down                                                     | 0 to 98                          |
| `t`              | Next TUNE state                                                            |                                  |
| `e`              | Start an ETM scan                                                          |                                  |
| `N` `n`          | Seek up, down                                                              |                                  |
| `o`              | BFO                                                                        |                                  |
| `p`              | Next battery display                                                       |                                  |
| `T12.45.23`      | Set the time. Enter UTC [if you use EiBi](./files.md#clock)                | 24-hour clock                    |
| `D21.04.2026`    | Set the date                                                               |                                  |

- **`F` stays in the band.** To go from FM to 6070 kHz, send `B19` (all of AM) and then `F6070`.
- **`B` may not bring your station back.** It goes to the frequency the radio last kept for that band. Tune again.
- **Nothing is saved** by `F`, `B`, `V`, `L` and `SM` alone. Send `R` and `r` afterwards; 30 seconds later the radio saves.

## Read and write files {#files-usb}

These work while the radio plays, so you do not need drive mode. The formats are on [Files and formats](./files.md).

| Send                       | What happens                                                   |
| -------------------------- | -------------------------------------------------------------- |
| `?`                        | The [status line](#status-line)                                |
| `1`                        | A [picture of the screen](#screenshot)                         |
| `4`                        | All memories, as in `mem.txt`                                  |
| `5`                        | The station directory in use, as in `user.txt`                 |
| `log`                      | The [text log](./files.md#logfile)                             |
| `dir`                      | The files with their sizes, and the free space                 |
| `type memo.txt`            | The content of a file, then `Done.`                            |
| `rename a.txt b.txt`       | A new name                                                     |
| `remove a.txt`             | **Deletes the file at once.** It cannot be undone              |
| `copy setting.txt` + lines | Writes a file, see below                                       |
| `9999` + lines             | **Overwrites** the listed memories, for good                   |
| `9998` + lines             | **Replaces** `user.txt` and loads it                           |
| `erase` or `del`           | **Deletes** `user.txt`; the built-in station directory is back |
| `show`                     | Loads `user.txt` again                                         |
| `user`, `ram`              | The number of your own station names; the free memory          |
| `3`                        | Switches the [radio's own output](#output) off, or on again    |

`9998`, `erase` and `show` were read from the firmware but not tried on a radio. `copy user.txt` does the same job as `9998` and was tried with 27 stations.

### Write a file {#serial-file-commands}

Send the command and the content as one block, with nothing after the last line:

```text
copy setting.txt
9997
battery 1
```

The radio repeats each line. Five seconds after the last one it closes the file and prints `2 entries found.` For a list, use its number as the first line instead:

```text
9999
22,06000,19,3,0
```

It answers `Receiving Memories...` and, when it is done, `Done.`

- `copy` deletes the old file first. If the transfer breaks off, the old content is lost: keep a backup.
- The number of entries counts the lines received, not the lines stored. On a [full drive](./files.md#drive-full) the file stays empty. Check it with `type`.
- For a long list, let the terminal pause for about 0.35 seconds after each line.
- Do not send a line that consists only of `erase`, `del`, `dir`, `user` or `ram`, or that starts with `show`. The radio would run it instead of storing it.

### Take a screenshot {#screenshot}

`1` sends the screen as a finished bitmap of 320 x 170 pixels, 163,254 bytes, in about 4 seconds. With [CoolTerm](https://freeware.the-meiers.org/):

1. Send `3`, so that no other text mixes in. Wait 6 seconds.
2. Start the recording (**Ctrl+R** on Windows) and choose a file name.
3. Send `1` and wait until nothing more arrives.
4. Stop the recording with the same keys. Rename the file from `.txt` to `.bmp`.
5. Send `3` again to switch the radio's output back on.

To photograph a menu, open it and send `1` directly after: `.10`, `x`, `1`. The radio pictures in this handbook were made that way.

## What the radio sends by itself {#output}

- **FM:** the RadioText of the station, whenever it changes.
- **AM:** signal (RSSI) and SNR about once a second, with a tab between them.
- **During a scan:** each hit. Once there is a scan list, the radio also sends the whole list after most commands of the first table.

`3` switches all this off, and so does an empty file named [`noserial`](./files.md#flag-files). Without it you also get no scan results. Lines wait in the radio until a program opens the port, so the first ones can be old.

## USB and reception {#usb-isolation}

A computer on the cable adds noise, on shortwave above all, and a busy data line can disturb the decoders. Unplug it when you listen, or [try another cable](./signal.md#usb-cable). A USB isolator between computer and radio, for example one with the ADUM3160 chip, keeps most of the noise away while you stay connected.

## Terminal programs {#serial}

| Program                                                                                                            | Runs on               | Connects by            |
| ------------------------------------------------------------------------------------------------------------------ | --------------------- | ---------------------- |
| [CoolTerm](https://freeware.the-meiers.org/)                                                                       | Windows, macOS, Linux | USB                    |
| [Serial USB Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_usb_terminal)             | Android               | USB, with an OTG cable |
| [Serial Bluetooth Terminal](https://play.google.com/store/apps/details?id=de.kai_morich.serial_bluetooth_terminal) | Android               | Bluetooth              |
| [Serial Terminal Plus](https://github.com/healthywalk/Serial_Terminal_plus)                                        | Windows               | USB                    |
| [BLE-Serial-Terminal](https://github.com/healthywalk/BLE-Serial-Terminal)                                          | Windows               | Bluetooth              |

All but CoolTerm have a panel of buttons that you can fill with commands. H. J. Berndt offers his own as a starting point: [for the Android apps](http://www.hjberndt.de/dvb/serial_bluetooth_terminal_cfg.txt) and [for the Windows programs](http://www.hjberndt.de/dvb/BLESerialTerminal_buttons.txt).

![An Android button panel with 35 buttons in five rows, among them DLF, V44, FRZ, Vol+, BL+, Batt, OK, Seek+, Tune and ETM. The input line below holds L50](./img/miniv4BLEbuttons.jpg)

_A phone as a remote control. Image: H. J. Berndt._

## Macros {#macros}

In the Android apps one button can send several lines. Hold a button to edit it, choose **Multiline Text** and set a line delay. 2000 ms suits all commands of the [first table](#commands).

![The macro editor: name DLF, value B0 and F10280 on two lines, edit mode Multiline Text, line delay 2000 ms](./img/miniv4BLEdlf.jpg)

_This button selects FM and tunes to 102.8 MHz. Image: H. J. Berndt._

### One button for the weather report {#dwd-macro}

This macro brings the [German weather service](./decoders.md#rtty-quickstart) (DWD) to the screen as text:

```text
B0
B19
L68
m
e
R
.20
x
R
R
x
```

`B0` switches a running decoder off. `B19` goes to all of AM, `L68` sets a medium text size and `m` switches to USB. `e` loads the fixed SSB frequencies and `R` moves to the second one, 4581.850 kHz. The rest opens **Decoder** (item 20), turns to **RTTY** and clicks. Add `r` lines to trim the tone in 10 Hz steps.

## Bluetooth {#ble}

There is a separate, experimental [Bluetooth build](./flashing.md#builds). It was made for radios with a worn-out knob. The normal build has no Bluetooth.

- **What it costs:** no I2S, so no picture decoders; a much smaller text log; more power; it can be unstable.
- **What it gives:** remote control without a cable, and so without USB noise.
- **Switch it on:** **Backlight 43** + Freeze moves the connection from USB to Bluetooth and back. A grey symbol appears and turns blue once a device is connected. In the app, look for `MiniRadio-` and a number.
- **Or let it start by itself:** put two empty files on the drive, [`ble` and `noserial`](./files.md#flag-files). Bluetooth then starts 30 seconds after power-on if you leave the knob alone. These files have also helped on a radio where Bluetooth did not start by hand.
- **Use it for commands only.** It is too slow and too easily disturbed for screenshots and long lists.

Berndt built it on a V1 and a V3. One [V4 owner](https://ats-mini-berndt-web-flasher.netlify.app/documentation/#ble-on-v4) reports that it works there too, with the two files in place.

## For your own program {#observed}

Checked on a V4 with the build of 19 November 2026.

### The status line {#status-line}

```text
400,10170,0,FM ,FM ,0,30,57,25,4.10
```

In order: the fixed text `400`, frequency (units of 10 kHz in FM), BFO, band, mode, gain position (0 = automatic), volume, signal (RSSI), SNR, battery voltage.

### What to expect {#program-rules}

- **Port:** the radio reports as `USB JTAG/serial debug unit`. If it does not answer at 9600 baud, try 115200.
- **Restart:** opening the port does not restart the radio. RTS on for a moment with DTR off does, and that clears the clock and the scan list.
- **`type` can stop early.** Any byte you send, or a turn of the knob, cuts it off, and `Done.` still follows. Compare the length with the size from `dir`.
- **`dir`** prints the two space lines after every folder, not only at the end.
- **`9999`** takes 5 seconds plus about 0.4 seconds per memory. A slot outside 1 to 64 gives `Error in line:`. A record with the frequency `09999` frees its slot.
- **`copy`** handles about four lines per second. Afterwards the radio also loads `user.txt` again and says so.
- **Ask for the scan list** with a character that is no command. Use `!`, never a digit.
- **Modes:** `M` goes from AM to LSB to USB, and `m` goes back. The mode is kept when you change between AM bands. Coming from FM, the radio starts in AM.
- **After `F`,** the first signal line in AM, up to about half a second later, can still belong to the frequency before.

### Wellenplan's Radio Control {#radio-page}

[Radio Control](/radio-control/using) runs on a local copy of this site and uses these commands from the browser, so you need no terminal. It shows the status, tunes in FM, AM, LSB and USB, sets volume and clock, takes screenshots, runs a scan and edits the settings, memories and station directory.

The [Planner](/planner/using-the-planner#radio) tunes the radio with them too.

Band, frequency and mode steps follow each other 0.55 seconds apart. After `?` it waits 5.5 seconds, and 6.5 seconds after the rest. Memories go out as a `9999` block with only the changed slots, one every 0.45 seconds. The other two lists go out with `copy`, one line every 0.35 seconds, after a look at the free space. Then it reads the list back and compares. Close it before you open a terminal: only one program can use the port.

## Sources {#sources}

- H. J. Berndt, firmware log: [serial connection](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [file commands](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [remote control](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote), [Bluetooth](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).
- [ATS Mini Berndt Web Flasher](https://ats-mini-berndt-web-flasher.netlify.app/documentation/): Bluetooth on a V4.
- [ATS Mini Controller](https://atsminiradio.com/en/guides/alternative-firmware): the 5 seconds and 115200 baud on another radio.
- [Inside the firmware image](./firmware-image.md): value ranges and timing.
