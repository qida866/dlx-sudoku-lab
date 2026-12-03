import { describe, it, expect, vi } from "vitest";
import { pageFromPath, pageUrl } from "../utils/routes";
import { Context } from "../algorithms/solverTypes";
import { solve } from "../algorithms/solve";
import { presets } from "../datasets/presets";

describe("refresh-safe routes", () => {
  it("round trips every page under root and repository subpaths", () => {
    for (const base of ["/", "/dlx-sudoku-lab/"])
      for (const page of [
        "Overview",
        "Solver",
        "Lab",
        "Benchmark",
        "Learn",
      ] as const) {
        expect(pageFromPath(pageUrl(page, base), base)).toBe(page);
        expect(
          pageFromPath(pageUrl(page, base).replace(/\/$/, "") + "/", base),
        ).toBe(page);
      }
  });
  it("handles index, base-root and unknown paths explicitly", () => {
    expect(pageFromPath("/index.html")).toBe("Overview");
    expect(pageFromPath("/dlx-sudoku-lab", "/dlx-sudoku-lab/")).toBe(
      "Overview",
    );
    expect(pageFromPath("/not-a-page")).toBeNull();
    expect(pageFromPath("/solver", "/dlx-sudoku-lab/")).toBeNull();
  });
});
describe("fair timing and stopping contracts", () => {
  it("includes common input validation in baseline preprocessing and total", () => {
    let time = 0;
    const spy = vi.spyOn(performance, "now").mockImplementation(() => time++);
    try {
      const r = solve(presets["Already Solved"], "mrv", { timeoutMs: 10000 });
      expect(r.status).toBe("solved");
      expect(r.metrics.preprocessingMs).toBeGreaterThanOrEqual(2);
      expect(r.metrics.totalMs).toBeGreaterThanOrEqual(
        r.metrics.preprocessingMs + r.metrics.searchMs,
      );
    } finally {
      spy.mockRestore();
    }
  });
  it("shows N/A counters for invalid input to a baseline", () => {
    const r = solve(presets["Invalid Puzzle"], "bt");
    expect(r.status).toBe("invalid");
    expect(r.metrics.covers).toBeNull();
    expect(r.metrics.uncovers).toBeNull();
  });
  it("does not reclassify a reached solution limit as a later timeout", () => {
    const c = new Context({ limit: 1, timeoutMs: 0 });
    c.solutions.push([1]);
    expect(c.stop()).toBe(true);
    expect(c.timedOut).toBe(false);
  });
});
