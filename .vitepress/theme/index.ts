import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import { defineAsyncComponent } from "vue";
import RadioScreen from "../../src/ui/components/docs/radio-screen.vue";
import RadioSteps from "../../src/ui/components/docs/radio-steps.vue";
import "./style.css";
import "./drawings.css";

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // Screenshots of a receiver, for the Markdown pages.
    app.component("RadioScreen", RadioScreen);
    app.component("RadioSteps", RadioSteps);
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
