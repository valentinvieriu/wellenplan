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
      text: "Start Here",
      items: [
        { text: "Tune Your First Station", link: ats },
        { text: "Knob, Screen and Lists", link: `${ats}concepts` },
        { text: "Listening on FM, AM and SSB", link: `${ats}everyday-use` },
        { text: "Troubleshooting", link: `${ats}troubleshooting` },
      ],
    },
    {
      text: "Find and Hear More",
      items: [
        { text: "Scanning and Monitoring", link: `${ats}scanning` },
        { text: "Improve Reception", link: `${ats}signal` },
        { text: "Antennas for the ATS Mini", link: `${ats}antennas` },
      ],
    },
    {
      text: "Save and Organise",
      items: [
        { text: "USB Drive and Backups", link: `${ats}quick-start` },
        { text: "Memories and Station Names", link: `${ats}memories-and-stations` },
        { text: "Files and Settings", link: `${ats}files` },
      ],
    },
    {
      text: "Radio Reference",
      items: [
        { text: "Controls and Menu Numbers", link: `${ats}controls` },
        { text: "Bands and Presets", link: `${ats}bands` },
        { text: "Check Your Radio", link: `${ats}check-on-your-radio` },
      ],
    },
    {
      text: "Decoders and Accessories",
      collapsed: true,
      items: [
        { text: "RTTY and Morse", link: `${ats}decoders` },
        { text: "SSTV, WeFax and I2S", link: `${ats}image-decoders` },
        { text: "USB and Bluetooth Control", link: `${ats}remote-control` },
        { text: "Connect a tinySA", link: `${ats}tinysa` },
      ],
    },
    {
      text: "Firmware and Sources",
      collapsed: true,
      items: [
        { text: "Install or Update", link: `${ats}flashing` },
        { text: "Firmware Changes", link: `${ats}changelog` },
        { text: "Inside the Firmware Image", link: `${ats}firmware-image` },
        { text: "Sources and Evidence", link: `${ats}sources` },
      ],
    },
  ],
};
