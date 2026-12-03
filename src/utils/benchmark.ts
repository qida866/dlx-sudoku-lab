import { solve } from "../algorithms/solve";
import { validSolution } from "../algorithms/exactCover";
import { type Algorithm, type Metrics } from "../algorithms/solverTypes";
export interface Puzzle {
  id: string;
  group: string;
  board: number[];
}
export interface Run {
  puzzle: string;
  group: string;
  algorithm: Algorithm;
  repetition: number;
  status: string;
  valid: boolean;
  metrics: Metrics;
}
export interface Summary {
  algorithm: Algorithm;
  runs: number;
  successes: number;
  timeouts: number;
  medianMs: number | null;
  q1: number | null;
  q3: number | null;
  nodes: number | null;
  backtracks: number | null;
  preprocessingMs: number | null;
  searchMs: number | null;
}
export const quantile = (a: number[], q: number) => {
  if (!a.length) return null;
  const sorted = [...a].sort((a, b) => a - b),
    p = (sorted.length - 1) * q,
    i = Math.floor(p);
  return sorted[i] + (sorted[Math.ceil(p)] - sorted[i]) * (p - i);
};
export function summarize(runs: Run[]): Summary[] {
  return [...new Set(runs.map((r) => r.algorithm))].map((algorithm) => {
    const all = runs.filter((r) => r.algorithm === algorithm),
      ok = all.filter((r) => r.status === "solved" && r.valid);
    const med = (key: keyof Metrics) =>
      quantile(
        ok.map((r) => r.metrics[key] ?? 0),
        0.5,
      );
    return {
      algorithm,
      runs: all.length,
      successes: ok.length,
      timeouts: all.filter((r) => r.status === "timeout").length,
      medianMs: med("totalMs"),
      q1: quantile(
        ok.map((r) => r.metrics.totalMs),
        0.25,
      ),
      q3: quantile(
        ok.map((r) => r.metrics.totalMs),
        0.75,
      ),
      nodes: med("searchNodes"),
      backtracks: med("backtracks"),
      preprocessingMs: med("preprocessingMs"),
      searchMs: med("searchMs"),
    };
  });
}
export function runOne(
  p: Puzzle,
  algorithm: Algorithm,
  repetition: number,
  timeoutMs: number,
): Run {
  const r = solve(p.board, algorithm, { limit: 1, timeoutMs, trace: false });
  return {
    puzzle: p.id,
    group: p.group,
    algorithm,
    repetition,
    status: r.status,
    valid: !!r.solutions[0] && validSolution(r.solutions[0], p.board),
    metrics: r.metrics,
  };
}
export function schedule(
  puzzles: Puzzle[],
  algorithms: Algorithm[],
  repetitions: number,
  seed: number,
) {
  let state = seed >>> 0;
  const jobs = puzzles.flatMap((p) =>
    algorithms.flatMap((a) =>
      Array.from({ length: repetitions }, (_, rep) => ({ p, a, rep })),
    ),
  );
  for (let i = jobs.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [jobs[i], jobs[j]] = [jobs[j], jobs[i]];
  }
  return jobs;
}
export function csv(runs: Run[]) {
  const keys: (keyof Metrics)[] = [
    "preprocessingMs",
    "searchMs",
    "totalMs",
    "recursiveCalls",
    "searchNodes",
    "candidateAttempts",
    "backtracks",
    "maxDepth",
    "covers",
    "uncovers",
  ];
  return [
    [
      "puzzle",
      "group",
      "algorithm",
      "repetition",
      "status",
      "valid",
      ...keys,
    ].join(","),
    ...runs.map((r) =>
      [
        r.puzzle,
        r.group,
        r.algorithm,
        r.repetition,
        r.status,
        r.valid,
        ...keys.map((k) => r.metrics[k] ?? "N/A"),
      ].join(","),
    ),
  ].join("\n");
}
