import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
// Keep the Chromium sandbox enabled. Test both supported bundled distributions.
process.env.PLAYWRIGHT_BROWSERS_PATH = resolve(".cache/ms-playwright");
process.env.TMPDIR = resolve(".cache/tmp");
await mkdir(process.env.TMPDIR, { recursive: true });
const { chromium } = await import("@playwright/test");
const attempts = [];
for (const channel of [undefined, "chromium"]) {
  try {
    const browser = await chromium.launch({
      headless: true,
      chromiumSandbox: true,
      channel,
      timeout: 10000,
    });
    const page = await browser.newPage();
    await page.setContent("<h1>Browser launch check</h1>");
    attempts.push({
      channel: channel ?? "headless-shell",
      passed: (await page.title()) === "",
      version: browser.version(),
    });
    await browser.close();
  } catch (error) {
    const message = String(error);
    attempts.push({
      channel: channel ?? "headless-shell",
      passed: false,
      reason: message.includes("MachPortRendezvous")
        ? "Host denied macOS MachPortRendezvous registration"
        : message.split("\n")[0],
    });
    await writeFile(
      `work/playwright-${channel ?? "shell"}-diagnostic.log`,
      message,
    );
  }
}
const report = {
  checkedAt: new Date().toISOString(),
  platform: process.platform,
  chromiumSandbox: true,
  attempts,
};
await writeFile(
  "results/playwright-diagnostic.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
