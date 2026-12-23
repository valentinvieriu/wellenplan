// The Learn course: six lessons in the order a listener needs them at the
// radio. The one list behind the sidebar, the overview page and the path at
// the top of every lesson. Pure data, read by Node and the browser.

export type LessonId = "frequency" | "modes" | "sun" | "noise" | "antenna" | "stations";

export interface Lesson {
  readonly id: LessonId;
  readonly link: string;
  /** The page's title, as in the sidebar. */
  readonly title: string;
  /** One word for the path at the top of a lesson. */
  readonly short: string;
  readonly question: string;
  readonly text: string;
}

export const LESSONS: readonly Lesson[] = [
  {
    id: "frequency",
    link: "/learn/frequency-and-bands",
    title: "Frequency and Bands",
    short: "Dial",
    question: "Where on the dial?",
    text: "What the big number means, what lives where, and how far one click should go.",
  },
  {
    id: "modes",
    link: "/learn/modes-and-filters",
    title: "Modes and Filters",
    short: "Mode",
    question: "Why does it quack?",
    text: "AM, FM, USB and LSB, how wide to listen, and how to tune in a voice.",
  },
  {
    id: "sun",
    link: "/learn/day-night-and-the-sun",
    title: "Day, Night and the Sun",
    short: "Hour",
    question: "Which band at this hour?",
    text: "How a signal gets here from another continent, and why the sun decides.",
  },
  {
    id: "noise",
    link: "/learn/signal-and-noise",
    title: "Signal and Noise",
    short: "Signal",
    question: "Loud, but is it clear?",
    text: "The two numbers to watch, and how to find what is buzzing at home.",
  },
  {
    id: "antenna",
    link: "/learn/antennas/",
    title: "Your Antenna",
    short: "Antenna",
    question: "How do I hold the rod?",
    text: "Set it for the station you are on, and check it with the radio's own numbers.",
  },
  {
    id: "stations",
    link: "/learn/finding-a-station",
    title: "Finding a Station",
    short: "Station",
    question: "Who is that, and when?",
    text: "Read a schedule, think in UTC, and what to check when nothing is there.",
  },
];
