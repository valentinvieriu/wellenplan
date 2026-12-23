# Sources

Where the handbook's facts come from, and how far you can trust them. Each page also lists its own sources at the end.

## Checked against a real radio {#checked}

The pages were last checked on **23 December 2026** against an ATS Mini V4 with the build of 19 November 2026.

- **Seen on that radio:** everything in the handbook's screenshots, the USB drive, the exported files and many of the commands over USB.
- **Read from the firmware itself:** hold times, what is saved and when, the Backlight and SoftMute numbers, the NumPad rules, scan limits and the tables in [Inside the Firmware Image](./firmware-image.md). Not every one of them was tried on a radio.
- **From other people:** the board differences between V1 and V4b, the microphone for the picture decoders, the tinySA link and Bluetooth.

Another build may behave differently. If the radio disagrees with a page, believe the radio.

## Main sources {#primary}

- H. J. Berndt, [firmware development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html) (German). The original description of every function, and the place to download the firmware. Berndt tests on a V1 and a V3, not on a V4.
- Peter Neufeld, [V4 boards](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/), [decoders on V1 to V4b](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/) and [a microphone for the V4](https://peterneufeld.wordpress.com/2026/07/15/miniradio-v4-i2s-mic-mod/). The best source on what is inside each revision.
- Sam & Pierrot, [ATS Mini Berndt Web Flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/). Installation, backup and recovery in the browser, and one Bluetooth test on a V4.
- 1c3d, [guide to the Berndt firmware on the V4](https://1c3d.com/howtos/hjberndt-firmware-ats-mini-v4-indepth-guide). A second overview. It says V4 and V4b both decode text. Neufeld's board comparison contradicts that, and the handbook follows Neufeld.
- EiBi, [shortwave schedules](http://www.eibispace.de/). The files for the radio's schedule lookup.
- Silicon Labs, application notes AN332 and AN383 for the receiver chip. What the signal numbers mean, and antenna connections.

## More by H. J. Berndt {#berndt}

- [tinySA meets Mini-Radio](http://www.hjberndt.de/dvb/TinaSA_MiniRadio.html), for the [tinySA link](./tinysa.md).
- [Weather fax](http://www.hjberndt.de/dvb/wfax.html), for the [picture decoders](./image-decoders.md).
- [A night on the 49 m band](http://www.hjberndt.de/dvb/europaband.html), for the [band monitor](./scanning.md#band-monitor).
- [RadioScript](http://www.hjberndt.de/soft/espbasic/espRadioScript.html), a [different firmware](./mini-radio-script.md) for writing your own programs.

## A different firmware {#official}

The [official ATS Mini firmware](https://atsmini.github.io/) is a separate project. Its menus, settings and files differ, so its manual does not apply here, and this handbook does not apply there. [Other Firmware](./other-firmware.md) compares it and four more with Berndt's.

## Images {#image-credit}

- **Screenshots of the radio's screen** without a credit were taken from the radio named above. The NumPad is a photo of that radio's screen.
- **Photos and screenshots marked "Image: H. J. Berndt"** come from Berndt's pages and belong to Berndt.
- **Drawings** were made for this handbook.
