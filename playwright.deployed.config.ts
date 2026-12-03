import { defineConfig } from "@playwright/test";
import config from "./playwright.config";

const target = new URL(process.env.DEPLOYED_URL ?? "");
if (
  target.protocol !== "https:" ||
  !target.hostname.endsWith(".vercel.app") ||
  target.username ||
  target.password ||
  target.port ||
  target.pathname !== "/" ||
  target.search ||
  target.hash
) {
  throw new Error(
    "DEPLOYED_URL must be a public https://<project>.vercel.app origin.",
  );
}

// Use the unchanged classroom scenarios against the real public website.
// No local server, saved login, cookies or protection-bypass token is supplied.
export default defineConfig(config, {
  use: { ...config.use, baseURL: target.origin },
  webServer: [],
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/deployed" }],
    ["json", { outputFile: "work/e2e-deployed-results.json" }],
  ],
});
