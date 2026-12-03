import { Context, type Options } from "./solverTypes";
import { encode } from "./exactCover";
export function backtracking(
  input: number[],
  mrv = false,
  options: Options = {},
) {
  const ctx = new Context(options, false),
    board = [...input],
    rowMasks = Array(9).fill(0),
    colMasks = Array(9).fill(0),
    boxMasks = Array(9).fill(0);
  const box = (i: number) => Math.floor(i / 27) * 3 + Math.floor((i % 9) / 3);
  const empty: number[] = [];
  for (let i = 0; i < 81; i++)
    if (board[i]) {
      const bit = 1 << (board[i] - 1);
      rowMasks[Math.floor(i / 9)] |= bit;
      colMasks[i % 9] |= bit;
      boxMasks[box(i)] |= bit;
    } else empty.push(i);
  const candidates = (i: number) =>
    511 & ~(rowMasks[Math.floor(i / 9)] | colMasks[i % 9] | boxMasks[box(i)]);
  const popcount = (x: number) => {
    let count = 0;
    while (x) {
      x &= x - 1;
      count++;
    }
    return count;
  };
  const start = performance.now();
  function search(path: number[]) {
    if (ctx.stop()) {
      ctx.stopped = true;
      return;
    }
    const m = ctx.metrics;
    m.recursiveCalls++;
    m.maxDepth = Math.max(m.maxDepth, path.length);
    let index = -1,
      mask = 0,
      size = 10;
    for (const i of empty)
      if (!board[i]) {
        const bits = candidates(i),
          n = popcount(bits);
        if (n < size) {
          index = i;
          mask = bits;
          size = n;
        }
        if (!mrv || n === 0) break;
      }
    if (index < 0) {
      ctx.solutions.push([...board]);
      ctx.emit("solution", path);
      return;
    }
    ctx.emit("choose", path);
    if (!mask) {
      ctx.emit("dead-end", path);
      return;
    }
    const r = Math.floor(index / 9),
      c = index % 9,
      b = box(index);
    // Bit masks accelerate legality checks while preserving fixed ascending digit order.
    while (mask) {
      if (ctx.stop()) {
        ctx.stopped = true;
        break;
      }
      const bit = mask & -mask;
      mask ^= bit;
      const d = 32 - Math.clz32(bit);
      m.candidateAttempts++;
      m.searchNodes++;
      board[index] = d;
      rowMasks[r] |= bit;
      colMasks[c] |= bit;
      boxMasks[b] |= bit;
      const id = encode(r, c, d);
      path.push(id);
      ctx.emit("select", path, id);
      const before = ctx.solutions.length;
      search(path);
      path.pop();
      board[index] = 0;
      rowMasks[r] ^= bit;
      colMasks[c] ^= bit;
      boxMasks[b] ^= bit;
      if (ctx.solutions.length === before) {
        m.backtracks++;
        ctx.emit("backtrack", path, id);
      }
    }
  }
  search([]);
  return ctx.finish(start - ctx.start, start);
}
