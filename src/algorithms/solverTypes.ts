export type Strategy = "first" | "minimum";
export type Algorithm =
  "bt" | "mrv" | "ax-first" | "ax-min" | "dlx-first" | "dlx-min";
export const algorithms: Record<Algorithm, string> = {
  bt: "Traditional backtracking",
  mrv: "Backtracking + MRV",
  "ax-first": "Algorithm X · first",
  "ax-min": "Algorithm X · minimum",
  "dlx-first": "DLX · first",
  "dlx-min": "DLX · minimum",
};
export interface Metrics {
  preprocessingMs: number;
  searchMs: number;
  totalMs: number;
  recursiveCalls: number;
  searchNodes: number;
  candidateAttempts: number;
  backtracks: number;
  maxDepth: number;
  covers: number | null;
  uncovers: number | null;
}
export interface Snapshot {
  columns: number[];
  sizes: number[];
  rows: number[];
  nodes?: {
    active: boolean;
    row: number;
    col: number;
    up: number;
    down: number;
    left: number;
    right: number;
  }[];
}
export interface TraceEvent {
  type:
    | "choose"
    | "select"
    | "cover"
    | "uncover"
    | "backtrack"
    | "dead-end"
    | "solution";
  depth: number;
  column?: number;
  row?: number;
  path: number[];
  snapshot?: Snapshot;
  metrics: Metrics;
}
export interface Options {
  limit?: number;
  timeoutMs?: number;
  strategy?: Strategy;
  trace?: boolean;
  traceLimit?: number;
  snapshots?: boolean;
}
export interface Result {
  solutions: number[][];
  metrics: Metrics;
  events: TraceEvent[];
  status: "solved" | "unsolvable" | "invalid" | "timeout";
  truncated: boolean;
  exhausted: boolean;
}
export const newMetrics = (linked = true): Metrics => ({
  preprocessingMs: 0,
  searchMs: 0,
  totalMs: 0,
  recursiveCalls: 0,
  searchNodes: 0,
  candidateAttempts: 0,
  backtracks: 0,
  maxDepth: 0,
  covers: linked ? 0 : null,
  uncovers: linked ? 0 : null,
});
export class Context {
  metrics: Metrics;
  events: TraceEvent[] = [];
  solutions: number[][] = [];
  start = performance.now();
  deadline: number;
  truncated = false;
  timedOut = false;
  stopped = false;
  constructor(
    public options: Options = {},
    linked = true,
  ) {
    this.metrics = newMetrics(linked);
    this.deadline = this.start + (options.timeoutMs ?? 5000);
    if (!Number.isInteger(options.limit ?? 1) || (options.limit ?? 1) < 1)
      throw new Error("Solution limit must be a positive integer");
  }
  stop() {
    if (this.solutions.length >= (this.options.limit ?? 1)) return true;
    if (performance.now() >= this.deadline) this.timedOut = true;
    return this.timedOut || this.solutions.length >= (this.options.limit ?? 1);
  }
  emit(
    type: TraceEvent["type"],
    path: number[],
    row?: number,
    column?: number,
    snapshot?: () => Snapshot,
  ) {
    if (!this.options.trace) return;
    if (this.events.length >= (this.options.traceLimit ?? 5000)) {
      this.truncated = true;
      return;
    }
    this.events.push({
      type,
      depth: path.length,
      row,
      column,
      path: [...path],
      snapshot: this.options.snapshots ? snapshot?.() : undefined,
      metrics: { ...this.metrics },
    });
  }
  finish(pre: number, searchStart: number): Result {
    this.metrics.preprocessingMs = pre;
    this.metrics.searchMs = performance.now() - searchStart;
    this.metrics.totalMs = performance.now() - this.start;
    return {
      solutions: this.solutions,
      metrics: this.metrics,
      events: this.events,
      status: this.timedOut
        ? "timeout"
        : this.solutions.length
          ? "solved"
          : "unsolvable",
      truncated: this.truncated,
      exhausted: !this.stopped && !this.timedOut,
    };
  }
}
