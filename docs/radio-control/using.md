# Using Radio Control

Radio Control talks to your receiver over the USB cable, straight from the browser, with no extra program. It reads and sets up the radio's lists (settings, memories and station directory) and shows its state. This page is the manual. What it offers comes from the [receiver profile](/project/receiver-profiles); the examples are for the ATS Mini V4 with Berndt firmware.

## In short {#short}

- It needs a computer with **Chrome, Edge or Opera**, a USB cable and a **local copy** of the site (`vp run dev`). On the published site the page only explains itself, because it writes to a radio: the connect card, the baud rate choice and the gap between commands appear only on a local copy.
- You choose the **baud rate**, press Connect and pick the radio's port. The page holds the port from Connect to Disconnect, so no other program can use it in between.
- Five tabs on the ATS Mini: **Overview**, **Settings**, **Memories**, **Station directory** and **Files** (the drive and a file viewer). A tab appears only when the receiver profile offers that part.
- The three lists share one flow: read, change a draft, see the difference, sync, read back and compare. Drafts stay in your browser.
- **Back up first** ([Backups](/project/maintenance#backups)). The command set was verified on one unit only ([what was tested](#tested)).

## What it needs {#needs}

- A computer with Chrome, Edge or Opera. Other browsers cannot reach serial devices.
- A USB cable between the computer and the radio.
- A local copy of the site, started with `vp run dev` ([Fork and adapt](/project/fork-and-adapt)). The page is switched off on the published site ([why](#local-only)).
- The baud rate (the port speed). The page starts with the speed in the receiver profile (9600 Bd for the ATS Mini) and remembers the one you choose. If the port opens but the radio does not answer, press Disconnect and try another speed: the reference unit answered at 9600 Bd in every test, while the guide of another browser app, [ATS Mini Controller](https://atsminiradio.com/en/guides/alternative-firmware), reports a radio with this firmware that answered at 115200 Bd and not at 9600 (read 1 December 2026).

::: tip The USB connection can add noise
The cable that connects the radio to the computer can also bring noise into the radio. In one measurement on FM, swapping the cable changed the SNR from 4 to 15 and the radio from mono to stereo. If reception is poor while Radio Control is connected, try another cable or disconnect and check again on battery: [The USB cable](/receivers/ats-mini-berndt/signal#usb-cable).
:::

Press "Connect" and choose the radio's port in the browser's dialog; the browser asks only the first time. The bar at the top shows whether the radio is connected and at which speed. The page holds the port from "Connect" to "Disconnect": disconnect before you open a terminal program or flash firmware. A radio that is unplugged or switched off shows as disconnected. The radio takes one command about every 7 seconds, so every button needs a moment, and the bar shows the wait.

## The tabs {#tabs}

The page shows a tab only when the receiver profile has the matching part. On the ATS Mini there are five. Each tab has a short "About ... on the ATS Mini" link to the handbook above its panel, and the page footer links the receiver's command reference ([Remote control](/receivers/ats-mini-berndt/remote-control)).

### Overview {#overview}

Live status from the last reading: frequency, band, RSSI and SNR, and battery. Refresh reads it again; the page does not follow the radio's knob. Controls: Tune (FM and AM only; the mode stays as it is on the radio), Volume (the label shows "(now N)" from the last reading), Clock and Screenshot (with a save link). Below them are the list tiles, where the three lists stand, with "Read all from the radio" (each tile opens its tab). Then the Scan section, whose result you can import into the Planner for your place ([sending a scan to the Planner](#scan)).

### Settings {#settings}

Every key of `setting.txt` that the firmware reads, in groups. Each has an explanation, its accepted values (as names where the firmware has option names) and where the knowledge comes from: the author's notes, read from the firmware, or inferred. A setting is either "not set" (no line, so the radio keeps its own value) or set to a value (a line). The file should list only what you want forced at every start. If the radio has written its own export (`settings.txt`), the page shows the radio's value beside each setting. Keys the page does not know are carried along unchanged. Sync writes `setting.txt`, and it takes effect when you switch the radio off and on. The keys are described in [Files on the radio](/receivers/ats-mini-berndt/files#setting-values).

### Memories {#memories}

The 64 slots. Each occupied slot shows the frequency and mode the radio stores, and what Wellenplan knows about that frequency: the name from My list, the stations the schedule lists there (language, time, transmitter site, and whether one is on air now) and, for FM, the station and transmitter. You can give a slot a name of your own. **Names stay in the browser:** the radio stores only frequency, band code, mode and BFO. Reorder by dragging or with the up and down buttons (what lies between shifts by one), remove slots, compact the list or sort it by frequency. A memory keeps the radio's own band code and BFO value when it moves. Sync sends only the slots that differ and reads the memories back; a removed slot is freed. **The `mem.txt` trap:** if `mem.txt` is on the radio's drive, the radio writes its slots again at every start, so your sync would be undone. The page reads that file too, warns, and offers to remove it. Formats: [Files on the radio](/receivers/ats-mini-berndt/files#mem-txt).

### Station directory {#stations}

Your own station directory, the file `user.txt`. Add entries from My list (AM, mediumwave and shortwave only: FM names come from RDS) or by frequency. Edit the labels (ASCII, at most 17 characters; why, see [Files on the radio](/receivers/ats-mini-berndt/files#user-txt)). Each row shows what the schedule knows about the frequency. The list sorts itself by frequency. "Start from the radio's directory" copies the directory the radio uses now into the draft. Sync writes `user.txt`; the radio loads it at once and reports the count, which the page checks. Syncing an empty list brings the built-in directory back. The radio accepts 147 to 30000 kHz and 1000 entries. Format: [Files on the radio](/receivers/ats-mini-berndt/files#user-txt).

### Files {#files}

Reads the drive: the free space and the file list. Text files open in a read-only viewer at full width. Use it to see what is on the radio before you change anything, for example whether a `mem.txt` is still there. The drive and its formats: [Files on the radio](/receivers/ats-mini-berndt/files).

## One flow for the three lists {#flow}

Settings, memories and stations follow the same steps:

1. Read the list from the radio.
2. Change it in the browser. This is a draft. It is kept in the browser's storage together with what the radio held when you last read it, so it survives a reload and you can edit it without the radio connected.
3. Look at what differs. Each tab shows the number of changes and marks the changed rows.
4. Sync it to the radio. Afterwards the page reads the list back and compares it with what it sent. What still differs stays marked. The page also keeps a copy of the list from before the last sync in the browser, which you can restore.

The page accepts the reply to a read only if it starts with the header of the list, and checks the size of each file it reads against `dir`, because the radio can cut a reply short without saying so. When the radio refuses a record, the page says which and keeps the port open.

If you read again while the draft has changes, your own changes stay and everything else takes the radio's state. "Discard changes" returns to what the radio held. Each list can also be downloaded as the file it would be on the drive (`setting.txt`, `mem.txt`, `user.txt`).

**How files are written.** The radio works through a file slowly and its input buffer is small, so the page sends `copy <file>` and then the content one line at a time, with a pause after each line (0.35 s, and 0.45 s for a memory record). Before it writes a file it asks for `dir` and stops if the drive does not have room, because a full drive stores an empty file without an error ([a full drive](/receivers/ats-mini-berndt/files#drive-full)). Back up first ([Backups](/project/maintenance#backups)).

## My list beside the lists {#my-list}

Radio Control shows [My list](/planner/using-the-planner#my-list) beside the radio's memories and its station directory. Add a favourite to a row with its button, or drag it onto a row. This closes the loop with the Planner ([From plan to radio and back](/planner/from-plan-to-radio)): you pick broadcasts in the Planner, and here you put them on the radio without copying files by hand.

## Sending a scan to the Planner {#scan}

The Overview can run a scan on the radio. Its result can be imported for your place, in the same way as a scan file ([Importing from the radio](/planner/using-the-planner#import)). The Planner then marks the frequencies your radio measured, which also shows how well the model fits your location ([calibrating the model](/planner/how-we-calculate#how-to-calibrate-it-yourself)).

## What was tested on a radio {#tested}

On the reference unit these worked: reading the status, the lists and files, `dir`, the memory import and freeing a slot, `remove`, and `copy` with a short file sent as one block (including writing `setting.txt` and reading it back). **Not yet tried on a radio:** the page's own writing, that is sending a `copy` or a memory block line by line with pauses, writing `user.txt` with `copy`, an empty `user.txt`, and long lists. The editor was tested in a browser against a stand-in for the radio only. Start with a backup and small changes.

## Why it runs on a local copy only {#local-only}

Radio Control writes to a radio, and its command set was verified on one unit. The published site therefore shows only an explanation; the live tool works on `vp run dev`. Nothing goes through a server: the browser talks to the port itself, and drafts stay in the browser's storage. The details of the commands are in the handbook: [Remote control](/receivers/ats-mini-berndt/remote-control#observed) and [Files on the radio](/receivers/ats-mini-berndt/files). A receiver profile lists only commands that were verified on a device ([Fork and adapt](/project/fork-and-adapt#write-a-receiver-adapter)).

## Sources {#sources}

- `src/app/web-serial.ts`, `src/app/radio-link.ts`, `src/app/radio-edit.ts`, `src/app/station-info.ts`: the port, the commands and the editing.
- `src/ui/components/radio-page.vue` and `src/ui/components/radio/`: the screen.
- `src/adapters/receivers/ats-mini-berndt/` (`serial.ts`, `settings.ts`): the ATS Mini's commands and settings table.
- [Remote control](/receivers/ats-mini-berndt/remote-control) and [Files on the radio](/receivers/ats-mini-berndt/files).
