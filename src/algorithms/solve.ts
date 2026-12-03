import {
  type Algorithm,
  type Options,
  type Result,
  newMetrics,
} from "./solverTypes";
import { validInput, sudokuRows, reconstruct } from "./exactCover";
import { DancingLinks } from "./dancingLinks";
import { algorithmX } from "./algorithmX";
import { backtracking } from "./backtracking";
export function solve(
  board: number[],
  algorithm: Algorithm = "dlx-min",
  options: Options = {},
): Result {
  const start = performance.now();
  if (!validInput(board))
    return {
      status: "invalid",
      solutions: [],
      events: [],
      metrics: newMetrics(algorithm !== "bt" && algorithm !== "mrv"),
      truncated: false,
      exhausted: true,
    };
  if (algorithm === "bt" || algorithm === "mrv") {
    const pre = performance.now() - start;
    const result = backtracking(board, algorithm === "mrv", {
      ...options,
      timeoutMs: Math.max(0, (options.timeoutMs ?? 5000) - pre),
    });
    result.metrics.preprocessingMs += pre;
    result.metrics.totalMs = performance.now() - start;
    return result;
  }
  const rows = sudokuRows(board),
    opts = {
      ...options,
      strategy: algorithm.endsWith("first")
        ? ("first" as const)
        : ("minimum" as const),
    };
  const dlx = algorithm.startsWith("dlx")
    ? new DancingLinks(rows, 324)
    : undefined;
  const pre = performance.now() - start;
  const result = dlx
    ? dlx.solve({
        ...opts,
        timeoutMs: Math.max(0, (options.timeoutMs ?? 5000) - pre),
      })
    : algorithmX(rows, 324, {
        ...opts,
        timeoutMs: Math.max(0, (options.timeoutMs ?? 5000) - pre),
      });
  result.solutions = result.solutions.map(reconstruct);
  result.metrics.preprocessingMs += pre;
  result.metrics.totalMs = performance.now() - start;
  return result;
}
