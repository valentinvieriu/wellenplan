# Your First Hour

A guided tour with the radio in your hand: tune an FM station, let the radio find the others, keep one, then listen to shortwave and try amateur radio. No menu knowledge needed.

You need a charged radio with [Berndt's firmware](./flashing.md). Pull the antenna out fully, sit near a window and unplug the USB cable, which adds noise. Do the shortwave part after dark.

## One knob does everything {#knob}

Click opens the menu, turning moves through it, and the next click chooses the highlighted entry. Wait five seconds and the menu closes by itself. Try it with the volume:

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/menu-22.png', alt: 'The menu in a red box on the left. MENU 22 is highlighted: ETM. VOLUME stands below it', do: 'Click the knob', text: 'The menu opens. The blue entry is the one you are on, and its number stands on top.' },
    { src: '/receivers/ats-mini-berndt/screens/fm-volume.png', alt: 'The volume setting: a red box with the number 30', do: 'Turn to VOLUME, click', text: 'Now turn to set it, from 0 to 62. Click when you are done.' },
  ]"
/>

There is a shortcut: hold the knob for a bit over half a second and let go when **Volume** appears.

## Tune an FM station {#fm}

A freshly installed radio starts in FM. If you see another band at the top, open the menu, choose **BAND**, turn to **FM** and click.

1. Look at the box at the top left. It must read **TUNE FREQ**: turning the knob changes the frequency. If it reads something else, open the menu and choose **=&nbsp;TUNE&nbsp;=**. Repeat until you see **FREQ**.
2. Turn. Slowly moves one step at a time, quickly makes big jumps.
3. Stop where the sound is clean and the dot between the two arrows is green.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/fm-main.png', alt: 'FM screen with 101.7 in large white digits, the station name DLF and SIGNAL 58/27', do: 'Wait a few seconds', text: 'The station sends its name and a line of text.' },
    { src: '/receivers/ats-mini-berndt/screens/tune-freq.png', alt: 'The same station with the large clock: 06:59 in large digits, and the frequency 101.7 small at the top left', do: 'Wait up to a minute', text: 'The station sends the time, and the clock takes over the large digits. The frequency moves to the top left. Turn the knob and it comes back.' },
  ]"
/>

Read **SIGNAL:58/27** as strength and clarity. The second number tells you more: from about 12 the name and the clock work. [More about the numbers](./signal.md#numbers), and about [the rest of the screen](./screen.md).

## Let the radio find the stations {#scan}

The scan is called **ETM** (Easy Tuning Mode). In FM it takes about 30 seconds.

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/etm-scanning.png', alt: 'A scan at 104.0 MHz: the line EasyTuneMode, Scan/Store Stations Temporary, and yellow marks on the scale', do: 'Open the menu, choose - ETM -', text: 'Leave the knob alone, a turn stops the scan. Each yellow mark is a station, and brighter means better.' },
    { src: '/receivers/ats-mini-berndt/screens/etm-first-hit.png', alt: 'After the scan the status box reads TUNE E01 and the radio is on 87.1 MHz', do: 'Wait for TUNE E01', text: 'Now turn: the knob goes from one found station to the next.' },
  ]"
/>

The list disappears when you switch off. To tune freely again, go back to **TUNE FREQ** as above.

## Keep a station {#keep}

The radio has 64 memory slots. Stay on the station you like, then:

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/store.png', alt: 'The Store list: slot numbers with frequencies, slot 1 with 94.5 highlighted', do: 'Open the menu, choose Store', text: 'Turn to a free slot: it shows a number and no frequency. Click to store.' },
    { src: '/receivers/ats-mini-berndt/screens/recall.png', alt: 'The Recall list with slots 63, 64, 1, 2 and 3', do: 'Later: open the menu, choose Recall', text: 'Turn to a slot and the radio plays it. Click to leave the list.' },
  ]"
/>

::: warning Store does not ask
The click overwrites a slot that is already in use, at once and for good. If you are not sure, do nothing: after five seconds the list closes and nothing is stored.
:::

With **=&nbsp;TUNE&nbsp;=** you can also reach **TUNE M01**. The knob then goes from one stored station to the next.

Put your strongest FM station in slot **64**, one turn to the left of slot 1. Whenever the radio does not know the time, go there and wait for the next full minute.

## Shortwave in the evening {#am}

