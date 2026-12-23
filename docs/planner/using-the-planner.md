# Using the Planner

The [Planner](/planner/) estimates which scheduled broadcasts can reach your place, now and over the next hours. Pick what you want to do; the examples use Munich, the default place, on the evening of 23 December 2026.

## What can I hear now? {#now}

1. Check the place at the top left. If you are not near Munich, click it and [set your own](#place).
2. Click a band on the left. The number beside it says how many stations are likely there. On a winter evening start with **SW2**, which holds the 49 m band; [which band at which hour](/learn/day-night-and-the-sun#evening-bands) helps at other times.
3. Click the first row in the list. The best signal stands at the top.
4. Set your radio to what the panel on the right shows: frequency, band, mode, step and bandwidth.

![The Planner at 20:00 with the time and conditions at the top, bands and filters on the left, a search box above the list of stations and the selected station's details on the right.](./img/using-the-planner-screen.png)

_The whole screen: SW2 at 20:00, with 6160 kHz selected._

1. **Top bar**: place, time, conditions, help (**?**), settings and full view.
2. **Bands and filters**: where to look, and what to show there.
3. **Find box and view**: search, **List**, **Timeline** or **Map**, and the order of the list.
4. **The list**: one row per frequency with the station most likely to win it, its score, when it ends and the next hours.
5. **Side panel**: **Details** of the selected station, **My list** and the **Assistant**.

### Radio bands or meter bands {#bands}

Above the bands, **Radio** shows the names on the ATS Mini's display, such as SW2. **Meter** shows the standard broadcast bands, such as 49 m, which are the same on every radio and in every schedule. Each list gives the other name in grey. **Settings** has the same choice, and the browser remembers it.

The radio's bands overlap, so a frequency can be in more than one of them. Meter bands do not overlap; a frequency between two of them is only under **All**.

## What the colours and the score mean {#reading}

| Colour    | Level        | Score      | What to do                            |
| --------- | ------------ | ---------- | ------------------------------------- |
| Green     | **Likely**   | 65 or more | Try these first.                      |
| Amber     | **Possible** | 40 to 64   | Worth a try when nothing green is on. |
| Blue-grey | **Unlikely** | 39 or less | Not worth waiting for.                |

The score is an estimate from the sun, the path, the frequency and the schedule. It does not know the noise in your room or your antenna, and it is not a signal strength. Treat 63 and 65 as the same answer. The rules are in [How we calculate](./how-we-calculate.md).

- **+2** beside a name means two other programmes or noise sources are rated possible or likely on this frequency.
- **close call** means the two strongest signals are both possible or likely and within 10 points. Listen for the language or station name to tell them apart.
- The bar at the end of a row shows the next hours in the same colours. The red line is the selected time.
- Under **Activity, not a schedule** are amateur and utility frequencies where you may or may not find someone.
- FM has no score. Teal marks a mast up to 30 km away, light teal up to 80 km, grey further away.

## See why a station is listed {#drawer}

Click a row. **Details** opens on the right, or below the list on narrow screens.

![Radio Romania International on 6160 kHz scores 74 at 20:00. The chart shows the forecast over time. China Radio International shares the frequency with a score of 63.](./img/using-the-planner-reasons.png){width=384}

_At 20:00 the beam adds 15 points and the frequency adds 9. With the starting 50 that makes 74, likely._

- The score at the top follows the selected time. When the forecast changes, drag the chart or focus it and use the arrow keys to change the Planner's clock. Height shows the score and colour shows the level. A link can take you to a better time or a stronger frequency in the same language.
- **Reception factors** shows the largest effects first. Open **Why this score** for the sample time, starting points, the [rules](./how-we-calculate.md) that applied and any limit on the total.
- **Power unknown** means the model assumes a small transmitter. This can underrate a strong station. **Est.** marks power inferred from other transmissions near the mast.
- **Transmitter** shows [where the station is and where it points](#transmitter).
- **On 6160 in these hours** puts current signals first with their scores. A warning at the top names the strongest competing signal rated possible or likely. **Nearest audible** jumps to a nearby frequency.
- **Full schedule** has the times in UTC, the language, the target and every other frequency of the station.
- **Antenna** gives [the size to set](#antenna).
- **Export lines** has the lines for `user.txt` and `mem.txt` with **Copy**.

### Where the transmitter is {#transmitter}

The globe shows the predicted path from the mast to your radio at the time you chose. The arrow shows north. Choose **Trace signal** to follow the ray. On the [map](#views) the same dot moves in both pictures. Small circles mark where a long path touches the ground between hops. With reduced motion on, the dots appear together.

- **The high line** shows the ray in green, amber or blue-grey, matching the forecast. On long paths the drawing stretches the height to make the bounces visible.
- **The line on the ground** is yellow in daylight, brown in twilight and grey in the dark.
- **The leaf** is the beam. Green covers you, grey passes beside you or points away. Rings mean a station that sends in all directions. Its width is a drawing.
- **Power** and **Beam** come from the [HFCC register](./sources.md#hfcc). Many small stations and some large ones are not in it. Both count in the [score](./how-we-calculate.md#beam).
- **Show on map** frames the transmitter and your location in the Planner. **OpenStreetMap ↗** opens the site in another tab.

A station can be on air and still be hard to hear. Choose **Show weaker signals** on the map or **Unlikely signals too** in the band panel to explore these paths.

- **Escapes into space** means the frequency is too high for the ionosphere to turn the ray back along this path. Look for an arrow.
- In the **[skip zone](/learn/day-night-and-the-sun#propagation)**, the ray passes overhead. **First landing** marks where the model expects it to come down beyond you.
- **Absorbed** means daylight suppresses the longwave or mediumwave sky wave and the ground wave has too far to go. A cross marks the loss.
- A **weak signal** can follow the whole route and still be too faint to hear. The explanation gives the main reason, such as low power or a beam pointing away from you.

The fading, arrow and cross illustrate the forecast. The Planner cannot measure the signal along the way or pinpoint where it is lost. An **off-air** station keeps its location and has no ray to trace.

**Check** asks other services about this very station:

- **Usable frequencies on this path** opens [KC2G](./sources.md#links), which works with measured data. The chart runs over the next 24 hours in your local time, in MHz. A frequency between the two lines can reach you, best a little below the orange one (`muf_sp`). Above it the signal gets lost in the sky; below the blue one (`luf_sp`) the daytime layer swallows it. Up to about a fifth above the orange line there is still a chance, and the Planner's own MUF includes that margin. The chart knows nothing of power, beam or schedule.
- **Listen in …** tunes a public receiver near Munich to the frequency. It has the same sky above it as you, so it is a fair comparison. Silent there too? Then the station is off the air or does not reach the region. Loud there and silent here points to your antenna or your noise. The receiver may ask for a name first (any will do), and it only takes a few listeners at a time: if one is full, try the other.

An FM station shows its own transmitter: site, distance, power, position and polarization, with a drawing of how to hold the whip. **Where this comes from** lists the evidence, and **Same programme on other frequencies** starts with the nearest mast.

## Find one station or frequency {#find}

Type into the box above the list, or press **/** first.

- **A name, language or country**, such as `romania`: the box lists what is on air now, then what comes later, up to seven days ahead. Click a line to go there. **Show all … in the list** keeps the search and looks through every band; **Clear search** ends it.
- **A frequency**, for example because you just found a signal: type the number from the radio's display, in kHz, or in MHz from 87.5 to 108. **Details** then lists every candidate, even an unlikely one.

![The find box with the text romania: stations on air now with their frequency, language and score.](./img/using-the-planner-station.png){width=520}

_One station, its frequencies at this moment._

If a band looks empty, look at the filters on the left:

- **Show** picks the kinds of station and says how many of each are on air. **Only beamed here** checks whether the antenna points your way or the target area covers you. A registered direction takes priority.
- The menu under it sets the weakest signal to show. The default hides unlikely ones.
- **Language** keeps the languages you choose.
- **Reset filters** undoes all of it.

## Plan the evening {#evening}

1. Click one of the hours in the top bar, such as **21:00**. For any other time click the clock, enter the day and time and click **Go**.
2. Click a band.
3. Click **Timeline** to see who comes and goes.
4. Click a block for its details, and **Add to list** for [My list](#my-list).
5. Click **Now** to return to the present.

![The timeline of SW2: one row per frequency, green blocks for likely broadcasts, a red line at 20:00.](./img/using-the-planner-evening.png)

_The timeline of SW2 at 20:00, six hours._

### Time {#time}

The Planner covers 12 hours, starting one hour before the current one, and reaches from one day back to six days ahead. **−30** and **+30** step through it. You can also drag the red line in the hours above the list. Everything on the screen follows the selected time. Weather follows the hours you look at; solar flux and Kp are always today's values.

### List, timeline and map {#views}

**List** answers "what can I hear at this moment?": one row per frequency. **Best first** groups the rows into likely, possible and unlikely. **Dial order** sorts them by frequency, for tuning through a band.

**Timeline** answers "what is on this band, and when?": one row per frequency, hours running across, **6 h** or **12 h** wide. Stations that share a frequency stand one below the other. Grey shading is night at your place.

**Map** starts with the leading station on each frequency in the list. Choose a dot or its name to see the transmitter and the path at the selected time.

![Three transmitters share 6160 kHz. A ray from China bounces twice on the way to Munich, with the ground contact marked on the map and globe.](./img/using-the-planner-map.png)

_Comparing 6160 kHz from Munich at 20:00. Choose any of the three stations below the map to inspect its path._

The map keeps distances and directions true from **You**. The rings show distance. Land far away looks stretched.

- **Compare** shows the stations on the selected frequency at this hour, even the ones hidden by filters. The selected path is solid. Dashed paths come from other transmitters. Choose **Band map** to return.
- **Focus path** frames one path. **Back to map** or **Back to comparison** restores your earlier view. Switching to **Timeline** or **List** also keeps your pan and zoom.
- **Trace signal** follows the [predicted route](#transmitter). On smaller screens the globe sits below the map. Try changing the hour to see whether the ray returns.
- **+3** beside a name means three more stations at the same place, or too close to tell apart. Click it for all of them, or zoom in.
- **A dashed dot** is a place that is not certain. The schedule names only the country, or no transmitter at all.
- **The dark side** is night. Drag the time above the map and watch it move: below about 10 MHz, long paths open where it is dark all the way.
- **Zoom** with the wheel or **+** and **−**, and drag to move. **Fit** shows every station again.

For FM the map shows the masts around you. The number in brackets counts the stations on a mast. Amateur bands have no transmitter to show, so they are only in the list.

### Keys {#keys}

| Key     | What it does                        |
| ------- | ----------------------------------- |
| **/**   | go to the find box                  |
| **↑ ↓** | walk through the list or the bands  |
| **+ −** | zoom the map (a station selected)   |
| **F**   | fill the window with the Planner    |
| **T**   | [tune the radio](#radio)            |
| **W**   | what is this? (radio connected)     |
| **Esc** | close what is open, leave full view |

## Set your antenna {#antenna}

The Planner can tell you how long to make a rod, wire or dipole for one frequency. The antenna does not change the scores.

1. Open **Settings** (the button with the sliders, top right).
2. Under **Antenna** choose **Telescopic rod**, **Wire on the socket or rod** or **Dipole on a cable**.
3. Enter the full length of your own antenna in centimetres.
4. Leave **Socket** at **High-impedance (this radio)** for the ATS Mini ([what that means](/learn/antennas/telescopic#divider)).

The answer for one station is under **Antenna** in its details, where you can change the same settings.

![The Antenna section for a dipole at 94.5 MHz: 152 cm in all, 76 cm each side, with a chart of level against length.](./img/using-the-planner-antenna.png){width=400}

_A dipole for 94.5 MHz: 76 cm on each side._

For a rod below FM the answer is "fully out". For a rod or wire longer than a fifth of the wave the best length cannot be calculated: start fully out and try shorter. The rules are in [The antenna's size](./how-we-calculate.md#antenna-size), and [Antenna types](/learn/antennas/types) explains the kinds.

## Connect your radio {#radio}

With the USB cable, the Planner tunes your ATS Mini for you. This needs a [local copy](/radio-control/using#local-only) of the site (`vp run dev`) in Chrome, Edge or Opera. Elsewhere, or without a radio, the Planner is as described above.

Click **Connect radio** in the top bar. A green dot on the button means the radio is plugged in and the browser already knows it; then a station's details also offer **Connect and tune**. Choose the baud rate on the [Radio Control page](/radio-control/using#connect), which shares the connection. It stays open until you click **Disconnect**, reload, or pull the cable, and no other program can use the port meanwhile.

A bar now shows the radio's frequency, mode and band, and the station the plan has there (click it to show it). It also shows the signal, live in AM and from the last reading in FM and sideband (LSB, USB), and when the frequency was read. The page does not follow the knob.

### Tune {#radio-tune}

Click **Tune radio** in the details, or press **T**. In **My list** each row has a small tune button.

- The Planner sets band, frequency and mode (AM, LSB, USB or FM). A band that already holds the frequency is left as it is. Step and bandwidth stay as they are on the radio. The volume never changes, and nothing is written to the radio's lists or files.
- The radio moves about half a second after the click and is read back about 4 seconds later. For 5 seconds after that it takes nothing, so the button counts down (**Tuning in 3 s**). If you pick another station meanwhile, the last one counts. Just after a reload the radio may miss the first try; the Planner then tries once more, which takes about 17 seconds.
- If the plan shows another time, you can still tune; a remark says when the station is on air.
- Tick **Follow my selection** and the radio goes to every station you pick that is on air now. With the arrow keys it tunes when you stop. It is off until you tick it, and off again after a disconnect.

### What is this? {#radio-what}

Turn the knob until you hear something, then click **What is this?** or press **W**. The Planner reads the frequency, goes to now and shows who is there, within 2 kHz in AM or 50 kHz in FM.

### Check a band {#radio-check}

Choose a shortwave or mediumwave band at **Now** and click the button with its name, such as **Check SW7**. The radio goes through up to 15 of the best likely and possible stations, about 5 seconds each, notes the signal and returns to where it was. You hear it, so leave the knob alone. **Stop** ends the check, and so does **Stop the check** in Radio Control. Only AM broadcasts are checked, because the radio reports its signal by itself only in AM.

A **Radio** column in the list then shows the measured SNR in dB beside the forecast, and a dot marks where the radio is. 0 dB means nothing above the noise. A signal does not prove which station it is. Readings count for an hour and are gone after a reload.

The [USB cable adds noise](/receivers/ats-mini-berndt/signal#usb-cable), so these values are lower than on battery. To listen without it, pull the cable after tuning: the radio stays on its frequency and the Planner goes on working.

## Take favourites to the radio {#my-list}

1. Click the star at the start of a row, or **Add to list** in the details.
2. Click **My list** on the right. It shows what is on air first, with the score at the selected time.
3. Under **Put these on your ATS Mini** read the warnings, then click **Download** or **Copy**. **Station list (user.txt)** puts names beside the frequency, **Memories (mem.txt)** makes stored channels.

![My list with three stations, the scores of those on air, and the files for the radio below.](./img/using-the-planner-list.png){width=400}

Removed something by mistake? **Undo the removal** brings it back.

Nothing is written to the radio yet. [From plan to radio and back](/planner/from-plan-to-radio) has the steps for both files. On a [local copy](/radio-control/using#local-only) of the site, **Open in Radio Control** writes the same list over USB, and the files are under **Files instead**.

::: warning Both files overwrite something
`user.txt` replaces the whole station directory on the radio, not just your entries. `mem.txt` overwrites every slot it lists, starting at **First memory slot** (50 unless you change it), each time the radio starts. [Back up first](/receivers/ats-mini-berndt/quick-start#backup). The backup of your own station names is the old `user.txt`: `stations.txt` always holds the radio's built-in names.
:::

## Import your own scan {#import}

A scan from your radio adds the stations you really receive.

1. Copy `etm.txt` (a scan) or `memo.txt` (the memories) from the radio. The [export steps](/receivers/ats-mini-berndt/quick-start#export) show how the radio writes them.
2. Click **My list**, then **Import stations from your ATS Mini**.
3. Choose the **File type**: **ETM scan (etm.txt)** or **Memories (memo.txt)**.
4. Choose the file and check the preview.
5. Click **Import n stations**.

![The import window with a preview of five stations and the button Import 5 stations.](./img/using-the-planner-import.png){width=520}

FM stations join the FM band, with their RDS name if the scan has one. Other frequencies get the mark **imported** in the list. A station from `memo.txt` only shows that you stored it, not that you heard it.

Imports belong to the place you scanned from and appear only there. **Clear imported** removes them for the current place. The file stays in your browser.

## Ask the assistant {#assistant}

The assistant is an optional AI chat that works with the Planner's own data. You bring the model: one on your computer, or an account with a provider.

1. Click **Assistant** on the right. If Ollama or LM Studio runs on your computer, it is found by itself. Otherwise click **Choose another provider**: OpenAI, Anthropic or another OpenAI-compatible service. **ChatGPT plan** works only on [a local copy](/project/fork-and-adapt#assistant-providers) of the site.
2. Enter the **API key** if the provider needs one.
3. Choose the **Model**. The list comes from the provider and holds the models that can chat. **Refresh** reads it again, and **Other model id…** takes a name that is not in it.
4. Choose how much **Reasoning** the model does before it answers. The choices depend on the model.
5. Click **Start**, or **Save** if you chose the provider yourself.
6. Click **What can I hear now?** or type a question.

![Setting up the assistant: Ollama was found, a model is chosen, and Reasoning offers Model's default, Off, Low, Medium and High.](./img/using-the-planner-assistant.png){width=400}

::: tip A local model is slow?
Set **Reasoning** to **Off** or **Low**. On one computer the same question took 16 seconds instead of 96. The line above the chat shows the model and the reasoning; click it to change them.
:::

Stations the assistant recommends come as cards, and the list marks them with **pick**. Click a card for the station's details, or **+** to add it to My list. **Show only these in the list** hides everything else until you click **Show all**.

![An answer with stations as cards, each with frequency, language, end time and score.](./img/using-the-planner-answer.png){width=400}

**Ask the assistant about this** in the details asks about that broadcast. **Stop** interrupts an answer and **New chat** starts over. **Show steps** lists what the assistant looked up.

The assistant reports only stations, frequencies and times that the Planner gives it. What it adds from its own knowledge stands under "Background" and can be outdated. Everything from the assistant is marked in purple.

::: tip What leaves your browser
The key goes only to the provider you chose, and it is forgotten when you close the page unless you tick **Remember key on this device**. The provider also receives your question, your place and the list of candidates. With a model on your own computer, all of that stays there.
:::

## Set your place and read the conditions {#place}

Distances, the sun, the weather and the FM list all depend on the place.

1. Click the place at the top left.
2. Click **Use my location**, or enter **Latitude** and **Longitude** and click **Set**.

**Back to Munich** returns to the default. The same form is in **Settings**.

**Good**, **Fair** or **Poor** at the top right sums up the weather for shortwave. Click it to see what may be helping or hurting reception at the selected time. The picture follows daylight at your place. The times underneath are the next dawn, sunrise, sunset and dusk in the order they come.

- **Geomagnetic field.** Each bar shows three hours of recent Kp readings in local time. At 4, distant signals may fade. The dashed line marks the start of a storm at 5. Try a path that stays away from the poles.
- **Solar flux.** Higher SFI helps the ionosphere return higher frequencies. Below 70, try a lower band. From 70 to 89 the outlook is fair at best.
- **Local weather.** Lightning can cause loud crackle, especially below 10 MHz. The static risk follows the selected hour. A lightning symbol in the top bar can warn of storms at another hour in the plan.

The outlook is **Good** with SFI of at least 90, Kp below 3 and low static risk. A storm, very low flux or high static risk gives a **Poor** outlook for the affected paths or bands. Other combinations are **Fair**. The outlook adds no points to a station's score. **Bands to try** opens the most promising shortwave bands in your filtered plan. The counts are frequencies the Planner estimates you could hear.

Changing the time moves the local weather forecast. The plan uses the latest SFI and Kp for every hour. Missing readings are marked **Unavailable**, and a known warning still shows. The [calculation](./how-we-calculate.md) assumes SFI 100 if needed and skips missing Kp or weather. Click **Try again** to check for new readings.

## What is stored where {#storage}

Your place, My list, imported stations, antenna, band names, view, order and assistant settings stay in this browser. There is no account. Clearing the site's data removes them, so download what you want to keep. The selected time, the filters and the search are not kept.

The Planner sends your place, rounded to about 100 m, to Open-Meteo for the weather. It reads the space weather from NOAA without sending a place.
