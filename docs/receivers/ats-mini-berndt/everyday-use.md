# Everyday sessions

This section of the devlog ([#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)) is not about the firmware itself. It shows typical sessions as the author runs them. Frequencies and times are his and depend on place, season and hardware.

Session types in the devlog:

- Firmware freshly installed, no stored stations
- Everyday session with FM
- Everyday session with AM
- Everyday session with SSB

The devlog also lists topics for sessions with unusual conditions: FM over-reach (tropospheric or sporadic-E conditions), shortwave reception of rare stations, SSB reception of rare stations, and decoders in use. Only the headings exist in the snapshot; there is no content for them yet.

## Firmware freshly installed: no stored stations {#fresh}

After the upload the radio starts in **FM**, in **Tune** mode, **Freq**, so you can turn across the band at once. To get date and time quickly from RDS in later sessions, store the strong stations now:

1. Open the menu and choose **ETM**. Easy Tuning Mode scans the whole band fast for audible stations and keeps them temporarily in ETM memory. To catch only very strong stations, shorten the antenna.
2. After the run the firmware is in **ETM** tune mode: the encoder steps through the stations found. The intensity of the yellow marker shows strong and weak stations.
3. Turn to the strongest station and store it, for example on **slot 64**. It is quickly reachable and serves as the RDS time source in later sessions. In the menu choose **Store**, turn to 64 and click to store permanently.
4. Store other strong local stations on slots **1 to 10**.

The radio is now ready for everyday sessions. See [Scanning](./scanning.md) for ETM and [Controls](./controls.md) for Store and the menu.

## Everyday session with FM {#fm}

1. After power-on, click to reach the menu. A second click selects the memory mode. The first entry is `TUNE M01`.
2. Turn left to reach `TUNE M64`, the strong RDS station. For date and time you must wait at least for the next full minute. If it does not work at once, switch between the other strong stored FM stations until the right time and date appear.
3. Optional: explore FM conditions with an ETM scan (menu **22 ETM**). If an unusual number of stations is stored, you have over-reach conditions and can start a session about them.

## Everyday session with AM {#am}

Shortwave conditions change much more often, so the next step is an ETM scan of all broadcast bands.

1. Choose menu **21 Station**. Click to land in the preset station list at **SWRadioGold on 6160 kHz**, in the 49 m broadcast band, in SW band **ALL**. The mode is then automatically **AM**. A green line shows at the bottom of the screen.
2. Start an ETM scan via menu **22**. Because the start frequency (6160 kHz) is in the "green area", it scans only the **broadcast bands**. Click **ETM**: the search begins in the 120 m band at 2300 kHz and ends after a short time in the 11 m broadcast band at 26100 kHz.
3. Use **STEP 5**.
4. Turn the encoder to step through the stations found. ETM only separates by band type within **ALL**.

Expected activity, from the author's experience: in the morning there are usually a few stations in the higher shortwave bands. The devlog says "above 10 kHz", which is presumably a slip for 10 MHz. Later it gets quieter there, and in the early evening reception at 49 m (around 6000 kHz) and below is usually possible. A few stations transmit around 3955 kHz.

To leave the fast ETM and search by hand, press menu **19 TUNE** several times until **TUNE FREQ** appears (Fast Tune mode), then examine the range manually.

**Mediumwave.** In the dark, or by day with a large mediumwave antenna (such as a Tecsun loop), scan or search manually. Menu **10 BAND** gives **MW2** (see [Bands and presets](./bands.md)), with 9 kHz spacing, valid in Europe and many other countries. An ETM scan (menu 22) examines the whole MW2 band and stores the finds temporarily.

## Everyday session with SSB {#ssb}

SSB set-up differs between hardware units, and some units show strong deviations. The author's V3 hardware turned out to behave mostly constantly, so this description is for V3. The following order proved fairly reliable after power-on:

1. Switch on.
2. Click to open the menu.
3. Choose **TUNE** with a click.
4. Turn left to **M64** (the preset FM local station for date and time).
5. Menu **21 Stations**: click to switch to the ALL range (SWRadioGold).
6. Menu **3 Mode**: click **USB** (SSB is loaded).
7. Menu **22 ETM**: click to activate the preset frequencies.

The first frequency is then **Pinneberg (DWD) on longwave 146.220 kHz** in USB, audible depending on conditions. On the author's unit all frequencies usually sit so that the 1 kHz tone decodes immediately. Turning right gives more DWD frequencies, which let you judge propagation by ear. More SSB stations follow, usually several audible. Last come several FT8 frequencies, spread over the band, of radio amateurs, normally active 24/7. For decoding DWD see [Decoders](./decoders.md).
