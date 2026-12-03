# Check it on your radio

The receiver pages are written from the firmware author's devlog and from tables read out of the firmware image. Nothing on them was measured on your radio, so many sentences say "not documented", "inferred" or "unknown". This page turns the ones you can settle with the radio in your hands into one checklist.

## In short {#short}

Fourteen checks, in the order that suits the state of the radio: off, just switched on, scanning and walking lists, listening on AM, and last the checks that write to the radio. Allow about twenty minutes, plus a short trip to the computer at the end. You need a charged radio, a ruler, a stopwatch (a phone will do), and pen and paper or the [record sheet](#record) below. The USB cable and a computer are needed only for the backup and the export steps.

![A strip of five stages in order: radio off, switched on, scanning and lists, listening on AM, writes and the computer. Under each stage the check numbers that belong to it.](./img/check-on-your-radio-order.svg)

_The order of the session. Illustration._

::: tip Radio Control
On a local copy of this site, [Radio Control](/radio-control/using) can read several of these for you over USB: the firmware build and the status line (check 3), the memories (checks 9 and 13), the settings and a file listing of the drive, and a screenshot (check 14). It saves the copying in the back-up step too.
:::

## Before you start {#before}

1. **Back up.** Export `memo.txt` (and `settings.txt`) as in [Quick start: export](./quick-start.md#export): SoftMute at a nonzero value, Backlight 51 (then 54), hold the knob until Freeze appears. Copy the files and the rest of the drive to the computer as in [Quick start: back up first](./quick-start.md#backup). Look at the drive listing: if a `mem.txt` is there, it overwrites the slots it lists at every start (see [Files](./files.md#mem-txt)), so memory tests would be undone by a restart.
2. **Note your settings** so you can restore them: Backlight ____, SoftMute ____, volume ____, band ____, mode ____, TUNE state ____.
3. **Know the traps.** Freeze (a 3.5 s hold) runs the action the Backlight number selects, so keep Backlight at a harmless value (for example 90) except where a check says otherwise. Backlight 51 to 54 with a nonzero SoftMute rewrite files. The ETM list disappears at power-off, so do not restart between checks 6 and 10.
4. Restart the radio normally (knob not pressed) and begin.

## Radio off {#g-off}

### 1. Length of the telescopic antenna {#check-length}

- **Do:** extend the antenna fully and measure from the socket to the tip in centimetres. Note the number of sections.
- **Look for:** ____ cm. Compare with 70 cm (Neufeld's) and 76 cm (the author's).
- **Source today:** [Signal and noise](./signal.md#how-whip-works) says the supplied antenna differs between sellers and that yours may be shorter. [Decoders](./decoders.md#rtty-quickstart) quotes the author's 76 cm rod for the first decode and the long-wave advice. Your own length has not been measured.
- **Depends:** [signal.md#how-whip-works](./signal.md#how-whip-works), [decoders.md#rtty-quickstart](./decoders.md#rtty-quickstart).

### 2. Which V4 revision {#check-revision}

- **Do:** gather what is visible from outside: the seller's listing, the order date, any marking on the box. Nothing is documented on the screen or on the case that names the revision. Then do check 12 (the 1 kHz check), which tests whether the audio link exists. It does not separate all three revisions (see the table below).
- **Look for:** (a) the listing or date says V4, V4a (December 2025) or V4b (from January 2026); (b) nothing says. The aluminium case hides the board. The sources tell the three apart only by parts on the board, so **a firm answer needs the case opened, which this page does not recommend.** Treat (a) as a hint only (inferred: sellers may ship old stock under a new date).
- **Source today:** [Signal and noise](./signal.md#hardware) and [Decoders](./decoders.md#hardware) (Neufeld's table): "Which revision your V4 is" is listed as not known.
- **What check 12 can tell** (strictly from Neufeld's picture table: V4 has neither decoding resistor nor capacitor, V4a the resistor only, V4b both; see [Decoders](./decoders.md#hardware)):

| Check 12 result            | Fits                                                                                                          | Does not decide                                      |
| -------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| The backlight reacts       | The audio link works: a V4b, or a modified radio. Whether a V4a with the resistor alone reacts is not stated. | Whether it is a V4a or a V4b if the V4a also reacts. |
| The backlight never reacts | A V4, or a V4a if the resistor alone is not enough (not stated).                                              | V4 versus V4a.                                       |

V4a versus V4b stays open without opening the case, and this page does not recommend that.

- **Depends:** [decoders.md#hardware](./decoders.md#hardware), [signal.md#hardware](./signal.md#hardware).

## Just switched on {#g-on}

### 3. Which firmware build {#check-build}

- **Do:** menu 10 BAND, turn to the last entry (the twentieth), read its name. Do not change the band; leave the menu. Optional, with a computer and the terminal from [Remote control](./remote-control.md#serial): send `?`.
- **Look for:** (a) `SW`, (b) `ALL`, (c) something else. The tables say preset 19 is named `SW` in the November 2026 image and `ALL` in the February 2026 image. For `?`: (a) a version line, (b) no reply, which may mean a build older than October 2026.
- **Source today:** [Bands](./bands.md#method): "Which build a radio runs has to be checked on the radio." [Remote control](./remote-control.md#serial): whether an older build ignores the text commands is not documented.
- **Depends:** [bands.md#method](./bands.md#method), [remote-control.md#serial](./remote-control.md#serial).

### 4. The `-5` after the date {#check-dateline}

- **Do:** find the date on the screen and copy the whole line exactly, including the `-5`. Note the mode (FM or AM), whether the clock came from RDS or was never set, and the time and date shown. If the clock is unset, tune the RDS station on slot 64 or another strong FM station and wait for the next full minute ([Everyday use](./everyday-use.md#fm)). Look again on a second day, and note the colour of the time on a Sunday or public holiday.
- **Look for:** (a) the number is the same on both days; (b) it differs; (c) it appears only in FM, or only with a synchronised clock; (d) it never appears again. Write down the weekday next to each reading.
- **Source today:** not documented. The receiver pages and the devlog mention the date only as set by RDS or by the NumPad, as `01.01.1970` on an unset clock, and say that the time turns red on Sundays and public holidays. Nothing explains a number after the date. Two of the author's screenshots show it: `03.07.2025-5` ([Files and formats](./files.md#station-list)) and `01.01.1970-5` ([Files and formats](./files.md#eibi-distance)). Both dates are Thursdays. Inferred from these two pictures only: the number may be the day of the week, counted from Sunday as 1, so Thursday is 5. Two readings on the same weekday cannot tell that from a fixed number. A reading on any other weekday settles it: on a Tuesday a weekday number would read `-3`.
- **Depends:** [controls.md#time-date](./controls.md#time-date), [files.md#clock](./files.md#clock).

### 5. How long the holds really are {#check-hold}

- **Do:** with the stopwatch, press the knob on the normal display and note when the volume setting appears (about 0.5 s) and when `TUNE LOCK` appears (about 1.5 s). Release before 2.5 s. Repeat three times. Unlock through menu TUNE.
- **Look for:** volume at ____ s; `LOCK` at ____ s. Is the lock nearer 1 s or 1.5 s?
- **Source today:** the devlog's long-press list says about 1.5 s; its TUNE section says "slightly more than one second" ([#longpress](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#longpress), [#lock](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#lock)). The 3.5 s Freeze is deliberately not tested here.
- **Depends:** [controls.md#long-press](./controls.md#long-press), [concepts.md#knob](./concepts.md#knob).

## Scanning and walking the lists {#g-lists}

These checks write nothing permanent. Start in band ALL on FM or AM, with Backlight at a harmless value. Run one ETM scan now (menu 22 ETM, about 30 s in FM). The radio enters TUNE ETM by itself.

### 6. The order of the TUNE states {#check-cycle}

- **Do:** click to open the menu, choose TUNE (19) and click. Read the status window. Click again as often as it takes to come back to where you began. If the menu closes after a click, open it, choose TUNE and click again, and note that this was needed. Do not enable SEEK.
- **Look for:** the sequence, for example `FREQ` then ? then ? then `FREQ`. Is `ETM` in the loop? Does `LOCK` appear?
- **Source today:** not documented. The devlog calls ETM the "third" method after FREQ and MEM and does not state the cycle ([devlog #tune](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#tune)); the ETM state exists only after a scan.
- **Depends:** [concepts.md#tune](./concepts.md#tune), [controls.md#tune](./controls.md#tune), [concepts.md#gaps](./concepts.md#gaps).

### 7. Which TUNE state follows the NumPad {#check-numpad}

- **Do:** from `TUNE FREQ`, click, choose TUNE and hold the click a little over 0.35 s. Enter a frequency inside the current band and choose Enter; read the status window. Then repeat from `TUNE Mnn` or `TUNE Enn`, and once with an invalid value (outside the band). Note the state before and after each time.
- **Look for:** after a valid entry (a) `FREQ` whatever you started from, (b) the state you started from, (c) something else; and the same for the invalid entry.
- **Source today:** not documented ([Controls](./controls.md#numpad): "which TUNE state is active afterwards is not documented").
- **Depends:** [concepts.md#tune](./concepts.md#tune), [controls.md#numpad](./controls.md#numpad).

### 8. Whether Station changes the TUNE state {#check-station}

- **Do:** put the radio in `TUNE FREQ`, open menu 21 Station and choose an entry. Read the status window. Repeat starting from `TUNE Mnn` and from `TUNE Enn`.
- **Look for:** after Station the window says (a) the state you started from, (b) `FREQ`, (c) something else. Band and mode should read ALL and AM.
- **Source today:** not documented ([Concepts](./concepts.md#tune)). That Station tunes in band ALL, mode AM, is documented.
- **Depends:** [concepts.md#tune](./concepts.md#tune), [concepts.md#stations](./concepts.md#stations).

### 9. Whether Recall shows empty slots {#check-recall}

- **Do:** open menu 18 Recall and turn through the slots one by one, left from slot 1 or right to the end. Note which slots are occupied, what an empty slot shows, and what slot 64 holds. On an FM slot, listen for a click when it tunes. Leave Recall with a click.
- **Look for:** (a) empty slots are listed, shown as ____; (b) only occupied slots appear; (c) the list wraps from 1 to 64. Slot 64 holds ____ (empty, or an FM station).
- **Source today:** not documented. The devlog says only that Recall shows each stored frequency, tunes it at once and must be left with a click since March 2026. [Everyday use](./everyday-use.md#fm-fix) infers that an empty slot 64 means the fresh-install session was not done.
- **Depends:** [concepts.md#gaps](./concepts.md#gaps), [controls.md#store-recall](./controls.md#store-recall), [everyday-use.md#fm-fix](./everyday-use.md#fm-fix).

### 10. Whether a new ETM scan replaces the list {#check-etm}

- **Do:** walk the FM list from check 6 and note the first and last hit and the count (the highest `Enn`). Change to band ALL on AM, start in a broadcast band and run ETM again (about 40 s). Walk the list.
- **Look for:** (a) only AM hits, so the FM list was replaced; (b) FM hits are still there, so the lists were joined; (c) the list is empty or the scan did something else.
- **Source today:** inferred only ([Concepts](./concepts.md#etm): "that a new scan replaces the old list is inferred; the devlog does not say"). The list lives in volatile memory ([devlog #etmam](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#etmam)).
- **Depends:** [concepts.md#etm](./concepts.md#etm), [concepts.md#gaps](./concepts.md#gaps).

## Listening on AM {#g-am}

### 11. Do the S-meter bars match the table {#check-bars}

- **Do:** in AM, tune a steady station. Read `SIGNAL:rssi/snr` and count the small bars at the same moment; a phone photo helps. Repeat on at least three stations of different strength, and once in FM.
- **Look for:** RSSI ____, bars ____, the table predicts ____. (a) all match, (b) off by one (higher or lower), (c) no pattern.
- **Source today:** inferred. The devlog does not describe the staircase. The table comes from the open-source ATS Mini firmware and reproduces three of the author's screenshots ([Signal and noise](./signal.md#bars)).
- **Depends:** [signal.md#bars](./signal.md#bars).

### 12. The 1 kHz check: does the decoder hear audio {#check-tone}

- **Do:** follow [Checking 1 kHz without a spectrum analyser](./decoders.md#tone-check) with a strong AM broadcaster (the page uses 17490 kHz as an example, which may be silent now): tune it exactly, switch to USB, step the frequency 1 kHz down so a 1000 Hz tone is audible, and use menu 20 Decoder, Tune/BL. Volume 30 or more. Use BFO to trim, as the page says. The radio must have been started normally, not in slow mode. Optional: repeat with and without headphones.
- **Look for:** the backlight (a) blinks or stays bright in time with the tone, (b) never reacts after careful trimming, (c) reacts only with headphones in. Also note the volume you needed.
- **Source today:** inferred. If it never reacts there is "probably no audio link (our inference)" ([Decoders](./decoders.md#short)). [Decoders](./decoders.md#hardware) says nothing was measured on your unit. (a) fits a V4b or a modified radio, (b) fits a V4 or V4a (inferred from Neufeld's table). This feeds check 2.
- **Depends:** [decoders.md#hardware](./decoders.md#hardware), [decoders.md#short](./decoders.md#short), [signal.md#hardware](./signal.md#hardware).

## Writes, then the computer {#g-write}

::: warning Memories and files are at risk here
Do the [backup](#before) first, or stop. Use a throwaway slot, never one you care about. Set Backlight and SoftMute back afterwards.
:::

### 13. What Store does to an occupied slot {#check-store}

- **Do:** pick a free slot N (from check 9, or from the `memo.txt` you exported). In AM, tune frequency A and Store it to N. Tune an FM station B and Store it to N again. Open Recall, go to N, and note what it tunes. Look at N minus 1 and N plus 1. Then free N by storing the frequency 9999 (in band ALL, AM) to it.
- **Look for:** slot N now holds (a) B, with mode FM too, so everything was replaced; (b) A, so Store was refused; (c) a mixture, a message, or a change in another slot.
- **Source today:** not documented. Documented: Store writes to the selected slot, 9999 frees it ([devlog #store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store)).
- **Depends:** [concepts.md#memories](./concepts.md#memories), [concepts.md#try](./concepts.md#try), [controls.md#store-recall](./controls.md#store-recall).

### 14. Does Backlight 50 save a screenshot {#check-screenshot}

- **Do:** set SoftMute to 1, Backlight to 50, hold the knob until Freeze appears. Then SoftMute 0 and again Freeze. Restore both numbers. Later, in drive mode, look for a `.bmp` in the drive root and its time stamp.
- **Look for:** after SoftMute 1: (a) a new `.bmp`, (b) nothing, (c) a damaged picture (shifted lines). After SoftMute 0: (a) written as well, (b) only displayed, (c) nothing.
- **Source today:** the author made it work on V1 to V3; "depending on the display or radio version"; SoftMute behaviour for 50 is not documented ([Files](./files.md#hardcopy), [devlog #capture](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#capture)). Some units give offset lines; formatting the drive can cure it, at your own risk.
- **Depends:** [files.md#hardcopy](./files.md#hardcopy), [controls.md#backlight](./controls.md#backlight).

**Last step.** Export `memo.txt` again (SoftMute nonzero, Backlight 51 + Freeze), then Backlight and SoftMute back to your values. Enter drive mode (knob held at power-on), copy the files, and read the line of slot N in `memo.txt` against what Recall showed. Eject, restart normally.

## Record sheet {#record}

| Check                          | Your result | Page to update                                         |
| ------------------------------ | ----------- | ------------------------------------------------------ |
| 1 Antenna length               |             | [signal.md#how-whip-works](./signal.md#how-whip-works) |
| 2 V4 revision                  |             | [decoders.md#hardware](./decoders.md#hardware)         |
| 3 Firmware build               |             | [bands.md#method](./bands.md#method)                   |
| 4 `-5` after the date          |             | [controls.md#time-date](./controls.md#time-date)       |
| 5 Hold times                   |             | [controls.md#long-press](./controls.md#long-press)     |
| 6 TUNE cycle order             |             | [concepts.md#tune](./concepts.md#tune)                 |
| 7 State after NumPad           |             | [concepts.md#tune](./concepts.md#tune)                 |
| 8 Station and TUNE             |             | [concepts.md#tune](./concepts.md#tune)                 |
| 9 Recall, empty slots, slot 64 |             | [controls.md#store-recall](./controls.md#store-recall) |
| 10 New ETM scan                |             | [concepts.md#etm](./concepts.md#etm)                   |
| 11 S-meter bars                |             | [signal.md#bars](./signal.md#bars)                     |
| 12 1 kHz check                 |             | [decoders.md#hardware](./decoders.md#hardware)         |
| 13 Store on an occupied slot   |             | [concepts.md#memories](./concepts.md#memories)         |
| 14 Screenshot                  |             | [files.md#hardcopy](./files.md#hardcopy)               |

## Not for this session {#later}

- **Whether a V4a with only the resistor decodes, and the final revision.** Needs the case open or a meter ([Decoders](./decoders.md#hardware)).
- **A fix for a V4 without an audio path.** Soldering, one third-party source ([Decoders](./decoders.md#hardware)).
- **Whether a `setting.txt` override changes the stored value for good.** Needs edited files and a restore ([Files](./files.md), [Troubleshooting](./troubleshooting.md#routine)).
- **What `eibi.idx` and `eibi.chk` are for.** Names only, in the November image ([Files](./files.md)).
- **The mode order behind the `m` command.** Needs a serial terminal session ([Remote control](./remote-control.md)).
- **What the second pair of numbers in log lines is.** Needs a logging session with EiBi ([Scanning](./scanning.md#log)).
- **How long a memory scan takes, and how an IBP display is started.** Not documented; needs a stopwatch run and the right time of day ([Scanning](./scanning.md#etm-memory-scan), [Scanning](./scanning.md#ibp)).
- **Band-label table, band type field, preset 19 as Channel 292, tint value 55000.** Read from the image or unexplained, not visible on screen ([Bands](./bands.md#labels), [Files](./files.md)).
- **The real noise floor on your antenna.** Needs instruments ([Signal and noise](./signal.md)).
- **Flashing a new build.** Risky; see [Flashing](./flashing.md).

## What to do with the answers {#answers}

The pages are in your git repository. For each answer, replace the sentence named here, keep the source link, and say it was checked on your radio.

| Check | Sentence to replace                                                                                              | Page                               |
| ----- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| 6     | "does **not** state the order in which repeated clicks cycle"; the figure caption "the order is not documented"  | concepts.md#tune, controls.md#tune |
| 7     | "Which TUNE state is active afterwards is not documented"                                                        | concepts.md#tune                   |
| 8, 9  | "Whether Station changes the TUNE state is not documented"; "Whether Recall shows empty slots is not documented" | concepts.md#tune                   |
| 10    | "That a new scan replaces the old list is inferred"                                                              | concepts.md#etm                    |
| 13    | "What Store does to an occupied slot is not documented"; third try step                                          | concepts.md#memories, #try         |
| 11    | "so it very probably applies here, but that is inferred"                                                         | signal.md#bars                     |
| 2, 12 | "Which revision your V4 is"; "nothing was measured on it"                                                        | decoders.md#hardware               |
| 1     | "the one in your box may be shorter"                                                                             | signal.md#how-whip-works           |
| 3     | "has to be checked on the radio"                                                                                 | bands.md#method                    |
| 4     | no sentence yet: add one under "Manual time and date"                                                            | controls.md#time-date              |
| 5     | "The hold times are approximate" paragraph                                                                       | controls.md#long-press             |
| 14    | "Typical mistake: expecting a file on every radio"                                                               | files.md#hardcopy                  |

A result that differs from an "inferred" sentence is the most useful one. Then delete the matching lines from the [gaps list](./concepts.md#gaps).

## Sources {#sources}

Devlog ([devlog](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html)): sections #tune, #store, #recall, #station, #etmam, #longpress, #lock, #time, #capture, #alltag, linked in the checks. Revision facts: Peter Neufeld's [V4XXL post](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/). Bar table: the open-source [ATS Mini firmware](https://github.com/esp32-si4732/ats-mini/blob/main/ats-mini/Utils.cpp), a different project. Every "source today" line repeats what the named receiver page says. Nothing here was measured.
