# Reproducible experiment methodology

## Dataset
Run `npm run dataset`. The generator uses an LCG with seed 20261203, deterministic digit permutations, band/within-band row permutations and stack/within-stack column permutations of a constructive completed Sudoku. It removes clues in shuffled order, retaining each removal only if DLX finds exactly one solution and exhausts the search at limit two. Every final answer is independently validated. The committed JSON makes experiments reproducible without regenerating it.

There are 10 puzzles in each target group (48,40,32,26 clues), 40 total. Actual clue counts are recorded; greedy removal may stop above target. These are target-clue groups, not Easy/Medium/Hard ratings. The requested Solver preset names are demonstration labels, not a calibrated rating system. Boundary presets are separate and excluded from the timed dataset. Generated data are original to this project; no externally licensed dataset was downloaded.

## Protocol
Use the same 40 inputs and first-solution stopping rule for all six configurations. Candidate IDs and column insertion order are ascending; minimum ties keep the first column. Run one warm-up per puzzle/configuration pair, then three measured repetitions. Randomize the 720 measured jobs using fixed seed 20261203. Use a 1,000 ms deadline per solve. Deadline checks are cooperative, so an in-flight operation and restoration can cause a small overrun. UI workers can be terminated immediately when Cancel is pressed; completed measurements remain.

Disable traces and snapshots. Record `performance.now()` preprocessing, search and total elapsed time. Preprocessing includes board validation, candidate filtering and representation construction (or baseline bit masks). Exact-cover solution decoding and result handling can contribute to total outside the two component timers. Returned results are validated outside the measured solver interval.

Save individual measurements to results/benchmark.json and CSV, including algorithm, puzzle/group, repetition, status, independent-validity flag and every metric. JSON records runtime version, OS, CPU/architecture, parameters, seed and timestamp. Browser exports instead record browser user agent and reported logical CPU count; they are a separate environment. Never mix the browser run with CLI timings without labeling it.

## Metric definitions
- Recursive calls: entered search states after the stop guard, including solution/dead-end states.
- Search nodes and candidate attempts: selected legal rows for exact cover; selected legal cell digits for Sudoku backtracking. These are identical counters in the current implementations, not counts of all legality probes.
- Backtracks: chosen candidates whose explored subtree returned no solution. Timeout-interrupted unwinding can also increment this metric; only successful runs enter aggregate summaries.
- Depth: maximum recursive path length. Exact-cover includes givens, baseline paths include only initially empty cells.
- Cover/uncover: header-operation calls for DLX, logically removed/restored constraints for the copying baseline. They are not directly equivalent low-level operation counts. Baselines display N/A.
- Success: status solved plus a valid returned answer. Timeout is separate and not a successful time.

## Analysis
UI aggregates median and Q1/Q3 over successful measured runs. Heterogeneous pooled medians are descriptive; use matched per-puzzle measurements for causal comparisons. A timeout changes the successful subset, so pooled node medians can differ even for strategies whose completed paired trees are identical. Report paired equality and timeout counts explicitly.

Close other heavy workloads and rerun on the classroom machine. Tiny durations are sensitive to JIT, garbage collection, timer resolution and OS scheduling. Three repetitions are sufficient for a demonstration, not a rigorous hardware performance study. Memory usage is not measured. Preserve the raw files when writing a report.
