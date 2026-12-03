import type { Snapshot } from "../algorithms/solverTypes";
export function DLXVisualizer({
  snapshot: s,
  previous,
  columns,
  names,
  selected,
}: {
  snapshot: Snapshot;
  previous: Snapshot;
  columns: number[];
  names: (c: number) => string;
  selected?: number;
}) {
  const shown = columns.flatMap((c) =>
    (s.nodes ?? []).filter((n) => n.col === c).slice(0, 5),
  );
  const x = (c: number) => 110 + columns.indexOf(c) * 90;
  const y = (row: number, col: number) =>
    95 +
    shown.filter((n) => n.col === col).findIndex((n) => n.row === row) * 43;
  const visibleActive = columns.filter((c) => s.columns.includes(c));
  return (
    <div className="links-wrap">
      <svg
        viewBox={`0 0 ${Math.max(550, columns.length * 90 + 100)} 350`}
        role="img"
        aria-label="Actual DLX linked structure"
      >
        <defs>
          <marker
            id="dlx-arrow"
            markerWidth="5"
            markerHeight="5"
            refX="4"
            refY="2.5"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L5,2.5 L0,5" fill="#6c8e86" />
          </marker>
        </defs>
        <rect x="3" y="24" width="62" height="36" rx="4" fill="#183f3b" />
        <text x="34" y="47" fill="white" textAnchor="middle" fontSize="12">
          ROOT
        </text>
        {visibleActive.map((c, i) => {
          const prev = i ? visibleActive[i - 1] : -1;
          const hidden =
            s.columns.indexOf(c) !==
            (prev < 0 ? 0 : s.columns.indexOf(prev) + 1);
          return (
            <path
              key={c}
              d={`M ${prev < 0 ? 65 : x(prev) + 32} 42 H ${x(c) - 32}`}
              stroke="#6c8e86"
              strokeDasharray={hidden ? "3 3" : undefined}
              markerStart="url(#dlx-arrow)"
              markerEnd="url(#dlx-arrow)"
            />
          );
        })}
        <path
          d={
            visibleActive.length
              ? `M ${x(visibleActive.at(-1)!) + 32} 42 V 10 H 34 V 24`
              : "M 34 24 V 10 H 72 V 42 H 65"
          }
          fill="none"
          stroke="#6c8e86"
          markerEnd="url(#dlx-arrow)"
        />
        {columns.map((c) => (
          <g key={c}>
            <rect
              x={x(c) - 32}
              y="24"
              width="64"
              height="36"
              rx="4"
              fill={
                !s.columns.includes(c)
                  ? "#f7d7b4"
                  : selected === c
                    ? "#cce4f8"
                    : "#e7eee7"
              }
              stroke={selected === c ? "#2873b2" : "#a3bcb0"}
            />
            <text x={x(c)} y="39" textAnchor="middle" className="svg-label">
              {columns.length < 8 && s.columns.length < 8 ? names(c) : c}
            </text>
            <text x={x(c)} y="53" textAnchor="middle" className="svg-small">
              {s.columns.includes(c)
                ? `size ${s.sizes[s.columns.indexOf(c)]}`
                : "covered"}
            </text>
          </g>
        ))}
        {shown
          .filter((n) => n.active)
          .map((n) => {
            const target = shown.find(
              (t) => t.row === n.up && t.col === n.col && t.active,
            );
            const targetY =
              n.up < 0 ? 60 : target ? y(target.row, target.col) + 13 : 68;
            return (
              <g key={`${n.row}-${n.col}`}>
                <path
                  d={`M ${x(n.col)} ${y(n.row, n.col) - 13} L ${x(n.col)} ${targetY}`}
                  stroke="#6c8e86"
                  strokeDasharray={n.up >= 0 && !target ? "3 3" : undefined}
                  markerStart="url(#dlx-arrow)"
                  markerEnd="url(#dlx-arrow)"
                />
                {n.down < 0 && (
                  <path
                    d={`M ${x(n.col) + 25} ${y(n.row, n.col)} H ${x(n.col) + 39} V 65 H ${x(n.col) + 20}`}
                    fill="none"
                    stroke="#a0b5aa"
                    markerEnd="url(#dlx-arrow)"
                  />
                )}
              </g>
            );
          })}
        {shown.map((n) => {
          const restored =
            n.active &&
            previous.nodes?.some(
              (p) => p.row === n.row && p.col === n.col && !p.active,
            );
          const right = shown.find((t) => t.row === n.row && t.col === n.right);
          return (
            <g key={`${n.row}-${n.col}`}>
              {right && n.col < right.col && (
                <path
                  d={`M ${x(n.col) + 25} ${y(n.row, n.col)} L ${x(right.col) - 25} ${y(right.row, right.col)}`}
                  stroke="#b3a2c6"
                  opacity=".6"
                  strokeDasharray="2 3"
                  markerStart="url(#dlx-arrow)"
                  markerEnd="url(#dlx-arrow)"
                />
              )}
              <rect
                x={x(n.col) - 25}
                y={y(n.row, n.col) - 12}
                width="50"
                height="25"
                rx="4"
                fill={!n.active ? "#eeeeea" : restored ? "#eadff7" : "#edf4ef"}
                stroke={!n.active ? "#c6c9c4" : "#8fac9d"}
              />
              <text
                x={x(n.col)}
                y={y(n.row, n.col) + 4}
                textAnchor="middle"
                className="svg-small"
              >
                {!n.active ? "×" : restored ? "+" : ""} R{n.row + 1}
              </text>
              <title>
                {n.active ? "Active" : "Inactive"} node. Up row {n.up + 1}, down
                row {n.down + 1} (0 = header); left column {n.left}, right
                column {n.right}.
              </title>
            </g>
          );
        })}
        <text x="8" y="335" className="svg-small">
          ↔ actual header / row links · ↕ actual column neighbors · × inactive ·
          + restored
        </text>
      </svg>
    </div>
  );
}