After dark, stations from all over Europe and beyond arrive in the 49 m band, 5900 to 6200 kHz. [Why in the evening?](/learn/day-night-and-the-sun#evening-bands)

<RadioSteps
  :steps="[
    { src: '/receivers/ats-mini-berndt/screens/sw2-band.png', alt: 'The BAND list with Europa highlighted. The top of the screen reads SW2, the box on the right AM', do: 'Menu, BAND, turn to Europa, click', text: 'The radio calls this band SW2 at the top of the screen and Europa in the list. The box on the right must read AM. If not, choose AM under Mode.' },
    { src: '/receivers/ats-mini-berndt/screens/am-step.png', alt: 'The Step list with 5 highlighted', do: 'Menu, Step, turn to 5, click', text: 'Shortwave stations sit 5 kHz apart.' },
    { src: '/receivers/ats-mini-berndt/screens/sw-etm.png', alt: 'The scan on SW2 in AM, with the status box at the top left', do: 'Menu, - ETM -, click', text: 'When the scan is over, the box at the top left reads TUNE E01, and you turn from hit to hit. Plain noise gets on the list too: turn on until you hear voices or music.' },
  ]"
/>

When you have found a station, the screen makes two guesses at its name:

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/sw-eibi.png"
  alt="6070 kHz in AM on SW2: the label GER Ch292 under the frequency, below it an orange line with CAN CFRX Toronto, on the right 06:04 UTC and SIGNAL 00/00, yellow marks on the scale"
  :marks="[
    { x: 0.265, y: 0.6, label: 'Station label', text: 'from the list built into the radio. Here Channel 292, Germany.' },
    { x: 0.25, y: 0.715, label: 'EiBi line', text: 'the first entry in the schedule for this frequency and hour. Here CFRX in Toronto.' },
    { x: 0.735, y: 0.6, label: 'UTC', text: 'the time that schedules use.' },
    { x: 0.54, y: 0.93, label: 'Yellow marks', text: 'frequencies that have a label.' },
  ]"
/>

Both names go with the frequency, not with what you hear. In this picture they disagree, and **SIGNAL:00/00** says that no station is coming in at all. Wait for the announcement, or compare with the [Planner](/planner/). The EiBi line needs [the file `eibi.txt`](./files.md#eibi) on the radio and the right time.

Nothing but noise? Hold the radio in your hand, go closer to the window, and move away from chargers and LED lamps.

## A first try at SSB {#ssb}

Radio amateurs talk in [SSB](/learn/modes-and-filters#ssb). In AM they only mumble. In the right mode, and tuned with care, they turn into a voice.

1. Choose **BAND**, then **80M** in the evening or **40M** by day.
2. Choose **Mode**, then **LSB**.
3. Choose **Step**, then **0.1**.
4. Turn between 3650 and 3750 kHz on 80M, or between 7100 and 7200 kHz on 40M. Quick turns make big jumps.
5. At the first quacking turn slowly, one step at a time, until the voice sounds natural.

<RadioScreen
  src="/receivers/ats-mini-berndt/screens/usb-main.png"
  alt="An SSB screen: the box on the right reads USB, and small digits .059 follow the frequency 6070"
  :marks="[
    { x: 0.79, y: 0.185, label: 'Mode', text: 'LSB or USB.' },
    { x: 0.72, y: 0.36, label: 'Small digits', text: 'parts of a kilohertz, here 6070.059 kHz.' },
  ]"
/>

The scan works differently here. In **LSB** and **USB** the **-&nbsp;ETM&nbsp;-** entry loads [35 fixed frequencies](./scanning.md#etm) with weather reports, time signals and digital modes, starting with the German weather service on 146.22 kHz.

## Good settings to return to {#starting-settings}

| Listening to         | Mode                        | Step in kHz | Bandwidth  |
| -------------------- | --------------------------- | ----------- | ---------- |
| FM                   | FM                          | 100         | AUT        |
| Shortwave broadcasts | AM                          | 5           | 4.0        |
| Medium wave          | AM                          | 9 in Europe | 4.0        |
| Amateur voices       | LSB below 10 MHz, USB above | 0.1         | 2.2 or 3.0 |

If a neighbouring station whistles or talks over yours, go one step narrower. Leave **Gain/AGC** on **AGC On** and **AutoMute** on **Off**.

## If something is off {#fix}

- **Turning jumps from station to station.** The box at the top left reads **M** or **E** and a number. Choose **=&nbsp;TUNE&nbsp;=** until it reads **FREQ**.
- **Turning does nothing.** The box reads **LOCK**. Choose **=&nbsp;TUNE&nbsp;=** in the menu until it reads **FREQ**.
- **The scan finds few stations.** Pull the antenna out and go to a window.
- **The clock does not come, or is wrong.** The time from a weak station can arrive garbled. Tune your strongest FM station and wait a minute. If you have none, switch the radio off and on, then [set the clock by hand](./controls.md#time-date).
- **Anything else:** [Troubleshooting](./troubleshooting.md).
