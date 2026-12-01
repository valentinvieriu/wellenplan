import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import { defineAsyncComponent } from "vue";
import "./style.css";

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // The tool loads only on its own page.
    app.component(
      "Planner",
      defineAsyncComponent(() => import("../../src/ui/components/planner.vue")),
    );
    app.component(
      "RadioPage",
      defineAsyncComponent(() => import("../../src/ui/components/radio-page.vue")),
    );
  },
};

export default theme;
