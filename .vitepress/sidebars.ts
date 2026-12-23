// The site's sections and their sidebars. The menu is
//   Learn · <receiver> │ Planner · Radio Control
// Learn holds what is true for any radio, the receiver section what is true
// for one radio, and the two tools carry their own manuals. Project (running
// your own copy) is not in the menu; the home page and the Planner's manual
// link to it.
import type { DefaultTheme } from "vitepress";

type Sidebar = DefaultTheme.SidebarItem[];

export const learn: Sidebar = [
  {
    text: "Start here",
    items: [
      { text: "Radio Basics", link: "/learn/radio-basics" },
      { text: "Reading a Schedule", link: "/learn/reading-a-schedule" },
    ],
  },
  {
    text: "How Reception Works",
    items: [
      { text: "Day, Night and the Sun", link: "/learn/day-night-and-the-sun" },
      { text: "What Decides What You Hear", link: "/learn/what-decides-what-you-hear" },
      { text: "Signal and Noise", link: "/learn/signal-and-noise" },
    ],
  },
  {
    text: "Antennas",
    items: [
      { text: "Antenna Basics", link: "/learn/antennas/" },
      { text: "The Telescopic Antenna", link: "/learn/antennas/telescopic" },
      { text: "A Reel Wire (AN-80)", link: "/learn/antennas/reel-wire" },
      { text: "Better FM Reception", link: "/learn/antennas/fm" },
      { text: "Better AM Reception", link: "/learn/antennas/am" },
    ],
  },
  {
    text: "Measure and Build",
    items: [
      { text: "Measuring Antennas", link: "/learn/antennas/measuring" },
      { text: "Measuring with a tinySA", link: "/learn/antennas/tinysa" },
      { text: "Measuring with a NanoVNA", link: "/learn/antennas/nanovna" },
      { text: "Design Rules", link: "/learn/antennas/design-rules" },
      { text: "Antenna Types", link: "/learn/antennas/types" },
      { text: "Build Sheets", link: "/learn/antennas/build-sheets" },
    ],
  },
];

export const planner: Sidebar = [
  {
    text: "Planner",
    items: [
      { text: "Open the Planner", link: "/planner/" },
      { text: "Using the Planner", link: "/planner/using-the-planner" },
      { text: "From Plan to Radio and Back", link: "/planner/from-plan-to-radio" },
    ],
  },
  {
    text: "How It Works",
    items: [
      { text: "How the Score Is Calculated", link: "/planner/how-we-calculate" },
      { text: "Sources", link: "/planner/sources" },
      { text: "What It Can and Cannot Do", link: "/planner/limits" },
    ],
  },
];

export const radioControl: Sidebar = [
  {
    text: "Radio Control",
    items: [
      { text: "Open Radio Control", link: "/radio-control/" },
      { text: "Using Radio Control", link: "/radio-control/using" },
    ],
  },
];

export const project: Sidebar = [
  {
    text: "Your Own Copy",
    items: [
      { text: "Fork and Adapt", link: "/project/fork-and-adapt" },
      { text: "Receiver Profiles", link: "/project/receiver-profiles" },
      { text: "Maintenance", link: "/project/maintenance" },
    ],
  },
];

// One handbook per receiver, keyed by the profile's `id`. Its pages live under
// the profile's `docsPath`. A fork adds its own entry here.
const ats = "/receivers/ats-mini-berndt/";
export const receivers: Record<string, Sidebar> = {
  "ats-mini-berndt": [
    {
      text: "Getting Started",
      items: [
        { text: "Overview", link: ats },
        { text: "Install the Firmware", link: `${ats}flashing` },
        { text: "First Start and Backup", link: `${ats}quick-start` },
        { text: "Your First Hour", link: `${ats}everyday-use` },
        { text: "Other Firmware", link: `${ats}other-firmware` },
      ],
    },
    {
      text: "Using the Radio",
      items: [
        { text: "Reading the Screen", link: `${ats}screen` },
        { text: "Knob and Menu", link: `${ats}controls` },
        { text: "TUNE and the Four Lists", link: `${ats}concepts` },
        { text: "Bands and Presets", link: `${ats}bands` },
        { text: "Scanning", link: `${ats}scanning` },
        { text: "Signal and Noise on the Display", link: `${ats}signal` },
        { text: "Antennas on the ATS Mini", link: `${ats}antennas` },
        { text: "Backlight and SoftMute Numbers", link: `${ats}hidden-functions` },
      ],
    },
    {
      text: "Decoding",
      items: [
        { text: "Text: RTTY and Morse", link: `${ats}decoders` },
        { text: "Pictures: SSTV and WeFax", link: `${ats}image-decoders` },
      ],
    },
    {
      text: "Files and Computer",
      items: [
        { text: "Memories and Stations", link: `${ats}memories-and-stations` },
        { text: "Files and Formats", link: `${ats}files` },
        { text: "Remote Control (USB)", link: `${ats}remote-control` },
        { text: "TinySA Link", link: `${ats}tinysa` },
      ],
    },
    {
      text: "Help",
      items: [{ text: "Troubleshooting", link: `${ats}troubleshooting` }],
    },
    {
      text: "Background",
      collapsed: true,
      items: [
        { text: "Inside the Firmware Image", link: `${ats}firmware-image` },
        { text: "Mini Radio Script", link: `${ats}mini-radio-script` },
        { text: "Changelog", link: `${ats}changelog` },
        { text: "Sources", link: `${ats}sources` },
      ],
    },
  ],
};
