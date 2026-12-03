import { writeFileSync } from "node:fs";
import { solve } from "../src/algorithms/solve";
import { validSolution } from "../src/algorithms/exactCover";
let state = 20261203;
const rand = () => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
const shuffle = <T>(a: T[]) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const puzzles = [];
for (const target of [48, 40, 32, 26])
  for (let n = 0; n < 10; n++) {
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const order = () =>
      shuffle([0, 1, 2]).flatMap((b) =>
        shuffle([0, 1, 2]).map((i) => b * 3 + i),
      );
    const rs = order(),
      cs = order();
    const answer = rs.flatMap((r) =>
      cs.map((c) => digits[(r * 3 + Math.floor(r / 3) + c) % 9]),
    );
    const board = [...answer];
    let clues = 81;
    for (const i of shuffle([...board.keys()])) {
      if (clues <= target) break;
      const v = board[i];
      board[i] = 0;
      const r = solve(board, "dlx-min", { limit: 2, timeoutMs: 2000 });
      if (r.status === "solved" && r.solutions.length === 1 && r.exhausted)
        clues--;
      else board[i] = v;
    }
    const check = solve(board, "dlx-min", { limit: 2 });
    if (
      check.solutions.length !== 1 ||
      !check.exhausted ||
      !validSolution(check.solutions[0], board)
    )
      throw new Error("Dataset verification failed");
    puzzles.push({
      id: `g${target}-${n + 1}`,
      group: `Target ${target} clues`,
      clues,
      board,
      answer,
    });
  }
writeFileSync(
  "src/datasets/generated.json",
  JSON.stringify(
    {
      seed: 20261203,
      method:
        "Seeded Sudoku symmetry permutations; greedy clue removal retaining exactly one solution. Groups are target clue counts, not difficulty ratings.",
      puzzles,
    },
    null,
    2,
  ) + "\n",
);
console.log(`Generated and uniqueness-verified ${puzzles.length} puzzles.`);
