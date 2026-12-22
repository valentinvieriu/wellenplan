# Check your own radio

## Which checks are worth doing? {#short}

If another owner’s instructions don’t match your Mini, check the [hardware revision](#check-revision) and [firmware build](#check-build) separately. For a particular question, go straight to the matching check. You can do the first twelve without deliberately writing a file or memory slot.

![Check the radio while off, then check menus, scan results, AM reception and finally optional writes after a backup.](./img/check-on-your-radio-order.svg)

_The middle checks share one scan. Do them before switching off. The last two can change stored data._

## Before you start {#before}

Note the current band, mode, volume, Backlight and SoftMute. Use the Info display, **Backlight 40**, decoder off and a comfortable volume. [Save an existing scan](./quick-start.md#export) if you need it later. A phone photo of the display can be easier to compare than notes made while turning the knob.

## With the radio off {#g-off}

### 1. How long is the supplied antenna? {#check-length}

Extend it and measure from the socket to the tip. Berndt reports 76 cm and Neufeld 70 cm. Record your length when comparing [antenna tests](./signal.md#antenna-session).

### 2. Is this a V4, V4a or V4b? {#check-revision}

Look for a revision on the box, case and order details. A seller’s label or date is a clue. There’s no reliable screen indication of the circuit board. Leave the case closed if you only want to check whether a feature works.

| Reported revision | Parts fitted for text decoding                         |
| ----------------- | ------------------------------------------------------ |
| V4                | Neither the resistor nor capacitor                     |
| V4a               | Resistor only. Whether this works reliably is unclear. |
| V4b               | Both parts                                             |

The table comes from [Peter Neufeld’s board comparison](https://peterneufeld.wordpress.com/2025/12/05/v4xxl-mini-radio-to-the-max/). [Check 12](#check-tone) tests whether the detector responds. It can’t identify a revision or rule out a modified board. For headphone differences see [the antenna paths](./signal.md#hardware).

## After switching on {#g-on}

### 3. Which firmware build is this? {#check-build}

Open **10 BAND** and look for the unnumbered wide preset. The [February 2026 image](./bands.md#method) calls it **ALL** and the November image calls it **SW**. Compare **06 AGC/Att** on the earlier build with **Gain/AGC** on the later one. These are clues, not unique version numbers. The [serial reply to `?`](./remote-control.md#status) starts with fixed text on the November build.

### 4. What’s the digit after the date? {#check-dateline}

[Get the date from RDS](./everyday-use.md#fm) and note the suffix on two different weekdays. In Berndt’s pictures Thursday 1 January 1970 shows `-5` and [Friday 12 December 2025](./everyday-use.md#identify) shows `-6`. That fits a weekday count starting with Sunday as 1, though Berndt doesn’t define the suffix. Check the date itself before using a schedule.

### 5. Where does volume end and lock begin? {#check-hold}

On the listening screen hold until Volume appears and release. Repeat, this time holding until `TUNE LOCK` appears. Expect about 0.5 s and 1–1.5 s. Return to `TUNE FREQ` via **19 TUNE**. [Longer holds](./controls.md#long-press) do other jobs.

## Scan once and check the lists {#g-lists}

Start in FM with **12 Backlight → 40**. Choose **22 ETM**. When the scan ends, note the first and last frequencies. Stay powered on through check 10.

### 6. In what order does TUNE change? {#check-cycle}

Choose **19 TUNE** repeatedly. Read the status window after each selection and stop when it repeats. Record the sequence, including `E` numbers. [SEEK](./controls.md#seek) only appears if enabled.

### 7. What follows a keypad entry? {#check-numpad}

From `TUNE FREQ`, hold the highlighted [19 TUNE](./controls.md#numpad) menu item and enter a local FM frequency. Repeat from an `E` number. Check both the frequency and the new TUNE state each time.

### 8. What does Station change? {#check-station}

Choose **21 Station**, select an AM entry and check the band, mode and TUNE status. Expect ALL (or SW) and AM. Read the TUNE status before turning again.

### 9. Does Recall skip unused slots? {#check-recall}

Turn through **18 Recall** and note any gaps in the numbers. Click to exit. If you have a [current `memo.txt`](./quick-start.md#export), compare the occupied numbers with those you saw. Never rely on a gap alone before writing a memory.

### 10. What survives another scan? {#check-etm}

[Run a shortwave scan](./everyday-use.md#scan). Compare the results with the FM list from check 6. If the FM entries are gone, export before rescanning whenever you need to keep both lists.

## Listen on AM {#g-am}

### 11. What do the little bars measure? {#check-bars}

Photograph the [SIGNAL reading and staircase](./signal.md#bars) together on a weak and a strong station. Compare the number of bars with the **first** number. Use the second number when deciding whether speech is clearer.

### 12. Can the decoder hear a tone? {#check-tone}

Use a normal start without SLOW mode. Follow the [steady-tone test](./decoders.md#tone-check) with an AM station you can hear clearly. Listen for the whistle, then check whether the Tune/BL backlight responds. If you hear the tone but see no response, check the detector frequency, volume and [audio connection](./decoders.md#hardware) before drawing conclusions.

## Optional checks that write data {#g-write}

::: warning Back up before either check
[Copy your files and export your memories](./quick-start.md). Use a free slot that no startup import controls. A screenshot can replace a previous one. Skip these checks if you don’t have a spare slot or a verified backup.
:::

### 13. What happens when you reuse a slot? {#check-store}

1. Save a test AM tuning to the spare slot. Recall it to confirm.
2. Store an FM tuning in the **same test slot**. Note any prompt, then check which frequency and mode Recall gives you.
3. [Clear only that test slot](./memories-and-stations.md#mem-change) by storing 9999 kHz in AM. A fresh export should omit the slot. Compare the other records with your backup.

### 14. Does the radio save a screenshot? {#check-screenshot}

Set **12 Backlight → 50** and hold until Freeze. Restore your Backlight setting. Restart in [drive mode](./quick-start.md#usb-drive), copy the new bitmap and open it. Look for shifted lines near the top. [Screen capture](./files.md#hardcopy) depends on the display and build.

## Make a short record {#record}

```text
Date, time and place
Board marking and build clues
Band / mode / frequency / antenna
Backlight / SoftMute / TUNE before
Action
TUNE after / display / sound
```

### What these checks can’t tell you {#later}

A menu name won’t confirm board wiring. A strong SIGNAL reading won’t identify a broadcaster. For a specific difference, keep the conditions the same and change one thing at a time.

### Use the results {#answers}

Restore the settings you wrote down. Keep the notes with your [backup](./quick-start.md#backup) so you can repeat a check after a firmware change.

## Sources {#sources}

[Berndt’s log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), [build comparisons](./firmware-image.md#builds) and [V4 hardware sources](./sources.md#primary). The tests here are suggested observations, not results from your unit.
