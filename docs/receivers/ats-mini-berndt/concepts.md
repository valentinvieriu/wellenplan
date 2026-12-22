# The knob, the screen and the four lists

## Why did the knob change stations? {#short}

A moment ago the knob moved the dial in small steps. You ran a scan and now it jumps straight from one station to the next. Look at **TUNE** in the top left corner. It tells you exactly what the next turn will do.

## Click, turn or hold {#knob}

- **Click** to open the menu. Turn to highlight an item, then click to select it. For a setting, turn to the value and click to confirm. If one click switches bands, you’re in Classic mode. Double-click for the menu and choose **16 Classic/Info** to change back.
- **Turn** on the listening screen to do what TUNE says.
- **Hold** on that screen for a shortcut. Release when the one you want appears. Holding while a menu item is selected can do something different.

![Holding the knob on the listening screen reaches Volume at 0.5 s, TuneLock at 1.5 s, Fast Tune at 2.5 s and Freeze at 3.5 s.](./img/controls-knob-hold.svg)

_To adjust volume, release at the first stop. If you hold for another second you may lock tuning instead. [Other hold functions](./controls.md#long-press)._

## Read TUNE before turning {#tune}

![One slow step at 6160 with Step 5 moves to 6165 kHz. In the two list modes a turn moves from hit 05 to 06 or from memory 05 to 06.](./img/knob-one-turn.svg)

_E and M count entries. The same number can point to two entirely different stations. This example assumes adjacent entries are filled._

| On the display | What a turn does                                                           |
| -------------- | -------------------------------------------------------------------------- |
| `TUNE FREQ`    | Moves the dial. Turn slowly for one step at a time.                        |
| `TUNE M05`     | Leaves memory 05 for another stored tuning.                                |
| `TUNE E05`     | Leaves scan result 05 for another temporary entry.                         |
| `TUNE SEEK`    | Starts [a search](./controls.md#seek) in the direction you turn. Optional. |
| `TUNE LOCK`    | Leaves the frequency alone. You can still open the menu.                   |

::: tip Return to the dial
Click, turn to **19 TUNE** and click. Read the top left again. Repeat until you see `TUNE FREQ`. The available choices depend on whether you’ve scanned and enabled Seek. Follow the display instead of counting clicks.
:::

To jump straight to a known frequency, **hold** the highlighted **19 TUNE** item for just over 0.35 seconds. The [NumPad](./controls.md#numpad) opens. Choose a band that includes the number first.

## Read the AM display {#display}

![Simplified AM display. TUNE E14 is at top left, ALL and 6160 are in the centre and SIGNAL reads 49/12 at right. A red pointer crosses the green broadcast band at 6.160 MHz.](./img/concepts-screen.svg)

_An example based on Berndt’s Info screens. **6160 kHz** on the dial and **6.160 MHz** on the scale are the same frequency. The smaller number **14** tells you where you are in a list._

- **Top left.** `E14` is the fourteenth scan entry. The [plot underneath](./signal.md#plotter) shows how the signal changed over the last minute.
- **Centre.** The wide band is ALL and the mode is AM. `SWRadioGold` is a directory label. The optional yellow line below it comes from [the schedule](#eibi). Check the clock before trusting it.
- **Right.** In `49/12`, 49 is strength and 12 is the signal-to-noise ratio in dB. The [arrows](./controls.md#afc) help centre the station. Some displays also show [small strength bars](./signal.md#bars).
- **Bottom.** The red pointer marks the dial position. Yellow marks can identify directory entries on AM. The green line means you’re in a broadcast band, which matters when [starting a scan in ALL](./scanning.md#etm-am).

On FM the station can transmit its own name, time and scrolling text. [Compare a real FM screen](./controls.md#reading-the-screen).

## The four lists {#lists}

### Which one do I need? {#which}

![Store saves a tuning to memories, an ETM scan fills the temporary list, the directory supplies AM labels and the EiBi file supplies schedule information.](./img/concepts-lists.svg)

_Follow the Store arrow. If slot 06 is free, you could save the station playing at E14 there. Tomorrow you can return to M06 even if a new scan gives you different results._

### Memories {#memories}

**“I want to hear this again tomorrow.”** Use **17 Store** for a free slot, then **18 Recall** to get it back. There are 64 permanent slots. A [memory record](./files.md#record-fields) keeps frequency, band, mode and BFO (sideband fine adjustment). The station name can change even when you recall exactly the same tuning.

### ETM results {#etm}

**“What can I hear from here?”** Choose **22 ETM** (Easy Tuning Mode) on FM or AM. Turn through the hits. They disappear at power-off or reset. [Save a favourite or export the scan](./everyday-use.md#keep) before then. Standard ETM in USB or LSB loads a fixed set of frequencies, so an entry there says nothing about current reception.

### Station directory {#stations}

**“What’s the name beside this frequency?”** On AM the built-in directory supplies labels. You can [replace it with your own](./memories-and-stations.md#user-howto). A label can outlast the station or describe a different time of day. FM names come from RDS.

### EiBi schedule {#eibi}

**“Who’s scheduled right now?”** With [`eibi.txt` installed](./files.md#eibi), pause after tuning. The radio looks up the frequency automatically. With a synchronised clock it considers broadcast times. Without one it shows the first entry. Even with the correct time, multiple stations may share the channel. Listen for an announcement.

### Recall or TUNE MEM? {#recall-vs-mem}

**18 Recall** tunes each memory as you turn. Click to leave it so signal, time and battery readings refresh. To stay on the normal display while browsing, select **19 TUNE** until `M` and a slot number appear.

### Station or TUNE? {#station-vs-tune}

**21 Station** jumps to a directory frequency in ALL, in AM. **19 TUNE** changes the job of the knob. To return to a particular USB or LSB signal with its tuning correction, use a memory.

## How can 6160 be in both SW2 and 49 m? {#bands}

![A frequency axis with preset SW2 from 5500 to 6500 kHz, the narrower 49 m broadcast band from 5900 to 6200, and the section visible on screen around 6160.](./img/concepts-bands.svg)

_The blue brackets are tuning limits. The green strip shows where broadcasters operate. The yellow window moves as you tune. At 6160 kHz you can’t see the start of 49 m. Turn down towards 5900 to bring it into view._

**10 BAND** sets the limits of the dial and keypad. Choose **SW2** for the whole 49 m band, **SW3** for 41 m or **SW4** for 31 m. The wide preset **ALL** (sometimes **SW**) reaches 145–30000 kHz, including gaps between [narrower presets](./bands.md#coverage). The AM scale still shows only about 400 kHz at a time.

## When brightness changes a scan {#numbers}

**12 Backlight** also selects extra functions. The trigger matters.

| Backlight | While listening                 | After another action                                     |
| --------- | ------------------------------- | -------------------------------------------------------- |
| 40        | Ordinary display                | **22 ETM** runs the standard search or loads SSB presets |
| 32        | Brightness 32                   | **22 ETM** draws a waterfall                             |
| 50        | Signal plotter with decoder off | Holding to **Freeze** takes a screenshot                 |
| 51        | Brightness 51                   | Holding to **Freeze** can overwrite `memo.txt`           |

::: warning Before holding for Freeze
For exports 51–54, **07 SoftMute → 0** shows an existing file. **1** writes a new copy, replacing the old one. Restore both settings when you finish. [See the full Backlight table](./controls.md#backlight).
:::

## Try it without saving anything {#try}

On FM, run **22 ETM** at Backlight 40. Turn one station forward and note the `E` number. Switch to `TUNE FREQ` and turn one slow step. Watch the frequency change. Now you can [save a favourite or try shortwave](./everyday-use.md).

### If your radio behaves differently {#gaps}

[Check the TUNE order, keypad and memory behaviour](./check-on-your-radio.md#g-lists) on your build. In particular, don’t assume the radio will warn before replacing a stored station.

## Sources {#sources}

[Berndt’s menu](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#menu), [knob shortcuts](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [TUNE](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune), [ETM](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etm) and [listening examples](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#alltag). The [band limits](./bands.md#method) come from the firmware images.
