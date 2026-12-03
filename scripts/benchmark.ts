import { writeFileSync } from "node:fs";
import os from "node:os";
import data from "../src/datasets/generated.json";
import { algorithms, type Algorithm } from "../src/algorithms/solverTypes";
import { runOne, schedule, summarize, csv } from "../src/utils/benchmark";
const config = {
  seed: 20261203,
  repetitions: 3,
  warmups: 1,
  timeoutMs: 1000,
  stop: "first solution",
  trace: false,
};
const selected = Object.keys(algorithms) as Algorithm[];
for (const p of data.puzzles)
  for (const a of selected) runOne(p, a, -1, config.timeoutMs);
const runs = schedule(
  data.puzzles,
  selected,
  config.repetitions,
  config.seed,
).map(({ p, a, rep }) => runOne(p, a, rep, config.timeoutMs));
const report = {
  createdAt: new Date().toISOString(),
  environment: {
    runtime: process.version,
    platform: process.platform,
    arch: process.arch,
    cpu: os.cpus()[0]?.model,
  },
  config,
  dataset: { seed: data.seed, count: data.puzzles.length, method: data.method },
  summary: summarize(runs),
  runs,
};
writeFileSync("results/benchmark.json", JSON.stringify(report, null, 2) + "\n");
writeFileSync("results/benchmark.csv", csv(runs) + "\n");
writeFileSync("public/benchmark.json", JSON.stringify(report));
console.table(report.summary);
console.log(`Saved ${runs.length} actual measurements.`);
