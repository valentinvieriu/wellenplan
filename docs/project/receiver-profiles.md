# Receiver profiles

A receiver profile tells Wellenplan what your radio can do. The Planner and Radio Control show what the profile offers and never check which radio it is, so another radio needs another profile and nothing else. The profile here is the [ATS Mini V4 with Berndt firmware](/receivers/ats-mini-berndt/).

To write one, start with [Write a receiver adapter](/project/fork-and-adapt#write-a-receiver-adapter). The type is `ReceiverProfile` in `src/ports/index.ts`.

## What the receiver profile provides {#what-the-receiver-profile-provides}

| Part                  | Where it shows                                                                       |
| --------------------- | ------------------------------------------------------------------------------------ |
| `label`, `shortLabel` | The radio's name, and its short name in the site menu                                |
| `docsPath`            | The folder of the handbook the menu opens                                            |
| `capabilities`        | Frequency ranges, modes and memory slots. Declared, but not shown yet.               |
| `presets`             | The radio's band menu: the Planner's band list under **Radio**                       |
| `tuningHint`          | Mode, step, bandwidth and notes in the station's details                             |
| `antennaInput`        | The kind of socket, for the [antenna advice](/planner/how-we-calculate#antenna-size) |
| `exporters`           | The files in **My list**, and **Export lines** in the station's details              |
| `importers`           | The file types in the import window                                                  |
| `assistantTips`       | Hints the AI assistant may quote                                                     |
| `backup`              | The files that `vp run backup` copies                                                |
| `link`                | [Radio Control](#usb-link)                                                           |
| `showcase`            | A screenshot of the radio with callouts on the home page                             |

**Presets.** Each one lists every frequency inside its range, so overlapping presets show the same station twice, as on the radio. For tuning advice the narrowest preset counts. An entry with `catchAll` covers everything and is used only when nothing narrower fits. Without `presets` the Planner shows meter bands only.

## The USB link {#usb-link}

`link` describes the commands the radio takes over USB serial. Radio Control needs `usb` (the ids of the port), `baudRate`, `quietMs` (the pause between commands) and `status()`. Every other part is optional, and its tab or button appears only if it is there:

| Part                                          | Gives                                                          |
| --------------------------------------------- | -------------------------------------------------------------- |
| `tune`, `setVolume`, `setClock`, `screenshot` | The controls on **Overview**. `tuneModes` limits the modes.    |
| `signal`                                      | The live signal, and the Planner's band check                  |
| `scan`, `lastScan`                            | The scan section, with import into the Planner                 |
| `settings`                                    | A table of `SettingField`s with explanation, range and `basis` |
| `memories`                                    | Numbered slots. `write(to, from)` sends only what differs.     |
| `stations`                                    | The station directory with its limits                          |
| `drive`, `readFile`                           | The **Files** tab, and size checks for every file that is read |
| `notes`                                       | Side effects, shown beside volume, clock and scan              |

- **`tune`** returns the commands and where the radio should end up (`LinkTune`). [Tuning from the Planner](/planner/using-the-planner#radio) needs only `status` and `tune`; its band check also needs `signal`.
- **`signal`** reads the lines the radio sends on its own. `signalModes` names the modes it sends them in, if not all.
- **A command** (`LinkCommand`) says what to send, how to recognise the end of the reply (`end`) and how to read it (`parse`). `lineMs`, `firstLineMs` and `maxGapMs` set the pauses when it sends a file line by line. `nextMs` shortens the rest after it.
- **An `idle` reply** ends with silence. Its `starts` function names the first valid line, and everything before it is dropped.
- **`unsolicited`** marks lines the radio sends without being asked.
- **A write** (`LinkWrite`) holds the file text, warnings, problems that stop it, and the commands. The page runs them, reads the list back and compares.
- **`title` and `docs`** on a part set the tab's name and its link to the handbook.

::: warning List only what works
Add a command after you have tried it on a device, and say plainly what you could not try. `basis` records how each setting is known: `observed`, `read`, `documented` or `inferred`.
:::

The ATS Mini's link is in `serial.ts` and `settings.ts` under `src/adapters/receivers/ats-mini-berndt/`. The settings table must match [the setting values](/receivers/ats-mini-berndt/files#setting-values) in the handbook.
