# Troubleshooting and recovery

## Symptom table {#symptoms}

| Symptom                                  | What to check                                                                                                                                                                                                   |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user.txt` ignored                       | Filename, root directory, first line exactly 9998, sorted integer frequency lines, plain text, no leading blank line, normal reboot; test the exact [Ankara example](./files.md#user-txt); use the Station menu |
| FM labels not imported with `user.txt`   | It is an AM directory only; use Store / [`mem.txt`](./files.md#mem-txt) and RDS                                                                                                                                 |
| FM frequency looks like 9550             | In FM this is 95.50 MHz; in AM it is 9550 kHz. Band/mode matter                                                                                                                                                 |
| `mem.txt` not applied                    | Check 9999, proper five fields, correct import filename, unused slot, boot; compare `memo.txt` export                                                                                                           |
| Memories keep reverting                  | Remove `mem.txt` after successful import to avoid boot-time overwrite                                                                                                                                           |
| Settings do not persist                  | Ensure singular `setting.txt` and 9997; remove unintended boot overrides                                                                                                                                        |
| No exported file                         | SoftMute 0 may display rather than write. Set nonzero, correct Backlight, hold to Freeze (see [Backlight](./controls.md#backlight))                                                                             |
| ETM scan missing stations                | Scan is fast; threshold/antenna/step matter; manually tune and try the preview scanner                                                                                                                          |
| ETM in SSB seems to return same stations | Standard SSB ETM loads fixed references; use the preview scanner for live search                                                                                                                                |
| Wrong EiBi station                       | Check complete frequency-sorted file, clock/UTC, target region, shared frequency, actual audio                                                                                                                  |
| No transmitter distance                  | Check exact `README.txt` filename and `home` setting, site code in EiBi                                                                                                                                         |
| Date 1970                                | No clock sync; use RDS or manual input with the [UTC caveat](./files.md#clock)                                                                                                                                  |
| Decoder gives gibberish                  | Check hardware audio path, firmware variant, CPU mode, audio tone, BFO, volume, noise and USB interference                                                                                                      |
| Encoder jumps or stops                   | Try TuneFast toggle, memory/ETM or serial controls; hardware may be faulty                                                                                                                                      |
| No USB drive                             | Hold encoder on power-on, data cable, reconnect; safely eject after writes                                                                                                                                      |
| File errors / corrupted drive            | Back up readable files first. The author documents host formatting as a recovery option that deletes stored files but leaves firmware; do not format the wrong drive                                            |

## Routine recovery {#routine}

For ordinary use, simply remove the problematic import file and reboot.

- To restore overwritten memories, import the backed-up `memo.txt` as `mem.txt` with the original records. Removing `mem.txt` does **not** undo changes already written to memory.
- The station directory is different: removing USB `user.txt` restores the firmware's original AM list on startup.

## Firmware updates {#firmware}

::: warning Not needed for routine file editing
Do not reflash the firmware to solve a configuration problem.
:::

The author distributes binary firmware builds and documents flashing at offset `0x0` using a browser ESP tool. Save a copy of your current/original firmware before experimenting. Exact backup size and restore procedure depend on the hardware and build; the author's example uses a 2 MB read for his hardware, not a validated full V4 backup. Do not use an unverified firmware image or erase all flash unless necessary and you have a tested recovery path. Erase can destroy memories and user data.

The 1c3d guide describes the flasher as a Chrome/WebSerial page taking a single `.bin` (the guide says no address to configure; the devlog says offset 0x0, which is authoritative), then a power cycle, and says a failed or seemingly bricked flash is usually fixed by simply rerunning it. Our notes say offset `0x0`; the devlog is the authority, so follow its current instructions. The same guide notes the firmware is closed source (compiled binary only, from one developer), changes often, and that the version shows on the startup screen (or FM 108 MHz, lower right). Check the current version before flashing.

Flashing details from the devlog ([#download](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download), [#android](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#android), [#hinweis](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#hinweis), [#format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format)):

- The current build is a zip of about 417 kB containing one `.bin`; a previous build and the May 2025 legacy build are offered as fallbacks. Use the browser WebSerial ESP tool: connect the powered radio, choose the `.bin` at offset `0x0`, program, then power cycle. If the firmware behaves oddly after an update, erase the whole flash first; leftover memory layout from an earlier firmware is the usual cause.
- Android route: the apps Serial USB Terminal (to toggle DTR/RTS until the radio waits in download mode) and ESP32_Flash (ESP32-S3, bootloader auto OFF, address 0x0000). The same DTR/RTS trick can reset or enter download mode on units without accessible Boot/Reset buttons.
- Back up the factory firmware first, because newer units sometimes show display problems: the Espressif Flash Download Tool V3.9.8 (chipInfoDump, read from 0x0, size 0x200000 gives a 2 MB image), or the jason2866 ESPTool page since late 2025. This is the author's procedure for his hardware, not a validated V4 backup.
- The drive is ESP32 flash, rated at roughly 100,000 writes (reads do not count); always eject after a write. If the drive misbehaves or does not appear, the author lists a sequence: erase all, flash `targetDRIVE.bin` at 0x0, boot for over 10 seconds, power on with the encoder held (empty drive), restart, repeat (a `test.txt` file should now be present). Host-side formatting removes files but keeps the firmware.

Hardware-specific display issues and USB drive initialisation problems are described in the original developer page. Follow that source for recovery, not a generic factory-reset guide for another ATS Mini firmware.

See also [Quick start](./quick-start.md#backup) for the backup routine.
