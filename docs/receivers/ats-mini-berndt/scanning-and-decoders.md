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

### Log and replay {#log}

The ring buffer records decoded DWD RTTY messages (ZCZC to NNNN), Morse in the relevant locked/terminal context, EiBi matches and filtered FM RadioText. It is RAM storage, not an unlimited persistent log. Use Decoder Replay with Backlight 66/68/70 for font sizes, serial `log` to export, or Backlight 66 + Freeze to create `logfile.txt`. A BLE test build has a much smaller buffer. Avoid frequent flash writes.

Sources: [decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder), [RTTY/CW](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#rtty), [instant tuning](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#decoder2), [I2S](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#i2s), [SSTV](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sstv), [IBP](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#ibp), [buffer](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#buffer), [TinySA integration](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html).
