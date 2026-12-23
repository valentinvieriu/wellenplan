# From plan to radio and back

Take what you found in the [Planner](/planner/) to the ATS Mini, and bring a scan from the radio back into the Planner.

## Tune one station by hand {#tuning-a-broadcast}

1. Click the station in the Planner.
2. The details on the right begin with the band, mode, step and bandwidth.
3. On the radio, set those four in the [menu](/receivers/ats-mini-berndt/controls#menu).
4. Turn the knob to the frequency.

With the USB cable, [the Planner does this for you](./using-the-planner.md#radio).

With **Radio** above its band list, the Planner uses the names of the radio's **BAND** menu, with two exceptions: `SW2` is called **Europa** there, and `ALL` is called **SW**. The grey name beside it is the meter band, so 6090 kHz is both `SW2` and 49 m. The radio's bands overlap: 7200 to 7300 kHz appears under `40M`, `SW3` and `ALL`. The full table is in [Bands](/receivers/ats-mini-berndt/bands).

## Take a list to the radio {#plan-to-radio-my-list}

Collect stations with the star beside a row or **Add to list** in the details, then choose what they become:

|                    | Station list             | Memories                 |
| ------------------ | ------------------------ | ------------------------ |
| File               | `user.txt`               | `mem.txt`                |
| On the radio       | names beside frequencies | stored channels          |
| Takes              | AM broadcasts only       | FM, AM and SSB           |
| Replaces           | the whole directory      | only the slots it lists  |
| Room               | 1000 stations            | slots 1 to 64            |
| Acts at each start | while it is on the drive | while it is on the drive |

### With Radio Control {#with-radio-control}

On a [local copy](/radio-control/using#local-only) of the site in Chrome or Edge, [Radio Control](/radio-control/using) writes both lists over the USB cable and reads them back to check. It shows My list beside the radio's memories and station directory. You see what will change before you write, and no `mem.txt` stays behind. Check [what was tested](/radio-control/using#tested) first.

### With files {#with-files}

1. [Back up the radio](/receivers/ats-mini-berndt/quick-start#backup). For the lists, that means a fresh `memo.txt`, and a copy of your `user.txt` if you have one. `stations.txt` is no backup: it always holds the [built-in names](/receivers/ats-mini-berndt/files#user-txt).
2. In the Planner click **My list**. On a local copy, open **Files instead**.
3. For memories, set **First memory slot** to a range that is free on your radio.
4. Read the warnings and click **Download**.
5. Start the radio in [drive mode](/receivers/ats-mini-berndt/quick-start#usb-drive) and copy the file to the drive. The name must be exactly `user.txt` or `mem.txt`.
6. Eject the drive and restart the radio normally.
7. Check in **Station** or **Recall** that the names or memories have arrived. A file can look right on the computer and be [damaged on the radio](/receivers/ats-mini-berndt/files#drive-check).
8. After a `mem.txt` import, start drive mode again and remove the file.

::: warning Remove mem.txt afterwards
The radio reads `mem.txt` at every start and overwrites the listed slots again, including anything you stored there since.
:::

`user.txt` works the other way round: it must stay on the drive. Delete it and restart to get the built-in directory back.

**Choosing the first slot.** The export fills slots upwards and stops at 64. The default, 50, has room for 15 items, and the last one lands in slot 64. Start lower if you have more, or if slot 64 holds something you need.

**What the export leaves out.** `user.txt` skips FM and activity items and everything outside 147 to 30000 kHz. Names are plain ASCII, cut to 16 characters, or to 17 when stations share a frequency. `mem.txt` skips 9999 kHz and 99.99 MHz, because the radio uses that number for an empty slot. The formats are in [user.txt](/receivers/ats-mini-berndt/files#user-txt) and [mem.txt](/receivers/ats-mini-berndt/files#mem-txt).

**If the memories do not load.** The export gives each memory the code of its own band, such as 6 for SW2. Set `receiver: atsMiniBerndt({ memBand: "all" })` in `wellenplan.config.ts` to write the code of the all-band entry, 19, instead.

## Bring a scan back {#radio-to-plan-scan-import}

1. Run an [ETM scan](/receivers/ats-mini-berndt/scanning#etm) on the radio.
2. Export it before you switch off, because the radio forgets the scan. The [export steps](/receivers/ats-mini-berndt/quick-start#export) write it to `etm.txt`.
3. Copy `etm.txt` from the drive to your computer.
4. In the Planner click **My list** and **Import stations from your ATS Mini**, choose the file and click **Import n stations**.

With Radio Control you can skip the file: [**Fetch the last scan**](/radio-control/using#scan) reads it over USB and imports it for your place.

The radio's names are easy to mix up. It **writes** `memo.txt`, `stations.txt` and `etm.txt`, and it **reads** `mem.txt` and `user.txt`.

A scan also shows how well the Planner's estimate fits your place. See [How to calibrate it yourself](./how-we-calculate.md#how-to-calibrate-it-yourself).

## Meter bands, or another radio {#grouped}

Bands, tuning advice, export files and import formats all come from the [receiver profile](/project/receiver-profiles). For meter bands instead of the radio's, click **Meter** above the band list or choose them in **Settings**. A fork sets what new visitors see first with `planner: { groupBy: "bands" }` in `wellenplan.config.ts`.
