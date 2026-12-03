# Sudoku → Exact Cover

Use zero-based r,c in [0,8], digit d in [1,9]. Candidate ID = 81r + 9c + (d−1). Decode r=floor(id/81), c=floor(id/9) mod 9, d=(id mod 9)+1. The public encoding functions reject out-of-range IDs and noninteger coordinates.

| Family | Column formula | Range |
|---|---|---|
| Cell | 9r+c | 0–80 |
| Row–digit | 81+9r+(d−1) | 81–161 |
| Column–digit | 162+9c+(d−1) | 162–242 |
| Box–digit | 243+9(3 floor(r/3)+floor(c/3))+(d−1) | 243–323 |

For displayed Row 1, Column 3, Digit 4, r=0,c=2,d=4: candidate ID 21, columns [2,84,183,246]. Each row has exactly four distinct ones. The full matrix has 9³=729 rows, 4×81=324 columns, and 729×4=2,916 nonzero entries. Every full column initially has nine candidates.

## Givens
First reject duplicated givens, malformed length, nonintegers, and values outside 0–9. Zero means blank. Keep only the given digit at a filled cell. At empty cells keep only digits that do not conflict with any given. All 324 columns remain, and given candidates participate in search. This differs from pre-covering givens and starting search with fewer active columns; both formulations are valid, but their node counts differ. Our exact-cover recursion can therefore reach depth 81 even on a completed puzzle.

## Reconstruction and independent checking
Decode every selected row into its cell. The independent solution validator verifies 81 values in 1–9, all pairwise row/column/box uniqueness conditions and every original given. It does not consult the linked structure or the exact-cover search state. For multiple solutions, answers may differ across algorithms; validity and preserved givens matter, not answer identity.

The UI retains conflict highlighting and distinguishes invalid input from consistent-looking input with no solution. Empty-board enumeration stops at two solutions.
