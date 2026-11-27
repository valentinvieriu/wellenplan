# Scanning and decoders

## ETM scans {#etm}

Easy Tuning Mode searches for signals using field strength and signal-to-noise criteria. Normal ETM is designed for speed, not precise identification. Its temporary memory is separate from both `user.txt` and permanent memories.

| Scan                   | How to invoke                                                                   | Result                                                                              |
| ---------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Standard FM ETM        | FM, ordinary Backlight, ETM menu                                                | About 30 s across 87-108 MHz, 100 kHz steps                                         |
| Extended FM ETM        | FM, Backlight 66, ETM                                                           | Starts at 65 MHz                                                                    |
| AM selected band       | AM, selected band, ordinary Backlight, ETM                                      | Scan the band                                                                       |
| AM broadcast bands     | ALL/AM, tune into a broadcast band (e.g. 6160), Step 5, ordinary Backlight, ETM | About 40 s, scans broadcast bands from around 2300 kHz                              |
| Continuous AM ETM      | Backlight 30, ETM                                                               | Repeat until signal found                                                           |
| SSB standard ETM       | USB/LSB, ordinary Backlight, ETM                                                | **Loads predefined SSB references**, not a live SSB scan                            |
| Preview scanner        | Backlight 34/35, ETM                                                            | Scan current scale (400 kHz AM or 4 MHz FM); pauses for audio preview; supports SSB |
| Memory preview scanner | Backlight 36/37, TUNE MEM, ETM                                                  | Starting at M01 checks all modes; other slots limit to current mode                 |
| ETM memory preview     | Backlight 36/37, TUNE ETM, ETM                                                  | Previews temporary scan entries (October 2026 addition)                             |
| Band monitor           | Backlight 38/39, AM/SSB, ETM                                                    | 400 kHz occupancy over up to five hours                                             |
| Waterfall              | Backlight 32/33, ETM                                                            | Repeated narrow receiver tuning over displayed scale                                |

These durations are developer examples, not guaranteed timings. The AM/SSB waterfall uses the AM step and may reset BFO to zero; the radio is not a wideband SDR and measures one frequency at a time. Standard SSB ETM is a fixed reference list because the hardware does not support ordinary seek in SSB in the same way. Use the special preview scanner for actual SSB signal searching; select an appropriate public/amateur band and BFO near zero.

## etm.txt {#etm-txt}

