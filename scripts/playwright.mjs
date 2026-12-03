import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
const [mode = "test", ...args] = process.argv.slice(2);
const tmp = resolve(".cache/tmp");
mkdirSync(tmp, { recursive: true });
const result = spawnSync(
  process.execPath,
  [resolve("node_modules/@playwright/test/cli.js"), mode, ...args],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      PLAYWRIGHT_BROWSERS_PATH: resolve(".cache/ms-playwright"),
      TMPDIR: tmp,
      TEMP: tmp,
      TMP: tmp,
    },
  },
);
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
