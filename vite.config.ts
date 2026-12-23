import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    categories: { correctness: "error", suspicious: "warn" },
    rules: { "no-console": "off" },
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: [".vitepress/dist", ".vitepress/cache", "docs/public/data"],
  },
  test: {
    include: [
      "src/**/*.test.ts",
      "regions/**/*.test.ts",
      "scripts/**/*.test.ts",
      ".vitepress/*.test.ts",
      ".vitepress/chatgpt/*.test.ts",
    ],
  },
});
