# Everyday sessions

This section of the devlog ([#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)) is not about the firmware itself. It shows typical sessions as the author runs them. Frequencies and times are his and depend on place, season and hardware. The pages here turn each session into steps you can follow with the radio in your hand. What a memory, an ETM list or the TUNE state is, is explained in [Concepts](./concepts.md); this page is about doing.

## In short {#short}

There are four sessions. Do them in this order on day one:

1. **Fresh install** ([below](#fresh)), once: scan FM with ETM and store the strongest local station on slot 64 and a few more on slots 1 to 10. This gives you a station that carries the clock.
2. **FM** ([below](#fm)): jump to slot 64 and wait for RDS to set date and time (no RDS where you live: [set the clock by hand](#fm-fix)). Optionally scan FM to see conditions.
3. **AM** ([below](#am)): jump to the built-in station directory in band ALL and run an ETM scan of the shortwave broadcast bands.
4. **SSB** ([below](#ssb)): same start, then switch the mode to USB and run ETM, which loads fixed SSB frequencies instead of scanning.

From day two on you start with session 2 and skip session 1. The last section, [From a scan to a station you keep](#keep), shows how a scan hit becomes a permanent entry.

![Four rows of boxes and arrows, one per session, with menu numbers: fresh install (22 ETM, turn to the strongest, 17 Store on slot 64, 17 Store on slots 1 to 10), FM (click twice for TUNE M01, turn left for TUNE M64, wait for the full minute, optional ETM), AM (21 Station, green line, 22 ETM at Step 5, turn through the hits) and SSB (TUNE and M64, 21 Station, 03 Mode USB, 22 ETM with DWD 146.220 first)](./img/everyday-first-evening.svg)

_Each session is a short chain of menu items. Menu numbers are those of the [menu table](./controls.md#menu). Illustration._

The devlog also lists topics for sessions with unusual conditions: FM over-reach (tropospheric or sporadic-E conditions), shortwave reception of rare stations, SSB reception of rare stations, and decoders in use. Only the headings exist in the snapshot; there is no content for them yet.

## Firmware freshly installed: no stored stations {#fresh}

**Goal:** keep the strong local FM stations in permanent memory, so that later sessions can get the time from RDS quickly (RDS is the data the station sends along with the audio, including the clock). After the upload the radio starts in **FM**, in **Tune** mode, **Freq**, so you can turn across the band at once.

1. Open the menu (click) and choose **22 ETM**. Easy Tuning Mode scans the whole band fast for audible stations and keeps them temporarily in the ETM list ([what that is](./concepts.md#etm)). On FM this takes about 30 seconds. To catch only very strong stations, shorten the antenna. During the scan yellow markers appear on the scale.
2. After the run the firmware is in ETM tune mode: the knob steps through the stations found (the display shows `TUNE Enn`, for example `TUNE E05`). The intensity of the yellow marker shows strong and weak stations.
3. Turn to the strongest station. In the menu choose **17 Store**, turn to slot **64** and click. The slot is quickly reachable and serves as the RDS time source in later sessions. The click writes it permanently. Slot 64 or any other slot you pick may already hold a memory; what Store does to an occupied slot is not documented ([check it on your radio](./check-on-your-radio.md#check-store)), so export `memo.txt` first if you have memories to protect ([how](./concepts.md#try)).
4. Repeat for other strong local stations on slots **1 to 10**.

The radio is now ready for everyday sessions. See [Scanning](./scanning.md) for ETM and [Controls](./controls.md) for Store and the menu.

### If it does not work {#fresh-fix}

- **The scan finds few or no stations.** You may have shortened the antenna on purpose: the devlog does this to keep only very strong stations. Pull it out fully for a normal scan and see [Signal and noise](./signal.md#antenna).
- **After Store the slot looks empty or unchanged.** The devlog says the click on the chosen slot does the permanent storing. To confirm it, open Recall (menu 18), turn to the slot and leave Recall with a click; the stored frequency should tune. Whether Recall shows empty slots is not documented ([check it on your radio](./check-on-your-radio.md#check-recall)). Storing frequency 9999 frees a slot again.
- **Everything is gone after power-off.** The ETM list is temporary and disappears at power-off. Only slots written with Store last.

## Everyday session with FM {#fm}

**Goal:** set date and time from the strong RDS station on slot 64.

1. After power-on, click to reach the menu. A second click selects the memory mode. The display shows `TUNE M01`, the first entry. (The devlog does not name the menu item the second click lands on; in the SSB session it is TUNE, menu 19, which is what the display text suggests.)
2. Turn left to reach `TUNE M64`, the strong RDS station.
3. Wait at least for the next full minute. Date and time should then appear. If it does not work at once, switch between the other strong stored FM stations until the right time and date appear.
4. Optional: explore FM conditions with an ETM scan (menu **22 ETM**). If an unusual number of stations is stored, you have over-reach conditions and can start a session about them.

### If it does not work {#fm-fix}

- **No time yet.** Wait for the full minute. If the clock still does not set, try another strong stored FM station, as step 3 says.
- **Slot 64 is empty.** Most likely the fresh-install session was not done on this radio (inferred). Repeat [that session](#fresh).
- **There is no RDS station you can receive where you are.** Then no slot can carry the clock. Set it by hand with the NumPad, see [Manual time and date](./controls.md#time-date); the clock decides the time-dependent EiBi lines and the IBP display, so a wrong clock (often by one or two hours) misleads, see [Correct the clock](./files.md#clock).
- **You can set the clock by hand instead.** See [Manual time and date](./controls.md#time-date).

## Everyday session with AM {#am}

**Goal:** see which shortwave broadcasts are audible right now (AM; see [Radio basics](/guide/radio-basics#modes) for modes). Shortwave conditions change much more often than FM, so the next step is an ETM scan of all broadcast bands.

1. Choose menu **21 Station**. Click to land in the built-in station directory at **SWRadioGold on 6160 kHz**, in the 49 m broadcast band, in SW band **ALL**. The mode is then automatically **AM**. A green line shows at the bottom of the screen: it marks a broadcast range.
2. Set **Step 5** (menu 02, **Step**). The devlog recommends it for this scan.
3. Start an ETM scan via menu **22**. Because the start frequency (6160 kHz) is in the "green area", it scans only the **broadcast bands**. Click **ETM**: the search begins in the 120 m band at 2300 kHz and ends after a short time in the 11 m broadcast band at 26100 kHz (about 40 seconds at Step 5).
4. Turn the knob to step through the stations found. ETM only separates by band type within **ALL**.

Expected activity, from the author's experience: in the morning there are usually a few stations in the higher shortwave bands. The devlog says "above 10 kHz", which is presumably a slip for 10 MHz. Later it gets quieter there, and in the early evening reception at 49 m (around 6000 kHz) and below is usually possible. A few stations transmit around 3955 kHz.

To leave the fast ETM and search by hand, press menu **19 TUNE** several times until **TUNE FREQ** appears (Fast Tune mode), then examine the range manually. The devlog does not give the order of the states, so keep pressing until `FREQ` shows ([check it on your radio](./check-on-your-radio.md#check-cycle)).

**Mediumwave.** In the dark, or by day with a large mediumwave antenna (such as a Tecsun loop), scan or search manually. Menu **10 BAND** gives **MW2** (see [Bands and presets](./bands.md)), with 9 kHz spacing, valid in Europe and many other countries. An ETM scan (menu 22) examines the whole MW2 band and stores the finds temporarily.

### If it does not work {#am-fix}

- **ETM finds nothing on shortwave by day.** Wrong time of day: the higher bands are mostly empty after the morning and the lower ones open in the evening. Check the [Planner](/tools/planner) for what is likely at this hour, and see [Signal and noise](./signal.md) for how to read what the radio shows.
- **The scan covers the wrong ranges.** In band ALL the start frequency decides. The devlog describes the case of a start inside a broadcast band, which scans broadcast bands only, and does not describe other starts in ALL. Press Station first, as in step 1, so the start is 6160 kHz.
- **The knob changes the frequency instead of stepping through hits.** TUNE is not in ETM state. Press TUNE until `Enn` shows; the `Enn` state exists only after a scan has run ([TUNE states](./controls.md#tune)).
- **Noise everywhere.** Move away from chargers and screens, see [Signal and noise](./signal.md#short).

## Everyday session with SSB {#ssb}

**Goal:** reach the fixed SSB frequencies (time signals, weather data, FT8) in upper sideband, with the DWD longwave station first. SSB set-up differs between hardware units, and some units show strong deviations. The author's V3 hardware turned out to behave mostly constantly, so this description is for V3. Nothing has been confirmed on a V4. The following order proved fairly reliable after power-on:

1. Switch on.
2. Click to open the menu.
3. Choose **TUNE** with a click.
4. Turn left to **M64** (the stored FM local station for date and time). The display shows `TUNE M64`.
5. Menu **21 Stations**: click to switch to the ALL range (SWRadioGold).
6. Menu **03 Mode**: click **USB** (SSB is loaded).
7. Menu **22 ETM**: click to activate the fixed frequencies. On USB and LSB, ETM does not scan; it loads fixed frequencies ([ETM-SSB](./scanning.md#etm)).

The first frequency is then **Pinneberg (DWD) on longwave 146.220 kHz** in USB, audible depending on conditions. On the author's unit all frequencies usually sit so that the 1 kHz tone decodes immediately. Turning right gives more DWD frequencies, which let you judge propagation by ear. More SSB stations follow, usually several audible. Last come several FT8 frequencies, spread over the band, of radio amateurs, normally active 24/7. For decoding DWD see [Decoders](./decoders.md).

### If it does not work {#ssb-fix}

- **Nothing audible on 146.220 kHz.** The devlog says it is audible "depending on conditions". It also notes that a long antenna needs all nearby noise sources removed. Turn right to the next DWD frequency and compare.
- **The tone does not decode.** Units differ: the author says the frequencies sit right on his unit, not that they do on every unit. Fine adjustment is possible with the BFO (menu 04), see [SSB tuning](./controls.md#ssb-tuning).
- **You are on FM or AM, not USB.** ETM on those modes scans instead of loading fixed frequencies. Check the mode with menu 03.

## From a scan to a station you keep {#keep}

A scan hit is temporary. This is how the sessions above lead to something permanent:

1. **Find it.** ETM gives a list of hits (`Enn`). Turn through them.
2. **Check with your ear and the numbers.** Does it sound clean? Look at the two numbers after SIGNAL: the second one (SNR) says how far the station stands above the noise ([the numbers](./signal.md#numbers)).
3. **Look up who it is.** On AM, the radio shows the station name from its directory when it has one for that frequency, and an EiBi line when `eibi.txt` is on the drive ([EiBi on the radio](./concepts.md#eibi)). Otherwise use the [Planner](/tools/planner) for the time and frequency.
4. **Store it.** Menu **17 Store**, turn to a free slot, click. Take care with a slot that is already used: what Store does to an occupied slot is not documented ([check it on your radio](./check-on-your-radio.md#check-store)), and there is no documented way to list free slots, so export `memo.txt` first if you have memories to protect. The hit is now a memory ([memories](./concepts.md#memories)). On FM the name comes from RDS, not from a list.
5. **Optionally label it.** Labels live in the station directory, not in memories ([stations](./concepts.md#stations)). Export it (Backlight 52 + Freeze), edit `stations.txt` on your computer, add `kHz,Label` lines in ascending order and save it as `user.txt` on the drive. It then replaces the whole built-in directory at the next normal start. See [Quick start](./quick-start.md#export) and [user.txt](./files.md#user-txt).

## Sources {#sources}

- Devlog of the firmware author, section [#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag), the source of all four sessions. Menu numbers follow the [menu table](./controls.md#menu).
- Other pages: [Concepts](./concepts.md), [Scanning](./scanning.md#etm), [Controls](./controls.md#tune), [Signal and noise](./signal.md#numbers), [Files](./files.md#clock).
