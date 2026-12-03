import type { Metrics } from "../algorithms/solverTypes";
export function MetricsPanel({
  metrics,
  remaining,
}: {
  metrics: Metrics;
  remaining?: number;
}) {
  const entries = [
    ["Total time", `${metrics.totalMs.toFixed(2)} ms`],
    ["Preprocessing", `${metrics.preprocessingMs.toFixed(2)} ms`],
    ["Search time", `${metrics.searchMs.toFixed(2)} ms`],
    ["Recursive calls", metrics.recursiveCalls],
    ["Search nodes", metrics.searchNodes],
    ["Candidate attempts", metrics.candidateAttempts],
    ["Backtracks", metrics.backtracks],
    ["Maximum depth", metrics.maxDepth],
    ["Cover operations", metrics.covers ?? "N/A"],
    ["Uncover operations", metrics.uncovers ?? "N/A"],
    ["Active constraints", remaining ?? "N/A"],
  ];
  return (
    <div className="metrics">
      {entries.map(([k, v]) => (
        <div key={k}>
          <span>{k}</span>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
