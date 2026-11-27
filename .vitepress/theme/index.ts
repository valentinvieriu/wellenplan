import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import { defineAsyncComponent } from "vue";
import "./style.css";

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // The tool loads only on its own page.
    app.component(
      "EveningPlanner",
      defineAsyncComponent(() => import("../../src/ui/components/evening-planner.vue")),
    );
  },
};

export default theme;
