import {
  Context,
  type Options,
  type Snapshot,
  type Strategy,
} from "./solverTypes";
export class Node {
  left: Node = this;
  right: Node = this;
  up: Node = this;
  down: Node = this;
  column!: Column;
  constructor(public row = -1) {}
}
export class Column extends Node {
  size = 0;
  constructor(public name: number) {
    super();
    this.column = this;
  }
}
export class DancingLinks {
  root = new Column(-1);
  columns: Column[] = [];
  nodes: Node[] = [];
  constructor(
    public rows: Map<number, number[]>,
    public width: number,
  ) {
    this.build();
  }
  build() {
    this.root = new Column(-1);
    this.columns = [];
    this.nodes = [];
    for (let i = 0; i < this.width; i++) {
      const c = new Column(i);
      c.left = this.root.left;
      c.right = this.root;
      this.root.left.right = c;
      this.root.left = c;
      this.columns.push(c);
    }
    for (const [id, cols] of this.rows) {
      let first: Node | undefined;
      for (const index of cols) {
        const c = this.columns[index];
        if (!c) throw new Error("Invalid column");
        const n = new Node(id);
        n.column = c;
        n.up = c.up;
        n.down = c;
        c.up.down = n;
        c.up = n;
        c.size++;
        if (first) {
          n.left = first.left;
          n.right = first;
          first.left.right = n;
          first.left = n;
        } else first = n;
        this.nodes.push(n);
      }
    }
  }
  // Removed nodes retain their own pointers. Reverse traversal makes relinking safe.
  cover(c: Column) {
    c.right.left = c.left;
    c.left.right = c.right;
    for (let i = c.down; i !== c; i = i.down)
      for (let j = i.right; j !== i; j = j.right) {
        j.down.up = j.up;
        j.up.down = j.down;
        j.column.size--;
      }
  }
  uncover(c: Column) {
    for (let i = c.up; i !== c; i = i.up)
      for (let j = i.left; j !== i; j = j.left) {
        j.column.size++;
        j.down.up = j;
        j.up.down = j;
      }
    c.right.left = c;
    c.left.right = c;
  }
  chooseColumn(strategy: Strategy = "minimum") {
    let best = this.root.right as Column;
    if (strategy === "first") return best;
    for (let c = this.root.right; c !== this.root; c = c.right)
      if (strategy === "minimum" && (c as Column).size < best.size)
        best = c as Column;
    return best;
  }
  snapshot(): Snapshot {
    const columns: number[] = [],
      sizes: number[] = [],
      active = new Set<number>();
    for (let c = this.root.right; c !== this.root; c = c.right) {
      columns.push((c as Column).name);
      sizes.push((c as Column).size);
      for (let n = c.down; n !== c; n = n.down) active.add(n.row);
    }
    return {
      columns,
      sizes,
      rows: [...active].sort((a, b) => a - b),
      nodes: this.nodes.slice(0, 100).map((n) => ({
        active:
          columns.includes(n.column.name) && n.up.down === n && n.down.up === n,
        row: n.row,
        col: n.column.name,
        up: n.up.row,
        down: n.down.row,
        left: n.left.column.name,
        right: n.right.column.name,
      })),
    };
  }
  assertInvariants() {
    let count = 0;
    for (let c = this.root.right; c !== this.root; c = c.right) {
      if (++count > this.width || c.left.right !== c || c.right.left !== c)
        throw new Error("Horizontal invariant");
    }
    for (const c of this.columns) {
      let size = 0;
      for (let n = c.down; n !== c; n = n.down) {
        if (
          ++size > this.nodes.length ||
          n.up.down !== n ||
          n.down.up !== n ||
          n.column !== c
        )
          throw new Error("Vertical invariant");
      }
      if (size !== c.size) throw new Error("Size invariant");
    }
    for (const n of this.nodes)
      if (n.left.right !== n || n.right.left !== n)
        throw new Error("Row invariant");
    return true;
  }
  search(ctx: Context, path: number[] = []): void {
    if (ctx.stop()) {
      ctx.stopped = true;
      return;
    }
    const m = ctx.metrics;
    m.recursiveCalls++;
    m.maxDepth = Math.max(m.maxDepth, path.length);
    if (this.root.right === this.root) {
      ctx.solutions.push([...path]);
      ctx.emit("solution", path, undefined, undefined, () => this.snapshot());
      return;
    }
    const c = this.chooseColumn(ctx.options.strategy);
    ctx.emit("choose", path, undefined, c.name, () => this.snapshot());
    if (c.size === 0) {
      ctx.emit("dead-end", path, undefined, c.name, () => this.snapshot());
      return;
    }
    this.cover(c);
    m.covers!++;
    ctx.emit("cover", path, undefined, c.name, () => this.snapshot());
    try {
      for (let r = c.down; r !== c; r = r.down) {
        if (ctx.stop()) {
          ctx.stopped = true;
          break;
        }
        m.searchNodes++;
        m.candidateAttempts++;
        path.push(r.row);
        ctx.emit("select", path, r.row, c.name, () => this.snapshot());
        const before = ctx.solutions.length;
        for (let j = r.right; j !== r; j = j.right) {
          this.cover(j.column);
          m.covers!++;
          ctx.emit("cover", path, r.row, j.column.name, () => this.snapshot());
        }
        try {
          this.search(ctx, path);
        } finally {
          for (let j = r.left; j !== r; j = j.left) {
            this.uncover(j.column);
            m.uncovers!++;
            ctx.emit("uncover", path, r.row, j.column.name, () =>
              this.snapshot(),
            );
          }
          path.pop();
        }
        if (ctx.solutions.length === before) {
          m.backtracks++;
          ctx.emit("backtrack", path, r.row, c.name, () => this.snapshot());
        }
      }
    } finally {
      this.uncover(c);
      m.uncovers!++;
      ctx.emit("uncover", path, undefined, c.name, () => this.snapshot());
    }
  }
  solve(options: Options = {}) {
    const ctx = new Context(options);
    const start = performance.now();
    this.search(ctx);
    return ctx.finish(0, start);
  }
  countSolutions(limit = 2, options: Options = {}) {
    return this.solve({ ...options, limit });
  }
}
