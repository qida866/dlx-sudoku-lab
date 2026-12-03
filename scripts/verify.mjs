import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { sourceHash } from "./source-hash.mjs";
mkdirSync("work", { recursive: true });
mkdirSync("results", { recursive: true });
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const specs = [
  [
    "unit",
    "run",
    "test",
    "--",
    "--reporter=json",
    "--outputFile=work/unit-results.json",
  ],
  ["coverage", "run", "test:coverage"],
  ["typecheck", "run", "typecheck"],
  ["lint", "run", "lint"],
  ["build", "run", "build"],
  ["production", "run", "check:production"],
  ["e2e", "run", "test:e2e"],
  ["e2e-production", "run", "test:e2e:production"],
];
const results = [];
for (const [id, ...args] of specs) {
  console.log(`Checking ${id}…`);
  const begin = Date.now();
  const r = spawnSync(
    process.env.npm_execpath ? process.execPath : npm,
    process.env.npm_execpath ? [process.env.npm_execpath, ...args] : args,
    {
      encoding: "utf8",
      timeout: 300000,
      maxBuffer: 12 * 1024 * 1024,
    },
  );
  const log = (r.stdout ?? "") + (r.stderr ?? "");
  writeFileSync(`work/${id}-run.log`, log);
  const blocked =
    r.status !== 0 &&
    log.includes("browserType.launch:") &&
    !log.includes("expect(received)");
  const entry = {
    check: id,
    command: `npm ${args.join(" ")}`,
    status: r.status === 0 ? "passed" : blocked ? "blocked" : "failed",
    exitCode: r.status,
    elapsedMs: Date.now() - begin,
  };
  if (blocked)
    entry.reason =
      "Browser process launch denied/closed before assertions; see local work log and playwright-diagnostic.json";
  if (id === "unit" && existsSync("work/unit-results.json")) {
    const j = JSON.parse(readFileSync("work/unit-results.json", "utf8"));
    entry.tests = {
      passed: j.numPassedTests,
      failed: j.numFailedTests,
      total: j.numTotalTests,
    };
  }
  if (id === "coverage" && existsSync("coverage/coverage-summary.json"))
    entry.coverage = JSON.parse(
      readFileSync("coverage/coverage-summary.json", "utf8"),
    ).total;
  results.push(entry);
  console.log(`${id}: ${entry.status}`);
  if (entry.status === "failed") console.log(log.slice(-2000));
}
const report = {
  checkedAt: new Date().toISOString(),
  sourceSha256: sourceHash(),
  runtime: process.version,
  platform: process.platform,
  results,
};
writeFileSync(
  "results/verification.json",
  JSON.stringify(report, null, 2) + "\n",
);
process.exitCode = results.every((r) => r.status === "passed") ? 0 : 1;
