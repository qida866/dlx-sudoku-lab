import { useEffect, useRef, useState } from "react";
import data from "../datasets/generated.json";
import { algorithms, type Algorithm } from "../algorithms/solverTypes";
import { csv, summarize, type Run, type Summary } from "../utils/benchmark";
function Chart({
  title,
  summary,
  metric,
  unit,
}: {
  title: string;
  summary: Summary[];
  metric: "medianMs" | "nodes" | "backtracks";
  unit: string;
}) {
  const max = Math.max(1, ...summary.map((s) => s[metric] ?? 0));
  return (
    <section className="panel chart">
      <h3>{title}</h3>
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 620 ${Math.max(100, summary.length * 45 + 28)}`}
      >
        {summary.map((s, i) => (
          <g key={s.algorithm}>
            <text x="0" y={i * 45 + 24} className="svg-label">
              {s.algorithm}
            </text>
            <rect
              x="100"
              y={i * 45 + 8}
              width={((s[metric] ?? 0) / max) * 400}
              height="23"
              rx="3"
              fill={s.algorithm.startsWith("dlx") ? "#207f75" : "#6b8eaa"}
            />
            <text
              x={105 + ((s[metric] ?? 0) / max) * 400}
              y={i * 45 + 24}
              className="svg-small"
            >
              {s[metric]?.toFixed(metric === "medianMs" ? 2 : 0) ?? "N/A"}{" "}
              {unit}
            </text>
          </g>
        ))}
      </svg>
    </section>
  );
}
export default function Benchmark() {
  const [selected, setSelected] = useState<Algorithm[]>(
      Object.keys(algorithms) as Algorithm[],
    ),
    [group, setGroup] = useState("smoke"),
    [repetitions, setRepetitions] = useState(3),
    [seed, setSeed] = useState(20261203),
    [timeoutMs, setTimeoutMs] = useState(1000),
    [runs, setRuns] = useState<Run[]>([]),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState([0, 0]),
    [status, setStatus] = useState(
      "Ready. Run an experiment or load the recorded reference run.",
    ),
    [meta, setMeta] = useState<Record<string, unknown>>({});
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const summary = summarize(runs);
  function run() {
    const puzzles =
      group === "smoke"
        ? [data.puzzles[0]]
        : group === "all"
          ? data.puzzles
          : data.puzzles.filter((p) => p.group === group);
    setRuns([]);
    setBusy(true);
    setProgress([0, puzzles.length * selected.length * repetitions]);
    setStatus("Warming up each algorithm / puzzle pair…");
    setMeta({
      createdAt: new Date().toISOString(),
      environment: {
        userAgent: navigator.userAgent,
        hardwareConcurrency: navigator.hardwareConcurrency,
      },
      config: {
        repetitions,
        seed,
        timeoutMs,
        warmups: 1,
        trace: false,
        stop: "first solution",
      },
      dataset: { group, ids: puzzles.map((p) => p.id), seed: data.seed },
    });
    const w = new Worker(
      new URL("../workers/compute.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.current = w;
    w.onmessage = ({ data: d }) => {
      if (d.kind === "progress") {
        setRuns((r) => [...r, d.run]);
        setProgress([d.done, d.total]);
        setStatus(`Measured ${d.done} of ${d.total} runs.`);
      } else {
        setRuns(d.runs);
        setBusy(false);
        setStatus(
          d.runs.some((r: Run) => r.status === "solved" && !r.valid)
            ? "Experiment complete with validation failures. Inspect the raw export."
            : "Experiment complete. All reported solutions independently validated.",
        );
        w.terminate();
      }
    };
    w.onerror = () => {
      setStatus("Worker failed. Partial results retained.");
      setBusy(false);
      w.terminate();
    };
    w.postMessage({
      kind: "benchmark",
      puzzles,
      algorithms: selected,
      repetitions,
      seed,
      timeoutMs,
    });
  }
  function download(format: "csv" | "json") {
    const blob = new Blob(
        [
          format === "csv"
            ? csv(runs)
            : JSON.stringify({ ...meta, summary, runs }, null, 2),
        ],
        { type: format === "csv" ? "text/csv" : "application/json" },
      ),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = `dlx-benchmark.${format}`;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">03 / REPRODUCIBLE EXPERIMENTS</p>
          <h1>Measure the difference.</h1>
          <p>
            Separate data structure costs from the decisions that shape the
            search.
          </p>
        </div>
        <span className="tag">NO SYNTHETIC RESULTS</span>
      </div>
      <section className="panel">
        <div className="checks">
          {Object.entries(algorithms).map(([a, label]) => (
            <label key={a}>
              <input
                type="checkbox"
                checked={selected.includes(a as Algorithm)}
                disabled={busy}
                onChange={(e) =>
                  setSelected((s) =>
                    e.target.checked
                      ? [...s, a as Algorithm]
                      : s.filter((x) => x !== a),
                  )
                }
              />
              {label}
            </label>
          ))}
        </div>
        <div className="toolbar">
          <label>
            Dataset
            <select
              aria-label="Dataset"
              value={group}
              disabled={busy}
              onChange={(e) => setGroup(e.target.value)}
            >
              <option value="smoke">Quick check · 1 puzzle</option>
              <option value="all">All groups · 40 puzzles</option>
              {[...new Set(data.puzzles.map((p) => p.group))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
          <label>
            Repetitions
            <input
              aria-label="Repetitions"
              type="number"
              min="1"
              max="20"
              value={repetitions}
              disabled={busy}
              onChange={(e) =>
                setRepetitions(
                  Math.min(20, Math.max(1, Math.trunc(+e.target.value) || 1)),
                )
              }
            />
          </label>
          <label>
            Seed
            <input
              aria-label="Seed"
              type="number"
              value={seed}
              disabled={busy}
              onChange={(e) => setSeed(Math.trunc(+e.target.value) >>> 0)}
            />
          </label>
          <label>
            Timeout / run
            <select
              value={timeoutMs}
              disabled={busy}
              onChange={(e) => setTimeoutMs(+e.target.value)}
            >
              <option value={250}>250 ms</option>
              <option value={1000}>1 second</option>
              <option value={5000}>5 seconds</option>
            </select>
          </label>
        </div>
        <div className="actions">
          <button
            className="primary"
            onClick={run}
            disabled={busy || !selected.length}
          >
            Run benchmark
          </button>
          <button
            disabled={!busy}
            onClick={() => {
              worker.current?.terminate();
              setBusy(false);
              setStatus("Cancelled. Only completed measurements are retained.");
              setMeta((m) => ({ ...m, cancelled: true }));
            }}
          >
            Cancel benchmark
          </button>
          <button
            disabled={busy}
            onClick={async () => {
              try {
                const r = await fetch(
                  `${import.meta.env.BASE_URL}benchmark.json`,
                );
                if (!r.ok) throw new Error();
                const d = await r.json();
                setRuns(d.runs);
                setMeta(d);
                setStatus(
                  "Loaded actual CLI reference measurements. See environment below.",
                );
              } catch {
                setStatus(
                  "Reference file unavailable. Run npm run benchmark to generate it.",
                );
              }
            }}
          >
            Load recorded experiment
          </button>
          <button
            disabled={!runs.length || busy}
            onClick={() => download("csv")}
          >
            Export CSV
          </button>
          <button
            disabled={!runs.length || busy}
            onClick={() => download("json")}
          >
            Export JSON
          </button>
        </div>
        <progress
          aria-label="Benchmark progress"
          value={progress[0]}
          max={progress[1] || 1}
        />
        <p role="status">{status}</p>
        <p className="muted">
          One warm-up per pair; seeded randomized measured order; identical
          inputs and first-solution stopping. Times exclude trace recording.
          Groups denote target clue counts, not calibrated difficulty. A failed
          removal may leave more clues than the target.
        </p>
      </section>
      {runs.length > 0 && (
        <>
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th>Median / IQR ms</th>
                  <th>Preprocess ms</th>
                  <th>Search ms</th>
                  <th>Nodes</th>
                  <th>Backtracks</th>
                  <th>Valid / runs</th>
                  <th>Timeouts</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.algorithm}>
                    <th>{algorithms[s.algorithm]}</th>
                    <td>
                      {s.medianMs?.toFixed(3) ?? "N/A"} / {s.q1?.toFixed(3)}–
                      {s.q3?.toFixed(3)}
                    </td>
                    <td>{s.preprocessingMs?.toFixed(3) ?? "N/A"}</td>
                    <td>{s.searchMs?.toFixed(3) ?? "N/A"}</td>
                    <td>{s.nodes}</td>
                    <td>{s.backtracks}</td>
                    <td>
                      {s.successes} / {s.runs}
                    </td>
                    <td>{s.timeouts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted">
              Medians and quartiles pool successful measurements across selected
              puzzles. Timeouts are excluded, never treated as successful
              timings. For paired, per-puzzle analysis use the raw export.
              Medians of timing components need not sum to median total.
            </p>
          </div>
          <div className="lab-grid">
            <Chart
              title="Runtime comparison"
              summary={summary}
              metric="medianMs"
              unit="ms"
            />
            <Chart
              title="Search node comparison"
              summary={summary}
              metric="nodes"
              unit="nodes"
            />
            <Chart
              title="Backtracking comparison"
              summary={summary}
              metric="backtracks"
              unit="returns"
            />
            <Chart
              title="Heuristic impact · DLX first vs minimum"
              summary={summary.filter((s) => s.algorithm.startsWith("dlx"))}
              metric="nodes"
              unit="nodes"
            />
            <Chart
              title="Data structure impact · minimum column"
              summary={summary.filter(
                (s) => s.algorithm === "ax-min" || s.algorithm === "dlx-min",
              )}
              metric="medianMs"
              unit="ms"
            />
            <section className="panel">
              <h3>Interpret the result carefully.</h3>
              <p>
                Equal exact-cover strategies should visit equal search nodes.
                DLX changes update overhead, not the search tree. Small puzzles
                can favor a simple baseline because building 324 linked columns
                has a cost.
              </p>
              <p>
                MRV can avoid branches while paying for candidate computation.
                Backtracking nodes count cell assignments; exact-cover nodes
                count candidate-row selections, including givens. These counts
                are not interchangeable.
              </p>
              <details>
                <summary>Recorded environment and configuration</summary>
                <pre>
                  {JSON.stringify(
                    {
                      environment: meta.environment,
                      config: meta.config,
                      dataset: meta.dataset,
                    },
                    null,
                    2,
                  )}
                </pre>
              </details>
            </section>
          </div>
        </>
      )}
    </>
  );
}
