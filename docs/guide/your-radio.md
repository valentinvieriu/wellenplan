# Your radio

The planner is built for the **ATS Mini V4** (SI4735 chip) running **H. J. Berndt's custom firmware**. It receives AM, FM, USB and LSB. The firmware's development log is at [hjberndt.de](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html). The ATS Mini project is at [atsmini.github.io](https://atsmini.github.io/).

This page shows how to turn the planner's results into something you can tune.

## Tuning a broadcast

The detail view of every broadcast gives the frequency, mode and step. In general:

| Use                     | Mode                        | Step            | Bandwidth                              | Other                |
| ----------------------- | --------------------------- | --------------- | -------------------------------------- | -------------------- |
| International shortwave | AM, band ALL                | 5 kHz           | about 4 kHz (narrower with neighbours) | AGC on, AutoMute off |
| Mediumwave              | AM                          | 9 kHz in Europe | about 4 kHz                            | AGC on               |
| Amateur voice           | LSB below 10 MHz, USB above | 0.1 kHz         | about 2.2 to 3 kHz                     | AGC on               |
| Local FM                | FM                          | 100 kHz         | automatic                              | AutoMute off         |

Amateur bands and the DWD weather RTTY in the planner show _activity, not a schedule_. You find them by searching.

## 1. Set the clock first

Tune a strong FM station that sends RDS clock time (a public broadcaster works well) and wait for the next full minute. Check that both local time and UTC look right. The firmware's EiBi lookup needs a correct UTC to match the current hour.

## 2. Use the firmware's own EiBi lookup

The firmware can show the matching EiBi entry whenever you tune a frequency. For that it needs two files from [eibispace.de](http://www.eibispace.de/), in the root of the radio's drive:

- `eibi.txt` (the frequency-sorted file),
- `README.TXT`, saved as `README.txt`.

Home coordinates go in `setting.txt` so the firmware can show the transmitter distance.

::: warning Check the file size
In the owner's radio, `eibi.txt` was a 4096-byte fragment that stopped around 77.5 kHz, far below shortwave. Copy the full file from EiBi, do not edit it in a word processor, and do not replace it with the semicolon CSV.
:::

## 3. Import your picks

"My list" in the planner produces two files.

### user.txt

The station directory: a header, then one `kHz,Label` line per entry, in ascending order.

```text
9998
6100,CHINA CRI
7255,CHINA CRI
9500,ROMANIA RRI
```

It _replaces_ the radio's whole AM directory. Keep labels short. Do not put FM frequencies here.

### mem.txt

Memory slots: slot, frequency, band, mode, BFO.

```text
9999
22,06000,19,3,0
```

Mode codes are 0 FM, 1 LSB, 2 USB, 3 AM. Band 19 is "ALL".

Before copying anything:

1. Switch the radio off, hold the encoder button while powering on and connect the USB cable.
2. Back up all files on the drive, especially `memo.txt` (export it first with Backlight 51 plus Freeze, with SoftMute not at 0).
3. Do not overwrite slots 01 to 04 (the owner's FM presets) or 56 to 64 (personal discoveries).
4. Copy the files, eject, restart normally, and check with Recall.
5. When done, remove the import file if you do not want it applied at every boot.

## 4. Verify with an ETM scan

Run ETM on the AM bands (band ALL, step 5 kHz) and compare with the planner. Export `etm.txt` with Backlight 53 plus Freeze. This is also the basis for [calibrating the model](./how-we-calculate.md#how-to-calibrate-it-yourself).

::: tip
A rapid scan often misses RDS names, and neighbouring hits can be adjacent-channel responses. Listen before you trust a result.
:::
