import { describe, it, expect } from "vitest";
import {
  encode,
  decode,
  constraints,
  constraintName,
  sudokuRows,
  validInput,
  validSolution,
  conflicts,
  teachingRows,
  backtrackRows,
} from "../algorithms/exactCover";
import { DancingLinks, type Node } from "../algorithms/dancingLinks";
import { algorithmX } from "../algorithms/algorithmX";
import { solve } from "../algorithms/solve";
import { algorithms, type Algorithm } from "../algorithms/solverTypes";
import { presets } from "../datasets/presets";
import dataset from "../datasets/generated.json";
import { csv, quantile, runOne, schedule, summarize } from "../utils/benchmark";
const configs = Object.keys(algorithms) as Algorithm[];
function signature(d: DancingLinks) {
  const all: Node[] = [d.root, ...d.columns, ...d.nodes];
  return all.map((n) => [
    n.row,
    all.indexOf(n.left),
    all.indexOf(n.right),
    all.indexOf(n.up),
    all.indexOf(n.down),
    n.column.name,
    "size" in n ? n.size : null,
  ]);
}
function brute(rows: Map<number, number[]>, width: number) {
  const entries = [...rows];
  const result: string[] = [];
  for (let mask = 0; mask < 2 ** entries.length; mask++) {
    const counts = Array(width).fill(0),
      chosen = [];
    for (let i = 0; i < entries.length; i++)
      if (mask & (1 << i)) {
        chosen.push(entries[i][0]);
        for (const c of entries[i][1]) counts[c]++;
      }
    if (counts.every((c) => c === 1))
      result.push(chosen.sort((a, b) => a - b).join(","));
  }
  return result.sort();
}
describe("Sudoku encoding and validation", () => {
  it("round trips all 729 candidates with four distinct constraints", () => {
    for (let id = 0; id < 729; id++) {
      const { r, c, d } = decode(id);
      expect(encode(r, c, d)).toBe(id);
      const cs = constraints(id);
      expect(new Set(cs).size).toBe(4);
      expect(cs.map((c) => Math.floor(c / 81))).toEqual([0, 1, 2, 3]);
    }
    expect(constraints(encode(0, 2, 4))).toEqual([2, 84, 183, 246]);
  });
  it("has 729 rows, 324 covered columns, 2916 ones", () => {
    const rows = sudokuRows();
    expect(rows.size).toBe(729);
    expect([...rows.values()].flat()).toHaveLength(2916);
    expect(new Set([...rows.values()].flat()).size).toBe(324);
  });
  it("rejects malformed and conflicting inputs and incomplete solutions", () => {
    expect(validInput([])).toBe(false);
    expect(validInput(Array(81).fill(10))).toBe(false);
    expect(validInput(Array(81).fill(NaN))).toBe(false);
    expect(validInput(presets["Invalid Puzzle"])).toBe(false);
    expect(conflicts(presets["Invalid Puzzle"])).toContain(0);
    expect(validInput(presets["Unsolvable Puzzle"])).toBe(true);
    expect(validSolution(presets.Easy, presets.Easy)).toBe(false);
    expect(validSolution(presets["Already Solved"], presets.Easy)).toBe(true);
    const wrong = [...presets.Easy];
    wrong[0] = 1;
    expect(validSolution(presets["Already Solved"], wrong)).toBe(false);
    expect(() => encode(9, 0, 1)).toThrow();
    expect(() => decode(-1)).toThrow();
    expect(() => sudokuRows(presets["Invalid Puzzle"])).toThrow();
  });
  it("retains only candidates compatible with givens", () => {
    const rows = sudokuRows(presets.Easy);
    expect(rows.size).toBeLessThan(729);
    for (const [id] of rows) {
      const { r, c, d } = decode(id);
      if (presets.Easy[r * 9 + c]) expect(d).toBe(presets.Easy[r * 9 + c]);
    }
  });
});
describe("DLX circular structure and inverse operations", () => {
  it("creates all nodes with consistent row and column rings", () => {
    const d = new DancingLinks(sudokuRows(), 324);
    expect(d.nodes).toHaveLength(2916);
    expect(d.columns.every((c) => c.size === 9)).toBe(true);
    expect(d.assertInvariants()).toBe(true);
  });
  it("restores all pointers, headers and sizes after each cover and nested covers", () => {
    const d = new DancingLinks(teachingRows, 7),
      before = signature(d);
    for (const c of d.columns) {
      d.cover(c);
      d.assertInvariants();
      d.uncover(c);
      expect(signature(d)).toEqual(before);
    }
    const a = d.columns[0];
    d.cover(a);
    const b = d.chooseColumn("minimum");
    d.cover(b);
    d.assertInvariants();
    d.uncover(b);
    d.uncover(a);
    expect(signature(d)).toEqual(before);
  });
  it("restores after first-solution stop, repeated search, counting and timeout", () => {
    const d = new DancingLinks(sudokuRows(), 324),
      before = signature(d);
    for (const options of [
      { limit: 1 },
      { limit: 2 },
      { timeoutMs: 0 },
      { limit: 1 },
    ]) {
      const r = d.solve(options);
      expect(signature(d)).toEqual(before);
      expect(d.assertInvariants()).toBe(true);
      if (options.timeoutMs === 0) expect(r.status).toBe("timeout");
      else expect(r.solutions.length).toBe(options.limit);
    }
    expect(() => d.solve({ limit: 0 })).toThrow();
  });
  it("records a genuine dead end and restoration", () => {
    const d = new DancingLinks(backtrackRows, 3),
      before = d.snapshot(),
      r = d.solve({
        strategy: "first",
        trace: true,
        snapshots: true,
        limit: 10,
      });
    expect(r.solutions).toEqual([[1, 2]]);
    expect(r.events.some((e) => e.type === "dead-end")).toBe(true);
    expect(r.events.some((e) => e.type === "uncover")).toBe(true);
    expect(r.metrics.backtracks).toBeGreaterThan(0);
    expect(d.snapshot()).toEqual(before);
    expect(r.metrics.covers).toBe(r.metrics.uncovers);
  });
  it("classic exact cover is R4, R1, R5", () => {
    const r = new DancingLinks(teachingRows, 7).countSolutions(10);
    expect(r.solutions.map((s) => [...s].sort((a, b) => a - b))).toEqual([
      [0, 3, 4],
    ]);
    expect(r.exhausted).toBe(true);
  });
  it("bounds trace recording without truncating solving", () => {
    const r = solve(presets.Easy, "dlx-min", { trace: true, traceLimit: 3 });
    expect(r.events).toHaveLength(3);
    expect(r.truncated).toBe(true);
    expect(validSolution(r.solutions[0], presets.Easy)).toBe(true);
  });
});
describe("independent brute-force exact-cover oracle", () => {
  it("matches both representations and strategies on 100 seeded small matrices", () => {
    let seed = 119;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    for (let n = 0; n < 100; n++) {
      const rows = new Map<number, number[]>();
      for (let r = 0; r < 7; r++) {
        const cs = [0, 1, 2, 3, 4].filter(() => random() < 0.35);
        if (cs.length) rows.set(r, cs);
      }
      const expected = brute(rows, 5);
      for (const strategy of ["first", "minimum"] as const) {
        const d = new DancingLinks(rows, 5),
          before = signature(d);
        const a = d.solve({ limit: 1000, strategy }),
          b = algorithmX(rows, 5, { limit: 1000, strategy });
        const normalize = (s: number[][]) =>
          s.map((r) => [...r].sort((a, b) => a - b).join(",")).sort();
        expect(normalize(a.solutions)).toEqual(expected);
        expect(normalize(b.solutions)).toEqual(expected);
        expect(a.metrics.searchNodes).toBe(b.metrics.searchNodes);
        expect(a.metrics.backtracks).toBe(b.metrics.backtracks);
        expect(signature(d)).toEqual(before);
      }
    }
  });
});
describe("cross-algorithm Sudoku integration", () => {
  for (const name of ["Easy", "Medium", "Extremely Hard", "Already Solved"])
    it(`all six configurations agree on ${name}`, () => {
      const reference = solve(presets[name], "dlx-min", {
        limit: 2,
        timeoutMs: 15000,
      });
      expect(reference.solutions).toHaveLength(1);
      expect(reference.exhausted).toBe(true);
      for (const algorithm of configs) {
        const r = solve(presets[name], algorithm, {
          limit: 1,
          timeoutMs: 15000,
        });
        expect(r.status, algorithm).toBe("solved");
        expect(r.solutions[0], algorithm).toEqual(reference.solutions[0]);
        expect(validSolution(r.solutions[0], presets[name])).toBe(true);
      }
    }, 30000);
  for (const name of [
    "Invalid Puzzle",
    "Unsolvable Puzzle",
    "Multiple Solutions",
    "Empty Board",
  ])
    it(`handles ${name} across all configurations`, () => {
      for (const a of configs) {
        const r = solve(presets[name], a, { limit: 2, timeoutMs: 5000 });
        if (name === "Invalid Puzzle") expect(r.status).toBe("invalid");
        else if (name === "Unsolvable Puzzle")
          expect(r.status).toBe("unsolvable");
        else {
          expect(r.solutions).toHaveLength(2);
          for (const b of r.solutions)
            expect(validSolution(b, presets[name])).toBe(true);
        }
      }
    }, 30000);
  it("hard sparse input is solved by minimum-column search; other searches respect their deadline", () => {
    const reference = solve(presets.Hard, "dlx-min", { limit: 2 });
    expect(reference.solutions).toHaveLength(1);
    expect(reference.exhausted).toBe(true);
    for (const a of configs) {
      const r = solve(presets.Hard, a, { timeoutMs: 250 });
      expect(["solved", "timeout"]).toContain(r.status);
      if (a.endsWith("min") || a === "mrv") expect(r.status).toBe("solved");
      if (r.status === "solved")
        expect(r.solutions[0]).toEqual(reference.solutions[0]);
      else expect(r.exhausted).toBe(false);
    }
  });
  it("all generated puzzles have exactly one valid, matching answer", () => {
    expect(dataset.puzzles).toHaveLength(40);
    for (const p of dataset.puzzles) {
      const r = solve(p.board, "dlx-min", { limit: 2 });
      expect(r.exhausted).toBe(true);
      expect(r.solutions).toEqual([p.answer]);
      expect(validSolution(p.answer, p.board)).toBe(true);
    }
  });
  it("exact-cover strategies preserve matching search trees on Sudoku", () => {
    for (const strategy of ["first", "min"]) {
      const a = solve(presets.Easy, `ax-${strategy}` as Algorithm),
        d = solve(presets.Easy, `dlx-${strategy}` as Algorithm);
      expect(a.metrics.searchNodes).toBe(d.metrics.searchNodes);
      expect(a.metrics.backtracks).toBe(d.metrics.backtracks);
    }
  });
});
describe("trace semantics", () => {
  it("records removed and restored node activity from actual pointers", () => {
    const d = new DancingLinks(backtrackRows, 3);
    const initial = d.snapshot();
    d.cover(d.columns[0]);
    const covered = d.snapshot();
    expect(covered.nodes!.filter((n) => n.active).length).toBeLessThan(
      initial.nodes!.filter((n) => n.active).length,
    );
    for (const node of d.nodes) {
      const sample = covered.nodes!.find(
        (n) => n.row === node.row && n.col === node.column.name,
      )!;
      expect(sample.up).toBe(node.up.row);
      expect(sample.down).toBe(node.down.row);
    }
    d.uncover(d.columns[0]);
    expect(d.snapshot()).toEqual(initial);
  });
  it("labels constraints and records conventional Algorithm X snapshots", () => {
    expect([2, 84, 183, 246].map(constraintName)).toEqual([
      "Cell r1c3",
      "Row 1 · digit 4",
      "Column 3 · digit 4",
      "Box 1 · digit 4",
    ]);
    const r = algorithmX(backtrackRows, 3, {
      strategy: "first",
      trace: true,
      snapshots: true,
      limit: 10,
    });
    expect(r.events.some((e) => e.type === "dead-end")).toBe(true);
    expect(
      r.events.find((e) => e.type === "solution")!.snapshot!.columns,
    ).toEqual([]);
    expect(r.metrics.covers).toBe(r.metrics.uncovers);
  });
});
describe("benchmark integrity", () => {
  it("uses deterministic randomized scheduling", () => {
    const p = dataset.puzzles.slice(0, 2);
    expect(schedule(p, configs, 3, 42)).toEqual(schedule(p, configs, 3, 42));
    expect(schedule(p, configs, 3, 42)).not.toEqual(
      schedule(p, configs, 3, 43),
    );
  });
  it("excludes timeouts from timing summaries and exports N/A for inapplicable counters", () => {
    const success = runOne(dataset.puzzles[0], "mrv", 0, 1000),
      timeout = runOne(dataset.puzzles[0], "mrv", 1, 0);
    expect(success.valid).toBe(true);
    expect(timeout.status).toBe("timeout");
    const s = summarize([success, timeout])[0];
    expect(s.successes).toBe(1);
    expect(s.timeouts).toBe(1);
    expect(s.medianMs).toBe(success.metrics.totalMs);
    expect(csv([success])).toContain("N/A");
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantile([], 0.5)).toBeNull();
  });
});
