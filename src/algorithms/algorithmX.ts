import { Context, type Options } from "./solverTypes";
export function algorithmX(
  rows: Map<number, number[]>,
  width: number,
  options: Options = {},
) {
  const ctx = new Context(options);
  const columns = new Map<number, Set<number>>();
  for (let c = 0; c < width; c++) columns.set(c, new Set());
  for (const [r, cs] of rows) for (const c of cs) columns.get(c)!.add(r);
  const searchStart = performance.now();
  function search(active: Map<number, Set<number>>, path: number[]) {
    if (ctx.stop()) {
      ctx.stopped = true;
      return;
    }
    const m = ctx.metrics;
    m.recursiveCalls++;
    m.maxDepth = Math.max(m.maxDepth, path.length);
    const snap = () => ({
      columns: [...active.keys()],
      sizes: [...active.values()].map((s) => s.size),
      rows: [...new Set([...active.values()].flatMap((s) => [...s]))],
    });
    if (!active.size) {
      ctx.solutions.push([...path]);
      ctx.emit("solution", path, undefined, undefined, snap);
      return;
    }
    let col = active.keys().next().value!;
    if (options.strategy !== "first")
      for (const [c, s] of active) if (s.size < active.get(col)!.size) col = c;
    ctx.emit("choose", path, undefined, col, snap);
    if (!active.get(col)!.size) {
      ctx.emit("dead-end", path, undefined, col, snap);
      return;
    }
    for (const row of active.get(col)!) {
      if (ctx.stop()) {
        ctx.stopped = true;
        break;
      }
      m.searchNodes++;
      m.candidateAttempts++;
      const nextPath = [...path, row];
      ctx.emit("select", nextPath, row, col, snap);
      const covered = rows.get(row)!;
      const removed = new Set<number>();
      for (const c of covered) for (const r of active.get(c)!) removed.add(r);
      const next = new Map<number, Set<number>>();
      for (const [c, s] of active)
        if (!covered.includes(c))
          next.set(c, new Set([...s].filter((r) => !removed.has(r))));
      m.covers! += covered.length;
      ctx.emit("cover", nextPath, row, col, () => ({
        columns: [...next.keys()],
        sizes: [...next.values()].map((s) => s.size),
        rows: [...new Set([...next.values()].flatMap((s) => [...s]))],
      }));
      const before = ctx.solutions.length;
      search(next, nextPath);
      m.uncovers! += covered.length;
      ctx.emit("uncover", path, row, col, snap);
      if (ctx.solutions.length === before) {
        m.backtracks++;
        ctx.emit("backtrack", path, row, col, snap);
      }
    }
  }
  search(columns, []);
  return ctx.finish(searchStart - ctx.start, searchStart);
}
