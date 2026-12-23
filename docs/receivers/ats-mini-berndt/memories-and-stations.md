# Memories and Stations

Keep a station you like, give AM frequencies a name, and move whole lists between the radio and a computer.

| You want to                                    | Use                                              | Where                         |
| ---------------------------------------------- | ------------------------------------------------ | ----------------------------- |
| Keep the station you hear now                  | A memory, saved with [**Store**](#store)         | On the radio                  |
| See names on the shortwave and mediumwave dial | The [station directory](#user-howto), `user.txt` | A file on the drive           |
| Load, sort or restore many memories            | [`mem.txt`](#mem-howto)                          | A file on the drive           |
| Edit either list in a table                    | [Radio Control](#radio-control)                  | A computer with the USB cable |

## Keep a station: Store {#store}

The radio has 64 memories. Each keeps the frequency, the band, the mode and the BFO (the fine tuning in SSB). They survive power-off, but not a firmware update.

1. Look for a free slot first: click, turn to **Recall**, click, and turn through the list. A free slot shows only its number. Click to leave.
2. Tune to the station.
3. Click, turn to **Store** and click.
4. Turn to the free slot and click. The station is saved at once.

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/store.png"
  alt="The Store list in the red box: slots 63, 64, 1, 2 and 3 with their frequencies. Slot 1, 94.5, is highlighted"
  caption="Store shows the slot number and what is in it. All five slots here are taken: a click would replace 94.5."
/>

::: warning Store does not ask
A click replaces whatever is in the slot. The list opens on the slot you used last, not on a free one. If you are not sure, do not touch the knob: after 5 seconds the list closes and nothing is saved.
:::

To free a slot, choose the band **SW** and the mode AM, type `9999` on the [NumPad](./controls.md#numpad) and store that in the slot. In FM, `99.99` does the same.

## Listen to it again: Recall {#recall}

**Recall** tunes to each memory as you turn. It is the quick way to one station. On a free slot it shows only the number, and the radio stays on the station before it.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/menu-18.png', alt: 'The menu with number 18, Recall, highlighted. Store stands above it and TUNE below it', do: 'Click, turn to Recall', text: 'It is number 18, just below Store.' },
    { src: '/receivers/ats-mini-berndt/screens/recall.png', alt: 'The Recall list: slots 63, 64, 1, 2 and 3 with their frequencies. Slot 1, 94.5, is highlighted', do: 'Click, then turn', text: 'The list goes round: slot 1 follows slot 64. Click to stay on a station.' },
  ]"
/>

To walk through your memories for longer, put them on the knob: choose **TUNE** until the box reads **TUNE M01** ([how TUNE works](./concepts.md#tune)). Free slots are skipped.

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/tune-mem.png"
  alt="The status box at the top left reads TUNE M01, volume 30"
  caption="TUNE M01: every step of the knob is now the next memory."
/>

A memory does not keep the step or the bandwidth. It probably uses the ones you last set for that band.

## Names on the AM dial: user.txt {#user-howto}

The radio has 529 names for shortwave and mediumwave built in. Your own list replaces them, so the dial and the **Station** menu show only what you want. FM needs no list: the names come from RDS.

1. Write a text file. The first line is `9998`; then one line per frequency, in ascending order:

   ```text
   9998
   3955,Ch292
   6070,Ch292
   6160,SWRadioGold
   ```

2. Save it as `user.txt`, [open the drive](./quick-start.md#usb-drive) and copy the file onto it.
3. Eject the drive and start the radio normally.
4. Open **Station** in the menu. Turning shows your names, a click tunes to the station. If they are missing, [check the file](./files.md#drive-check).

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/station.png"
  alt="The Station menu in the red box: 147 kHz at the top, below it five station names, with Pinneberg highlighted"
  caption="The Station menu. The frequency of the highlighted name stands at the top."
/>

Leave `user.txt` on the drive. Without it the built-in names are back at the next start. **Station** always tunes in AM, so use a memory for a station in LSB or USB. The exact rules are under [user.txt](./files.md#user-txt).

To start from the built-in list, [export](./quick-start.md#export) it with Backlight 52 and shorten `stations.txt`. The [Planner](/planner/from-plan-to-radio) can also write `user.txt` from your list.

## Many memories at once: mem.txt {#mem-howto}

`mem.txt` fills the slots it lists and leaves the others alone.

1. [Export](./quick-start.md#export) the memories with Backlight 51 and copy `memo.txt` to the computer. This is your backup, and it shows which slots are taken.
2. Write a text file with the first line `9999` and one line per memory. These two put 95.5 MHz in slot 5 and 6000 kHz in slot 22:

   ```text
   9999
   05,09550,0,0,0
   22,06000,19,3,0
   ```

3. Save it as `mem.txt` on the drive, eject and start the radio normally.
4. Check the slots with **Recall**.
5. Open the drive again and **delete `mem.txt`**. If it stays, it overwrites these slots at every start.

What the five numbers mean is under [mem.txt](./files.md#mem-txt). To restore all memories, rename a copy of `memo.txt` instead of writing a new file. The Planner writes `mem.txt` too; by default it fills slots from 50 upwards.

## Without files: Radio Control {#radio-control}

On a local copy of this site, [Radio Control](/radio-control/using) reads the memories and the station directory over the USB cable. You edit them in a table, see what will change, and send them back. It needs Chrome, Edge or Opera and leaves no `mem.txt` behind. Use it when you change lists often; use the files when you have no local copy, or only a phone.

## If a memory is wrong or gone {#mem-change}

- **It comes back after every start:** a `mem.txt` is still on the drive. Delete it.
- **All are gone after an update:** the firmware update cleared them. [Restore](./quick-start.md#restore) your last `memo.txt`.
- **An FM memory plays on shortwave:** the band code or the mode is wrong. FM has 0 in both.
- **An SSB memory is off pitch:** the last number, the BFO, is missing. Copy it from the export.
- **`mem.txt` or `user.txt` does nothing:** check the name, the first line and that you started without holding the knob ([more](./troubleshooting.md#import-ignored)).

## Sources {#sources}

- H. J. Berndt, firmware log: [Store](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#store), [Recall](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#recall), [Station](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#station), [drive](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html#drive).
- [Inside the firmware image](./firmware-image.md): slots, limits and what Store does.
