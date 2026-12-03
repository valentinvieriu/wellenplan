# Using the Planner

What each part of the Planner screen is, what it does and how to read a result. Open the [Planner](/planner/) next to this page and follow along. The examples were captured on 1 and 3 December 2026 with the default place, Munich.

## In short {#short}

- The Planner answers one question: which scheduled broadcasts could you probably hear at your place, at a chosen time, in the next hours? It scores every broadcast from 0 to 100 and shows the result as a level: **likely**, **possible** or **unlikely**.
- **Everything is an estimate, not a guarantee.** The score comes from a simple model of the ionosphere and your place, not from a measurement. Local noise, your antenna and last-minute schedule changes can beat it. How it is calculated: [How we calculate](./how-we-calculate.md#short).
- The screen has seven parts, from top to bottom: the **top row**, the **view bar**, the **time bar**, the **band chips**, a **dial strip** (one view only), the **schedule** and the **tune dock** (only while you are tuned to a frequency). A click on a broadcast opens the **detail drawer** on the right.
- Two views show the same data: **By frequency** (a dial laid out left to right, hours running down) and **On air now** (one row per frequency, for the selected moment).
- For "what can I hear at this moment?", use **On air now**: set the time (through the clock and its "Jump to" panel, or the slider; [time](#time)), pick a band chip, look for green, click the frequency, then tune your radio to the number shown ([a worked example](#reading)).
- Everything you set is kept in your browser. There is no account and no server of ours that stores anything ([what is stored where](#storage)).

![The Planner screen as seven numbered boxes: top row, view bar, time bar, band chips, dial strip, schedule, tune dock.](./img/using-the-planner-layout.svg)

_The parts of the screen, top to bottom. The detail drawer opens on the right when you click a broadcast and is not drawn. Illustration._

This page describes the reference setup: Bavaria and the ATS Mini V4 with H. J. Berndt's firmware. What depends on the region or the receiver profile is said where it comes up ([From plan to radio and back](/planner/from-plan-to-radio), [Receiver profiles](/project/receiver-profiles)).

## The top row {#top-row}

The top row holds the place, the conditions and the buttons. In full view (see [time](#time)) it is hidden.

| Control                          | What it does                                                                                                                                                                                                                                   |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Place** (left, shows the name) | Opens the panel "Where": the name and coordinates of the current place, **Use my location** (the browser asks for permission), **Latitude**, **Longitude**, **Name (optional)** and **Apply**. A second button goes back to the default place. |
| **Conditions** (next to it)      | Shows a one-line summary such as `SFI 103 · Kp 0.3 · Sunset 16:22`. A click opens the full lines: solar flux, Kp, thunderstorm outlook and the next sun events (dawn, sunrise, sunset, dusk).                                                  |
| **?**                            | Opens the "How to read this" panel with a short text about both views and the colour legend.                                                                                                                                                   |
| **Import from radio**            | Opens the [import dialog](#import). Shown only when the receiver profile has importers.                                                                                                                                                        |
| **My list (n)**                  | Opens [My list](#my-list); `n` is the number of items.                                                                                                                                                                                         |
| **Ask the assistant**            | Opens the [assistant](#assistant). It is the purple button.                                                                                                                                                                                    |

On a screen narrower than 720 px, **?**, **Import from radio** and **My list** move into a **More** menu (the `⋯` button), and the assistant button reads **Ask**.

**The place decides a lot:** distances, the sun along each path, the weather and the FM list all depend on it. Changing it recomputes everything and closes an open drawer. A custom place is stored in your browser. Going back to the default does not erase the stored one: the next visit restores your last custom place.

**Conditions.** Solar flux (SFI) and Kp come from NOAA's space weather service and are _today's values, used for every hour shown_. The weather comes from Open-Meteo (DWD ICON model) for the hours shown. The weather request carries your place to three decimals (about 100 m); the space weather request carries no place. The summary adds a warning when something calls for it: solar flux below 70, Kp of 4 or more, or thunderstorms near you. If a source is down, the summary says "n source(s) unavailable" and the plan is computed without it.

![The Conditions panel open: solar flux 103, Kp 0.33, no thunderstorms expected, next sunset 16:22 and sunrise 07:43.](./img/using-the-planner-conditions.png)

_The Conditions panel, view "On air now", 1 December 2026, default place Munich. Screenshot._

## Choosing the time {#time}

The **time bar** is the only place where the moment is set. Everything on the screen is for that moment, and the red line in both views marks it.

| Part                | What it does                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **-30** and **+30** | Move the selected time by 30 minutes.                                                                                                                                                            |
| The clock (`09:25`) | Shows local time, then the UTC time and `live`, or how far away the pinned time is (`in 10½ h`, `40 min ago`). A day name appears when the day is not today. A click opens the "Jump to" panel.  |
| **Now**             | Follow the clock again. It is lit while the time is live; the Planner then advances every minute.                                                                                                |
| The slider          | Moves through the window in 5-minute steps. The hours are marked below it, shaded areas are night at your place and a line marks midnight.                                                       |
| **Full view**       | Fills the whole browser window with the schedule and hides the top row. The key **F** does the same (not while you are typing or a dialog is open); **Esc** leaves it. The choice is remembered. |

**The window.** The Planner works on a window of 12 hours: from the start of the current hour, minus one hour, onwards. At 09:25 it covers 08:00 to 20:00. Every broadcast in the window is scored every 30 minutes. The window only moves when the selected time leaves it (while live, on the hour), because moving it means recomputing the plan.

![The Jump to panel under the clock 09:26: Tonight 15:20, Other time with a date field and a Go button, and a note that the window shows 08:00 to 20:00.](./img/using-the-planner-time.png)

_The "Jump to" panel, view "On air now", 1 December 2026, 09:26, default place Munich (cropped). Screenshot._

The **Jump to** panel has two ways to leave the present:

- **Tonight** jumps to one hour before sunset at your place (rounded to 5 minutes). Here that is 15:20, because sunset is at 16:22. When that time has begun, the button is disabled and the panel says "The evening has begun: Now is tonight."
- **Other time** takes a date and time from one day ago to six days ahead. **Go** re-anchors the window around it.

Weather follows the hours you look at; solar flux and Kp stay at today's values.

## The two views {#views}

The view bar starts with a switch: **By frequency** and **On air now**. The choice is remembered. Both views obey the same time, band chips, filters and tune box. They answer different questions.

|                            | **By frequency**                                                                                               | **On air now**                                                                                     |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Question                   | What is on this part of the dial, and when?                                                                    | What can I hear at the selected moment? Use this view for tonight.                                 |
| Layout                     | Bands left to right, one column per frequency. Hours run down, local time with UTC beside it.                  | A list: one row per frequency, in dial order, grouped by band.                                     |
| What a mark is             | A block for each scheduled broadcast, coloured by its audibility over time.                                    | A row: meter, station, language, target, until when, what follows, and a strip for the next hours. |
| Effect of the level filter | A broadcast whose best level in its time slot is below the filter shrinks to a thin mark on the column's edge. | A frequency is listed only if its strongest candidate right now reaches the level.                 |
| Number on a band chip      | Frequencies that have something at the chosen level anywhere in the window.                                    | Frequencies listed for the selected moment.                                                        |
| Click on a station         | Opens the detail drawer.                                                                                       | Opens the detail drawer.                                                                           |
| Click on the frequency     | A column header tunes to it.                                                                                   | The kHz number tunes to it.                                                                        |

![The view By frequency at 20:00, chip MW1: R.Algiers Int. in green on 531 kHz and in amber on 576 and 693 kHz, BBC blocks on 639 and 720 kHz, a red line at 20:00.](./img/using-the-planner-frequency.png)

_The Planner, view "By frequency", 3 December 2026, 20:00 (pinned, 10½ hours ahead), default place Munich, chip MW1. Screenshot._

**Reading By frequency.** FM blocks use the same three colours (top edge and fill) as the FM rows, and the band label reads "87.5–108 MHz · N in reach". The strip above the grid is drawn like a radio's dial for the band in view: a mark for every station on air at the selected time (on FM, in the colour of the nearest station on that channel), a rectangle for the part of the band the grid shows now and, when you are tuned, a red pointer. A click on it jumps to that frequency. In the grid, stations that share a frequency sit side by side, the strongest on the left, up to three lanes; the rest become marks on the column's edge. A narrow tick is a channel with nothing at the chosen level. Stretches between named bands are folded (**fold** and the arrow toggle them). A click in the hour gutter moves the time.

![The view On air now at 20:00, chip SW2: 56 frequencies, 11 shared, rows from 5505 to 5680 kHz with meters and coloured strips; three rows carry the tag close call.](./img/using-the-planner-now.png)

_The Planner, view "On air now", 3 December 2026, 20:00, default place Munich, chip SW2. Screenshot._

**Reading On air now.** The header says "On air at 20:00 · 56 frequencies, 11 shared". In a row, the short meter shows the score of the top candidate (the tooltip says, for example, "likely (80 of 100)"). **until** is when that broadcast ends; `+` means after the window. **then** says who follows on the frequency. The strip "next hours" colours the window by the best candidate on the frequency; hatching means a second broadcast is audible too; a click on it moves the time. "also here" names up to two other candidates at the chosen level; `+n more` or `+n weaker` hides the rest and tunes to the frequency when clicked. **close call** is explained in [Reading a result](#reading). A small dot after a frequency marks one you imported from your radio ([import](#import)). In the FM section the header reads "N in reach · K nearby". An FM row shows the frequency, the station name and one line: site, distance, power and evidence, for example "München/Olympiaturm · 4 km · 0.32 kW · listed", with a coloured dot before it. The bar at the right end of the row shows how close the mast is: full teal for nearby (up to 30 km), a lighter teal for regional (up to 80 km), grey for distant.

## Band chips {#bands}

The row of chips under the time bar jumps to a band. In **By frequency** a click scrolls the grid; in **On air now** it filters the list to that band. The number on a chip is explained in the table above. A chip with 0 is greyed.

What the chips are depends on `planner.groupBy` in `wellenplan.config.ts`. In this setup it is `"receiver"`: the chips are the radio's own **BAND presets** (FM, MW1, MW2, MW3, 80M, SW1 and so on, the names you see on the ATS Mini's BAND menu), and a section header also names the metre band, for example "SW2 5500 to 6500 kHz" and "49 m 5900 to 6200 kHz". With `"bands"` the chips are the region's metre bands instead. A frequency can sit under more than one preset, as on the radio; the vocabulary is in [How the radio is organised](/receivers/ats-mini-berndt/concepts#bands) and [Radio basics](../learn/radio-basics.md#bands).

On first load both views open on the band with the most likely broadcasts at that moment.

## Tune box and tune dock {#tune}

The **Tune to** box takes the number on your radio's display: kHz, or MHz for FM (a value from 87.5 to 108 is read as MHz). It applies after you stop typing for half a second, or at once with **Enter**. A click on a frequency header, a kHz number, or `+n more` does the same.

When you tune, three things happen:

1. The view moves to it. By frequency centres the column and highlights it; On air now switches to the band that holds it and highlights the row.
2. The **tune dock** opens at the bottom.
3. The box keeps the number until you close the dock with **×**.

![By frequency at 20:00 with 6160 in the Tune to box: the 6160 column is highlighted and the dock lists Radio Romania Int. (80), China Radio Int. (63) and WBCQ The Planet (46).](./img/using-the-planner-tune.png)

_The Planner, view "By frequency", 3 December 2026, 20:00, default place Munich, 6160 typed into "Tune to". Screenshot._

The dock is the answer for one frequency at the selected time. It lists **every** candidate, at any level and regardless of your filters, best first: rank, meter, score, station, language, target area, when it ends, and the transmitter site with its distance. Below that it says "Close call." when it applies and "Next here:" with the next broadcast. The buttons on the right jump to the nearest frequency within 60 kHz either side that has something audible (possible or better) right now. The label "Radio band SW2" is the BAND preset on your radio; "49 m" is the metre band. For an FM frequency the dock lists the stations in reach instead, each with the same one-line summary as in the list.

## Search and filters {#filters}

The rest of the view bar narrows what you see.

- **Search** matches station name, language (code and name) and country (code and name), and the target area name. For activities it matches their label and note. For FM stations it matches the name, the summary line (site, distance, power, evidence) and the note.
- **All, Possible+, Likely** set the minimum audibility. The default is **Possible+** (possible or likely). The small numbers are broadcasts in the window after your other filters: all, likely plus possible, likely only.
- **Filters** opens a panel with **Modes** (AM, FM, SSB), **Beamed to \<region\>** (broadcasts aimed at your region, here "Beamed to Bavaria") and **Language** (English, German, French, Spanish, Romanian, Chinese, Russian, Arabic). A badge on the button counts active filters; each active one also appears as a removable token, and **Clear filters** resets them.

![The level buttons All 4422, Possible+ 1427, Likely 320 and the open Filters panel with Modes, Beamed to Bavaria and language chips.](./img/using-the-planner-filters.png)

_The Filters panel, view "On air now", 1 December 2026, default place Munich (cropped). Screenshot._

Choosing a language or **Beamed to** also hides the activity rows and FM stations, because they have neither.

## The detail drawer {#drawer}

A click on a block, a row or a station name opens the drawer on the right. It has these sections, top to bottom:

| Section                                           | Content                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header                                            | Station, frequency and metre band. An activity (amateur or utility) or an FM station gets its own heading instead of the broadcast facts: "Activity, not a schedule" or "Local FM station" with a pill for the tier (Nearby, Regional or Distant). For FM the audibility and broadcast sections are replaced by the row below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Audibility**                                    | The level, a bar chart of the score over the broadcast's time, and the reasons: points added or taken away, largest first, each with a sentence. "Explained for 19:29 local" tells which moment the reasons describe: the selected time if the broadcast is on air then; otherwise the last sample if it is less than an hour old, else the best-scoring one.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Broadcast**                                     | On air (local and UTC), the schedule line, language, target, country, transmitter with distance and bearing, and when it was last heard. A caveat appears when the site is a guess or unknown.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **FM station**                                    | "On air around the clock.", then **Transmitter**: Site (a link to its Wikipedia article when the list has one), Distance (km, bearing in degrees and compass point), Power (ERP in kW and the estimated reach), Polarization (horizontal, vertical or mixed, with a small drawing of how to hold a whip antenna, and for horizontal the direction to the transmitter), State and Position (coordinates, with an OpenStreetMap link). Then **Where this comes from** (every record behind the station, strongest first, each with its kind, its source, where it was heard, and its own name when it differs), **Same programme on other frequencies** (clickable, nearest transmitter first) and **Also on this channel**. A station only a scan knows says that the transmitter is not known. |
| **Other broadcasts on n kHz in this window**      | The same frequency at other times. "overlaps: expect interference" marks a clash.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **The station in this window**                    | Every frequency of this station: on air now, by language, by frequency.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Antenna**                                       | The size to set the antenna you use for this frequency: pick the antenna (the list comes from `wellenplan.config.ts`), enter your own full size, and read the advice. Below FM a rod is only a capacitive probe and the advice is "fully out". On FM the section draws the calculated level against the size, with the tuned size, the probe limit and your antenna's reach, for the radio's kind of antenna socket or, with **Socket**, for the other kind ([how it is calculated](./how-we-calculate.md#antenna-size)).                                                                                                                                                                                                                                                                      |
| **Tune it on your ATS Mini V4 (Berndt firmware)** | Mode, step, bandwidth and menu notes from the receiver profile, a link to the radio's pages, and the lines you would put in `user.txt` and `mem.txt` for this one item, each with **Copy**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Footer                                            | **Add to my list** (or **In my list**) and **Ask the assistant about this**.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

![The drawer for Radio Romania Int. on 6160 kHz: audibility Likely with four reasons, then the broadcast facts (on air, schedule, language, target, country, transmitter).](./img/using-the-planner-drawer.png)

_The detail drawer, view "By frequency", 3 December 2026, 20:00, default place Munich. Screenshot._

On a screen narrower than 1500 px the drawer and the assistant take turns instead of sitting side by side. **Esc** closes the drawer.

## My list {#my-list}

**My list** collects what you want to take to the radio. Add from the drawer's footer; the button in the top row shows the count. The dialog lists the items by frequency (FM in MHz), each with **×**, and below it one section per **exporter** of the receiver profile. Each section has a preview, warnings, **Copy** and **Download \<file\>**. **Clear list** empties it.

For the ATS Mini there are two exporters. Neither writes to the radio; you copy the file to its USB drive ([the drive](/receivers/ats-mini-berndt/files#drive)).

|                      | **Station list (user.txt)**                                                                                                                | **Memories (mem.txt)**                                                                                                                                                                                                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Becomes on the radio | The station directory: names beside AM frequencies ([format](/receivers/ats-mini-berndt/files#user-txt)).                                  | Memories: frequency, band, mode and BFO ([format](/receivers/ats-mini-berndt/files#mem-txt)).                                                                                                                                                                                                             |
| Takes                | Broadcasts only. FM and activity items are skipped, and a warning says so.                                                                 | Broadcasts, activities and FM.                                                                                                                                                                                                                                                                            |
| First line           | `9998`                                                                                                                                     | `9999`                                                                                                                                                                                                                                                                                                    |
| Lines                | `kHz,label`, ascending. The label is folded to ASCII and cut to 16 characters (18 when several stations share a frequency, joined by `/`). | `slot,freq,band,mode,bfo`. BFO is always 0. FM uses band 0 and units of 10 kHz. The band code is the radio's BAND menu number for the narrowest preset that holds the frequency ([codes](/receivers/ats-mini-berndt/files#band-codes)). Activities use LSB below 10 MHz and USB above; broadcasts use AM. |
| Effect               | **Replaces the whole directory.** The dialog warns you to back up `stations.txt` first.                                                    | **Overwrites the slots it lists**, other slots stay. The dialog warns you to back up `memo.txt` first.                                                                                                                                                                                                    |
| Option               | none                                                                                                                                       | **First memory slot** (1 to 64, default 50). Items that do not fit up to slot 64 are left out, with a warning.                                                                                                                                                                                            |

::: warning Slot 64 and the default first slot
The memory export fills slots from the first slot upwards and stops at 64. With the default of 50 there is room for 15 items. A list of 15 or more therefore overwrites **slot 64**, where the firmware author keeps his strongest local RDS station as a clock source ([concepts](/receivers/ats-mini-berndt/concepts#memories)). The dialog's warning names the slots it will overwrite but knows nothing about this use. Set **First memory slot** lower, or keep the list short, so the last slot stays below 64. Check which slots are free first.
:::

The radio **reads** `user.txt` and `mem.txt` (what My list exports) and **writes** `memo.txt` and `etm.txt` (what [Import](#import) reads); the names are easy to mix up. How to export from the radio: [quick start](/receivers/ats-mini-berndt/quick-start#export).

`mem.txt` is read at every start and overwrites its slots each time, so remove it from the drive once the radio has taken it ([typical mistakes](/receivers/ats-mini-berndt/memories-and-stations#mem-mistakes)). `user.txt` stays in force while it is on the drive; delete it to get the built-in directory back ([concepts](/receivers/ats-mini-berndt/concepts#stations)). What a memory, a station directory and the other lists are: [How the radio is organised](/receivers/ats-mini-berndt/concepts#lists).

## Importing from the radio {#import}

The other direction: **Import from radio** (the full loop is in [From plan to radio and back](/planner/from-plan-to-radio#radio-to-plan-scan-import); [Radio Control](/radio-control/) can send a scan here straight from the radio over USB) reads a file the radio wrote and feeds it to the Planner. Note that the radio writes `memo.txt` (memories) and `etm.txt` (scan), but reads `mem.txt` and `user.txt` ([My list](#my-list)).

1. Choose the **File type**: **ETM scan (etm.txt)** or **Memories (memo.txt)**. How the radio writes them: [etm.txt](/receivers/ats-mini-berndt/files#etm-txt) and [memories](/receivers/ats-mini-berndt/files#mem-txt). An ETM list disappears when the radio is switched off, so export it first ([concepts](/receivers/ats-mini-berndt/concepts#etm)).
2. Choose the **File**. A preview shows how many stations were found, how many FM and how many other.
3. Press **Import n station(s)**.

What changes: FM stations join the FM band for this place, with the RDS name when the scan had one. Other stations put a small dot beside the matching frequency in both views (tooltip "Measured on your radio (imported)"). Imports are kept per place, so they only apply near where you scanned. The file is read in your browser and never leaves it. **Clear imported** removes the entries for the current place.

A memory from `memo.txt` is a stored tuning, not a scan result; the Planner still treats it as a station seen on your radio and names it "Mem 05" and so on. Take the dot as "you have this tuned", not as proof of reception.

## The assistant {#assistant}

**Ask the assistant** opens a chat panel. It is optional and loads only when opened; the Planner works without it.

**Bring your own model.** The first time, the panel shows its settings: **Provider** (Ollama, LM Studio, OpenAI, ChatGPT plan, Anthropic or a custom OpenAI-compatible server), **Base URL**, **API key**, **Model** with **load list**, **Test connection** and **Save**. The browser talks to the provider directly; this site has no backend and ships no key. The key stays in memory until you close the page, unless you tick **Remember key on this device**. Because the conversation includes what the tools return, your place and the candidate list reach the provider you chose. The "ChatGPT plan" entry works only on a local `vp run dev` server; on the published site it says so ([providers](../project/fork-and-adapt.md#assistant-providers)).

![The assistant settings: Provider Ollama (local), Base URL, an empty Model field, and the buttons Test connection and Save.](./img/using-the-planner-assistant.png)

_The assistant panel before a model is set up, 1 December 2026 (cropped). Screenshot._

**Using it.** The button **What can I hear now?** asks for a forecast. Suggested prompts follow; with a broadcast open in the drawer there are prompts about it, and **Ask the assistant about this** in the drawer opens the panel focused on that broadcast. Each tool call shows as a chip you can expand. **Stop** interrupts, **New** starts over.

**What it can and cannot say.** The assistant gets six tools: location, weather, space weather, the candidate list, the detail of one broadcast and the radio's tips. It must report only stations, frequencies and times that these return and never invents any. For "what is this station" it fills a fixed template. Its own knowledge may appear only in a part labelled **Background (from model knowledge, may be outdated)**. It must not give transmitter power, antenna, programme titles, presenters or web addresses, because the schedule data has none. It uses the same scores as the Planner and says that a schedule shows what is on air, not what you will hear.

**Colour.** Everything that belongs to the assistant carries one purple accent: the button, the edge of the panel and a bar beside each assistant message. Model output is marked this way and nothing else on the screen is.

## Reading a result {#reading}

**The colours.**

| Colour                 | Meaning                                                                  |
| ---------------------- | ------------------------------------------------------------------------ |
| Green                  | **Likely**: score 65 or more.                                            |
| Amber                  | **Possible**: 40 to 64.                                                  |
| Blue-grey              | **Unlikely**: below 40.                                                  |
| Hatched                | Activity, not a schedule (amateur radio, utility stations).              |
| Grey shading           | Night at your place.                                                     |
| Red line               | The selected time.                                                       |
| Teal highlight         | The frequency you tuned to.                                              |
| Teal, light teal, grey | FM only: a mast nearby (up to 30 km), regional (up to 80 km) or distant. |
| Purple                 | The assistant.                                                           |

The score is the model's estimate of how well a signal from that transmitter could arrive at your place at that moment. It is **not** a signal strength in dB and not a promise. [Score and levels](./how-we-calculate.md#score-and-levels) has the rules behind it.

**A worked example: "What can I hear at 20:00 tonight?"**

1. **Set the time.** Open the clock, enter today's date and 20:00 under **Other time** (here 01.12.2026 20:00) and press **Go**. The field is the browser's own date and time picker, so its format follows the browser's language. If 20:00 today has already passed, enter tomorrow's date: the field accepts one day back to six days ahead. (**Tonight** is not 20:00: it jumps to one hour before sunset, here 15:20.) The clock now reads `20:00`, `19:00 UTC · in 10½ h`, and the Conditions summary reads `SFI 103 · Kp 0.3 · Sunrise 07:43`: its sun event is the next sunrise or sunset after the selected time, so at 20:00 it is the sunrise of the next morning.
2. **Pick a band.** Switch to **On air now** and pick a chip for an evening band. A chip is a BAND preset of the radio (SW2, MW1), while an evening band is named in metres (49 m); the section header under the chip gives both, and [the full mapping](/receivers/ats-mini-berndt/bands#broadcast) lists which preset holds which metre band. The Planner opens on the band with the most likely broadcasts, and the number on a chip is how many frequencies are listed for that moment. In the 49 m band (an [evening band](/learn/day-night-and-the-sun#evening-bands)) the chip is **SW2**: 56 frequencies are on air at 20:00 and 11 of them are shared ([the picture above](#views)).
3. **Find a candidate.** Scroll to **6160**: _Radio Romania Int., Romanian, to SEu_, a green meter, until 22:00, then WBCQ The Planet in English. **then** is who is on the frequency when the top broadcast ends. "Also here" are the other broadcasts on the same frequency at the selected time, so WBCQ is on air now as a weaker candidate and is still on air after 22:00. "Also here" lists China Radio Int. (German) and WBCQ The Planet (English), both amber.
4. **Check the frequency.** Click **6160**. The dock ([the picture above](#tune)) ranks three candidates: **80** Radio Romania Int. (Galbeni, 1,145 km), **63** China Radio Int. (Xian-Xianyang "594" (Shaanxi), 7,741 km) and **46** WBCQ The Planet (Monticello, ME (WBCQ), 5,718 km). The first is likely, the other two possible. The first two are 17 points apart, more than 10, so there is no "close call": the Romanian broadcast is the best bet. Click its name for the reasons.
5. **Take it to the radio.** The drawer's "Tune it on your ATS Mini V4" section gives, for an AM broadcast at this frequency, mode AM, step 5 kHz, bandwidth about 4 kHz and two notes: the band (SW2, 5500 to 6500 kHz) and "AGC on". On the radio, click the knob to open the menu, turn to **10 BAND** and choose the preset SW2, then set **03 Mode** to AM, **02 Step** to 5 kHz and **05 Bandwidth** to about 4 kHz ([the numbered menu](/receivers/ats-mini-berndt/controls#menu-numbered), [how the knob works](/receivers/ats-mini-berndt/concepts#knob); what step and bandwidth mean: [Modes](../learn/radio-basics.md#modes), [Bandwidth](../learn/radio-basics.md#bandwidth)). With TUNE on `FREQ`, turn the knob to **6160**, the number on the display ([display](/receivers/ats-mini-berndt/concepts#display), [TUNE](/receivers/ats-mini-berndt/concepts#tune)). A worked AM session on the radio is in [everyday sessions](/receivers/ats-mini-berndt/everyday-use#am).

**What the levels mean in practice.**

- **Likely.** Try these first. The model sees a path, a frequency the ionosphere supports and a target area that covers you. Noise at home can still hide it.
- **Possible.** Worth a try when nothing green is on air. A 63 is two points short of "likely" (which starts at 65); treat scores near a limit as a toss-up. Success depends on your antenna and on how noisy it is around the radio.
- **Unlikely.** The model finds no good path, or the frequency is too high or low for the hour. Not worth waiting for, though not impossible.
- **Close call.** The two strongest candidates are both audible and within 10 points of each other. The Planner does not name a winner; the language you hear tells you which one it is.

**How long a result is valid.** Scores are computed every 30 minutes for the window ([time](#time)), and solar flux and Kp are today's values. Read the row again when you move the time. With the default **Possible+** a quiet band can show few or no rows; **All** shows everything.

In this example the answer is one likely broadcast (80) with two possible ones on the same frequency: a good bet, not a sure thing, because the score cannot see your noise or your antenna.

The schedule says what is on air. The score says whether it can reach you. Neither knows your noise level; for that see [Signal and noise](/receivers/ats-mini-berndt/signal).

## What is stored where {#storage}

Everything is kept in your browser's local storage, under keys that start with `wellenplan:`. Nothing is stored on a server of ours; the schedule files are static files of the site.

| What               | Key                         | Notes                                                                                  |
| ------------------ | --------------------------- | -------------------------------------------------------------------------------------- |
| Place              | `place`                     | Only when it is not the default.                                                       |
| My list            | `list`                      | Items you added.                                                                       |
| Imported stations  | `imported`, `importedOther` | Per place.                                                                             |
| View and full view | `view`, `full`              | Your last choice.                                                                      |
| Antenna            | `antenna`                   | The antenna in use, your own sizes and the socket to calculate for.                    |
| Assistant settings | `ai`                        | Provider, URL and model. The API key only when you tick "Remember key on this device". |

The selected time, the filters and the tuned frequency are not stored: a pinned time is gone after a reload, and the page follows the clock again. Each visit starts live with the default filters. Beyond your browser, the Planner talks to Open-Meteo (weather, with your place) and NOAA (space weather), and the assistant to the provider you chose. Clearing the site's data in your browser removes all of the above.

## Sources {#sources}

- Screen and controls: `src/ui/components/planner.vue`, `view-bar.vue`, `time-bar.vue`, `filter-bar.vue`, `frequency-view.vue`, `now-view.vue`, `tune-card.vue`, `slot-drawer.vue`, `station-overview.vue`, `my-list-dialog.vue`, `import-dialog.vue`, `pop-button.vue`, `preset-tag.vue`.
- Logic: `src/ui/helpers.ts` (window, filters, levels), `src/ui/lanes.ts` (chips), `src/ui/dial.ts` (candidates, close call), `src/ui/composables/*.ts`, `src/app/storage.ts`, `src/app/conditions.ts`.
- Radio and config: `src/adapters/receivers/ats-mini-berndt/` (`export.ts`, `etm-import.ts`, `index.ts`, `presets.ts`), `wellenplan.config.ts`.
- Assistant: `src/assistant/ui/*.vue`, `prompt.ts`, `tools.ts`, `settings.ts`.
- Levels: `src/domain/propagation.ts` and [How we calculate](./how-we-calculate.md).
