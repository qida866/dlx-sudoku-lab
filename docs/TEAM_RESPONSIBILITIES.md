# Proposed responsibilities and acceptance criteria

These are suggested assignments, not claims that any student has completed the work. Replace Member 1–4 with actual names, track real changes and perform cross-reviews.

| Owner | Code/materials | Scope and dependencies | Acceptance |
|---|---|---|---|
| Member 1: theory/model | src/algorithms/exactCover.ts; mapping/correctness/handbook docs | Constraint model, examples and correctness; supplies encoding contract to Member 2 | Explain all four indices, full matrix dimensions and given filtering; independently trace the tiny example |
| Member 2: core implementation | dancingLinks.ts, algorithmX.ts, solverTypes.ts, solve.ts; core tests | Circular links, cover/uncover, recursion, counting and invariants; consumes encoding, supplies trace contract | Pass full-pointer restoration and brute-force oracle tests; explain reverse traversal and early-stop cleanup |
| Member 3: visualization/app | src/pages, src/components, src/styles.css, e2e | Board, trace views, playback, presentation mode and responsive UI; consumes solver events and benchmark summaries | Demonstrate real dead end/uncover, validate board states, verify keyboard and projection readability, rerun E2E outside sandbox |
| Member 4: experiments/verification | backtracking.ts, src/utils/benchmark.ts, src/workers, scripts/dataset.ts, scripts/benchmark.ts, datasets/results | Baselines, seeds, fair timing, dataset validation and interpretation; depends on solver stability | Reproduce data, inspect raw timeouts and matched nodes, record environment and limitations, cross-check answers |

All members review the correctness argument and final findings. Pair Member 1 with 2 for invariant review, Member 3 with 4 for trace-versus-benchmark separation. Each member fills a separate report/reflection based only on actual participation. Before class, one person operates the app, one narrates, one monitors time and one holds backup results.
