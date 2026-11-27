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
];

const atsMini = "/receivers/ats-mini-berndt/";
const receivers = [
  {
    text: "ATS Mini V4 (Berndt)",
    items: [
      { text: "Overview", link: atsMini },
      { text: "Quick Start", link: `${atsMini}quick-start` },
      { text: "Files and Formats", link: `${atsMini}files` },
      { text: "Controls", link: `${atsMini}controls` },
      { text: "Scanning and Decoders", link: `${atsMini}scanning-and-decoders` },
      { text: "Remote Control", link: `${atsMini}remote-control` },
      { text: "Troubleshooting", link: `${atsMini}troubleshooting` },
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
      { text: "Evening Planner", link: "/tools/evening", activeMatch: "^/tools/" },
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
