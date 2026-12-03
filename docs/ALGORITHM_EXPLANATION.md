# Algorithm X and Dancing Links

## Model and motivation
Sudoku offers a concrete route from a familiar puzzle to a sparse constraint problem. The lab investigates two independent choices: which constraint to branch on and how to remove/restore constraints. It deliberately separates Algorithm X (the search) from Dancing Links (the representation).

A candidate is a placement (row, column, digit). Its four constraints require one digit in its cell and one occurrence of that digit in its row, column and box. Exact cover chooses candidates so that every constraint is represented exactly once. See EXACT_COVER_MAPPING.md for the zero-based formulas.

## Algorithm X
1. If no constraints remain, emit the selected candidates as a solution.
2. Choose the first active column or the active column with minimum size. Ties retain original ascending column order.
3. If the chosen column has no rows, the current branch is impossible.
4. For each row in the chosen column, select it, remove all its constraints and all overlapping rows, recurse, and restore the parent state.

`src/algorithms/algorithmX.ts` uses sparse Map/Set collections. It copies the remaining sparse sets into each recursive child; returning exposes the untouched parent. This is an explicit conventional baseline, not an optimized reversible-set implementation. Its allocation behavior is part of the measured implementation, not proof about all non-DLX solvers.

## Dancing Links
`src/algorithms/dancingLinks.ts` maintains actual object pointers. The root and column headers form a circular doubly linked list. Data nodes form vertical column rings and horizontal row rings. A header stores its name and active vertical size.

Cover first unlinks a column header. For each row in that column, it vertically unlinks the row's other nodes, decrementing their column sizes. The removed node's own neighbor pointers remain intact. Uncover reverses the row traversal (bottom to top) and each row traversal (right to left), restoring sizes and neighbors, then relinks the header. Try/finally ensures restoration on early search termination. Repeated solve calls reuse the restored structure.

## Complete small example
Universe A,B,C. R1=AB, R2=AC, R3=B. Use first-column selection.

| Step | Decision | Remaining constraints / result |
|---|---|---|
| 1 | Choose A | Rows R1 and R2 compete |
| 2 | Cover A; select R1; cover B | Only C remains, with size 0 |
| 3 | Recurse; choose C | Dead end |
| 4 | Uncover B; deselect R1 | R2 is available for the next branch |
| 5 | Select R2; cover C | B remains; only R3 fits |
| 6 | Select R3 | No constraints remain; solution R2+R3 |
| 7 | Unwind all covers | Original rings and sizes restored |

The six-row, seven-column example from the prompt is also implemented. Its solution is R4 + R1 + R5 (set {R1,R4,R5}); this is verified by both exact-cover implementations and exhaustive subset enumeration.

## Baselines and interpretation
Traditional backtracking selects the first unfilled cell; MRV selects the unfilled cell with the fewest legal digits. Both use row/column/box bit masks and ascending digit order. MRV pays extra to inspect candidate counts. DLX and Algorithm X share candidate ordering and column tie breaking; matched strategies therefore visit identical completed search trees. DLX need not reduce the search nodes at all.

The Lab shows real recorded operations, not an authored animation. Playback occurs after computation. SVG views are bounded projections, with actual pointer values available on hover. Successful-search cleanup is displayed too: uncover after finding a solution is normal restoration, not evidence that the solution failed.
