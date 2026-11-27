# Remote control: USB serial and BLE

The firmware deliberately avoids Wi-Fi and the internet. The October 2026 development log documents local text commands over USB serial and a separate experimental BLE build. Ordinary firmware does not necessarily have BLE. Do not flash a new build merely to get remote control without checking compatibility and backing up first.

## Serial connection {#serial}

Use a terminal such as [CoolTerm](https://freeware.the-meiers.org/) or a compatible Android Serial USB Terminal app.

- The original serial section specifies **9600 baud**; a later file-copy test used **19200 baud**. These are documented contexts, not a universal setting for all builds.
- Avoid unintended RTS/DTR hardware handshaking (it can reset the device).
- Legacy list transfers may require a character delay of at least 1 ms; the developer says CoolTerm may not need it.
- USB connection and unsolicited output can disrupt reception and decoding. The `noserial` flag or command `3` reduces automatic output; battery operation or a charge-only cable helps when not transferring data. The author also discusses USB isolation for connected operation.

## Remote-control commands {#commands}

Documented in the October 2026 remote-control section:

| Command       | Action                                                                            |
| ------------- | --------------------------------------------------------------------------------- |
| `R` / `r`     | Encoder rotation + / -                                                            |
| `V` / `v`     | Volume + / -                                                                      |
| `A` / `a`     | Gain/AGC + / -                                                                    |
| `W` / `w`     | Bandwidth + / -                                                                   |
| `M` / `m`     | Mode + / -                                                                        |
| `B` / `b`     | Band + / -                                                                        |
| `S` / `s`     | Step + / -                                                                        |
| `L` / `l`     | Backlight + / -                                                                   |
| `D` / `d`     | AutoMute + / -                                                                    |
| `p`           | Battery display +                                                                 |
| `t`           | TUNE +                                                                            |
| `e`           | ETM                                                                               |
| `o`           | BFO                                                                               |
| `N` / `n`     | Seek + / -                                                                        |
| `x`           | Button press                                                                      |
| `F9550`       | Tune raw frequency, interpreted by current band (95.50 MHz in FM; 9550 kHz in AM) |
| `B0` / `B19`  | Select FM / ALL respectively                                                      |
| `V44`         | Set volume 44 (example, not a recommendation for all hardware)                    |
| `L53`         | Set Backlight 53                                                                  |
| `T12.45.23`   | Set time                                                                          |
| `D21.04.2026` | Set date                                                                          |
| `.20`         | Select menu 20                                                                    |
| `SM1`         | Set SoftMute 1                                                                    |
| `?`           | Output version/frequency etc.                                                     |
| `ram`         | Available memory (test)                                                           |

Commands are case-sensitive as documented. Send simple remote-control commands as raw characters, **without CR/LF**. For macros, send sequentially with 2-3 seconds between commands. For example, to tune 95.5 MHz from another band, send `B0`, wait, then send `F9550`. `#` in the author's Android terminal macro examples represents a configured delay, not necessarily a command to transmit to the radio.

## Older serial export and file commands {#serial-files}

| Command                        | Behaviour                                                      |
| ------------------------------ | -------------------------------------------------------------- |
| `1`                            | Binary BMP screen image; capture as binary, hardware dependent |
| `3`                            | Toggle unsolicited serial output                               |
| `4`                            | Export permanent memories as text                              |
| `5`                            | Export AM station directory as text                            |
| `9999` + memory records        | Import permanent memory records (up to 64)                     |
| `9998` + station records       | Import AM directory                                            |
| `user`                         | Report active custom station entry count                       |
| `erase` / `del`                | Clear serially imported station list, restore firmware list    |
| `log`                          | Export ring buffer                                             |
| `copy setting.txt` + file body | Copy body to flash-drive file                                  |
| `type setting.txt`             | Read file content                                              |
| `rename eibi.txt eibi.tmp`     | Rename to disable lookup on future startup                     |
| `remove setting.txt`           | Delete file permanently; use carefully                         |

The devlog historically described unspecified characters as triggering ETM export; this may conflict with the newly assigned remote-control commands. Prefer the documented explicit actions for the installed version, or export ETM via Backlight 53.

A serial file-copy payload is a multiline text transfer, not the same protocol as a single raw remote-control command. Example:

```text
copy setting.txt
9997
battery 1
```

## Serial details from the devlog {#serial-details}

- Unsolicited output: FM sends filtered RadioText, AM sends RSSI and SNR separated by a tab. A connected data cable (for example to a power bank) can flood the firmware so badly that decoders and the UI stall; use a charge-only cable. The author suggests a USB-to-USB isolator (ADUM3160 type) for connected operation ([#usbc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#usbc)).
- Screenshot: after `1` the radio sends a BMP header and 320x170x2 bytes of image data, a complete uncompressed BMP of 163,254 bytes. Turn off unsolicited output with `3` first and rename the captured file to `.bmp`; capture as binary (for example with RealTerm) ([#capture](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#capture)).
- An `#` is not part of the protocol; in the author's apps it stands for a 3000 ms pause between macro lines.
- Single raw characters work without Enter; any other character historically started the ETM export (see the caveat above).

## BLE variant {#ble}

The BLE test firmware can switch USB/BLE serial with Backlight 43 + Freeze. It supports compatible Nordic UART/GATT terminal apps. The developer recommends the `noserial` flag to suppress unsolicited traffic; a `ble` flag starts BLE after approximately 30 seconds if the encoder has not moved.

::: warning Not equivalent to the standard build
The experimental BLE build has low RAM, a small ring buffer and no I2S image decoding; BLE has higher power usage and can become unstable. For a working V4, ordinary USB drive transfers (see [Quick start](./quick-start.md#usb-drive)) are the simplest reliable route unless remote control is specifically needed.
:::

BLE details from the devlog ([#ble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble)): advantages are no reception interference while connected and free-moving control with multi-line macros; disadvantages are higher power use (Slow mode still works), very little RAM without PSRAM, a ring buffer of only about 2000 characters and no simultaneous I2S. The build was trimmed to one binary without OPI/SPI distinction; in September 2026 I2S was removed from it entirely to save about 20 kB. The author expects it not to be developed further and calls it an emergency tool for radios with failing encoders. Any BLE terminal supporting the Nordic UART-style GATT profile works; Android examples are Serial Bluetooth Terminal and Serial USB Terminal (button configurations can be imported and exported), and a Windows BLE terminal is in the author's GitHub archive. A grey BLE icon turns blue when connected. If RAM is too low for BLE to start, the files `noserial` and `ble` on the drive made it work again. The BLE test build is about 525 kB zipped, installs at 0x0 and was tested on V1/V3 only. The devlog also gives a one-button "DWD" macro (menu and decoder navigation commands sent every 3 s) that ends in the terminal view ([#downloadble](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#downloadble)).

Sources: [serial](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial), [serial file extensions](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#serial2), [remote control](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#remote), [BLE](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ble).
