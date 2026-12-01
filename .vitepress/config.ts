import { resolve } from "node:path";
import { defineConfig } from "vitepress";
import { CHATGPT_PATH } from "../src/adapters/llm/chatgpt-plan.ts";
import wellenplan from "../wellenplan.config.ts";

// GitHub Pages serves a project site under /<repo>/; the workflow sets BASE_PATH
// from actions/configure-pages. Locally it is "/".
const base = process.env.BASE_PATH ?? "/";

// The Radio page (docs/tools/radio.md) works on a local copy only, so the
// navigation shows it only there (`vp run dev`).
const serving = process.argv.includes("dev");

// Local, git-ignored state of the dev server (the ChatGPT plan sign-in).
const LOCAL_DIR = ".wellenplan";

const guide = [
  { text: "The Challenge", link: "/guide/the-challenge" },
  { text: "Radio Basics", link: "/guide/radio-basics" },
  { text: "Using the Planner", link: "/guide/using-the-planner" },
  { text: "Sources", link: "/guide/sources" },
  { text: "How We Calculate", link: "/guide/how-we-calculate" },
  { text: "Your Radio", link: "/guide/your-radio" },
  { text: "Fork & Adapt", link: "/guide/fork-and-adapt" },
  { text: "Maintenance", link: "/guide/maintenance" },
];

const antennas = [
  { text: "Antenna Basics", link: "/guide/antennas/" },
  { text: "The Telescopic Antenna", link: "/guide/antennas/telescopic" },
  { text: "A Reel Wire (AN-80)", link: "/guide/antennas/reel-wire" },
  { text: "Controlling FM Reception", link: "/guide/antennas/fm" },
  { text: "Controlling AM Reception", link: "/guide/antennas/am" },
  { text: "Measuring Antennas", link: "/guide/antennas/measuring" },
  { text: "Measuring with a tinySA", link: "/guide/antennas/tinysa" },
  { text: "Measuring with a NanoVNA", link: "/guide/antennas/nanovna" },
  { text: "Design Rules", link: "/guide/antennas/design-rules" },
  { text: "Antenna Types", link: "/guide/antennas/types" },
  { text: "Build Sheets", link: "/guide/antennas/build-sheets" },
];

const atsMini = "/receivers/ats-mini-berndt/";
const receivers = [
  {
    text: "ATS Mini V4 (Berndt)",
    items: [
      { text: "Overview", link: atsMini },
      { text: "How It Is Organised", link: `${atsMini}concepts` },
      { text: "Quick Start", link: `${atsMini}quick-start` },
      { text: "Flashing", link: `${atsMini}flashing` },
      { text: "Everyday Use", link: `${atsMini}everyday-use` },
      { text: "Signal and Noise", link: `${atsMini}signal` },
      { text: "Antennas", link: `${atsMini}antennas` },
      { text: "Check on Your Radio", link: `${atsMini}check-on-your-radio` },
      { text: "Files and Formats", link: `${atsMini}files` },
      { text: "Controls", link: `${atsMini}controls` },
      { text: "Bands and Presets", link: `${atsMini}bands` },
      { text: "Inside the Firmware Image", link: `${atsMini}firmware-image` },
      { text: "Scanning", link: `${atsMini}scanning` },
      { text: "Decoders", link: `${atsMini}decoders` },
      { text: "Image Decoders", link: `${atsMini}image-decoders` },
      { text: "Remote Control", link: `${atsMini}remote-control` },
      { text: "TinySA Link", link: `${atsMini}tinysa` },
      { text: "Mini Radio Script", link: `${atsMini}mini-radio-script` },
      { text: "Band Notes", link: `${atsMini}band-notes` },
      { text: "Troubleshooting", link: `${atsMini}troubleshooting` },
      { text: "Changelog", link: `${atsMini}changelog` },
      { text: "Legacy (2025)", link: `${atsMini}legacy-2025` },
      { text: "Sources", link: `${atsMini}sources` },
    ],
  },
];

export default defineConfig({
  srcDir: "docs",
  base,
  lang: "en-US",
  title: wellenplan.site.title,
  description: wellenplan.site.description,
  cleanUrls: true,
  vite: {
    server: {
      fs: {
        // An explicit deny list replaces Vite's defaults; keep those and add the local state.
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem,key,p12,pfx,cer,der}",
          "**/.git/**",
          `**/${LOCAL_DIR}/**`,
        ],
      },
      watch: { ignored: [`**/${LOCAL_DIR}/**`] },
    },
    plugins: [
      // A ChatGPT plan for the assistant, in `vp run dev` only, never in the build
      // (.vitepress/chatgpt/server.ts, src/adapters/llm/chatgpt-plan.ts).
      {
        name: "chatgpt-plan",
        apply: "serve",
        async configureServer(server) {
          // VitePress serves docs/ as the Vite root.
          const directory = resolve(server.config.root, "..", LOCAL_DIR, "chatgpt");
          const { chatGPTHandler } = await import("./chatgpt/server.ts");
          server.middlewares.use(CHATGPT_PATH, chatGPTHandler(directory));
        },
      },
    ],
  },
  lastUpdated: true,
  head: [["link", { rel: "icon", type: "image/svg+xml", href: `${base}icon.svg` }]],
  themeConfig: {
    logo: "/icon.svg",
    search: { provider: "local" },
    nav: [
      { text: "Guide", link: guide[0].link, activeMatch: "^/guide/" },
      { text: "Receivers", link: atsMini, activeMatch: "^/receivers/" },
      { text: "Planner", link: "/tools/planner", activeMatch: "^/tools/(planner|evening)" },
      ...(serving ? [{ text: "Radio", link: "/tools/radio", activeMatch: "^/tools/radio" }] : []),
    ],
    sidebar: {
      "/guide/": [
        { text: "Guide", items: guide },
        { text: "Antennas", items: antennas },
      ],
      "/receivers/": [{ text: "Receivers", items: receivers }],
    },
    outline: { level: "deep" },
    footer: {
      message:
        "Schedules: EiBi (eibispace.de), free to copy and distribute. Conditions: NOAA SWPC, Open-Meteo.",
    },
  },
});
