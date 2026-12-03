# 49 m band and the XHDATA D-220

Two side pages by the firmware author, about what a shortwave listener can hear in the 49 m band (about 5.9 to 6.2 MHz) and about a 10 euro pocket radio, the XHDATA D-220, that he uses as a comparison receiver. A WebSDR (a receiver anywhere in the world that you tune through a web page) serves as a second comparison. Neither is about the ATS Mini firmware itself, but the band monitor and the TinySA tests use the same band.

## In short {#short}

The 49 m band is a shortwave broadcast band (5900 to 6200 kHz; see [Radio basics](/learn/radio-basics#bands)) that lies inside the ATS Mini's BAND preset SW2 ([Bands and presets](./bands.md#broadcast)). In the morning a European listener can hear a dozen stations there. This page copies the author's observations of one 49 m morning and his notes on a 10 euro pocket radio, the XHDATA D-220, which he uses to compare. Nothing here is needed to operate the ATS Mini. Read it for ideas on what to listen for, or if you own a D-220. Most readers come for:

- [which station is on which kHz at what time](#morning), as one author's list at one location, not a schedule,
- [the DWD sea-weather voice broadcasts](#scan-2024) on 5905 and 6180 kHz,
- [the D-220 modification that spreads the 49 m band over the whole scale](#mod).

## The 49 m Europe band in 2026 {#europe-band}

Shortwave is still interesting in 2026. A European listener can hear several stations in the 49 m band in the morning. About 50 years ago there were portable radios with a special button for the "Europe band", and others that received only the 49 m band on shortwave.

![Five-hour band monitor display of the radio showing yellow lines for stations in 5800 to 6200 kHz, labelled MINI RADIO BAND MONITOR](./img/miniv3Monitor.jpg)

_A five-hour record of the real band occupancy at the author's location, 8 January 2026, 12:00 to 17:00, from 5800 to 6200 kHz. It was first made in RadioScript. The firmware now has the same display as its Band Monitor (Backlight 38 or 39 in ETM, see [Controls](./controls.md#backlight)). The date and the wording of this caption come from the Europe-band page and were not re-checked. The frequencies along the bottom are 6165, 5930, 5940, 5955, 6085, 6105, 6130, 6140 and 6160. Image: H. J. Berndt._

(The firmware's [band monitor](./scanning.md#band-monitor) is this display. The devlog says it was first developed in [RadioScript](http://www.hjberndt.de/soft/espbasic/espRadioScript.html) for the 49 m band and is now built into the firmware: "Ursprünglich in RadioScript entwickelt für das 49m-Band ... nun auch in dieser Firmware integriert", [devlog #monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor), [#etmmon](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon). The devlog says nothing about including it in an RTTY/CW firmware.)

### A morning at 49 m {#morning}

The author's observations. Times are CET as given. Stations are on air only part of the day, and activity is higher at weekends when many smaller stations broadcast. Veronica on 5955 disappeared in December (the page gives no year; the 2024 D-220 page below lists Veronica as received).

|              Time (CET) |  kHz | Station                                                                                                      | Notes                                                                                                                                                                                                                                            |
| ----------------------: | ---: | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|              about 7:00 | 5850 | [WRMI](http://www.wrmi.net/) Miami (USA)                                                                     | Early morning, across the Atlantic                                                                                                                                                                                                               |
|              about 7:00 | 5935 | [WWCR](https://www.wwcr.com/) Nashville (USA)                                                                | As above                                                                                                                                                                                                                                         |
|               from 8:00 | 5920 | [HCJB](https://www.radiohcjb.de/) Weenermoor (D)                                                             | Christian                                                                                                                                                                                                                                        |
|               from 8:00 | 5930 | World Music Radio (DK)                                                                                       | The page spells it "Words Music Radio"                                                                                                                                                                                                           |
|              about 8:30 | 5940 | [Piepzender](https://piepzender.nl/) (NL)                                                                    |                                                                                                                                                                                                                                                  |
|              about 8:30 | 5955 | SuperClan (NL)                                                                                               |                                                                                                                                                                                                                                                  |
|              about 8:30 | 6070 | [Channel 292](https://www.channel292.de/) (D)                                                                |                                                                                                                                                                                                                                                  |
|              about 8:30 | 6150 | Europa 24 (D)                                                                                                | Listed again at about 9:00                                                                                                                                                                                                                       |
|              about 9:00 | 6085 | [Radio Mi Amigo International](https://www.radiomiamigo.international/deutsch/sw-streams.html) (D, via Kall) | Still on air in 2026                                                                                                                                                                                                                             |
|              about 9:00 | 6130 | Radio Europe (NL)                                                                                            |                                                                                                                                                                                                                                                  |
|              about 9:00 | 6140 | [Radio Gloria](https://radiogloria.ch/radiochannel/radio-gloria-live/) (CH/LUX)                              | Christian station from Switzerland, transmitted from Luxembourg                                                                                                                                                                                  |
| 8:55 on, 9:00 programme | 6160 | [ShortWaveRadio](https://www.shortwaveradio.de/) (D)                                                         | Switches on its transmitter at 8:55 every day; at exactly 8:57 it plays Candy Dulfer's "Lilly was here" ([YouTube](https://youtu.be/86BmSaXZMHw)); an announcement of the start follows shortly before the hour, then usually the breakfast show |
|           13:00, 30 min | 6180 | DWD Pinneberg                                                                                                | Spoken weather reports                                                                                                                                                                                                                           |

"Wakes up" at 9:00: Mi Amigo, Europe from NL, Veronica (until it disappeared), and the Swiss Christian station.

![A waterfall of 5800 to 6200 kHz recorded by the University of Twente WebSDR, showing many stations around 5900, 6000, 6100 and 6160](./img/49mTwente.jpg)

_About 150 km away: the 49 m band at 9:00 on 11 January 2026 on the [Twente WebSDR](http://websdr.ewi.utwente.nl:8901/?tune=6160am) in Enschede. Image: H. J. Berndt._

### Earlier scan (2024) {#scan-2024}

In 2024 the author scanned the band at different times with the D-220. The band used to be called the Europe band when many European stations broadcast there. First surprise: Radio Veronica (NL), then [World Music Radio](http://www.wmr.dk/) and [Radio 208](https://www.radio208.dk/) from Copenhagen, each with its own music format.

DWD sea weather in clear speech from Pinneberg (see the [DWD notice](https://www.dwd.de/DE/fachnutzer/schifffahrt/service/dauerbrenner_042024_barrierearm.pdf)), half an hour each, with the 2024 information sheet:

| Item        | Value                                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Areas       | German Baltic coast (Flensburg-Fehmarn, Fehmarn-Rügen, east of Rügen), German North Sea coast (East Frisian coast, Elbe estuary, Helgoland, North Frisian coast), German coastal forecasts |
| Content     | Weather situation, forecast for about 24 h, outlook for a further 24 h, station reports from North Sea and Baltic as pre-printed on Bordwetterkarte no. 9                                  |
| Frequencies | 5905 and 6180 kHz                                                                                                                                                                          |
| Times (UTC) | 06:00-06:30, 12:00-12:30, 20:00-20:15; 16:00-16:30, 20:15-20:30 (repeat); forecasts for Mediterranean sea areas                                                                            |

The same page says "every four hours (8:00 UTC ff)", which does not match this list. Check the DWD site for the current schedule ([RTTY and fax schedule](https://www.dwd.de/DE/derdwd/it/_functions/Teasergroup/sendeplan_rtty.html)). The author notes that long ago the sea weather report was broadcast Europe-wide on longwave by Deutschlandfunk.

## XHDATA D-220 {#d220}

A pocket radio in orange (a design Braun could have made in the 1970s), bought in 2024 for about 10 euro. It uses an Si4825 chip and delivers surprisingly good shortwave and FM reception with excellent sensitivity. It runs on two AA cells and cannot receive SSB by itself.

![An orange XHDATA D-220 pocket radio with telescopic antenna lying on a wooden board next to fruit](./img/d220s.png)

_The D-220. Image: H. J. Berndt._

Frequency ranges printed on the back:

| Range | Coverage     |
| ----- | ------------ |
| FM1   | 87-108 MHz   |
| FM2   | 64-108 MHz   |
| MW    | 520-1728 kHz |
| SW    | 5.6-22 MHz   |

In the middle position of the band switch (between MW and SW, pushed from SW) the switch sets a resistor value (see Silicon Labs [AN738](https://www.alldatasheet.com/datasheet-pdf/pdf/792176/SILABS/AN738.html)) that makes the Si4825 receive a further SW range, **3.2-7.6 MHz**. So 3.2-22 MHz is available without a gap: amateurs, weather information, aviation and the "buzzer".

![The front scale of the D-220 with FM1, FM2, MW and SW scales](./img/d220a.png)

_The scale of the D-220 as supplied. Image: H. J. Berndt._

### Scale: one station per 10 micrometres {#scale}

The SW scale is only about 4 cm wide and covers 5.6 to 22 MHz. The left end has some idle travel, so about 3.28 cm is usable, also allowing for the pointer width. With 5 kHz per AM station: 22 MHz minus 5.5 MHz is 16.4 MHz (the page writes 5.5 where the scale starts at 5.6), 16400 kHz / 5 kHz = 3280 stations, 3280 / 3.28 cm = 1000 stations per cm. Only broadcast bands have 5 kHz stations and not all stations are on air at once. SSB, CW, RTTY, fax and HFDL need less bandwidth. Despite this the radio is easy to tune.

### Tuning behaviour: a built-in "AFC"? {#afc}

On shortwave the author noticed that the radio does not mute between channels like most digital radios, but seems to lock on all the time, like an AFC (automatic frequency control, which holds a receiver on a station). Most visible at the left edge of the scale, where Shannon Radio sometimes appears in the evening in SSB (single sideband, a voice mode; 5508 kHz, which is outside the stated range): it was only tuned when the speaker was talking, that is, when a signal was present, and not on every turn of the knob.

His assumption (he says it may work in a completely different way): the radio tunes with a 100k potentiometer; the old and new resistance during tuning give the tuning direction; a scan or station search starts in that direction and stops when a signal is present, otherwise it runs to the frequency that matches the potentiometer value. This is not noticeable normally, but turning slowly through the broadcast bands one station follows another, which gives the impression of a good receiver, and it would explain the odd behaviour when turning back. The radio sometimes scans shortwave "manually", also because the sensitivity is exceptionally high for this class, and the same holds in FM (Belgian stations in all three languages from the sofa).

### Stretching the 49 m band across the scale {#mod}

An optional modification (done at your own risk) turns the dial into a shortwave magnifier for the Europe band, about 5800 to 7000 kHz.

1. **Series resistor.** The tuning potentiometer is 100k in the basic version. Cut one of the two outer connections between potentiometer and the DSP chip and insert a 680k resistor in series. The left part of the scale is then stretched, and shortwave runs about 5600 to 7000 kHz.
2. This applies to all bands: on FM1 only 88 MHz can then be heard, and on MW in the evening only 540 kHz.

![A circuit-board close-up with arrows for Cut, Pot, and a 680k resistor in series](./img/49m1.jpg)

_The cut between potentiometer ("Pot") and the chip, and the 680k resistor. Image: H. J. Berndt._

3. **Switch.** To make it switchable, bridge the resistor with a switch; closing it restores the original tuning. The author uses a magnetic switch so that the case needs no mechanical change: a small neodymium magnet on the circuit board operates a reed contact fitted on the folding stand at the back. Thin wires run from the reed contact through the two narrow slots of the flap to the resistor in the case. Ideally the reed contact would be inside the radio and a strong magnetic foil on the flap, but no strong foil was at hand.

![The back of the D-220 with the stand open, a Reed contact on the flap and a Magnet below it](./img/49m2.jpg)

_The reed contact on the flap (labelled Reed and Magnet). Image: H. J. Berndt._

![Inside the radio: a small neodymium magnet on the circuit board near wires](./img/49m3.jpg)

_The neodymium magnet on the board. Image: H. J. Berndt._

Side effect: the stand now also switches FM1 between WDR5 at 88 MHz and Radio Wuppertal at 107 MHz.

A further feature seems to be hidden: the two FM ranges differ not only in frequency but in antenna wiring. One position also uses the internal ferrite antenna to improve indoor reception. "The Internet, so the AI, says" (author); not verified.

![The D-220 front with the 49m scale: 5.9, 6.0, 6.1, 6.2 MHz mapped over the whole shortwave scale](./img/xhdata49m.jpg)

_The modified scale: the 49 m band spread over the whole shortwave scale (5.9 to 6.2 MHz). Image: H. J. Berndt._

### Bike radio and between the bands {#bike}

The pocket size lets the radio go on every trip. To really experience good shortwave, leave the household noise. Autumn 2024, a river in Sweden and a lake in Unterbach: Channel 292 in the 41 m band comes in well during the day. With the whip antenna extended and the radio in hand, the old sea transmitter sounds are heard. Orientation on this radio: mark 76 MHz on the FM2 scale. Lots of broadcasting on the right-hand side.

![The D-220 hanging from the handlebar of an e-bike next to a lake](./img/d220u.png)

_The radio on the bike at a lake. Image: H. J. Berndt._

![The D-220 standing in a rocky spot at a river with trees and houses behind](./img/d220f.png)

_Reception at a river in Sweden. Image: H. J. Berndt._

Between the broadcast bands: amateur bands are a second orientation. FT8 signals are so strong now that they can nearly always be identified; at weekends contests add activity; Morse, RTTY and speech can be recognised; SSTV in colour is mostly around 14230 kHz. Between Channel 292 and the next broadcast or amateur band two strong Pinneberg transmitters broadcast: weather fax, and sea weather in RTTY. In AM, weather charts sound like a galloping horse; listening closely you can hear a picture drum "rotating" at 120 rpm.

### SSB with an AD9850 {#ad9850}

With ESP8266Basic (the Basic interpreter that also underlies [Mini Radio Script](./mini-radio-script.md), running on an ESP8266 Wi-Fi microcontroller) and an [AD9850](https://www.ebay.de/itm/264770531177) frequency generator module the whole range can be given a carrier so that SSB becomes audible and understandable. The frequency is chosen from a list or entered numerically; control is through any browser. In the field the ESP8266 sets up its own WLAN, with no router and no internet, and is reached at `192.168.4.1` after connecting to its hotspot. The program is in the software section of the author's site (the RadioScript pages).

![A browser page at 192.168.4.1 with a frequency field showing 7878 and a list of preset frequencies such as 7878 DWD/FAX, 14230 SSTV and a second list with DWD Seewetter 5905 and 6180](./img/d220d.png)

_The browser interface served by the ESP8266: frequency entry and list. The left list includes (as visible) 5450 Volmet, 5505 Shannon Volmet, 5583 Iceland Radio, 7645 DWD/RTTY, 7878 DWD/FAX, 8672 FAX, 8942 HFDL, 8939 RusVolmet/8942 HFDL, 8957 Shannon Volmet, 10102 DWD/RTTY, 11253 and 13264 Shannon Volmet, 14230 SSTV, 14324 HAMv and 9996 Time/CW; the right list 5905 and 6180 DWD Seewetter, 9670 Channel 292 AM and 17490 AM. Image: H. J. Berndt._

![A black and white weather fax image of an isobar chart with the text "Deutscher Wetterdienst" and a forecast date of 18.10.24 12 UTC](./img/d220w.png)

_First ad-hoc reception (without sync) of a fax transmission with the D-220 and the HF Weather Fax app, via radio loudspeaker and phone microphone, with the AD9850/ESP8266 supplying the carrier. Image: H. J. Berndt._

### Current and run time {#battery}

Despite digital technology the pocket radio runs for a very long time on two AA cells, in contrast to a criticism the author read elsewhere. With Japanese Ladda cells (1900 mAh each, from the Swedish furniture store, see [akkutest.org](https://akkutest.org/test-die-neuen-ikea-ladda-akkus-2022-1900-2450-und-750-mah/)) and a measured current of about 27 mA in AM and about 30 mA in FM, he gets about 70 hours or more of continuous operation. In practice it plays subjectively as long as a frugal analogue radio from the 1980s.

## Sources {#sources}

- [49 m Europe band](http://www.hjberndt.de/dvb/europaband.html) (2026), which also repeats the D-220 sections on tuning behaviour, the bike radio, the AD9850 and the battery, and [XHDATA D-220 with AD9850](http://www.hjberndt.de/dvb/xdata220.html) (2024), which alone has the frequency ranges, the scale arithmetic and the 2024 scan. The Europe page links to `xdata220.html#_49m`, but the D-220 page has no anchor of that name when checked on 1 December 2026, and the stretched-scale modification is on the Europe page.
- The firmware author's devlog for the band monitor: [#monitor](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#monitor) and [#etmmon](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmmon).
- Other pages: [Bands and presets](./bands.md#broadcast), [Scanning](./scanning.md#band-monitor), [Radio basics](/learn/radio-basics#bands).
