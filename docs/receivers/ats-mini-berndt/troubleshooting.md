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

## Firmware updates and drive rescue {#firmware}

::: warning Not needed for routine file editing
Do not reflash the firmware to solve a configuration problem.
:::

The full procedure (browser, Android, DTR/RTS, backing up the original firmware) is in [Flashing the firmware](./flashing.md). Points that matter for recovery:

- Save a copy of your current or original firmware before experimenting. The author's example is a 2 MB read from `0x0` on his hardware; it is not a validated full V4 backup.
- Flash at offset `0x0` with the browser tool. If the firmware behaves oddly after an update, erase the whole flash first: leftover memory layout from an earlier firmware is the usual cause. Erase destroys memories and user data, so back up first ([Quick start](./quick-start.md#backup)). Do not use an unverified image.
- The 1c3d guide says a failed or seemingly bricked flash is usually fixed by simply rerunning it, and that the firmware is closed source, from one developer, and changes often. The version shows on the startup screen (or at FM 108 MHz, lower right). Check it before flashing. For help, the guide points to the update notes on the devlog page, the Facebook group linked from it, and the esp32-si4732/ats-mini GitHub discussions, where users compare this firmware with the mainline builds.
- Newer units sometimes show display problems, which is why the author recommends keeping the factory image.

### The drive misbehaves or does not appear {#drive-rescue}

The drive is ESP32 flash, rated at roughly 100,000 writes (reads do not count). Always eject after a write.

1. **Format from the PC.** Formatting removes all files but keeps the firmware and usually cures odd behaviour ([devlog #format](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format)). Copy off readable files first, and format the right drive. See [Files and formats](./files.md) for what the files contain.
2. **If the drive is not created at all**, use the author's recovery with the [WebSerial ESPTool](https://adafruit.github.io/Adafruit_WebSerial_ESPTool/):
   1. Erase all.
   2. Flash `targetDRIVE.bin` at `0x0`.
   3. Switch off and on. The radio starts normally. Let it run for more than 10 seconds.
   4. Switch off. Hold the encoder and switch on. The screen reads "USB DRIVE no files".
   5. Switch off and on again; the radio starts normally.
   6. Switch off. Hold the encoder and switch on. The screen reads "USB DRIVE test.txt file present".
   7. Ready. Flash your normal firmware again.

Step 7 "flash your normal firmware again" is our reading: the devlog says only "ready", and `targetDRIVE.bin` appears to be a drive-fix build. Check the devlog before relying on it.

Hardware-specific display issues and USB drive initialisation problems are described in the [original developer page](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#download). Follow that source for recovery, not a generic factory-reset guide for another ATS Mini firmware.

See also [Quick start](./quick-start.md#backup) for the backup routine.