Export a completed scan with Backlight 53 + Freeze and nonzero SoftMute (see [Quick start](./quick-start.md#export)). Example lines from an FM scan file:

```text
ETM at 01.01.1970 - 00:02 Local

01 D312 Bayern 2  8840  45
15 0000           9550  88
22 0000          10170  80
```

| Column     | Interpretation                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------- |
| `01`       | Temporary ETM index                                                                                              |
| `D312`     | RDS PI (programme identification, hexadecimal); `0000` means not decoded                                         |
| `Bayern 2` | RDS name where available                                                                                         |
| `8840`     | 88.40 MHz (FM in 10 kHz units); AM exports use kHz                                                               |
| `45`       | Receiver strength/quality reading as described in the devlog; not a percent or a documented calibrated dBm value |

The header date `01.01.1970` means the clock was never set; see [Correct the clock](./files.md#clock).

A rapid scan often lacks RDS names, even for strong stations. Closely spaced hits can be adjacent-channel responses or interference. Listen and wait for RDS before claiming a separate station.

To keep a station permanently, tune the temporary result and use Store. `etm.txt` is a report; no general ETM file import is documented on the radio. For AM results, identify frequencies using EiBi and audio, then add verified labels to the ascending [`user.txt`](./files.md#user-txt); for FM use [`mem.txt`](./files.md#mem-txt) or Store.

## Signal plotter, AFC and monitor {#plotter-monitor}

The signal plotter (Backlight 20/50/90) shows strength and quality changes during one minute. RSSI is the first Signal value (green) and SNR the second (yellow). AFC arrows indicate whether an AM carrier is tuned off-centre; tune manually after ETM if needed.

The band monitor (Backlight 38/39) progresses roughly one pixel per minute for 300 minutes across the current 400 kHz span. Yellow indicates quality meeting the receiver's criteria; blue indicates strength without that quality. These are monitoring aids, not spectrum-analyser calibration.

Sources: [ETM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [memory scan](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [sporadic-E / export](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic).

## Decoders {#decoders}

### Hardware and build limitations {#hardware}

::: warning Check your hardware before expecting decoding
The firmware is oriented towards shortwave listening. The author tests the basic RTTY/CW audio path using a hardware bridge (GPIO11) on V1/V3; without a suitable audio connection, the firmware can still operate as a radio but cannot necessarily decode. Image decoders and fast audio FFT require the described experimental I2S audio path (an INMP441 microphone in the devlog). Do **not** modify V4 hardware based on V1/V3 wiring assumptions; obtain a V4-specific schematic or verified hardware guidance first. The BLE test build removes I2S-related features to save RAM. Slow CPU mode disables decoding.
:::

::: info Where the 1c3d guide and the devlog differ
- **V4 hardware:** the 1c3d guide says V4 and V4B decode RTTY/CW out of the box and that the V1-V3 "one-wire" mod became part of the V4B design. The devlog says the opposite about its own knowledge: the author has no V4 and no official schematic, so he makes no statement about V4 ([Start](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#Start)). The devlog wins; treat the guide's V4 claim as unverified.
- **Backlight and terminal size:** the guide says "above 66" gives a 12-line terminal. The devlog assigns 66 = small monospace, 68 = medium proportional, 70 = large proportional with only four lines ([#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term)).
- **Not in the devlog:** the guide's 1 kHz minimum bandwidth (0.5 kHz on mainline), "tune to the mark tone", the 45.45 baud remark and the 7880 kHz daytime WeFax frequency. They are single-source and unverified. The devlog's LF DWD reference is 146.220 kHz (the guide rounds to 147 kHz).
- **Confirmed by both:** SSTV 14230 kHz USB and WeFax 3853.2 kHz, the I2S microphone requirement for the image decoders, the Search/Phasing/Decoding WeFax states, RDS clock sync and the `greyscale`/`inverse` flag files.
:::

| Decoder menu | Purpose                                                             |
| ------------ | ------------------------------------------------------------------- |
| Off          | Disable decoding                                                    |
| Tune/BL      | Tone detector; backlight responds to tone alignment                 |
| RTTY         | 50 baud teletype, including DWD weather                             |
| RTTY45       | Amateur RTTY                                                        |
| RTTY75       | 75 baud signals                                                     |
| Morse        | CW text with automatic speed recognition                            |
| Replay       | Read the ring-buffer log                                            |
| SSTV         | I2S experimental image decoder with auto-detect and supported modes |
| WeFAX        | I2S experimental grayscale weather fax, 120 lines/minute            |

### DWD public weather RTTY {#dwd}

For an initial experiment, select an AM station, switch to USB, then call ordinary ETM. This loads the firmware's preconfigured SSB frequencies. The developer documents 146.220 kHz and 4581.820 kHz USB tuning points, not just the published carrier frequency. Station labels in a typical directory include 4582, 7645 and 10100 kHz; these are approximate offset tuning references, not exact carrier values.

Use Decoder Tune/BL first, adjust until the detector reacts to the tone, then choose RTTY and click into LOCKED. The default detector target is the lower audio tone at 1000 Hz in USB (the upper audio tone in LSB); alternate 880 Hz via Backlight 64 + Freeze. Do not confuse detector audio frequency with RTTY frequency shift. Use 10 Hz fine tuning and a clean signal.

In recent firmware, rotating in LOCKED changes frequency by 10 Hz; a click exits, and long press selects Instant Level (volume), with another click returning to fine tuning. Backlight 66/68/70 chooses terminal font size. These controls changed during 2026; earlier builds may behave differently.

The main DWD published HF frequencies discussed were 4583, 7646 and 10100.8 kHz; the developer's receiver reference is intentionally tuned below the nominal signal to place audio tones within the decoder passband. Consult the [DWD maritime radio service](https://www.dwd.de/EN/specialusers/shipping/shipping_node.html) for current official schedules. A valid tuning offset can vary by radio. The examples are starting points, not a claim that weather decoding works on a given V4 without its required audio connection.

### Amateur radio and images {#amateur}

- **Voice:** for European evening amateur voice, try public amateur activity around 3650-3750 kHz LSB and 7100-7200 kHz LSB. Use modest bandwidth and fine steps. These are search ranges, not scheduled stations.
- **CW:** use the Morse decoder on suitable public amateur signals; automatic text may be imperfect, particularly for short or weak bursts.
- **FT8:** signals at 3573 or 7074 kHz USB can be heard and identified by their audio pattern. A frequency label or a waterfall does not mean this firmware decodes FT8/FT4; the devlog explicitly distinguishes the spectrum display from an FT4 decoder.
- **SSTV** at 14230 kHz USB: I2S builds support Martin 1/2 and Scottie 1/2 colour decoding, auto-detection and Raw B/W for some other formats. Other recognised modes are not necessarily decoded in colour. The SSTV mode can be exited by long press.
- **WeFAX:** public weather charts via experimental I2S audio input. Follow the developer's tuning references for this decoder. No guarantee of image quality or hardware support on V4.
- **International Beacon Project (IBP):** the firmware can use UTC to indicate the scheduled amateur beacon on 14100, 18110, 21150, 24930 or 28200 kHz. This is a schedule-based prediction of the beacon identity, not proof the signal was received. [Sync the clock](./files.md#clock) first.

### I2S spectrum and TinySA {#i2s}

The June 2026 experimental I2S peak/waterfall display (Backlight 22/52/92) uses audio spectrum measurements to help recognise signal patterns; it requires compatible audio hardware. The November 2026 devlog also describes an optional 3.3 V UART connection to a TinySA Basic for bidirectional frequency control and external spectrum display. It is not a built-in 1 GHz spectrum analyser, and the separate wiring/integration guide is required. Do not connect hardware without confirming voltage levels, pins and compatibility.

### Decoder tuning details {#decoder-details}

Documented in the devlog ([#rtty](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [#term](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#term), [#decoder2](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [#noise](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#noise), [#gpio11](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#gpio11)):

- **Audio path:** a tone detector (Goertzel type) runs on the second ESP32-S3 core and listens at the speaker/amplifier output. The documented hardware link is a wire from pin 8 of the amplifier IC to IO11. Without it the radio works normally but cannot decode. Tones near 1 kHz are recognised from about volume 30 upwards.
- **Detector tone:** in USB the lower of the two RTTY tones must sit at 1000 Hz; in LSB the right-hand spectral peak must be at 1000 Hz (about +/-20 Hz). Backlight 64 + Freeze switches to 880 Hz. The author notes that a unit can occasionally be off by about 180 Hz.
- **Checking 1 kHz without an analyser (observed by the author):** tune a strong AM broadcaster centrally (no green arrows), switch to USB, then tune exactly 1 kHz lower. A loud 1000 Hz tone results; Tune/BL should keep the backlight mostly bright. This also reveals a unit's individual offset (BFO may need a small correction). A phone spectrum app can substitute.
- **LOCKED:** the screen update is frozen (battery, clock, timer and signal stop updating) so redraws cannot disturb decoding; in normal mode orange text indicates a redraw and possible errors. A click leaves LOCKED. The top right shows RYRY test loops and whether a message is being recorded.
- **Instant Tuning / Instant Level / Noise (April 2026):** rotating changes frequency in 10 Hz steps until the detector reacts (backlight flickers; dots and dashes appear top right; flicker stops after 5 s without encoder activity). Long press switches to a colour-bar volume mode, a click returns to tuning. Backlight 68 + Freeze enables a second noise threshold; on a V3 unit the volume then typically needs to be about 10 higher (for example 37 to 47).
- **Morse:** speed is detected automatically; the WPM display typically settles at 17-32, around 7 for NDBs. Practice sources named by the author: NDB beacons at 280-420 kHz in AM, and the RWM time-signal station on 9995 kHz USB, which sends its call in Morse for 55 s from minutes :09 and :39. These are examples, not guaranteed current.
- **SSB step sizes:** from version 3 SSB tuning supports steps of 0.5, 1, 5, 9, 10, 0.01, 0.025, 0.05 and 0.1 kHz ([#ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb)); BFO tuning remains optional.

### SSTV and WeFax details {#image-details}

Documented in [#sstv](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [#detect](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#detect), [#wefax](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#wefax) and [#i2s](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s):

- **SSTV modes:** full colour decoding for Martin 1/2 and Scottie 1/2; Scottie DX, Robot 36/72 (colour) and PD 50/90/120/160/180/240/290 are only recognised. Raw B/W turns many unsupported formats into a recognisable grey image. Detect shows the recognised mode, rotating the encoder steps to the next decoder, and a long press leaves SSTV. Images are about 320x256; after 170 lines the picture scrolls to receive the last 85.
- **Quickest SSTV route (devlog):** Station menu, then Mode USB, ETM, rotate to the SSTV preset (14230 kHz), set volume, Decoder SSTV. Practice audio works from a phone speaker or web SDR.
- **WeFax:** 120 lines per minute greyscale, with presets in USB including Northwood (UK). Two encoder clicks start picture building; rotating shifts the start of the chart. A 2250 Hz tone is white, which DWD also sends when idle. The devlog warns that WeFax via web SDR gives no stable pictures.
- **I2S microphone (hardware, experimental):** an INMP441 module (14 mm, delivering up to 48000 samples/s) sits behind the speaker; GPIO12/13/14 carry the data lines, plus 3.3 V and ground. The unshielded lines cause strong interference once I2S starts, and I2S stays active until power-off; without use it is not initialised. Since June 2026 I2S is switched off when no I2S function runs. The author often used the modified unit as a muted decoder fed acoustically by a second radio.
- **Spectral waterfall gain:** with Backlight 22/52/92 the microphone gain preset of 1.0 is adjusted volatilely through SoftMute (gain = SoftMute/15). After WeFax or SSTV the Backlight value may need re-selecting. It is not an FT4 decoder; sigidwiki.com is suggested for identifying odd signals.

### Scanners and waterfalls in detail {#scan-details}

- **SSB ETM presets:** the fixed list covers RTTY, WeFax, Volmet, time signals, SSTV, FT8 and a "buzzer"; the first entry is DWD Pinneberg on 146.220 kHz, followed by further DWD frequencies, other SSB stations and several FT8 frequencies ([ssb](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssb), [#etm](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm)).
- **Preview scanner (34/35):** works on the 400 kHz (AM/SSB) or 4 MHz (FM) scale range with AM step, ideally BFO 0. The author tested starting points of 3500 LSB, 5800 AM, 7000 LSB, 14000 USB and 27000 AM. FM shows the hexadecimal PI; AM shows the station only if the frequency is in the directory. A rotation stops the scan; a click returns to the original frequency ([#etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl)).
- **Waterfalls (32/33):** FM covers the 4 MHz scale and can show activity below 87 MHz; rotation tunes, a click toggles listen mode, and long press and release leaves. The AM/SSB waterfall uses the AM step (5 kHz optimal), forces BFO to 0 Hz in SSB, and scans more slowly on frequencies not ending in 0 ([#fmwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fmwater), [#amwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#amwater), [#ssbwater](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ssbwater)).
- **Sporadic-E export:** each ETM line holds index, RDS PI, name (at most eight characters), frequency and a strength value. A plain ETM run is too fast to read RDS, so wait on each hit for the name. ETM memory is volatile, and a terminal with RTS/DTR handshaking resets the ESP32-S3 on opening ([#sporadic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic)).
- **Band monitor:** the X axis is 15-minute sections over five hours (300 pixels), the Y axis the 400 kHz scale; the bottom line shows scan frequency, then battery voltage, and the current minute at right ([#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor)).
- **Start-up with an empty radio:** the author stores the strongest local station in slot 64 as a quick RDS time source and a few more in slots 1-10, then uses ETM for AM (Station menu, then ETM scans broadcast bands from 2300 to 26100 kHz) and the SSB route above ([#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)).
- **IBP:** 18 beacons share five frequencies in a 3-minute cycle, 10 s per frequency; the radio derives the active beacon from UTC and band ([#ibp](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp)).

### FM display details {#fm-details}

- **Stereo blend:** STEREO shows at full size only from 95 % channel separation; below that a smaller label with the blend percentage appears. Red means only that a stereo pilot is present ([#blend](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#blend)).
- **Channel mute and forced mono:** Backlight 46/47 force mono; 48/49 mute one channel so two radios can be used as a stereo pair. The devlog contradicts itself on which is which (the Backlight list says 49 mutes left, the stereo section says 49 mutes right); test on your unit ([#stereo](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#stereo), [#mono](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#mono)).
- **RadioText and clock:** RadioText shows in up to three centred lines, a filtered copy goes to the serial port; the clock syncs at the full minute from RDS and the large clock replaces the frequency after inactivity ([#radiotext](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#radiotext), [#zeit](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#zeit)).
- **AFC:** arrows under the signal bar show the offset direction; the centre dot lights when tuned and strong ([#afc](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#afc)). **Save indicator:** a colon after "Signal" means the state has been saved; saving is deliberately delayed to limit flash writes ([#status](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#status)).

### Log and replay {#log}

The ring buffer records decoded DWD RTTY messages (ZCZC to NNNN), Morse in the relevant locked/terminal context, EiBi matches and filtered FM RadioText. It is RAM storage, not an unlimited persistent log. Use Decoder Replay with Backlight 66/68/70 for font sizes, serial `log` to export, or Backlight 66 + Freeze to create `logfile.txt`. A BLE test build has a much smaller buffer. Avoid frequent flash writes.

Sources: [decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder), [RTTY/CW](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [instant tuning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [I2S](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s), [SSTV](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [IBP](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer), [TinySA integration](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).
