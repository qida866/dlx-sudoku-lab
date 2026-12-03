import { useEffect, useRef, useState } from "react";
import { presets } from "../datasets/presets";
import {
  algorithms,
  type Algorithm,
  type Result,
  newMetrics,
} from "../algorithms/solverTypes";
import { conflicts, decode, validSolution } from "../algorithms/exactCover";
import { Playback, usePlayback } from "../components/Playback";
import { MetricsPanel } from "../components/MetricsPanel";
import { SearchTree } from "../components/SearchTree";
export default function Solver() {
  const [preset, setPreset] = useState("Easy"),
    [board, setBoard] = useState([...presets.Easy]),
    [algorithm, setAlgorithm] = useState<Algorithm>("dlx-min"),
    [result, setResult] = useState<Result | null>(null),
    [busy, setBusy] = useState(false),
    [showAnswer, setShowAnswer] = useState(false),
    [focus, setFocus] = useState(-1),
    [error, setError] = useState("");
  const worker = useRef<Worker | null>(null);
  const p = usePlayback(result?.events.length ?? 0);
  useEffect(() => () => worker.current?.terminate(), []);
  function clearTrace() {
    setError("");
    worker.current?.terminate();
    setBusy(false);
    setResult(null);
    setShowAnswer(false);
    p.setPlaying(false);
    p.setCursor(0);
  }
  function load(name: string) {
    clearTrace();
    setPreset(name);
    setBoard([...presets[name]]);
  }
  function run() {
    clearTrace();
    setBusy(true);
    const w = new Worker(
      new URL("../workers/compute.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = w;
    w.onmessage = ({ data }) => {
      if (worker.current !== w) return;
      setResult(data.result);
      setBusy(false);
      p.setCursor(0);
      p.setPlaying(true);
      w.terminate();
    };
    w.onerror = () => {
      setError("The solver worker failed. Reload the page and try again.");
      setBusy(false);
      w.terminate();
    };
    w.postMessage({ kind: "solve", board, algorithm });
  }
  const event = result?.events[p.cursor],
    display = [...board];
  if (showAnswer && result?.solutions[0])
    display.splice(0, 81, ...result.solutions[0]);
  else
    for (const id of event?.path ?? []) {
      const { r, c, d } = decode(id);
      display[r * 9 + c] = d;
    }
  const bad = conflicts(board);
  const selected = event?.row === undefined ? -1 : Math.floor(event.row / 9);
  const isBT = algorithm === "bt" || algorithm === "mrv";
  const message =
    error ||
    (!result
      ? "Enter a puzzle or load a preset."
      : result.status === "invalid"
        ? "Invalid input: duplicate or out-of-range values."
        : result.status === "timeout"
          ? "Timeout: search incomplete; uniqueness is unknown."
          : result.status === "unsolvable"
            ? "No solution: this consistent-looking puzzle is unsatisfiable."
            : result.solutions.length >= 2
              ? "Multiple solutions: stopped after finding two."
              : result.exhausted
                ? "Unique solution verified by exhaustive search."
                : "Solution found; uniqueness not established.");
  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">01 / INTERACTIVE SOLVER</p>
          <h1>From constraints to a solution.</h1>
          <p>
            Compare four approaches. Follow the decisions that make them work.
          </p>
        </div>
        <span className="tag">9 × 9 SUDOKU</span>
      </div>
      <div className="solver-grid">
        <section className="panel">
          <div className="toolbar">
            <label>
              Puzzle
              <select
                aria-label="Puzzle preset"
                value={preset}
                onChange={(e) => load(e.target.value)}
              >
                {Object.keys(presets).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Algorithm
              <select
                aria-label="Algorithm"
                value={algorithm}
                onChange={(e) => {
                  clearTrace();
                  setAlgorithm(e.target.value as Algorithm);
                }}
              >
                {Object.entries(algorithms).map(([k, n]) => (
                  <option key={k} value={k}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="board" role="group" aria-label="Sudoku board">
            {display.map((v, i) => (
              <input
                key={i}
                aria-label={`Row ${Math.floor(i / 9) + 1} column ${(i % 9) + 1}`}
                aria-invalid={bad.includes(i)}
                inputMode="numeric"
                maxLength={1}
                value={v || ""}
                className={`${board[i] ? "given" : ""} ${!board[i] && v ? "candidate" : ""} ${showAnswer && !board[i] ? "solved" : ""} ${bad.includes(i) ? "conflict" : ""} ${i === selected ? "selected" : ""} ${event?.type === "backtrack" && i === selected ? "backtracked" : ""} ${focus === i ? "focused" : ""}`}
                onFocus={(e) => {
                  setFocus(i);
                  e.currentTarget.select();
                }}
                onChange={(e) => {
                  const s = e.target.value;
                  if (!/^[1-9]?$/.test(s)) return;
                  clearTrace();
                  setBoard((b) => b.map((x, j) => (j === i ? Number(s) : x)));
                }}
                onKeyDown={(e) => {
                  if (/^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    clearTrace();
                    setBoard((b) =>
                      b.map((v, j) => (j === i ? Number(e.key) : v)),
                    );
                    return;
                  }
                  const offset = (
                    {
                      ArrowRight: 1,
                      ArrowLeft: -1,
                      ArrowDown: 9,
                      ArrowUp: -9,
                    } as Record<string, number>
                  )[e.key];
                  if (offset) {
                    e.preventDefault();
                    const next = Math.max(0, Math.min(80, i + offset));
                    (
                      e.currentTarget.parentElement?.children[
                        next
                      ] as HTMLInputElement
                    )?.focus();
                  }
                }}
              />
            ))}
          </div>
          <div className="legend">
            <span>■ Given</span>
            <span className="blue">● Selected / candidate</span>
            <span className="purple">↶ Backtracked</span>
            <span className="green">✓ Solved</span>
            <span className="red">! Conflict</span>
          </div>
          <div className="actions">
            <button className="primary" onClick={run} disabled={busy}>
              {busy ? "Computing…" : "Solve & verify"}
            </button>
            <button onClick={() => load(preset)}>Reset board</button>
            <button onClick={() => load("Empty Board")}>Clear board</button>
            {busy && <button onClick={clearTrace}>Cancel solve</button>}
            <button
              disabled={!result?.solutions.length}
              onClick={() => {
                p.setPlaying(false);
                setShowAnswer((v) => !v);
              }}
            >
              {showAnswer ? "Show trace" : "Show solution"}
            </button>
          </div>
          <p role="status" className={`notice ${bad.length ? "error" : ""}`}>
            {message}
          </p>
          {showAnswer && result?.solutions[0] && (
            <p>
              Independent validation:{" "}
              {validSolution(result.solutions[0], board)
                ? "PASS — all givens preserved; each unit contains digits 1–9."
                : "FAIL"}
            </p>
          )}
        </section>
        <section className="panel">
          <p className="eyebrow">SEARCH OBSERVATORY</p>
          <h2>
            {event
              ? `${event.type} · depth ${event.depth}`
              : "Ready to explore"}
          </h2>
          <p className="muted">
            Search runs in a worker. Controls replay recorded operations; pause
            freezes playback, not the completed computation.
          </p>
          <Playback p={p} length={result?.events.length ?? 0} />
          <MetricsPanel
            metrics={
              event
                ? {
                    ...event.metrics,
                    preprocessingMs: result!.metrics.preprocessingMs,
                    searchMs: result!.metrics.searchMs,
                    totalMs: result!.metrics.totalMs,
                  }
                : (result?.metrics ?? newMetrics(!isBT))
            }
            remaining={
              isBT ? undefined : event ? 324 - event.path.length * 4 : 324
            }
          />
          <p className="muted">
            Counters follow the trace; times describe the complete run. Active
            constraints here are the conceptual remainder after selected rows.
            Inspect exact intermediate links in the Lab.
          </p>
          {result?.truncated && (
            <p className="notice">
              Trace capped at 5,000 events. Search and validation continued; use
              Show solution for the final answer.
            </p>
          )}
          <SearchTree events={result?.events ?? []} cursor={p.cursor} sudoku />
        </section>
      </div>
    </>
  );
}
