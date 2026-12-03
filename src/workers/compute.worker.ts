import { solve } from "../algorithms/solve";
import { runOne, schedule, summarize } from "../utils/benchmark";
self.onmessage = ({ data }) => {
  if (data.kind === "solve") {
    self.postMessage({
      kind: "solved",
      result: solve(data.board, data.algorithm, {
        limit: 2,
        trace: true,
        traceLimit: 5000,
        timeoutMs: 5000,
      }),
    });
    return;
  }
  const { puzzles, algorithms, repetitions, seed, timeoutMs } = data;
  for (const p of puzzles)
    for (const a of algorithms) runOne(p, a, -1, timeoutMs);
  const jobs = schedule(puzzles, algorithms, repetitions, seed),
    runs = [];
  for (const [i, { p, a, rep }] of jobs.entries()) {
    runs.push(runOne(p, a, rep, timeoutMs));
    self.postMessage({
      kind: "progress",
      done: i + 1,
      total: jobs.length,
      run: runs.at(-1),
    });
  }
  self.postMessage({ kind: "benchmark", runs, summary: summarize(runs) });
};
