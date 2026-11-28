import { defineConfig } from "vitepress";
import wellenplan from "../wellenplan.config.ts";

// GitHub Pages serves a project site under /<repo>/; the workflow sets BASE_PATH
// from actions/configure-pages. Locally it is "/".
const base = process.env.BASE_PATH ?? "/";

const guide = [
  { text: "The Challenge", link: "/guide/the-challenge" },
  { text: "Sources", link: "/guide/sources" },
  { text: "How We Calculate", link: "/guide/how-we-calculate" },
  { text: "Your Radio", link: "/guide/your-radio" },
  { text: "Fork & Adapt", link: "/guide/fork-and-adapt" },
  { text: "Maintenance", link: "/guide/maintenance" },
];

const atsMini = "/receivers/ats-mini-berndt/";
const receivers = [
  {
    text: "ATS Mini V4 (Berndt)",
    items: [
      { text: "Overview", link: atsMini },
      { text: "Quick Start", link: `${atsMini}quick-start` },
      { text: "Flashing", link: `${atsMini}flashing` },
      { text: "Everyday Use", link: `${atsMini}everyday-use` },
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
  lastUpdated: true,
  head: [["link", { rel: "icon", type: "image/svg+xml", href: `${base}icon.svg` }]],
  themeConfig: {
    logo: "/icon.svg",
    search: { provider: "local" },
    nav: [
      { text: "Guide", link: guide[0].link, activeMatch: "^/guide/" },
      { text: "Receivers", link: atsMini, activeMatch: "^/receivers/" },
      { text: "Planner", link: "/tools/planner", activeMatch: "^/tools/" },
    ],
    sidebar: {
      "/guide/": [{ text: "Guide", items: guide }],
      "/receivers/": [{ text: "Receivers", items: receivers }],
    },
    outline: { level: "deep" },
    footer: {
      message:
        "Schedules: EiBi (eibispace.de), free to copy and distribute. Conditions: NOAA SWPC, Open-Meteo.",
    },
  },
});
