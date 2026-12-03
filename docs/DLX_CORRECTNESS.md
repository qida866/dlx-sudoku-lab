# DLX correctness and invariants

## Representation invariants
For every active header, left.right and right.left refer back to it; active headers are reachable from root with no repetition. For every node in a column's current vertical ring, up.down and down.up refer back to it and column is the owning header. The header size equals the number of reachable data nodes. Every data node's horizontal row links remain mutually consistent, including while it is vertically removed. Removed vertical nodes need not satisfy active-node reciprocity: their retained pointers are restoration information.

## Search invariant
At recursive entry the selected rows are disjoint in their constraints. Active headers represent exactly uncovered constraints. Rows in each active column are compatible with the choices so far. Cover removes all candidates that conflict with the chosen row, preserving the invariant for the child.

Soundness follows when root.right=root: no constraint remains uncovered, and disjointness prevents double coverage. The Sudoku mapping then gives a legal solution. Completeness follows by partitioning all possible completions according to the unique row they choose in the branching column. Each row is explored in order. Uncover restores exactly the state needed for subsequent branches. A zero-size column proves the branch impossible. Recursion terminates because every selected row covers at least one remaining column; inputs to this lab contain nonempty candidate rows.

## Why reverse order matters
Removing x modifies its neighbors but keeps x.up and x.down. Later removals can involve those neighbors. Restoring the most recently removed nodes first recreates the neighborhood that existed when x was removed. Thus nodes are restored upward through a column and leftward through a row, the reverse of downward/rightward removal. Sizes are incremented with every relink; the column header is reattached last.

## Termination contracts
`limit` must be a positive integer. A first solution proves existence, not uniqueness. A second solution proves nonuniqueness. Exactly one solution with `exhausted=true` proves uniqueness; a timeout does not. Timeout status is retained even if some solution was found before the deadline. Deadline checks occur at recursive entries and candidate iteration boundaries; setup and a single update are not preempted. Unwinding restores pointers before returning.

`try/finally` around each chosen row and branching column guarantees normal early-stop restoration. The code does not promise recovery from an arbitrary out-of-memory failure or a malformed external pointer mutation.

## Verification evidence
Tests serialize every node/header's left/right/up/down identities and sizes before and after cover/uncover, nesting, early limits, timeout and repeated solve calls. They check circular invariants and size counts after mutation. A seeded set of 100 small matrices is independently enumerated over all row subsets and compared with both strategies and both exact-cover representations. Search-node and backtrack counts agree for matched completed trees. Sudoku answers are independently validated.

These finite tests support the argument; they are not a machine-checked proof for all possible inputs.
