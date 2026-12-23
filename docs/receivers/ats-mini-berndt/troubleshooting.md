# Troubleshooting

Find your symptom and try the fix below it. The last sections undo a bad import file, repair the USB drive and sort out a firmware update.

## Look at the screen first {#start}

Four places on the screen explain most surprises.

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/fm-clock.png"
  alt="FM screen with TUNE M01 and VOL 30 in the status box, 101.7 small at the top, the date 23.12.26, a large orange clock 06:59 in the middle, and SIGNAL:57/26 on the right"
  :marks="[
    { x: 0.275, y: 0.2, label: 'Status box', text: 'TUNE FREQ means the knob changes the frequency. M, E or LOCK means it does something else. A letter after the volume means AutoMute is on.' },
    { x: 0.4, y: 0.06, label: 'Small frequency', text: 'It moves here while the large clock is shown.' },
    { x: 0.7, y: 0.14, label: 'Date', text: 'If it is wrong, the clock is probably wrong too.' },
    { x: 0.738, y: 0.32, label: 'SIGNAL with a colon', text: 'Your last changes are saved. No colon means not yet.' },
  ]"
/>

## Knob, screen and sound {#knob}

### The knob does not tune {#knob-does-not-tune}

- The status box says **LOCK**: hold the knob for 1 to 2 seconds and let go. The box now says **TUNE M01** or another **M** number.
- It says **TUNE M01** or **TUNE E01**: the knob steps through memories or scan hits. Click, turn to **= TUNE =** and click. Repeat until the box says **TUNE FREQ**. See [TUNE](./concepts.md#tune).

### The knob jumps too far {#knob-jumps}

The faster you turn, the bigger the step. Turn slowly, or hold the knob for 2 to 3 seconds to switch [Fast Tune](./controls.md#fast-tune) off. If it also jumps when you turn slowly, the knob itself may be worn. [Remote control](./remote-control.md) works without it.

### A clock has replaced the frequency {#clock-instead}

This is normal on FM once the station has sent its time. The frequency is now small, at the top left. Turn the knob to bring it back. There is no setting for it.

### No sound {#no-sound}

- **The volume number is red:** the sound is muted, by **Mute** (menu 11) or, if a letter stands beside the number, by [AutoMute](./controls.md#automute). Changing the volume ends both. With the AutoMute options **SNR** and **RSSI** the limit is the SoftMute number, and tuning sets that to 5.
- **One side of the headphones is silent:** Backlight is on 48 or 49. Choose another number.

### SoftMute jumps to 5 {#softmute-5}

Every turn that changes the frequency in AM or FM sets SoftMute to 5. Tune first, then set SoftMute, then hold the knob or start the scan. See [SoftMute numbers](./hidden-functions.md#softmute).

### The screen goes dim after a minute {#dim}

The Backlight number is odd. Choose an even one.

### The radio switched itself off {#asleep}

The sleep timer ran out, and the knob does not wake the radio. Switch it off and on.

### Settings are gone after switching off {#settings-gone}

The radio saves 30 seconds after the last turn of the knob. Before you switch off, wait for the colon after **SIGNAL**. SoftMute, AutoMute and some others are [never saved](./controls.md#saved): put them in [`setting.txt`](./files.md#setting-txt).

## Clock and schedule {#clock}

### The clock or date is wrong {#wrong-clock}

The radio takes the time from every RDS time message and does not check it. One garbled message from a weak station is enough to set a wrong time. Tune a strong FM station and wait a minute for the next message.

### The date is 1970 {#no-clock}

The clock is empty after every start. Tune a strong FM station, or type the time on the NumPad. Type UTC, for example `21.30`: the schedule needs it.

### The NumPad vanishes or does not tune {#numpad}

- It vanished in FM: the radio has drawn the station's screen over it. The NumPad is still open underneath, so the radio seems stuck and does not answer over USB. Switch it off and on, turn to an FM frequency with only noise, and open the NumPad there.
- It set the clock instead: `7.20` is read as a time. Type shortwave frequencies in kHz without a dot, `7200`.
- Nothing happened: the frequency is outside the current band. Choose **FM**, or **SW** for 145 to 30000 kHz, in the **BAND** menu first.

### No EiBi line {#no-eibi}

The orange line above the scale names the station from the schedule. If it is missing, check in this order:

1. The mode is **AM**. The line does not appear in FM, LSB or USB.
2. You are exactly on the frequency: 6070, not 6069.
3. The clock is right.
4. The complete, frequency-sorted [`eibi.txt`](./files.md#eibi) is on the drive.

Two dots mean that the schedule has no entry for this frequency and time.

### The EiBi line names the wrong station {#wrong-eibi}

The radio shows the first entry that fits the frequency and the time. It ignores the days of the week and any other station on the same frequency. The large name above it comes from a [different list](./concepts.md#stations) that knows no times. Trust your ears first.

## Scans and memories {#scans}

### The scan is full of noise {#scan-noise}

In AM almost every channel counts as a hit, and the list ends at 99: later hits overwrite the last one. Choose a single band in **BAND** instead of **SW**, and move away from chargers and screens. Or tune to the middle of the stretch you want and set Backlight to 34: the radio then listens up to 8 seconds at each station within 400 kHz. See [Scanning](./scanning.md#etm).

### The scan list is gone {#scan-gone}

It is lost when you switch off, and every new scan deletes it, even one that finds nothing. Keep a hit with **Store**, or [export `etm.txt`](./files.md#etm-txt).

### A scan in LSB or USB always finds the same {#scan-ssb}

There **- ETM -** does not scan. It loads [35 fixed frequencies](./firmware-image.md#ssb-list).

### Store replaced another station {#store-overwrote}

**Store** does not look for a free slot and does not ask. The old entry is gone, unless you have a [backup](./quick-start.md#backup). Before you store, turn through **Recall**: a free slot shows only its number. **Store** also closes by itself after 5 seconds without a turn, and then nothing is saved.

### Old memories or settings keep coming back {#memories-return}

A `mem.txt` or `setting.txt` on the drive is applied at every start. Remove the file, or the lines you no longer want.

## Files and the drive {#files}

### An import file is ignored {#import-ignored}

- The name must be exactly [`mem.txt`](./files.md#mem-txt), [`user.txt`](./files.md#user-txt) or [`setting.txt`](./files.md#setting-txt). `memo.txt`, `stations.txt` and `settings.txt` are exports.
- The first line must be `9999` in `mem.txt`, `9998` in `user.txt` and `9997` in `setting.txt`.
- The file must be in the top folder of the drive. Files are read at a normal start, without the knob pressed.
- `user.txt` must be sorted by frequency. It names AM stations only: FM names come from the station.
- All of that is right? Then the file may have been damaged on its way to the radio. [Check it](./files.md#drive-check) and send it over USB.

### An export does not appear {#export-missing}

- The text appeared on the screen instead: SoftMute was 0. Set it to 1 and [export again](./quick-start.md#export).
- Nothing happened: let go of the knob as soon as **Freeze** shows, after 3 to 3.5 seconds. Later than that cancels it.
- `etm.txt` needs a scan since the last start.
- The file is empty: the drive is full. On a Mac, empty the Trash while the drive is connected. See [the drive](./files.md#drive).

### No USB drive appears {#no-drive}

1. Switch off. Hold the knob and switch on. The screen must show the drive symbol.
2. Use a data cable, not a charge-only one.
3. Unplug the cable and plug it in again while the radio is on.

If it still does not appear, [repair the drive](#drive-rescue).

## Reception and decoders {#reception}

### Weak or noisy {#noisy}

Look at the second **SIGNAL** number, the SNR. Unplug the USB cable, go to a window and extend the antenna fully. Change one thing at a time. See [Signal and Noise](./signal.md#numbers).

### The decoder shows nothing or nonsense {#decoder}

- Not every V4 can decode. [Check yours](./decoders.md#hardware) first.
- Restart the radio normally. Decoders do not work in slow mode (`slow 1` or Backlight 44).
- Unplug the USB cable, then tune until the tone is at 1000 Hz.

## Undo an import file {#routine}

Remove the file and restart normally. What happens then depends on the file:

- **`user.txt`**: the built-in station names return. This also holds for a list you sent over USB, because the radio keeps it in the same file.
- **`setting.txt`**: the radio stops forcing those values. Set the ones you want on the radio.
- **`mem.txt`**: the overwritten memories do **not** return. Import a backed-up `memo.txt` under the name `mem.txt`, check it in **Recall**, then remove it.

## Repair the drive {#drive-rescue}

1. Copy every readable file to the computer.
2. Check the free space. A [full drive](./files.md#drive) looks like a broken one.
3. Format the radio's drive on the computer. This deletes its files. The firmware stays, and the memories should too, but export them first.

If the radio still shows no drive, erase the whole flash and install the firmware again: a [clean install](./flashing.md). The firmware then builds a new drive.

::: danger A clean install erases everything
Firmware, settings, memories and files are all deleted. [Back up](./flashing.md#backup-original) what you can still read.
:::

1. Do the clean install.
2. Switch on normally and let the radio run for more than 10 seconds.
3. Switch off, hold the knob and switch on. The screen must show the drive symbol.

Berndt also describes a [repair build](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#format), `targetDRIVE.bin`. His page had no download for it on 23 December 2026.

## Firmware {#firmware}

Do not reinstall the firmware to solve a problem with files or settings.

### Which build is running? {#build}

Tune FM above 107 MHz, or AM to 200 kHz or lower. The build date appears at the bottom of the screen, in FM at the right, at the low end of AM at the left, for example "Nov 19 2026". If it does not, [compare the menus](./firmware-image.md#builds).

### Which V4 do I have? {#revision}

V4, V4a (from December 2025) and V4b (from January 2026) differ in parts on the board, and nothing on the screen or the case tells them apart: a V4b also has "V4" printed on it. The maker says that every V4 it sells since the beginning of 2026 has the V4b board. With the case open you can compare yours with the [maker's photo of a V4b board](https://atsmini.github.io/explanation_20260811.jpg): it marks a small copper coil below the antenna socket and a small part beside the loudspeaker plug.

It matters mainly for the [decoders](./decoders.md#hardware), and a test there shows whether yours can decode.

### The installation failed {#flash-failed}

Run the same installation again. If the browser does not find the radio, see [Install the Firmware](./flashing.md).

### Something is wrong after an update {#after-update}

- **Memories and settings are gone:** every installation resets them. Import your saved `memo.txt` as `mem.txt`.
- **Old ones are back:** import files on the drive were applied again. [Remove them](#routine).
- **The radio behaves strangely:** do a clean install, which erases the whole flash first. It deletes your files too, so [save them](./quick-start.md#backup).

## Sources {#sources}

- H. J. Berndt, [firmware development log](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html): drive repair, exports, display notes.
- [ATS Mini Berndt Web Flasher manual](https://ats-mini-berndt-web-flasher.netlify.app/documentation/): installation and recovery.
- Peter Neufeld, [the V4, V4a and V4b boards](https://peterneufeld.wordpress.com/2026/06/08/wefax-sstv-for-ats-miniradio-v1-to-v4b/).
