export default function Learn() {
  return (
    <>
      <div className="page-title">
        <div>
          <p className="eyebrow">04 / THE ALGORITHM HANDBOOK</p>
          <h1>A small update. A reversible search.</h1>
          <p>
            The reasoning behind the visualizations, from Sudoku to exact cover.
          </p>
        </div>
      </div>
      <div className="learn-layout">
        <aside className="panel">
          <p className="eyebrow">CONTENTS</p>
          {[
            "Sudoku constraints",
            "Exact cover",
            "Algorithm X",
            "Dancing Links",
            "Correctness",
            "Complexity",
            "Strengths & limitations",
            "Applications",
          ].map((s, i) => (
            <a key={s} href={`#learn-${i}`}>
              {String(i + 1).padStart(2, "0")} · {s}
            </a>
          ))}
        </aside>
        <article className="panel prose">
          <section id="learn-0">
            <h2>01 · Sudoku constraints</h2>
            <p>
              A completed grid places one digit in every cell; each digit
              appears once in every row, column and 3 × 3 box. Candidate (r1,
              c3, 4) covers cell r1c3, row 1 digit 4, column 3 digit 4 and box 1
              digit 4.
            </p>
          </section>
          <section id="learn-1">
            <h2>02 · Exact cover</h2>
            <p>
              Given a universe of constraints and a collection of subsets,
              select subsets so every universe element appears exactly once. In
              Sudoku, a subset is a candidate placement and its four
              constraints. Selecting 81 mutually compatible rows covers the 324
              constraints.
            </p>
            <p>
              The complete matrix has 729 rows and 2,916 nonzero entries. Givens
              remove incompatible candidates before construction; they do not
              change the meaning of the constraints. In this implementation, the
              matching given rows and all columns remain for search.
            </p>
          </section>
          <section id="learn-2">
            <h2>03 · Algorithm X</h2>
            <pre>{`search(active constraints):
  if none remain: report selected rows
  choose a column c (first or minimum size)
  if c has no candidate rows: return failure
  for each candidate row r containing c:
    select r
    remove r's constraints and conflicting rows
    recursively search the remainder
    restore the previous state in reverse order
    deselect r`}</pre>
            <p>
              Minimum column size uses the most constrained choice first. A
              zero-size column is a proof of failure for the current branch; a
              singleton forces a row. Our conventional implementation copies
              sparse sets at each branch, so returning restores the untouched
              parent.
            </p>
          </section>
          <section id="learn-3">
            <h2>04 · Dancing Links</h2>
            <p>
              Each data node has left, right, up, down and column pointers.
              Headers form a circular horizontal list; each column is a circular
              vertical list, and each row is a circular horizontal list. Headers
              maintain their active size.
            </p>
            <pre>{`// Remove x vertically; preserve x.up and x.down.
x.down.up = x.up
x.up.down = x.down
// Restore x after later removals are undone.
x.down.up = x
x.up.down = x`}</pre>
            <p>
              Cover unlinks a header and then removes the other nodes of each
              intersecting row. Uncover visits rows bottom-to-top and row nodes
              right-to-left, reversing cover exactly. The Lab's
              guaranteed-backtrack example shows the actual removal and
              restoration events.
            </p>
          </section>
          <section id="learn-4">
            <h2>05 · Why it is correct</h2>
            <p>
              <strong>Invariant:</strong> at each recursive entry, active
              columns are precisely the uncovered constraints. Each active
              candidate is compatible with all selected rows. Choosing a
              candidate removes every row sharing any of its constraints, so
              selected rows never overlap.
            </p>
            <p>
              <strong>Soundness:</strong> when no columns remain, all
              constraints are covered, and none is covered twice. Decoding these
              rows yields a legal Sudoku with the original givens. An
              independent validator checks the returned grid.
            </p>
            <p>
              <strong>Completeness:</strong> every exact cover must choose
              exactly one row in the selected column. Trying every row therefore
              covers every possible solution. Uncover restores the parent's
              choices, so later branches are not lost. Timeouts and solution
              limits deliberately restrict enumeration; finding one solution
              does not prove uniqueness.
            </p>
            <p>
              <strong>Concrete counterexample to a greedy choice:</strong> let
              R1 = AB, R2 = AC, R3 = B. Choosing R1 leaves C with no candidate.
              Restore A and B, then choose R2 and R3: A, B and C each appear
              exactly once. A greedy solver that never backtracks misses this
              solution.
            </p>
          </section>
          <section id="learn-5">
            <h2>06 · Complexity without shortcuts</h2>
            <p>
              For generalized instances, Algorithm X explores an exponential
              search tree in the worst case. DLX does not change that worst-case
              search behavior. Fixed 9 × 9 Sudoku has a bounded input size;
              asymptotic claims concern the generalized family.
            </p>
            <p>
              An individual unlink or relink is O(1). A complete cover or
              uncover costs O(1 + the affected data nodes). If a sparse matrix
              has N nonzero entries and C columns, the linked structure takes
              O(N + C) space, plus a recursion path of depth at most C. Trace
              snapshots are optional and add memory proportional to recorded
              events; they are disabled for benchmarks. The set-based baseline
              copies the remaining sparse state at each recursive level.
            </p>
          </section>
          <section id="learn-6">
            <h2>07 · Strengths and limitations</h2>
            <p>
              DLX provides efficient reversible updates, sparse storage and
              systematic enumeration. It requires careful pointer invariants and
              reverse restoration. Runtime depends on instance structure,
              ordering and heuristics. Construction costs can dominate easy
              instances; fewer nodes do not guarantee less elapsed time.
            </p>
          </section>
          <section id="learn-7">
            <h2>08 · Where else does it apply?</h2>
            <p>
              Polyomino tilings can model each board cell and each piece as an
              exactly-once constraint. Some scheduling problems fit when choices
              cover required resources exactly once. N-Queens requires special
              handling for at-most-once diagonal constraints (secondary columns)
              or another suitable encoding; this lab implements primary,
              exactly-once columns only. Arbitrary scheduling and constraint
              satisfaction problems do not automatically fit standard exact
              cover.
            </p>
            <p>
              Primary reference: Donald E. Knuth,{" "}
              <a
                href="https://arxiv.org/abs/cs/0011047"
                target="_blank"
                rel="noreferrer"
              >
                Dancing Links (2000)
              </a>
              . See the repository's docs folder for correctness details,
              experiments, teaching materials and verification records.
            </p>
          </section>
        </article>
      </div>
    </>
  );
}
