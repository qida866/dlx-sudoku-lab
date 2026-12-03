# Research questions and hypotheses

These hypotheses were specified before interpreting the recorded results.

## RQ1 — Data structure
How does Dancing Links affect execution efficiency compared with conventional Algorithm X? Hypothesis: reversible local operations reduce removal/restoration overhead, particularly across backtracking. Compare ax-first with dlx-first and ax-min with dlx-min on the same puzzle, stopping rule and ordering. Verify equal completed search-node counts before attributing timing differences to representation. This comparison includes allocation and initialization choices in these implementations.

## RQ2 — Column heuristic
How does minimum column size affect the search space? Hypothesis: choosing a more constrained column generally avoids unnecessary branches. Compare first and minimum within each representation. This is not a guarantee on every instance; minimum selection itself costs time.

## RQ3 — Overall behavior
How do fixed-order backtracking, MRV, Algorithm X and DLX behave across puzzle groups? Hypothesis: heuristics can lower node counts, but candidate computation and representation setup can dominate short searches. Report valid success rates and timeouts, and avoid equating cell-assignment nodes with exact-cover row-selection nodes.

## Falsification and scope
DLX slower on some inputs, unchanged node counts, or MRV faster than DLX are valid findings. Do not choose only favorable results. The current data derive from symmetry transforms of one constructive solution family; clue-removal diversity is not evidence of broad real-world difficulty coverage. Use the results to explain mechanisms and motivate a broader future study.
