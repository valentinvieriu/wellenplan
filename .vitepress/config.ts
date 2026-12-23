import { resolve } from "node:path";
import { defineConfig } from "vitepress";
import { CHATGPT_PATH } from "../src/adapters/llm/chatgpt-plan.ts";
import wellenplan from "../wellenplan.config.ts";
import { drawings } from "./drawings.ts";
import { learn, planner, project, radioControl, receivers } from "./sidebars.ts";

// GitHub Pages serves a project site under /<repo>/; the workflow sets BASE_PATH
// from actions/configure-pages. Locally it is "/".
const base = process.env.BASE_PATH ?? "/";

// Local, git-ignored state of the dev server (the ChatGPT plan sign-in).
const LOCAL_DIR = ".wellenplan";

const receiver = wellenplan.receiver;
const handbook = receiver.docsPath ? receivers[receiver.id] : undefined;

export default defineConfig({
  srcDir: "docs",
  base,
  lang: "en-US",
  title: wellenplan.site.title,
  description: wellenplan.site.description,
  cleanUrls: true,
  markdown: {
    // SVG drawings go into the page inline, in the site's colours.
    config: (md) => drawings(md, resolve(import.meta.dirname, "../docs")),
  },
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
    // Knowledge first (Learn, the receiver's handbook), then the tools. The
    // divider before the tools is drawn in theme/style.css.
    nav: [
      { text: "Learn", link: "/learn/radio-basics", activeMatch: "^/learn/" },
      ...(receiver.docsPath && handbook
        ? [
            {
              text: receiver.shortLabel ?? receiver.label,
              link: receiver.docsPath,
              activeMatch: `^${receiver.docsPath}`,
            },
          ]
        : []),
      { text: "Planner", link: "/planner/", activeMatch: "^/(planner|tools/evening)" },
      { text: "Radio Control", link: "/radio-control/", activeMatch: "^/radio-control/" },
    ],
    sidebar: {
      "/learn/": learn,
      "/planner/": planner,
      "/radio-control/": radioControl,
      "/project/": project,
      ...(receiver.docsPath && handbook ? { [receiver.docsPath]: handbook } : {}),
    },
    outline: { level: "deep" },
    footer: {
      message:
        "Schedules: EiBi (eibispace.de), free to copy and distribute. Conditions: NOAA SWPC, Open-Meteo.",
    },
  },
});
