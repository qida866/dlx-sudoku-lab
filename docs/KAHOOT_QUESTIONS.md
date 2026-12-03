# Two concept checks (15 seconds each)

## 1 — Multiple choice
What does Dancing Links primarily improve in Algorithm X?

A. It guarantees polynomial-time Sudoku solving.

B. It makes removing and restoring sparse constraints efficient.

C. It guarantees fewer search nodes under the same branching order.

D. It avoids all backtracking.

**Correct: B.** Local reversible links reduce update costs. The same branching strategy can visit exactly the same search nodes, and worst-case search remains exponential.

## 2 — True / False
After a solver finds one Sudoku solution, the puzzle is necessarily unique.

A. True.

B. False.

**Correct: B (False).** One solution proves existence. Uniqueness requires ruling out a second solution; this lab searches up to two and distinguishes exhausted search from timeout.
