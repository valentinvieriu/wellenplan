# TUNE and the Four Lists

The radio keeps four lists of stations, and TUNE decides which of them a turn of the knob walks through. Here is how to switch, and which list to use for what.

## What the knob walks through {#tune}

The box at the top left always tells you:

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/tune-freq.png', alt: 'Status box with TUNE FREQ', do: 'TUNE FREQ', text: 'A turn changes the frequency.' },
    { src: '/receivers/ats-mini-berndt/screens/tune-mem.png', alt: 'Status box with TUNE M01', do: 'TUNE M01', text: 'A turn goes to the next memory. Empty slots are skipped.' },
    { src: '/receivers/ats-mini-berndt/screens/tune-etm.png', alt: 'Status box with TUNE E01', do: 'TUNE E01', text: 'A turn goes to the next hit of the last scan.' },
  ]"
/>

To switch:

1. Click. If the menu does not open on **= TUNE =**, turn to it.
2. Click again. The box shows the next state.
3. Click twice more for each further step, until the box shows the one you want.

![TUNE goes from MEM to FREQ to ETM to SEEK and back to MEM. MEM is there if a memory is stored, ETM after a scan, SEEK if switched on. LOCK stands apart: a hold of 1 to 2 seconds locks from any state, the same hold unlocks into MEM](./img/concepts-tune.svg)

_States that are not available are skipped. After power-on the radio is in FREQ._

**SEEK** is switched off at first. With it, a turn starts a search for the next station ([how to switch it on](./controls.md#seek)).

### Locking the knob {#lock}

Hold the knob for 1 to 2 seconds until **TuneLock** shows, then let go. The box reads **TUNE LOCK** and turning does nothing. The menu still works.

Unlock with the same hold, or by choosing TUNE. You land in **MEM**, not in FREQ: two more clicks bring you back to plain tuning. With no memory stored, the lock does not work.

### When TUNE changes by itself {#tune-changes}

| You did this                             | TUNE is now                  |
| ---------------------------------------- | ---------------------------- |
| Finished a scan with hits                | ETM, at the first hit        |
| Finished a scan without hits             | FREQ                         |
| Picked a station in the Station menu     | FREQ, in band SW and mode AM |
| Opened BAND or Step, or changed the mode | FREQ                         |
| Started a decoder                        | FREQ                         |
| Used Recall or the NumPad                | unchanged                    |

## The four lists {#lists}

![Two groups. The knob walks through the memories, filled by Store and permanent, and the ETM list, filled by a scan and gone at power-off; an arrow leads from the ETM list to the memories. The station directory, built in or from user.txt, and the EiBi schedule, from eibi.txt, put a name on the screen](./img/concepts-lists.svg)

_Store turns a scan hit into a memory._

| List                  | One entry                           | Lasts                               | Where you meet it                                          |
| --------------------- | ----------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| **Memories**          | frequency, band, mode, Bfo; no name | until you overwrite it              | TUNE MEM, Recall                                           |
| **ETM list**          | a station the scan found            | until power-off or the next scan    | TUNE ETM, yellow marks in FM                               |
| **Station directory** | an AM frequency with a name         | permanent                           | name under the frequency, yellow marks in AM, Station menu |
| **EiBi schedule**     | frequency, hours, station, country  | as long as the file is on the drive | orange line in AM                                          |

In FM the station name comes from the station itself, not from a list.

### Which one do I want? {#which}

| I want to                                  | Use                                                         |
| ------------------------------------------ | ----------------------------------------------------------- |
| come back to this station tomorrow         | a memory: [Store](./controls.md#store-recall)               |
| see what is on the air now                 | a [scan](./scanning.md#etm)                                 |
| keep one hit of the scan                   | go to the hit, then Store                                   |
| see a name beside an AM frequency          | the station directory, with your own `user.txt` if you like |
| jump to an AM station by name              | the Station menu                                            |
| know who is on this frequency at this hour | the EiBi schedule, with the clock set                       |

### Memories {#memories}

64 slots that survive power-off. Two ways lead through them, and both tune at once:

- **Recall** (menu 18) shows five slots with their frequencies. Click to leave it. It also stops at empty slots, which show only a number while the radio plays on. So it is the safe way to see which slots are free.
- **TUNE MEM** puts the memories on the knob until you change TUNE, and skips the empty slots. It suits a set of favourites.

### ETM list {#etm}

Up to 99 hits of the last scan, in order of frequency. A new scan deletes the old list first, even if it finds nothing. After the last hit, TUNE ETM goes back to the first. In USB and LSB the scan loads [35 fixed frequencies](./scanning.md#etm) instead.

### Station directory {#stations}

<RadioSteps
  gallery
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/station.png', alt: 'Station menu with 147 kHz at the top and the names CHINA CRI, ROMANIA R, Pinneberg, KOREA KBS and GER SWGol; Pinneberg is highlighted', do: 'Station (menu 21)', text: 'The frequency at the top belongs to the blue name.' },
  ]"
/>

529 names for shortwave, mediumwave and longwave, built into the firmware. Your own `user.txt` [replaces them all](./memories-and-stations.md).

Turning only moves through the names. The click tunes, always in mode AM and in band **SW**, the full range from 145 to 30000 kHz (also called ALL). For a station in USB or LSB use a memory instead.

### EiBi schedule {#eibi}

[EiBi](http://www.eibispace.de/) is a public list of who broadcasts when. With `eibi.txt` on the drive ([how](./files.md#eibi)), the radio looks up your frequency each time you stop turning, in AM only.

It shows the **first** line that fits the frequency and the hour. It does not check the day of the week, and it does not show a second station on the same frequency. So take the name as a good guess. Without the right clock it is a wrong one.

## Sources {#sources}

- H. J. Berndt, [Pocket SI4735 Dual Core Decoder](http://www.hjberndt.de/dvb/pocketSI4735DualCoreDecoder.html), the firmware author's development log.
- Firmware image and screenshots of the build of 19 November 2026: [Inside the firmware image](./firmware-image.md).
