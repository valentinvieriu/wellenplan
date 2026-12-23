# Using Radio Control

[Radio Control](/radio-control/) reads and changes the settings, memories and station names on your ATS Mini over the USB cable, from the browser.

## Before you start {#needs}

- A computer with **Chrome, Edge or Opera**. Other browsers cannot reach a USB serial port.
- A USB data cable.
- A **local copy** of this site, started with `vp run dev` ([how to get one](/project/fork-and-adapt)).
- A [backup](/project/maintenance#backups) of the radio.

## Connect {#connect}

1. Plug the radio in and switch it on in the normal way, not in drive mode.
2. Close other programs that use the radio's port.
3. Open Radio Control on your local copy. Leave **Baud rate** at 9600.
4. Click **Connect** and choose the radio's port. The browser asks only the first time.

![The Connect card with three hints, the baud rate 9600 and the button Connect.](./img/using-connect.png)

The bar at the top now shows **Connected** and the speed. The [Planner](/planner/using-the-planner#radio) uses the same connection, so it stays open when you change pages, until you click **Disconnect**, reload, or pull the cable.

Tuning is quick. Other commands need about 7 seconds between them, so most buttons take a moment.

If the radio does not answer, click **Disconnect** and try another baud rate. Some radios answer at 115200. Click **Disconnect** too before you open a terminal program or flash firmware, because only one program can use the port.

::: tip Bad reception while connected?
The USB cable can bring noise from the computer into the radio. Try another cable, or unplug it and compare on battery ([signal and noise](/receivers/ats-mini-berndt/signal)).
:::

## Change a list {#flow}

Settings, memories and stations all work the same way:

1. Open the tab and click **Read from radio**.
2. Make your changes. They are a draft in your browser and survive a reload. You can also edit without the radio.
3. Check the marked rows. The bar shows the number of changes.
4. Click **Sync to radio**. The page writes the changes, reads the list back and compares.

![The Memories tab with two changes: slot 04 is marked as changed, slot 06 as removed. My list stands beside it with buttons to add its stations.](./img/using-memories.png)

_Two changes that are not on the radio yet. The entries are examples._

**Discard changes** goes back to what the radio holds. **Restore the list from before the last sync** brings the earlier list back as a draft, and a new sync writes it. **Download** saves the list as the file it would be on the drive: `setting.txt`, `mem.txt` or `user.txt`.

If a sync is interrupted, connect again, read the list and sync once more. The radio deletes the old file before it writes the new one, so do not unplug it during a sync.

## Memories {#memories}

The radio has 64 slots. Each row shows the frequency, the band, and who the schedule or FM list knows there.

- Drag a row or use the arrows to move it. The rows between shift by one.
- **Close gaps** and **Sort by frequency** tidy up the whole list.
- Open a row to move it to a certain slot or give it your own name. The name stays in the browser, because the radio does not store names for memories.
- Remove a row to free its slot at the next sync.

Only slots that differ are sent. A memory keeps its band code and BFO value when it moves.

::: warning A mem.txt on the drive undoes your sync
The radio loads `mem.txt` again at every start. If the page finds one, it warns you. Click **Remove mem.txt from the radio**.
:::

## Station directory {#stations}

These are the names the radio shows beside AM frequencies, stored in `user.txt`. Your list replaces the built-in one.

- Click **Start from the radio's directory** to begin with the names it has now.
- Names can have 17 plain ASCII characters. The radio takes up to 1000 entries from 147 to 30000 kHz.
- The radio loads the list at once and reports the number of entries, which the page checks.
- Sync an empty list to get the built-in directory back.

FM stations do not belong here: the radio gets their names from RDS. The format is described under [user.txt](/receivers/ats-mini-berndt/files#user-txt).

## Settings {#settings}

This tab edits `setting.txt`, the settings the radio applies at every start. Each one has an explanation, its allowed values and a note on how well it is known.

- Set only what you want to force at every start. **Not set** leaves the choice to the radio.
- **Use this** copies the value from the radio's own export, if there is one.
- After the sync, switch the radio off and on.

All keys are in [Setting values](/receivers/ats-mini-berndt/files#setting-values).

## Add stations from the Planner {#my-list}

[My list](/planner/using-the-planner#my-list) from the Planner stands beside the memories and the station directory. Click **Add**, or drag a station onto a row. Then sync.

## Overview: tune, look, scan {#overview}

- **Now on the radio** shows frequency, signal, SNR and battery from the last reading. The signal is live in AM. The frequency does not follow the knob; click **Refresh**. You can open the Planner while a list is read or synced: the work goes on, and its result is here when you come back.
- **Tune to** works in FM, AM, LSB and USB.
- **Volume** also switches AutoMute off and unmutes the radio.
- **Clock** sets the time from your computer, without the offset to UTC. The EiBi names can be wrong until the radio gets the time by RDS.
- **Take a screenshot** fetches the radio's screen, and you can save the picture.
- **Read all from the radio** reads all three lists in one go.

### Send a scan to the Planner {#scan}

1. Click **Start a scan**, or **Fetch the last scan** for one you made on the radio.
2. Wait for the list of stations.
3. Click **Import n stations for** your place.

The Planner treats them like an [imported scan file](/planner/using-the-planner#import). No result arrives if the radio's serial output is switched off, by command `3` or by a file named `noserial` on the drive.

## Files {#files}

This tab shows the files on the radio's drive and the free space, and opens text files for reading. Use it to check for a forgotten `mem.txt`. The page checks the free space before it writes, because a [full drive](/receivers/ats-mini-berndt/files#drive) stores an empty file without an error.

## What was tested {#tested}

All tests were made on one ATS Mini V4. Reading works. The write commands stored 27 stations, 19 memories and a `setting.txt` correctly when a test program sent them. A sync from the browser itself, long lists and an empty `user.txt` have not been tried on a radio yet. Start with a backup and small changes.

On 23 December 2026 tuning, band and mode changes, FM, the live signal and reading the frequency were run from the Planner on a real V4.

## Why only on a local copy {#local-only}

Radio Control writes to a radio and was tested on one unit only, so the published site shows just an explanation. On a local copy nothing goes through a server: the browser talks to the port itself, and drafts stay in the browser. The commands behind the buttons are in [Remote control](/receivers/ats-mini-berndt/remote-control).
