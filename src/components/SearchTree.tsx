import type { TraceEvent } from "../algorithms/solverTypes";
export function SearchTree({
  events,
  cursor,
  sudoku = false,
}: {
  events: TraceEvent[];
  cursor: number;
  sudoku?: boolean;
}) {
  const relevant = events
    .slice(0, cursor + 1)
    .map((e, i) => ({ ...e, index: i }))
    .filter((e) =>
      ["select", "dead-end", "solution", "backtrack"].includes(e.type),
    )
    .slice(-24);
  return (
    <div>
      <div className="tree-scroll">
        <svg
          role="img"
          aria-label="Search tree from actual algorithm events"
          viewBox={`0 0 700 ${Math.max(90, relevant.length * 28 + 40)}`}
        >
          <text x="10" y="18" className="svg-label">
            ROOT · latest 24 branch events
          </text>
          {relevant.map((e, i) => {
            const x = 25 + Math.min(e.depth, 16) * 18,
              y = 46 + i * 28;
            const prev = relevant
              .slice(0, i)
              .reverse()
              .find(
                (p) =>
                  p.path.length < e.path.length &&
                  p.path.every((v, k) => e.path[k] === v),
              );
            const pi = prev ? relevant.indexOf(prev) : -1;
            return (
              <g key={e.index}>
                {pi >= 0 && (
                  <path
                    d={`M ${25 + Math.min(prev!.depth, 16) * 18} ${46 + pi * 28} L ${x} ${y}`}
                    stroke="#b8c9cc"
                    fill="none"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill={
                    e.type === "solution"
                      ? "#16856b"
                      : e.type === "dead-end"
                        ? "#bd4343"
                        : e.type === "backtrack"
                          ? "#7c51ad"
                          : "#2873b2"
                  }
                />
                <text x={x + 12} y={y + 4} className="svg-label">
                  {e.type} · depth {e.depth}
                  {e.row !== undefined
                    ? ` · ${sudoku ? `candidate ${e.row}` : `R${e.row + 1}`}`
                    : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="muted">
        Edges connect visible ancestors. Older branches and depth beyond 16 are
        clipped for readability. Current path:{" "}
        {events[cursor]?.path
          .map((r) => (sudoku ? r : `R${r + 1}`))
          .join(" → ") || "root"}
        .
      </p>
    </div>
  );
}
