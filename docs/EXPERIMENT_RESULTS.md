# Actual experiment results

Generated from results/benchmark.json at 2026-12-03T21:47:47.190Z. Environment: {"runtime":"v24.14.0","platform":"darwin","arch":"arm64","cpu":"Apple M5 Pro"}. Config: {"seed":20261203,"repetitions":3,"warmups":1,"timeoutMs":1000,"stop":"first solution","trace":false}. 40 puzzles; 240 warm-ups excluded; 720 measured runs.

| Configuration | Valid / runs | Timeouts | Median ms | Q1–Q3 ms | Median nodes | Median backtracks |
|---|---:|---:|---:|---:|---:|---:|
| Traditional backtracking | 120/120 | 0 | 0.0293 | 0.0136–0.3186 | 241 | 192 |
| Backtracking + MRV | 120/120 | 0 | 0.0245 | 0.0179–0.0425 | 45 | 0 |
| DLX · first | 120/120 | 0 | 0.0684 | 0.0398–0.6936 | 362.5 | 281.5 |
| Algorithm X · minimum | 120/120 | 0 | 1.2450 | 1.0564–1.4269 | 81 | 0 |
| Algorithm X · first | 117/120 | 3 | 4.8204 | 1.6370–78.5147 | 334 | 253 |
| DLX · minimum | 120/120 | 0 | 0.0496 | 0.0447–0.0546 | 81 | 0 |

## Paired comparisons
- first: 117/117 completed pairs have identical node and backtrack counts; median paired AX/DLX total-time ratio 74.07×.
- min: 120/120 completed pairs have identical node and backtrack counts; median paired AX/DLX total-time ratio 25.24×.

Timeouts: g26-6 / ax-first. Only independently valid completed solutions enter timing medians; timeouts remain in raw data. Successful subsets may differ, so pooled node medians are not paired comparisons.

## Findings
RQ1: Matching completed searches isolate representation overhead. Reversible linked updates are faster than this transparent copying Map/Set implementation on this run; this does not establish superiority over every conventional implementation.

RQ2: Compare DLX first and minimum above: the heuristic changes branching, while DLX changes update costs. The minimum strategy's easy behavior exposes dataset limitations.

RQ3: Sudoku bit masks and MRV have little preprocessing overhead and can outperform DLX here. Node definitions differ between Sudoku assignments and exact-cover row choices; fewer nodes do not guarantee lower total time.

## Limitations and reproduction
One device, three repetitions, submillisecond timing, JIT/GC and CPU load limit generalization. Forty puzzles are symmetry transforms of one solution family with clue removals; ten puzzles per target 48/40/32/26 clues are not calibrated human difficulty classes. No browser memory or confidence intervals are claimed. Timeout-censored results must not be ranked as successful runtimes.

Run npm run benchmark, npm run build, then npm run report. Current timing includes validation in preprocessing for all algorithms and first-column selection returns immediately; the original pre-audit run is preserved in results/archive and must not be mixed with this methodology. Raw CSV/JSON retain full precision.
