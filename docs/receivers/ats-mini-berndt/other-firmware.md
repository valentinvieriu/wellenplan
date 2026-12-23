# Other Firmware for the ATS Mini

The ATS Mini runs several firmwares, and you can change between them over the USB cable. This page compares Berndt's, which this handbook describes, with five others.

::: info How far to trust this page
Checked on **23 December 2026** in each project's documentation and, where it is public, its source code. Only Berndt's firmware was tried on a radio. So the tables say what a firmware offers, not how well it receives or decodes. Several of these projects change every few weeks.
:::

## Which one? {#choose}

- **You want to listen, scan and keep files on a USB drive:** stay with [Berndt](./flashing.md). It never goes online.
- **You want to listen, with updates over Wi-Fi and a large community:** the [Community firmware](https://github.com/esp32-si4732/ats-mini), the one that the radio's [maker](https://atsmini.github.io/) links to. It has no decoders.
- **You want FT8 and other digital modes, open source:** [RESONIK](https://resonik.mikroutik.com/). It has a good manual, installs from the browser and fits both common memory types.
- **You want the same with WSPR, a station map on the radio and a 3D spectrum:** [RadioPulse Mini](https://github.com/vladyo5bdl/RadioPulse-Mini). It is built on an earlier RESONIK. Its only release dates from 17 December 2026, and no report from another user was found.
- **You want two firmwares on one radio, a weather forecast or internet radio:** [Diamond Radio](https://diamondradio.web.app/atsmini.html). Free, but closed source.
- **You want the most digital modes, with JS8Call:** [GoldenRadio](https://golden-radio.com/mini). Paid, closed source, and officially only for the V4b.

## Check your board first {#board}

The board decides more than the feature list. **Decoders need the radio's sound, and on most boards it does not reach the processor.** Only the V4b, sold from January 2026, is known to have that connection from the factory. On another board you can install a firmware with ten decoders and see nothing on any of them. [Which board do you have?](./decoders.md#hardware)

<div class="compare">

|                                 | Berndt                                                                               | Community   | RESONIK     | RadioPulse                       | Diamond                        | GoldenRadio |
| ------------------------------- | ------------------------------------------------------------------------------------ | ----------- | ----------- | -------------------------------- | ------------------------------ | ----------- |
| Boards                          | V1 to V4b                                                                            | No list     | V3, V4, V4b | No list                          | No list                        | V4b only    |
| Chip memory (PSRAM)             | Any                                                                                  | 2 or 8 MB   | 2 or 8 MB   | 8 MB. Build it yourself for 2 MB | Not stated                     | 8 MB        |
| Decoders work without soldering | V4b, text only. Pictures need a [microphone](./image-decoders.md#i2s) on every board | No decoders | V4b         | V4b                              | V4b, not stated by the project | V4b         |

</div>

Diamond Radio has separate files for chips with 8 and 16 MB of flash. GoldenRadio needs 16 MB. On RESONIK and RadioPulse, unplug the headphones to decode: they cut the sound off.

## At a glance {#general}

"?" means that no answer was found. GoldenRadio's price includes the VAT of EU countries.

<div class="compare">

|                       | Berndt                                                            | Community                    | RESONIK          | RadioPulse | Diamond         | GoldenRadio  |
| --------------------- | ----------------------------------------------------------------- | ---------------------------- | ---------------- | ---------- | --------------- | ------------ |
| Version               | 19 Nov 2026                                                       | 2.51                         | 2.48-r9          | 2.48-r6    | 1.1.1           | 1.0.3        |
| Price                 | Free                                                              | Free                         | Free             | Free       | Free            | €19.90       |
| Open source           | No                                                                | Yes                          | Yes              | Yes        | No              | No           |
| E-mail address needed | No                                                                | No                           | No               | No         | No              | Yes          |
| FM, AM, SSB           | Yes                                                               | Yes                          | Yes              | Yes        | Yes             | Yes          |
| Memories              | 64                                                                | 99                           | 99               | 99         | 99, says a user | 100 per band |
| EiBi schedule         | Yes                                                               | Yes                          | Yes, with search | Yes        | Yes             | Yes          |
| Band scan             | Yes, up to 99 stations                                            | Yes                          | Yes              | Yes        | Station seek    | Station seek |
| Files on a USB drive  | Yes                                                               | No                           | No               | No         | ?               | ?            |
| Updates               | USB                                                               | Wi-Fi                        | Wi-Fi            | Wi-Fi      | Wi-Fi           | USB          |
| Browser control       | [Your own copy](./remote-control.md#radio-page) of this site, USB | Memories and settings, Wi-Fi | Yes, Wi-Fi       | Yes, Wi-Fi | USB and Wi-Fi   | USB          |
| Bluetooth control     | [Separate build](./remote-control.md#ble)                         | Yes, experimental            | Yes              | Yes        | ?               | ?            |

</div>

## Digital decoders {#decoders}

All of these need the [right board](#board). New to these names? [Decoders](./decoders.md) explains RTTY and Morse, [Picture Decoders](./image-decoders.md) SSTV and WeFax.

<div class="compare">

|               | Berndt          | Community | RESONIK | RadioPulse | Diamond      | GoldenRadio  |
| ------------- | --------------- | --------- | ------- | ---------- | ------------ | ------------ |
| Morse (CW)    | Yes             | No        | Yes     | Yes        | Yes          | Yes          |
| RTTY          | Yes             | No        | Yes     | Yes        | Yes          | Yes          |
| SSTV          | With microphone | No        | Yes     | Yes        | Yes          | Yes          |
| SSTV in PD120 | No colour       | No        | No      | Yes        | Yes          | Yes          |
| WeFax         | With microphone | No        | Yes     | Yes        | Yes          | Yes          |
| NAVTEX        | No              | No        | Yes     | Yes        | Yes          | Yes          |
| PSK31         | No              | No        | Yes     | Yes        | Yes          | Yes          |
| FT8, FT4, FT2 | No              | No        | Yes     | Yes        | Yes          | Yes          |
| WSPR          | No              | No        | Planned | Yes        | Not yet      | Yes          |
| JTTY          | No              | No        | No      | No         | Experimental | Yes          |
| JS8Call       | No              | No        | No      | No         | No           | Yes, in part |

</div>

GoldenRadio reads all JS8Call texts only after you load an extra dictionary file.

FT8, FT4, FT2 and WSPR need an exact clock. All four firmwares can take the time from Wi-Fi. Without it, RESONIK and RadioPulse find the FT8 timing from the signals, usually in a minute or two, and on GoldenRadio you set it by hand.

## Maps, network and display {#extras}

The Community firmware has none of these. Berndt's has only the waterfall.

<div class="compare">

|                                  | Berndt                                          | RESONIK        | RadioPulse   | Diamond                              | GoldenRadio                    |
| -------------------------------- | ----------------------------------------------- | -------------- | ------------ | ------------------------------------ | ------------------------------ |
| FT8 stations on a map            | No                                              | In the browser | On the radio | On the radio                         | On the radio                   |
| Reports to PSK Reporter, WSPRnet | No                                              | No             | Yes          | No sign of it                        | While connected to its website |
| POTA and DX spots                | No                                              | No             | Yes          | POTA, on its website                 | On its website                 |
| Weather over Wi-Fi               | No                                              | No             | No           | Forecast and rain radar              | Maps, radar only for Italy     |
| Space weather                    | No                                              | Values         | Values       | Map and values                       | Maps                           |
| Internet radio                   | No                                              | No             | No           | Add-on, instead of a second firmware | ?                              |
| Live audio waterfall             | [With microphone](./image-decoders.md#spectrum) | While decoding | Yes          | Yes                                  | Yes                            |
| 3D spectrum                      | No                                              | No             | Yes          | Yes                                  | ?                              |

</div>

An audio waterfall shows the sound of the station you are tuned to. It is not a view of the whole band. For that, Berndt's firmware [sweeps the band](./scanning.md#waterfalls).

## Before you change {#switching}

1. **Save the whole chip.** This is the way back to exactly the radio you have now, whichever firmware you try: [Save the original firmware](./flashing.md#backup-original).
2. **Copy your lists.** Expect to lose memories, settings and files when you come from Berndt's firmware or return to it. A backup file made by one firmware does not fit another. RESONIK and RadioPulse, for example, refuse each other's.
3. **Use the project's own installer** and follow its instructions, not the ones in this handbook. [The Web Flasher](./flashing.md#berndt-flasher) is only for Berndt's firmware.

Three traps:

- **GoldenRadio erases the whole chip** on the first install, and lets you skip the backup. Choose **ATS MINI V4** on its website. The version for another radio left one ATS Mini dead until its owner recovered it.
- **Diamond Radio** can be overwritten by the update button inside the second firmware.
- **RESONIK and RadioPulse backups** contain your Wi-Fi passwords. Do not share them.

To return, [restore your copy](./flashing.md#going-back) or [install Berndt's firmware again](./flashing.md#berndt-flasher).

## Sources {#sources}

- Community: [releases](https://github.com/esp32-si4732/ats-mini/releases), [manual](https://esp32-si4732.github.io/ats-mini/manual.html) and [recovery](https://esp32-si4732.github.io/ats-mini/recovery.html)
- RESONIK: [website](https://resonik.mikroutik.com/), [manual](https://resonik.mikroutik.com/manual/) and [source code](https://github.com/ep3mhb/resonik-ats-mini)
- RadioPulse Mini: [source code and release](https://github.com/vladyo5bdl/RadioPulse-Mini)
- Diamond Radio: [website](https://diamondradio.web.app/atsmini.html) and [release notes](https://github.com/khanfar/diamond-radio-ats-mini/releases)
- GoldenRadio: [product page](https://golden-radio.com/mini) and [manual](https://golden-radio.com/manuale/mini)
- Peter Neufeld, [the audio connection on V1 to V4b](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/)
- [Awesome ATS Mini](https://github.com/esp32-si4732/awesome-ats-mini), the community's list of projects
