import { mkdir, cp, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
const target = "release/offline";
await mkdir(`${target}/scripts`, { recursive: true });
await cp("dist", `${target}/dist`, { recursive: true });
await cp("docs", `${target}/docs`, { recursive: true });
await cp("scripts/offline-server.mjs", `${target}/scripts/offline-server.mjs`);
await mkdir(`${target}/results`, { recursive: true });
for (const name of ["benchmark.json", "benchmark.csv"])
  await cp(`results/${name}`, `${target}/results/${name}`);
await writeFile(
  `${target}/README-OFFLINE.md`,
  "# Offline demo\n\nRequires Node 22 or later. From this folder run `node scripts/offline-server.mjs`, then open http://127.0.0.1:4173. No npm install or internet connection is needed. See docs/OFFLINE_DEMO.md and docs/DEMO_SCRIPT.md.\n",
);
const r = spawnSync(
  "tar",
  ["-czf", "release/dlx-sudoku-lab-offline.tar.gz", "-C", target, "."],
  { stdio: "inherit" },
);
if (r.status !== 0)
  throw Error("Archive creation failed; use release/offline directly.");
console.log("Created release/dlx-sudoku-lab-offline.tar.gz");
