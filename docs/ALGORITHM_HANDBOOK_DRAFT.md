# Algorithm X with Dancing Links — two-page handbook draft

**Relevance.** Exact cover models choosing compatible options so each requirement is satisfied once. Sudoku and polyomino tiling make the model concrete. DLX is a general lesson in efficient reversible state updates.

**Definitions.** A candidate row represents a subset of constraints. An exact cover selects rows whose subsets partition the constraint universe. Algorithm X recursively chooses a constraint and tries each compatible row. Dancing Links represents the sparse matrix with circular doubly linked row/column lists. A column header stores its current size. Minimum-column selection branches on the fewest remaining options.

**Sudoku mapping.** Candidate (r,c,d), zero-based r,c, d=1…9, has ID 81r+9c+d−1 and columns 9r+c; 81+9r+d−1; 162+9c+d−1; 243+9(3⌊r/3⌋+⌊c/3⌋)+d−1. Full matrix: 729 rows, 324 columns, 2,916 nonzero entries. Given-incompatible candidates are filtered before linking. All constraints remain in this implementation.

```text
search():
  if root has no columns: report selected rows; return
  c = choose active column (first or minimum size)
  if size(c) == 0: return
  cover(c)
  for each row r in c:
    select r; cover every other column in r
    search()
    uncover those columns in reverse order; deselect r
    stop if solution limit or deadline reached
  uncover(c)
```

**Cover and uncover.** Unlink the chosen header, then vertically unlink other nodes of each intersecting row. Nodes retain their own neighbors. To undo, traverse rows bottom-to-top and row nodes right-to-left, relink them and restore column sizes, then relink the header. Removing one node: `x.down.up=x.up; x.up.down=x.down`. Restoring: `x.down.up=x; x.up.down=x`.

**Complete example.** Universe {A,B,C}; R1={A,B}, R2={A,C}, R3={B}. Choose A. Trying R1 covers A,B and removes R2 and R3 from remaining choices; C has size zero. This is a dead end. Uncover B, undo R1, then try R2 under the still-covered branching column A. Cover C; B has only R3. Select R3; no constraint remains. Report {R2,R3}; unwind B,C,A in the algorithm's nested reverse order to recover the initial structure. A greedy algorithm accepting R1 without backtracking fails.

**Correctness.** At recursive entry, selected rows do not overlap and remaining rows are compatible. Cover preserves that invariant. Empty active columns mean all constraints are covered exactly once, proving soundness. Every completion must choose one row in the branching column; trying each row proves completeness when no artificial limit interrupts enumeration. Inverse restoration preserves all future choices. One solution proves existence; one with exhausted search proves uniqueness; two prove multiple solutions.

**Complexity.** Worst-case search is exponential for generalized instances. DLX does not change this. Each unlink/relink is O(1); whole cover/uncover cost depends on affected nodes. Sparse linked storage is O(N+C), plus recursion, where N is nonzeros and C columns. Minimum selection scans active headers. Fixed 9×9 has bounded size; asymptotic claims concern generalized puzzles. Trace storage is optional and excluded from timing.

**Evidence and limitations.** Invariant snapshots, independent Sudoku validation and brute-force enumeration of 100 small matrices test the implementation. Matched strategies can visit identical nodes despite different times. Experiments use 40 seeded generated puzzles and report timeouts separately. Difficulty is not calibrated; preprocessing, JIT and timer noise matter.

**Reference.** Donald E. Knuth, “Dancing links” (2000), arXiv:cs/0011047, https://arxiv.org/abs/cs/0011047. Source metadata verified December 3, 2026. Print this draft at readable 10–11 pt and check the final two-page limit manually; no print layout is claimed verified.
