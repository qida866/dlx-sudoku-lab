# Classroom demonstration script

## Before class
Run npm ci, npm run test, npm run build and npm run preview. Open the local preview URL. Keep results/benchmark.json and CSV available. Test projection at the classroom resolution and increase browser zoom or enable Presentation mode. Test the standalone E2E runner on an ordinary terminal; the development sandbox could not launch Chromium. Keep this script and the handbook locally available without network access.

## Live sequence (about five minutes within the presentation)
1. **Overview:** point to 729 candidate rows, 324 constraints, 2,916 ones. Explain that a candidate is a placement, not a whole completed Sudoku.
2. **Lab mapping:** set Row 1, Column 3, Digit 4. Read the four constraints and IDs 2,84,183,246. Explain filtering by givens.
3. **Classic matrix:** identify R1={C,E,F}, R4={A,D}, R5={B,G}; together they cover A–G once.
4. **Guaranteed backtrack:** select the three-column example and First available. Rewind. Step once to cover A. Inspect the header ring and inactive conflict nodes.
5. Step to SELECT R1, cover B, then CHOOSE C and DEAD-END (trace index 5, displayed step 6). Explain that C has no candidate.
6. Step to UNCOVER B; inspect restored nodes and column size. Step through BACKTRACK, SELECT R2, COVER C, then R3 and SOLUTION. Note the final cleanup restores the data structure.
7. **Solver:** load Easy, select DLX minimum, Solve & verify, Pause, Step forward, then Show solution. Read the independent validation and unique-solution status.
8. **Edges:** load Invalid Puzzle to distinguish conflicting givens from the valid-looking Unsolvable Puzzle. Empty Board stops after two solutions; do not attempt all solutions.
9. **Benchmark:** use Quick check with one repetition for a live demonstration. Show runtime, nodes and the paired data-structure/heuristic charts. Browser timer quantization may show 0.000 ms; explain why.
10. Load recorded experiment for the final 40-puzzle findings. Show the environment metadata, timeout counts and raw-export controls. Explain that matching search-node counts isolate the representation's effect more clearly than pooled medians.

## Backup plan
If a benchmark runs slowly, Cancel benchmark terminates its worker and retains completed measurements. Load recorded experiment reads public/benchmark.json, generated from actual CLI runs. If browser or projection fails, use docs/EXPERIMENT_RESULTS.md, the tiny matrix and handbook. Never replace missing results with invented numbers. The app requires a local HTTP server; opening dist/index.html with file:// is unsupported.

## Offline package
Run `npm run pack:demo` before class. Copy `release/dlx-sudoku-lab-offline.tar.gz` and ensure Node is installed on the demo laptop. Extract and run `node scripts/offline-server.mjs`; no install or internet is needed. Follow OFFLINE_DEMO.md. Test deep-link refresh and exports on that laptop. At the end of a trace, Replay restarts it.
