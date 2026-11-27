import { defineConfig } from "vitepress";

// GitHub Pages serves a project site under /<repo>/; the workflow sets BASE_PATH
// from actions/configure-pages. Locally it is "/".
const base = process.env.BASE_PATH ?? "/";

const guide = [
  { text: "The Challenge", link: "/guide/the-challenge" },
  { text: "Sources", link: "/guide/sources" },
  { text: "How We Calculate", link: "/guide/how-we-calculate" },
  { text: "Your Radio", link: "/guide/your-radio" },
];

export default defineConfig({
  srcDir: "docs",
  base,
  lang: "en-US",
  title: "EiBi Explorer",
  description:
    "What can I hear on my radio this evening? Shortwave and mediumwave schedules from EiBi, ranked for your location, time, and conditions.",
  cleanUrls: true,
  lastUpdated: true,
  head: [["link", { rel: "icon", type: "image/svg+xml", href: `${base}icon.svg` }]],
  themeConfig: {
    logo: "/icon.svg",
    search: { provider: "local" },
    nav: [
      { text: "Guide", link: guide[0].link, activeMatch: "^/guide/" },
      { text: "Evening Planner", link: "/tools/evening", activeMatch: "^/tools/" },
    ],
    sidebar: { "/guide/": [{ text: "Guide", items: guide }] },
    outline: { level: "deep" },
    footer: {
      message:
        "Schedules: EiBi (eibispace.de), free to copy and distribute. Conditions: NOAA SWPC, Open-Meteo.",
    },
  },
});
