export const encode = (r: number, c: number, d: number) => {
  if (
    !Number.isInteger(r) ||
    !Number.isInteger(c) ||
    !Number.isInteger(d) ||
    r < 0 ||
    r > 8 ||
    c < 0 ||
    c > 8 ||
    d < 1 ||
    d > 9
  )
    throw new Error("Candidate out of range");
  return (r * 9 + c) * 9 + d - 1;
};
export const decode = (id: number) => {
  if (!Number.isInteger(id) || id < 0 || id >= 729)
    throw new Error("Candidate ID out of range");
  return { r: Math.floor(id / 81), c: Math.floor(id / 9) % 9, d: (id % 9) + 1 };
};
export const constraints = (id: number) => {
  const { r, c, d } = decode(id);
  return [
    r * 9 + c,
    81 + r * 9 + d - 1,
    162 + c * 9 + d - 1,
    243 + (Math.floor(r / 3) * 3 + Math.floor(c / 3)) * 9 + d - 1,
  ];
};
export const constraintName = (id: number) => {
  const i = id % 81,
    a = Math.floor(i / 9) + 1,
    b = (i % 9) + 1;
  return id < 81
    ? `Cell r${a}c${b}`
    : id < 162
      ? `Row ${a} · digit ${b}`
      : id < 243
        ? `Column ${a} · digit ${b}`
        : `Box ${a} · digit ${b}`;
};
export function conflicts(board: number[]): number[] {
  const bad = new Set<number>();
  if (board.length !== 81) return [...board.keys()];
  for (let i = 0; i < 81; i++) {
    if (!Number.isInteger(board[i]) || board[i] < 0 || board[i] > 9) {
      bad.add(i);
      continue;
    }
    if (!board[i]) continue;
    for (let j = 0; j < i; j++)
      if (
        board[j] === board[i] &&
        (Math.floor(i / 9) === Math.floor(j / 9) ||
          i % 9 === j % 9 ||
          (Math.floor(i / 27) === Math.floor(j / 27) &&
            Math.floor((i % 9) / 3) === Math.floor((j % 9) / 3)))
      ) {
        bad.add(i);
        bad.add(j);
      }
  }
  return [...bad];
}
export const validInput = (board: number[]) =>
  board.length === 81 && conflicts(board).length === 0;
export const validSolution = (board: number[], givens: number[]) =>
  validInput(board) &&
  board.every((v, i) => v > 0 && (!givens[i] || v === givens[i])) &&
  givens.length === 81;
export function legal(board: number[], i: number, d: number) {
  const r = Math.floor(i / 9),
    c = i % 9;
  for (let k = 0; k < 9; k++)
    if (
      board[r * 9 + k] === d ||
      board[k * 9 + c] === d ||
      board[
        (Math.floor(r / 3) * 3 + Math.floor(k / 3)) * 9 +
          Math.floor(c / 3) * 3 +
          (k % 3)
      ] === d
    )
      return false;
  return true;
}
export function sudokuRows(
  board: number[] = Array(81).fill(0),
): Map<number, number[]> {
  if (!validInput(board)) throw new Error("Invalid Sudoku");
  const rows = new Map<number, number[]>();
  for (let i = 0; i < 81; i++)
    for (let d = 1; d <= 9; d++)
      if (board[i] === d || (!board[i] && legal(board, i, d))) {
        const id = encode(Math.floor(i / 9), i % 9, d);
        rows.set(id, constraints(id));
      }
  return rows;
}
export function reconstruct(ids: number[]) {
  const b = Array(81).fill(0);
  for (const id of ids) {
    const { r, c, d } = decode(id);
    b[r * 9 + c] = d;
  }
  return b;
}
export const teachingRows = new Map([
  [0, [2, 4, 5]],
  [1, [0, 3, 6]],
  [2, [1, 2, 5]],
  [3, [0, 3]],
  [4, [1, 6]],
  [5, [3, 4, 6]],
]);
// First-column search first takes R1={A,B}, leaving C with zero rows.
export const backtrackRows = new Map([
  [0, [0, 1]],
  [1, [0, 2]],
  [2, [1]],
]);
