import { DLXVisualizer } from "../components/DLXVisualizer";
import { useMemo, useState } from "react";
import { DancingLinks } from "../algorithms/dancingLinks";
import {
  teachingRows,
  backtrackRows,
  sudokuRows,
  encode,
  constraints,
  constraintName,
} from "../algorithms/exactCover";
import { presets } from "../datasets/presets";
import { Playback, usePlayback } from "../components/Playback";
import { SearchTree } from "../components/SearchTree";
export default function AlgorithmLab() {
  const [example, setExample] = useState("classic"),
    [strategy, setStrategy] = useState<"first" | "minimum">("first"),
    [candidate, setCandidate] = useState([1, 3, 4]);
  const rows = useMemo(
    () =>
      example === "classic"
        ? teachingRows
        : example === "backtrack"
          ? backtrackRows
          : sudokuRows(presets.Easy),
    [example],
  );
  const width = example === "classic" ? 7 : example === "backtrack" ? 3 : 324;
  const run = useMemo(() => {
    const d = new DancingLinks(rows, width),
      initial = d.snapshot();
    return {
      initial,
      result: d.solve({
        strategy,
        trace: true,
        snapshots: true,
        traceLimit: 1500,
        limit: 1,
      }),
    };
  }, [rows, width, strategy]);
  const p = usePlayback(run.result.events.length);
  const e = run.result.events[p.cursor],
    snap = e?.snapshot ?? run.initial,
    previous = run.result.events[p.cursor - 1]?.snapshot ?? run.initial;
  const shownCols =
    width < 10
      ? [...Array(width).keys()]
      : constraints(encode(candidate[0] - 1, candidate[1] - 1, candidate[2]));
  const shownRows = [...rows.keys()]
    .filter(
      (r) => width < 10 || rows.get(r)!.some((c) => shownCols.includes(c)),
    )
    .slice(0, 12);
  const names = (c: number) =>
    width < 10 ? String.fromCharCode(65 + c) : constraintName(c);
  const removed = previous.rows.filter((r) => !snap.rows.includes(r)),
    restored = snap.rows.filter((r) => !previous.rows.includes(r));
  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">02 / ALGORITHM LAB</p>
          <h1>Watch the links dance.</h1>
          <p>
            One real execution. Three views of the same changing search state.
          </p>
        </div>
        <span className="tag">LIVE TRACE → SVG</span>
      </div>
      <section className="panel">
        <div className="toolbar">
          <label>
            Teaching example
            <select
              aria-label="Teaching example"
              value={example}
              onChange={(ev) => {
                setExample(ev.target.value);
                p.setCursor(0);
                p.setPlaying(false);
              }}
            >
              <option value="classic">Classic · 6 rows, 7 constraints</option>
              <option value="backtrack">
                Guaranteed backtrack · first column
              </option>
              <option value="sudoku">Sudoku · local matrix</option>
            </select>
          </label>
          <label>
            Column choice
            <select
              aria-label="Column choice"
              value={strategy}
              onChange={(ev) => {
                setStrategy(ev.target.value as "first" | "minimum");
                p.setCursor(0);
                p.setPlaying(false);
              }}
            >
              <option value="first">First available</option>
              <option value="minimum">Minimum size</option>
            </select>
          </label>
          <span className="tag">
            {run.result.metrics.backtracks} backtracks recorded
          </span>
        </div>
        <Playback p={p} length={run.result.events.length} />
        <div className="event-banner">
          <strong>{e?.type.toUpperCase()}</strong>
          <span>
            Depth {e?.depth}{" "}
            {e?.column !== undefined ? `· column ${names(e.column)}` : ""}{" "}
            {e?.row !== undefined ? `· row ${e.row + 1}` : ""}
          </span>
          <span>
            {snap.columns.length} active constraints · {snap.rows.length}{" "}
            reachable rows
          </span>
        </div>
        <p>
          {e?.type === "cover"
            ? "Header unlinked; conflicting row nodes are removed vertically. Their own pointers are retained."
            : e?.type === "uncover"
              ? "Rows are restored bottom-to-top, right-to-left; the column header is relinked last."
              : e?.type === "dead-end"
                ? "The selected constraint has zero candidates. This branch cannot complete an exact cover."
                : e?.type === "solution"
                  ? "No active constraints remain. Every constraint has been covered exactly once."
                  : e?.type === "backtrack"
                    ? "This candidate produced no solution. The previous state has been restored."
                    : "Follow the highlighted decision and inspect the actual remaining structure."}
        </p>
        <p className="muted">
          Removed this event:{" "}
          {removed.map((r) => `R${r + 1}`).join(", ") || "none"} · Restored:{" "}
          {restored.map((r) => `R${r + 1}`).join(", ") || "none"}. Final exact
          cover: {run.result.solutions[0]?.map((r) => `R${r + 1}`).join(" + ")}.
          Cleanup events after a solution restore the reusable data structure.
        </p>
      </section>
      <div className="lab-grid">
        <section className="panel">
          <p className="eyebrow">A / SPARSE MATRIX</p>
          <h2>Each row is a choice.</h2>
          <div className="table-wrap">
            <table className="matrix">
              <thead>
                <tr>
                  <th>Candidate</th>
                  {shownCols.map((c) => (
                    <th
                      key={c}
                      title={names(c)}
                      className={!snap.columns.includes(c) ? "covered" : ""}
                    >
                      {width < 10 ? names(c) : c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {shownRows.map((r) => (
                  <tr
                    key={r}
                    className={
                      e?.path.includes(r)
                        ? "chosen"
                        : !snap.rows.includes(r)
                          ? "inactive"
                          : ""
                    }
                  >
                    <th>
                      R{r + 1}{" "}
                      {e?.path.includes(r)
                        ? "✓"
                        : !snap.rows.includes(r)
                          ? "−"
                          : ""}
                    </th>
                    {shownCols.map((c) => (
                      <td
                        key={c}
                        className={!snap.columns.includes(c) ? "covered" : ""}
                      >
                        {rows.get(r)!.includes(c) ? "1" : "·"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">
            Orange = covered column; ✓ = selected row; − = no longer reachable.
            View limited to 12 rows and 4 columns for Sudoku.
          </p>
        </section>
        <section className="panel">
          <p className="eyebrow">B / CIRCULAR DOUBLY LINKED LISTS</p>
          <h2>Remove. Remember. Restore.</h2>
          <DLXVisualizer
            snapshot={snap}
            previous={previous}
            columns={shownCols}
            names={names}
            selected={e?.column}
          />
          <p className="muted">
            Actual pointer projection: up to 5 nodes per shown column, from the
            first 100 data nodes. Solid arrows connect actual visible neighbors;
            dashed arrows lead through omitted nodes. × marks inactive nodes,
            purple + marks restoration. Hover for all four pointer values.
          </p>
        </section>
      </div>
      <div className="lab-grid">
        <section className="panel">
          <p className="eyebrow">C / SEARCH TREE</p>
          <h2>The path through the choices.</h2>
          <SearchTree
            events={run.result.events}
            cursor={p.cursor}
            sudoku={width > 10}
          />
        </section>
        <section className="panel">
          <p className="eyebrow">SUDOKU → EXACT COVER</p>
          <h2>One candidate. Four constraints.</h2>
          <div className="toolbar">
            {["Row", "Column", "Digit"].map((n, i) => (
              <label key={n}>
                {n}
                <select
                  aria-label={`Candidate ${n}`}
                  value={candidate[i]}
                  onChange={(e) =>
                    setCandidate((v) =>
                      v.map((x, j) => (i === j ? +e.target.value : x)),
                    )
                  }
                >
                  {Array.from({ length: 9 }, (_, j) => (
                    <option key={j}>{j + 1}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <ul className="constraint-list">
            {constraints(
              encode(candidate[0] - 1, candidate[1] - 1, candidate[2]),
            ).map((c) => (
              <li key={c}>
                <code>{c}</code>
                {constraintName(c)}
              </li>
            ))}
          </ul>
          <p>
            The full encoding contains 729 rows, 324 columns and 2,916 ones.
            This implementation filters candidates inconsistent with givens
            before building the links; it retains all 324 constraints and the
            given candidate rows.
          </p>
          <p>
            For guaranteed restoration in class: choose the backtrack example
            with First available. R1 covers A and B, leaving C impossible;
            search restores the state and selects R2 + R3.
          </p>
        </section>
      </div>
    </>
  );
}
