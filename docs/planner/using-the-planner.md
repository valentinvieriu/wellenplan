# Using the Planner

The [Planner](/planner/) estimates which scheduled broadcasts can reach your place, now and over the next hours. Pick what you want to do; the examples use Munich, the default place, on the evening of 23 December 2026.

## What can I hear now? {#now}

1. Check the place at the top left. If you are not near Munich, click it and [set your own](#place).
2. Click **On air now**.
3. Click a band chip. The chips are the radio's own **BAND** presets. On a winter evening start with **SW2**, which holds the 49 m band; [which band at which hour](/learn/day-night-and-the-sun#evening-bands) helps at other times.
4. Look for a green meter. Each row is one frequency with the station most likely to win it.
5. Click the kHz number. The dock at the bottom ranks everyone who shares that frequency.
6. Tune your radio to the number. Click the station name for the band, mode, step and bandwidth to set.

![The Planner in the view On air now at 20:00 with seven numbered parts. The row 6160 kHz, Radio Romania Int., is selected, and the dock below ranks three stations on that frequency.](./img/using-the-planner-screen.png)

_The whole screen in the view On air now, tuned to 6160 kHz._

1. **Top row**: place, conditions, help, import, My list and the assistant.
2. **View, tuning and search**: the two views, the **Tune to** box and the search field.
3. **Level and filters**: how likely a broadcast must be to show up.
4. **Time bar**: the moment everything on the screen refers to.
5. **Band chips**: the number is how many frequencies the band has for you.
6. **A row**: meter, station, language, target area, end time and the next hours. **also here** names other stations on the same frequency.
7. **Dock**: every candidate on the tuned frequency, at any level, with its score, transmitter site and distance. The buttons at the right jump to the next audible frequency within 60 kHz.

In this example Radio Romania International scores 80 on 6160 kHz, China Radio International 63 and WBCQ 46. The Romanian broadcast is the best bet, and it runs until 22:00.

## What the colours and the score mean {#reading}

| Colour    | Level        | Score      | What to do                                |
| --------- | ------------ | ---------- | ----------------------------------------- |
| Green     | **Likely**   | 65 or more | Try these first.                          |
| Amber     | **Possible** | 40 to 64   | Worth a try when nothing green is on.     |
| Blue-grey | **Unlikely** | 39 or less | Not worth waiting for.                    |
| Hatched   | none         | none       | Amateur or utility activity, no schedule. |

The score is an estimate from the sun, the path, the frequency and the schedule. It does not know the noise in your room or your antenna, and it is not a signal strength. Treat 63 and 65 as the same answer. The rules are in [How we calculate](./how-we-calculate.md).

- **close call** means the two strongest stations on a frequency are both audible and within 10 points. The language you hear tells you which one it is.
- The strip **next hours** uses the same colours. There, hatching means a second station is audible too.
- **+** after an end time means the broadcast runs past the hours shown.
- The red line is the selected time. Grey shading is night at your place.
- On FM, teal marks a mast up to 30 km away, light teal up to 80 km, grey further away.

## See why a station is listed {#drawer}

Click a station name or a block. The drawer opens at the right, and **Esc** closes it.

![The top of the drawer: Audibility Likely, a bar for each half hour, then the reasons with their points.](./img/using-the-planner-reasons.png){width=420}

_Every reason with its points, largest first._

- **Audibility** shows the score over the broadcast's time and the reasons behind it.
- **Broadcast** gives the times in local time and UTC, language, target, transmitter site, distance and bearing. It says so when the site is a guess.
- **Other broadcasts on n kHz in this window** lists the rest of the frequency. "overlaps: expect interference" marks a clash.
- **Antenna** gives [the size to set](#antenna).
- **Tune it on your ATS Mini V4 (Berndt firmware)** gives mode, step, bandwidth and the band to choose in the [menu](/receivers/ats-mini-berndt/controls#menu), plus the lines for `user.txt` and `mem.txt` with **Copy**.

An FM station shows its transmitter instead: site, distance, power, position and polarization, with a drawing of how to hold the whip. **Where this comes from** lists the evidence, and **Same programme on other frequencies** starts with the nearest mast.

## Find one station or frequency {#find}

**You know the name.** Type it into **Search station, language, country**. Then click the station and scroll the drawer to **\<station\> in this window**. It lists every frequency the station uses in these hours: first those on air now, best first, then all of them **By language** and **By frequency**.

![The drawer section Radio Romania Int. in this window: 28 frequencies, 3 on air at 20:00, sorted best first.](./img/using-the-planner-station.png){width=420}

_One station, all its frequencies. Click a line to go there._

**You know the frequency**, for example because you just found a signal. Type the number from the radio's display into **Tune to**: kHz, or MHz from 87.5 to 108. Both views jump there and the dock lists the candidates. Close it with **×**.

**You want a language.** Open **Filters** and choose the language, the mode (**AM**, **FM**, **SSB**) or **Beamed to Bavaria**. A language or a target hides FM and activity rows, because they have neither. **Clear filters** resets everything.

If a band looks empty, set the level to **All**. The default, **Possible+**, hides unlikely broadcasts.

## Plan the evening {#evening}

1. Click the clock in the time bar. The **Jump to** panel opens.
2. Click **Tonight** for one hour before sunset, or enter a date and time under **Other time** and click **Go**. It accepts one day back to six days ahead.
3. Click **By frequency** and then the chip of the band.
4. Set the level to **Likely** to see only the good candidates.
5. Click a block for its details and add it to [My list](#my-list).
6. Click **Now** to return to the present.

![The Jump to panel under the clock, with Tonight at 15:20 and a field for another time.](./img/using-the-planner-time.png){width=420}

### Time {#time}

The Planner covers 12 hours, starting one hour before the current one. **−30** and **+30** step through it, the slider moves in steps of 5 minutes, and a click on the hours at the left of the schedule sets the time too. Scores are calculated for every half hour. Weather follows the hours you look at; solar flux and Kp are always today's values.

### The two views {#views}

**On air now** answers "what can I hear at this moment?": one row per frequency, in dial order. **By frequency** answers "what is on this part of the dial, and when?": one column per frequency, hours running down.

![The view By frequency for the 49 m band: columns from 5900 to 5970 kHz, green blocks for likely broadcasts between 19:00 and 01:00, a red line at 20:00.](./img/using-the-planner-evening.png)

_By frequency, SW2 at 20:00, level Likely._

- Each block is a broadcast. Stations that share a frequency stand side by side, the strongest at the left, up to three of them.
- A broadcast below the chosen level shrinks to a thin mark at the edge of its column.
- The strip above the grid is the dial of the band. Click it to jump.
- Click a column header to tune to it.
- Empty stretches between bands are folded. Click the arrow to open one.

The number on a chip counts frequencies on air at the selected time in **On air now**, and frequencies with something audible in the whole 12 hours in **By frequency**.

**Full view** or the key **F** fills the window with the schedule. **Esc** leaves it.

## Set your antenna {#antenna}

The Planner can tell you how long to make a rod, wire or dipole for one frequency. The antenna does not change the scores.

1. Open a broadcast and scroll the drawer to **Antenna**.
2. Choose **Telescopic rod**, **Wire on the socket or rod** or **Dipole on a cable**.
3. Enter the full length of your own antenna in centimetres.
4. Leave **Socket** at **High-impedance (this radio)** for the ATS Mini ([what that means](/learn/antennas/telescopic#divider)).

![The Antenna section for a dipole at 94.5 MHz: 152 cm in all, 76 cm each side, with a chart of level against length.](./img/using-the-planner-antenna.png){width=420}

_A dipole for 94.5 MHz: 76 cm on each side._

For a rod below FM the answer is "fully out". For a rod or wire longer than a fifth of the wave the best length cannot be calculated: start fully out and try shorter. The rules are in [The antenna's size](./how-we-calculate.md#antenna-size), and [Antennas](/learn/antennas/) explains the kinds.

## Take favourites to the radio {#my-list}

1. Open a broadcast and click **☆ Add to my list** at the bottom of the drawer.
2. Click **My list** in the top row.
3. Go to the part you need: **Station list (user.txt)** for names beside the frequency, or **Memories (mem.txt)** for stored channels.
4. Read the warnings there, then click **Download** or **Copy**.

![The My list dialog with three items, a preview of user.txt, a warning about replacing the directory and the buttons Copy and Download.](./img/using-the-planner-list.png){width=558}

Nothing is written to the radio yet. [From plan to radio and back](/planner/from-plan-to-radio) has the steps for both files, and [Radio Control](/radio-control/using) can write the same list over USB.

::: warning Both files overwrite something
`user.txt` replaces the whole station directory on the radio, not just your entries. `mem.txt` overwrites every slot it lists, starting at **First memory slot** (50 unless you change it), each time the radio starts. [Back up first](/receivers/ats-mini-berndt/quick-start#backup). The backup of your own station names is the old `user.txt`: `stations.txt` always holds the radio's built-in names.
:::

## Import your own scan {#import}

A scan from your radio adds the stations you really receive.

1. Copy `etm.txt` (a scan) or `memo.txt` (the memories) from the radio. The [export steps](/receivers/ats-mini-berndt/quick-start#export) show how the radio writes them.
2. Click **Import from radio**.
3. Choose the **File type**: **ETM scan (etm.txt)** or **Memories (memo.txt)**.
4. Choose the file and check the preview.
5. Click **Import n station(s)**.

![The import dialog with a preview of five stations and the button Import 5 station(s).](./img/using-the-planner-import.png){width=558}

FM stations join the FM band, with their RDS name if the scan has one. Other stations put a small dot beside their frequency in both views. A station from `memo.txt` only shows that you stored it, not that you heard it.

Imports belong to the place you scanned from and appear only there. **Clear imported** removes them for the current place. The file stays in your browser.

## Ask the assistant {#assistant}

The assistant is an optional AI chat that works with the Planner's own data. You bring the model: one on your computer, or an account with a provider.

1. Click **Ask the assistant**.
2. Choose the **Provider**: Ollama or LM Studio on your computer, OpenAI, Anthropic or another OpenAI-compatible service. **ChatGPT plan** works only on [a local copy](/project/fork-and-adapt#assistant-providers) of the site.
3. Enter the **API key** if the provider needs one, and the **Model**.
4. Click **Test connection**, then **Save**.
5. Click **What can I hear now?** or type a question.

![The assistant's settings: provider, base URL, API key, the box Remember key on this device, model, Test connection and Save.](./img/using-the-planner-assistant.png){width=458}

**Ask the assistant about this** in the drawer starts with that broadcast. **Stop** interrupts an answer and **New** starts over.

The assistant reports only stations, frequencies and times that the Planner gives it. What it adds from its own knowledge stands under "Background" and can be outdated. Everything from the assistant is marked in purple.

::: tip What leaves your browser
The key goes only to the provider you chose, and it is forgotten when you close the page unless you tick **Remember key on this device**. The provider also receives your question, your place and the list of candidates.
:::

## Set your place and read the conditions {#place}

Distances, the sun, the weather and the FM list all depend on the place.

1. Click the place at the top left.
2. Click **Use my location**, or enter **Latitude** and **Longitude**.
3. Click **Apply**.

The line beside it, such as `SFI 88 · Kp 0.7 · Sunrise 08:02`, sums up the conditions. SFI is the solar flux: higher helps the higher bands. Kp measures the disturbance of the Earth's magnetic field: 4 or more hurts shortwave. Click the line for the full text and the thunderstorm outlook. If a source is down, the line says so and the plan is made without it.

On a phone the buttons **?**, **Help**, **Import from radio** and **My list** are in the **⋯** menu.

## What is stored where {#storage}

Your place, My list, imported stations, antenna, view and assistant settings stay in this browser. There is no account. Clearing the site's data removes them, so download what you want to keep. The selected time, the filters and the tuned frequency are not kept.

The Planner sends your place, rounded to about 100 m, to Open-Meteo for the weather. It reads the space weather from NOAA without sending a place.
