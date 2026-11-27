# Controls

## Menu reference {#menu}

A single click opens the menu in Info mode. Classic mode changes the original interaction (single click for band, double click for menu). The menu order follows the developer's additions, not a functional hierarchy.

|   # | Menu                        | Function                                                                                 |
| --: | --------------------------- | ---------------------------------------------------------------------------------------- |
|  01 | VOLUME                      | Audio level; changing it cancels muting                                                  |
|  02 | Step                        | Tuning increment; mode-dependent                                                         |
|  03 | Mode                        | FM, AM, USB, LSB as applicable                                                           |
|  04 | Bfo                         | Beat-frequency / SSB fine adjustment                                                     |
|  05 | Bandwidth                   | Reception filter width                                                                   |
|  06 | Gain/AGC (formerly AGC/Att) | Automatic or manual gain/attenuation                                                     |
|  07 | SoftMute                    | Weak-signal behaviour; also threshold and multifunction parameter                        |
|  08 | SeekUp                      | Seek upwards (experimental Info implementation from Feb 2026)                            |
|  09 | SeekDn                      | Seek downwards                                                                           |
|  10 | BAND                        | Select radio band; ALL useful for wide AM/SW coverage                                    |
|  11 | Mute                        | Mute output                                                                              |
|  12 | Backlight                   | Brightness and special functions (see [below](#backlight))                               |
|  13 | Timer                       | Sleep timer in minutes; power cycle to resume                                            |
|  14 | Battery                     | Battery icon, percentage, voltage, off; ESP temperature in Info                          |
|  15 | AutoMute                    | Automatic mute logic                                                                     |
|  16 | Classic/Info                | Original or enriched display and operation                                               |
|  17 | Store                       | Save current frequency and mode/band/BFO in a permanent slot                             |
|  18 | Recall                      | Browse permanent memories; click to exit                                                 |
|  19 | TUNE                        | Change what encoder rotation does; NumPad access                                         |
|  20 | Decoder                     | CW/RTTY/Replay and supported image decoders                                              |
|  21 | Station                     | Browse static AM directory; selects ALL/AM                                               |
|  22 | ETM                         | Scan, load SSB tuning references, waterfall, monitor or memory scan depending on context |

## Encoder long press {#long-press}

During normal listening:

| Approximate hold | Function                                               |
| ---------------: | ------------------------------------------------------ |
|            0.5 s | Quick volume adjustment                                |
|            1.5 s | TuneLock (menu remains accessible)                     |
|            2.5 s | TuneFast toggle between accelerated and older tuning   |
|            3.5 s | Freeze/Frozen, also invokes Backlight-selected actions |

The context matters: in NumPad, long press deletes a character; in a locked decoder, it activates volume adjustment. Do not assume the normal long-press actions apply within every submenu.

## TUNE states {#tune}

- `FREQ`: encoder changes frequency.
- `MEM` / `Mnn`: encoder walks stored memories. Example `M05` is slot 5.
- `ETM` / `Enn`: encoder walks temporary scan results.
- `SEEK`: optional automatic search according to encoder direction. Toggle using Backlight 63 + Freeze (or documented `seek 0` in [`setting.txt`](./files.md#setting-keys) to start without it).
- `LOCK`: prevents unwanted tuning, but still allows menu access. Use TUNE to unlock.
- NumPad: select TUNE and long press for direct frequency or clock input. Frequency decimal input is documented for FM only. SSB may need BFO correction afterwards.

## Menu behaviour notes {#menu-notes}

From the devlog ([#agc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#agc), [#recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [#tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [#timer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#timer), [#automute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#automute)):

- **Gain/AGC:** the control was inverted for shortwave listeners (a gain slider as on classic receivers instead of attenuation), without changing the chip behaviour underneath. Gain shows as a thin green line above the word Signal.
- **Timer:** switches off amplifier, display and radio and puts the ESP32 to sleep; power cycling resumes normal operation.
- **Recall:** rotating tunes immediately but needs a click to leave; field strength, clock and battery do not update meanwhile. In TUNE MEM the amplifier is briefly switched off when changing between FM memories to avoid clicks.
- **AutoMute TIME:** lets private local stations through at the full or half hour (Sundays and holidays considered); a traffic announcement ending mutes again, and a 5-minute silence timeout applies when no announcement comes. When an option is active, VOL appears grey with the option's first letter appended, and red when muted.
- **Classic/Info:** the author states Classic restores the original operation of the March 2025 official firmware, not the ats-mini firmware.
- **Hardcopy and Freeze:** Backlight 50 + Freeze saves the display as a BMP on the drive; some units show offset lines at the top, which a drive format may cure. Use at your own risk.

## AutoMute {#automute}

| Option   | Behaviour                                                   |
| -------- | ----------------------------------------------------------- |
| `OFF`    | Leaves audio on                                             |
| `ON`     | Mutes                                                       |
| `POP/TP` | Mutes pop programme type except news/traffic                |
| `POP`    | Mutes pop                                                   |
| `NEWS`   | Opens audio for news                                        |
| `TIME`   | Clock-based news windows and traffic logic                  |
| `SNR`    | Opens audio when SNR exceeds the threshold set in SoftMute  |
| `RSSI`   | Opens audio when RSSI exceeds the threshold set in SoftMute |

These are experimental or RDS-dependent behaviours, not universal squelch settings. Adjusting volume clears muting. For uncomplicated listening select OFF.

Sources: [menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu), [long press](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [automute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#automute).

## Backlight functions {#backlight}

Backlight (menu 12) ranges from 0 to 99. Odd brightness values dim to level 1 after a minute without encoder activity; rotation restores brightness. Value 0 is not persisted. Many numbers also select experimental functions. The table is based on the November 2026 documentation; check your installed build.

|          Backlight | Context / trigger           | Action                                                                    |
| -----------------: | --------------------------- | ------------------------------------------------------------------------- |
|         20, 50, 90 | Normal display, no decoder  | One-minute signal plotter                                                 |
|         22, 52, 92 | I2S-equipped normal display | Audio spectrum/waterfall and peaks                                        |
|                 30 | ETM AM                      | Repeat scan until a station is found                                      |
|             32, 33 | ETM                         | FM/AM/SSB scanned waterfall                                               |
|             34, 35 | ETM                         | Thorough preview scanner in current scale range                           |
|             36, 37 | ETM in TUNE MEM or ETM      | Memory/temporary-result preview scanner                                   |
|             38, 39 | ETM in AM/SSB               | Five-hour band monitor                                                    |
|                 43 | Freeze                      | Toggle USB/BLE serial (BLE test firmware only)                            |
|                 44 | Freeze                      | Slow/Fast CPU mode toggle                                                 |
|             46, 47 | FM                          | Force mono                                                                |
|                 48 | FM                          | Mute right stereo channel                                                 |
|                 49 | FM                          | Mute left stereo channel                                                  |
|                 50 | Freeze                      | Export `hardcopy.bmp` (experimental)                                      |
|                 51 | Freeze                      | Export/display `memo.txt`                                                 |
|                 52 | Freeze                      | Export/display `stations.txt`                                             |
|                 53 | Freeze                      | Export/display `etm.txt`                                                  |
|                 54 | Freeze                      | Export/display `settings.txt`                                             |
|                 55 | Freeze                      | Toggle playlist or display it                                             |
|                 60 | Freeze                      | Set/toggle tint using AM frequency as colour value                        |
|                 61 | Freeze                      | Toggle inverse                                                            |
|                 62 | Freeze                      | Toggle greyscale/colour                                                   |
|                 63 | Freeze                      | Toggle TUNE SEEK                                                          |
|                 64 | Freeze                      | Change decoder detector tone (1000/880 Hz)                                |
|                 66 | Freeze                      | Export `logfile.txt`                                                      |
|                 66 | FM ETM                      | Scan starting at 65 MHz rather than usual FM band                         |
|                 66 | Locked decoder/Replay       | Small monospace terminal font                                             |
|                 68 | Locked decoder/Replay       | Medium proportional font                                                  |
|                 68 | Freeze                      | Toggle detector noise threshold                                           |
|                 70 | Locked decoder/Replay       | Large proportional font                                                   |
| 20, 44, 69, 82, 83 | Various                     | Also mentioned for other experiments; no complete stable mapping supplied |

::: warning A Backlight number is not a standalone command
Backlight 50 can be the plotter during listening and the screenshot command when Freeze is triggered. Backlight 52 can select the I2S spectral display during normal operation and export station labels on Freeze. Backlight 66 does several different things depending on mode and action.
:::

::: warning SoftMute 0 displays, nonzero exports
With **SoftMute 0**, Backlight 51-55 + Freeze displays existing files. A nonzero value exports/replaces 51-54 or toggles the playlist at 55. This is a common reason an expected export does not appear on the drive. The developer calls SoftMute 1 the default in this context. Restore your preferred ordinary listening settings after using these functions.
:::

Sources: [Backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [terminal/file display](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tyfile).
