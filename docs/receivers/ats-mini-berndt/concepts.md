# How the radio is organised

Read this page once, before the reference pages. It gives the mental model of Berndt's firmware: one knob, one display, four separate lists, and one menu item (TUNE) that decides what the knob does. The reference pages then fill in the detail. Everything here comes from the author's [devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), which describes his build and is not a manual. Where it is silent, this page says "not documented" and does not guess. Nothing has been measured on a V4.

## In short {#short}

The radio keeps **four separate lists**: [memories](#memories) (yours, permanent), the [ETM list](#etm) (scan hits, temporary), the [station directory](#stations) (labels for AM frequencies) and the [EiBi schedule](#eibi) (a file on the drive). Store is the one documented way to copy something from one list to another: it copies the current frequency, including an ETM hit, into a memory. **TUNE** (menu 19) decides what turning the knob does: change the frequency, walk the memories, or walk the ETM hits. A click opens the menu and four hold lengths give quick functions, so [one knob does everything](#knob). BAND is a [tuning range of this radio](#bands), not a broadcast band, and the preset ALL covers 145 to 30000 kHz, everything the radio can tune. Backlight and SoftMute are [numbers that also select functions](#numbers), so set them back after use.

## One knob does everything {#knob}

![Two boxes: a click opens the menu, turning does what TUNE says. Below, a time axis from 0 to 3.5 seconds of holding the button with marks at 0.5 s (volume), 1.5 s (TuneLock), 2.5 s (Fast Tune on or off) and 3.5 s (Freeze, which runs the Backlight action).](./img/concepts-knob.svg)

_The overview: click, turn and the four hold lengths in one picture. Where a hold does something else, [Controls](./controls.md#long-press) has the exceptions. Illustration._

To reach a numbered menu item, click to open the menu, turn the knob to the item and click again. This is the default **Info** mode (menu 16). In Classic mode a single click switches the band and a double click opens the menu. The hold lengths are approximate ([devlog #longpress](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress); [measure them on your radio](./check-on-your-radio.md#check-hold)).

- **0.5 s** opens the volume setting without the menu.
- **1.5 s** is TuneLock: the knob stops tuning, the menu still works. The TUNE section of the devlog says "slightly more than one second" for the same lock, so treat 1.5 s as approximate.
- **2.5 s** switches Fast Tune on or off.
- **3.5 s** shows Freeze and runs whatever action the [Backlight number](#numbers) selects: a screenshot, a file export, a display setting.

Inside NumPad, decoders and waterfalls a long press does something else; see [Controls](./controls.md#long-press).

## What the screen shows {#display}

![A simplified sketch of the Info screen in AM with thirteen numbered parts: status window with TUNE E14 and VOL 58, signal plotter, band ALL, frequency 15520, station label, EiBi line, clock and battery, mode box AM, SIGNAL 49/12 with bar, AFC row, S-meter staircase, scale with yellow marks and a red pointer, and a green line along the bottom edge.](./img/concepts-screen.svg)

_Sketch of the Info screen, drawn after the author's screenshots. It combines elements from several of them. Illustration, not a screenshot._

Real screenshots are on [Controls](./controls.md) (FM), [Files and formats](./files.md#station-list) (`TUNE E14` with a label) and [Files and formats](./files.md#eibi-behaviour) (the EiBi line). Four things to read first:

- **Status window, top left.** `TUNE` and the state (`FREQ`, `M05`, `E05`) above the volume. It is the quickest way to see what the knob will do.
- **Name line.** On FM the RDS name. On AM the label from the [station directory](#stations), at the usual place ([devlog #station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station)). Below it, with `eibi.txt` on the drive, the [EiBi](#eibi) match.
- **SIGNAL numbers and plotter.** RSSI and SNR, and a minute of history; see [Signal and noise](./signal.md#numbers). The wide bar, the arrows and the staircase of small bars below the numbers are explained in [The bars under the numbers](./signal.md#bars).
- **Scale.** Yellow rectangles mark entries of the station directory, the red pointer is the tuned frequency, and in AM a green line along the bottom edge means a broadcast band ([devlog #band](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#band)).

## The four lists {#lists}

The easiest mistake is to treat these as one. They differ in what an entry is, how long it lives and how you reach it.

![Four boxes side by side: Memories, ETM list, Station directory, EiBi schedule. Above each, what fills it: Store, an ETM scan, the firmware, a file you copy. An arrow labelled Store runs from the ETM list to Memories. Below each, the files on the USB drive: memo.txt out and mem.txt in, etm.txt out, stations.txt out and user.txt in, eibi.txt and README.txt in.](./img/concepts-lists.svg)

_The four lists, what fills each and the files that belong to them. Only Store copies between lists, as far as the devlog says. Illustration._

| List                  | One entry is                                                          | Lives                                              | You reach it with                                      | Files                                                   |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| **Memories**          | Frequency, band, mode, BFO. No name.                                  | Permanent, 64 slots                                | Store (17), Recall (18), TUNE MEM (`Mnn`)              | Export `memo.txt` (Backlight 51), import `mem.txt`      |
| **ETM list**          | One scan hit: frequency, strength; on FM RDS code and name if decoded | Temporary, until power-off or reset                | ETM (22), then TUNE ETM (`Enn`)                        | Export `etm.txt` (Backlight 53), no import              |
| **Station directory** | `kHz,Label`, AM only                                                  | Built into the firmware, or replaced by `user.txt` | Yellow marks, the label on the name line, Station (21) | Export `stations.txt` (Backlight 52), import `user.txt` |
| **EiBi schedule**     | A schedule line: frequency, UTC time, station, language               | A file on the drive, until you replace it          | Automatic lookup after you tune                        | `eibi.txt` and `README.txt` copied to the drive         |

On FM, station names come from RDS, not from any of these lists. Exports need a nonzero SoftMute ([Quick start](./quick-start.md#export)).

### Memories {#memories}

- **Entry:** a tuning state: frequency, band, mode (FM, AM, USB or LSB) and BFO, the fine-tuning offset that SSB needs (see [Radio basics](/guide/radio-basics#modes)) ([format](./files.md#mem-txt)). It has no name field.
- **Lives:** permanently, in the EEPROM area (memory inside the radio that keeps its content without power), and survives power-off. Storing the frequency 9999 frees a slot ([devlog #store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store)). A `mem.txt` on the drive overwrites the slots it lists at every start.
- **Reach:** Store writes the current frequency to the slot you turn to and click. Recall (18) and [TUNE MEM](#tune) walk the slots and tune each at once. To find a free slot, export `memo.txt` and read it ([how](./quick-start.md#export)); whether Recall shows empty slots is not documented ([check it on your radio](./check-on-your-radio.md#check-recall)).
- **For:** stations you want back tomorrow, in any mode. The author keeps his strongest local RDS station on slot 64 as a clock source.
- **Typical mistake:** leaving `mem.txt` on the drive after an import, so it overwrites changes made on the radio at the next start. What Store does to an occupied slot is not documented ([check it on your radio](./check-on-your-radio.md#check-store)).

### ETM list {#etm}

- **Entry:** one hit of the last ETM scan, in ascending frequency order. The export holds frequency, a strength and quality value and, on FM, the RDS code and name ([devlog #etm](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [#sporadic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic)).
- **Lives:** in volatile memory ([devlog #etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam)), and the devlog states that the data are lost when the radio is switched off or reset ([#sporadic](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#sporadic)). That a new scan replaces the old list is inferred; the devlog does not say ([check it on your radio](./check-on-your-radio.md#check-etm)).
- **Reach:** after the scan the radio is in TUNE ETM, and the knob steps through the hits (`E05`).
- **For:** a quick picture of what is on the air now, at this place, with this antenna. Storing a hit in a memory keeps it.
- **Typical mistake:** expecting a hit to be there tomorrow. Also, in USB and LSB ETM does not scan: it loads fixed frequencies (RTTY, WeFax, time signals, FT8).

### Station directory {#stations}

- **Entry:** a label for an AM frequency: `kHz,Label`. No mode, time or BFO.
- **Lives:** compiled into the firmware as the author's personal log of western European band scans, or replaced as a whole by your `user.txt`. Delete `user.txt` and restart to get the built-in list back ([devlog #station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station)).
- **Reach:** yellow marks on the scale, the label when you tune there, and the Station menu (21), which tunes the chosen entry in band ALL, mode AM.
- **For:** a name next to the frequency on shortwave and mediumwave.
- **Typical mistake:** expecting a label to remember USB. Station tunes AM whatever the label says; use a memory for SSB. Also, FM frequencies do not belong in `user.txt`: they collide with shortwave kHz values ([details](./files.md#station-list)).

### EiBi schedule {#eibi}

- **Entry:** a line of the public [EiBi](http://www.eibispace.de/) schedule (about 10,000 lines). `README.txt` adds transmitter sites.
- **Lives:** as a file on the drive. It must be there when the radio starts ([devlog #eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi)).
- **Reach:** you do not browse it. After you tune a frequency and wait a moment, the radio searches the file and shows the match under the station name. The devlog describes only this lookup.
- **For:** who is broadcasting on this frequency at this hour.
- **Typical mistake:** trusting the match without a synchronised clock. Without RDS or hand-set time the radio shows the first entry for the frequency, whatever the hour, and it does not filter by target region. See [EiBi behaviour](./files.md#eibi-behaviour).

### Which list do I want? {#which}

| I want to...                               | Use                                                 |
| ------------------------------------------ | --------------------------------------------------- |
| come back to this station tomorrow         | a memory: Store                                     |
| see what is on the air now                 | an ETM scan                                         |
| keep one result of that scan               | Store the hit, or export `etm.txt` before power-off |
| see a name next to an AM frequency         | the station directory (`user.txt` for your own)     |
| jump to a named AM station                 | the Station menu                                    |
| know who is broadcasting here at this hour | the EiBi schedule, with the clock set               |

## TUNE decides what the knob does {#tune}

![Three TUNE states in a row, FREQ, Mnn and Enn, with a solid click arrow from FREQ to Mnn, a dashed click arrow from Mnn to Enn and a dashed return path from Enn back to FREQ. Below: LOCK, reached by holding the knob 1.5 s or left through the TUNE menu item; ETM scan ends leading to Enn; a NumPad box opened by a long press on the TUNE item; a dashed TUNE SEEK box, optional.](./img/concepts-tune.svg)

_The TUNE states and the documented ways between them. Dashed means the devlog does not give the order. Illustration._

| State | Status window | Appears                                      | Turning the knob                                |
| ----- | ------------- | -------------------------------------------- | ----------------------------------------------- |
| FREQ  | `TUNE FREQ`   | Basic state, the start after a fresh install | Changes the frequency                           |
| MEM   | `TUNE M05`    | Chosen in menu TUNE                          | Tunes the next memory slot at once              |
| ETM   | `TUNE E05`    | Only after an ETM scan has run               | Tunes the next scan hit                         |
| SEEK  | `TUNE SEEK`   | Only if switched on (Backlight 63 + Freeze)  | The direction of turning starts a seek that way |
| LOCK  | `TUNE LOCK`   | Knob held 1.5 s, or chosen in menu TUNE      | Nothing. The menu still works                   |

Source: [devlog #tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [#tuneseek](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tuneseek). Full table: [Controls](./controls.md#tune).

**Moving between states.** Click to open the menu, choose TUNE and click. In the author's FM session, one click after power-on opens the menu and a second click gives `TUNE M01`; turning left from there reaches `M64` ([devlog #alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)). After an ETM scan the radio enters TUNE ETM by itself. The devlog describes the ETM state as the "third" method after FREQ and MEM, and says SEEK adds one more state when enabled, but it does **not** state the order in which repeated clicks cycle ([check it on your radio](./check-on-your-radio.md#check-cycle)). Click, read the status window, and repeat.

**Back to plain tuning.** From ETM, "press TUNE several times until `TUNE FREQ` appears" (devlog, #alltag). From LOCK, open menu TUNE and choose another state ([devlog #lock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#lock)). If the knob suddenly does not tune, look for `LOCK`.

**NumPad.** Hold the click on the TUNE item a bit over 350 ms. Turn to a key, click to type it, use the Enter key at the bottom right. The entry is applied only if it lies in the current band; otherwise the pad closes without a change. The decimal point works on FM only, and a long press deletes the last character ([Controls](./controls.md#numpad)). Which TUNE state is active afterwards is not documented ([check it on your radio](./check-on-your-radio.md#check-numpad)).

### Recall versus TUNE MEM {#recall-vs-mem}

|                        | Recall (menu 18)                                 | TUNE MEM                                                    |
| ---------------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| How you get there      | Menu item                                        | Menu TUNE, click until `Mnn` shows                          |
| Turning                | Shows each stored frequency and tunes it at once | Same walk, "as with Recall", without going through the menu |
| Leaving                | Must be left with a click (since March 2026)     | You stay on the normal display and change the TUNE state    |
| Signal, clock, battery | Not refreshed while Recall is open               | No such limit is documented                                 |
| On FM                  | Not documented                                   | The amplifier is switched off briefly to avoid a click      |

Whether Recall shows empty slots is not documented ([check it on your radio](./check-on-your-radio.md#check-recall)). **To get a stored station back tomorrow, Recall is the simpler way:** click, choose 18 Recall, turn to the slot and click. TUNE MEM needs the click order of the TUNE states, which is not documented.

### Station menu versus TUNE {#station-vs-tune}

The Station menu (21) is a one-off jump: it tunes one directory entry in band ALL and mode AM. TUNE does not jump anywhere; it chooses what the knob walks: the frequency itself (FREQ), the memories (MEM) or the ETM hits (ETM). There is no TUNE state for the station directory. Whether Station changes the TUNE state is not documented ([check it on your radio](./check-on-your-radio.md#check-station)).

## BAND presets, metre bands and the scale {#bands}

![A stretch of the dial from 5500 to 7500 kHz. At the top an arrow for ALL, 145 to 30000 kHz. Below, blue brackets for presets SW2 (5500 to 6500), 40M (6500 to 7300) and SW3 (from 7200). Green blocks for the 49 m band (5900 to 6200) and the 41 m band (7200 to 7450). A yellow bar marks a 400 kHz screen window around 6160 kHz.](./img/concepts-bands.svg)

_Three different things that all describe a range of frequencies. Illustration._

- A **BAND preset** (menu 10, 20 of them) is a tuning range of this radio: SW2 is 5500 to 6500 kHz. [Bands and presets](./bands.md#presets) lists all of them.
- A **metre band** such as 49 m (5900 to 6200 kHz) is an international convention, not a setting of the radio. See [Radio basics](/guide/radio-basics#bands). The 49 m band lies inside SW2. The 41 m band lies inside SW3 and partly inside 40M. The 15 m broadcast band and most of the 11 m band (up to 26000 kHz) lie in no narrow preset, so they can only be reached through ALL ([which band is in which preset](./bands.md#broadcast)).
- The **scale** on screen is a window of about 400 kHz around the tuned frequency in AM ([devlog #etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl)).

**ALL is the easy default.** It covers 145 to 30000 kHz, so any frequency can be tuned and typed on the NumPad without switching bands, and the Station menu puts you there anyway. A memory stored in ALL accepts any frequency ([band codes](./files.md#band-codes)). **A narrow preset buys a smaller scan.** In any preset except ALL, ETM scans the whole preset. In ALL it scans broadcast bands only when you start in a broadcast band (the green line), which takes about 40 s at Step 5; other ranges and steps give other times ([devlog #etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam)). So a scan in SW2 covers 5500 to 6500 kHz including whatever else lies there, and a scan in ALL started in a broadcast band skips the non-broadcast parts.

## Two numbers that select functions {#numbers}

Backlight (menu 12) and SoftMute (menu 07) are ordinary settings that the firmware also uses as function switches. The Backlight number selects what the Freeze long press, or a menu item, does; SoftMute then acts as a parameter. Examples:

| Setting                              | Does                                                       |
| ------------------------------------ | ---------------------------------------------------------- |
| Backlight 90                         | Brightness 90 and the signal plotter, with the decoder off |
| Backlight 30, then ETM (AM)          | Repeats the ETM scan until a station is found              |
| Backlight 51, then Freeze            | Writes (or shows) the memory list `memo.txt`               |
| SoftMute 0, Backlight 51 to 55       | Freeze shows the file instead of writing it                |
| SoftMute value, AutoMute SNR or RSSI | Becomes the threshold                                      |
| SoftMute 3, 4 or 5                   | Selects a tinySA link mode                                 |

Details: [Backlight](./controls.md#backlight) and [SoftMute](./controls.md#softmute).

::: warning Set them back
A Backlight number is not a standalone command: 50 shows the plotter while listening and saves a screenshot on Freeze. Leave Backlight 51 selected and a later Freeze rewrites `memo.txt`. SoftMute 0 makes exports display and a nonzero value makes them write. Return both to your listening values after use.
:::

## Five things to try in your first ten minutes {#try}

All steps are from the devlog's everyday sessions ([#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag)). Frequencies are the author's.

1. **Tune by hand (TUNE FREQ).** Read the status window: it should say `TUNE FREQ`. Turn the knob and the frequency changes. Turn quickly and the readout jumps in yellow (Fast Tune, [devlog #fasttune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#fasttune)).
2. **Scan with ETM and walk the hits (ETM list).** Click, choose menu 22 ETM, click. On FM it takes about 30 s. The status window then reads `TUNE Enn`. Turn the knob to step through the hits; brighter yellow marks are stronger.
3. **Store one hit, find it again (memories).** First find a free slot. The radio has no documented way to show free slots, so export `memo.txt` (Backlight 51 + Freeze with SoftMute not 0) and read the file; slots not listed are free ([how](./quick-start.md#export)). Then, on a hit, click, choose 17 Store, turn to that free slot and click. The author uses slot 64 for the strongest local station. To get it back, click, choose 18 Recall, turn to your slot and click to leave. The alternative is TUNE MEM: click, choose TUNE and click until the window shows `TUNE Mnn`, then turn to your slot; the click order is not documented, so read the window after each click. Store on an occupied slot is not documented ([check](./check-on-your-radio.md#check-store)).
4. **Look up a named station (station directory).** Choose menu 21 Station and click. In the author's session this lands on SWRadioGold, 6160 kHz, band ALL, mode AM, with the green line at the bottom of the screen.
5. **Jump with the NumPad (TUNE).** Click, choose TUNE and hold the click a little over 0.35 s. Turn to a digit, click, and so on; for example `6100` (AM is in kHz on the display; the devlog gives no AM example). Choose Enter at the bottom right. Because you are in ALL, any value from 145 to 30000 is accepted.

Afterwards, power the radio off and on. The memory is still there; the ETM list is not, so the `Enn` state is not offered until you scan again.

## What the devlog does not say {#gaps}

Each open point has a check you can run on your own radio: [Check it on your radio](./check-on-your-radio.md).

- The order in which repeated clicks cycle the TUNE states ([check](./check-on-your-radio.md#check-cycle)).
- What Store does to an occupied slot ([check](./check-on-your-radio.md#check-store)), and whether Recall shows empty slots ([check](./check-on-your-radio.md#check-recall)).
- Whether a new ETM scan replaces the old list (inferred, [check](./check-on-your-radio.md#check-etm)) and which TUNE state follows the NumPad ([check](./check-on-your-radio.md#check-numpad)).
- Whether the Station menu changes the TUNE state ([check](./check-on-your-radio.md#check-station)).

## Sources {#sources}

Devlog sections ([devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html)): [#menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu), [#store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [#recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [#tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [#tunepad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tunepad), [#numpad](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#numpad), [#station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station), [#etm](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm), [#etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam), [#etl](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etl), [#etlmem](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etlmem), [#longpress](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [#lock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#lock), [#band](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#band), [#eibi](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#eibi), [#backlight](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#backlight), [#softmute](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#softmute), [#alltag](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag).

Pages here: [Controls](./controls.md), [Scanning](./scanning.md), [Files and formats](./files.md), [Bands and presets](./bands.md), [Everyday sessions](./everyday-use.md), [Quick start](./quick-start.md). The band limits come from the firmware image, not from the author.
