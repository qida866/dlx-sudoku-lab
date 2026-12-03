# Complexity and performance claims

Let C be the number of constraints, N the number of nonzero matrix entries, D maximum search depth, and T the set of visited search states. Algorithm X is exponential in the worst case for generalized exact-cover instances; generalized Sudoku shares the combinatorial difficulty. Fixed 9×9 Sudoku has bounded input size, so asymptotic claims refer to a growing family, not to increasing the already-fixed board.

A single unlink/relink is O(1). A whole cover/uncover touches all relevant nodes and costs O(1 + number of affected nodes), not O(1). Minimum-column choice scans active headers, O(C) worst case per decision. First-column selection returns the first active header immediately, O(1); it does not perform the minimum-column scan. DLX stores O(N+C) nodes plus O(D) selected candidates and call stack. Search cost sums selection/update work over T; DLX changes the per-state costs, not exponential worst-case growth.

The conventional sparse baseline allocates child maps/sets at each level; worst-case retained space can be O(D(N+C)). This is an intentionally transparent, correct representation with a different allocation profile; results do not generalize to every optimized set-based implementation.

Sudoku bit masks require O(81) board storage and O(27) masks for 9×9. Fixed-order backtracking scans for the first empty cell; MRV scans empties and counts legal bits. A node is a legal assignment attempt, not an attempted illegal digit. Candidate counting overhead is part of search time.

Optional event paths and snapshots add memory proportional to event count and snapshot size. Solver traces cap at 5,000 events; Lab traces at 1,500, with at most 100 node-pointer samples per snapshot. The rendered tree retains 24 recent events and clips deep horizontal placement. Benchmarking disables all trace creation.

No browser memory measurements are claimed. Browser timers may quantize submillisecond runs to zero; repetition, distributions, and a high-resolution CLI reference run reduce but do not remove timing noise. A zero displayed time means below timer/reporting resolution, not zero work.
