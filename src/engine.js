// engine.js — pure Tic-Tac-Toe logic. No DOM. Single source of truth.

export const WIN_LINES = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // diagonal ↘
  [2, 4, 6], // diagonal ↙
];

/** A fresh empty board: 9 cells, each null | 'X' | 'O'. */
export function createBoard() {
  return new Array(9).fill(null);
}

/** Return a NEW board with `mark` placed at `index`. Ignores occupied cells. */
export function applyMove(board, index, mark) {
  if (board[index] !== null) return board;
  const next = board.slice();
  next[index] = mark;
  return next;
}

/** Indices of empty cells. */
export function emptyCells(board) {
  const out = [];
  for (let i = 0; i < 9; i++) if (board[i] === null) out.push(i);
  return out;
}

/**
 * Winner detection.
 * @returns {{ mark: 'X'|'O', line: number[] } | null}
 */
export function getWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a], line };
    }
  }
  return null;
}

/** True when the board is full and there is no winner. */
export function isDraw(board) {
  return board.every((c) => c !== null) && !getWinner(board);
}

/** Convenience: is the round over (win or draw)? */
export function isGameOver(board) {
  return getWinner(board) !== null || isDraw(board);
}

export const opponent = (mark) => (mark === 'X' ? 'O' : 'X');
