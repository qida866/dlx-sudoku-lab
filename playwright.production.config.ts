import { defineConfig } from "@playwright/test";
import config from "./playwright.config";
export default defineConfig(config, {
  use: { ...config.use, baseURL: "http://127.0.0.1:4175" },
  reporter: [
    ["list"],
    ["json", { outputFile: "work/e2e-production-results.json" }],
  ],
  webServer: {
    command: "npm run build && npm run preview -- --port 4175 --strictPort",
    url: "http://127.0.0.1:4175",
    reuseExistingServer: false,
  },
});
