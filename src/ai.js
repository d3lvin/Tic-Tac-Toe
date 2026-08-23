// ai.js — computer move selection. Consumes the pure engine.
import {
  emptyCells,
  applyMove,
  getWinner,
  opponent,
  WIN_LINES,
} from './engine.js';
import { DIFFICULTY } from './state.js';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Find a cell where `mark` wins immediately, else null. */
function findWinningMove(board, mark) {
  for (const i of emptyCells(board)) {
    if (getWinner(applyMove(board, i, mark))?.mark === mark) return i;
  }
  return null;
}

/** Prefer center, then corners, then edges — used as a light heuristic. */
function positionalMove(board) {
  const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  const open = emptyCells(board);
  for (const i of order) if (open.includes(i)) return i;
  return open[0];
}

// ---- Minimax (Hard) ----------------------------------------------------------
// `me` is the computer's mark. Depth-weighted so it prefers faster wins and
// slower losses, producing optimal, unbeatable play.
function minimax(board, current, me, depth) {
  const win = getWinner(board);
  if (win) return win.mark === me ? 10 - depth : depth - 10;
  const open = emptyCells(board);
  if (open.length === 0) return 0; // draw

  const maximizing = current === me;
  let best = maximizing ? -Infinity : Infinity;
  for (const i of open) {
    const score = minimax(applyMove(board, i, current), opponent(current), me, depth + 1);
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function bestMove(board, me) {
  const open = emptyCells(board);
  // Opening optimization: on an empty board, take a corner (avoids a full search
  // and is optimal for the first move).
  if (open.length === 9) return pick([0, 2, 6, 8]);

  let best = -Infinity;
  let choice = open[0];
  for (const i of open) {
    const score = minimax(applyMove(board, i, me), opponent(me), me, 0);
    if (score > best) {
      best = score;
      choice = i;
    }
  }
  return choice;
}

/**
 * Choose the computer's move index.
 * @param {(null|'X'|'O')[]} board
 * @param {'easy'|'medium'|'hard'} difficulty
 * @param {'X'|'O'} me   computer mark (defaults to 'O')
 */
export function chooseMove(board, difficulty, me = 'O') {
  const foe = opponent(me);
  const open = emptyCells(board);
  if (open.length === 0) return -1;

  if (difficulty === DIFFICULTY.EASY) {
    // Mostly random, but occasionally grab an immediate win.
    if (Math.random() < 0.2) {
      const winNow = findWinningMove(board, me);
      if (winNow !== null) return winNow;
    }
    return pick(open);
  }

  if (difficulty === DIFFICULTY.MEDIUM) {
    // Win if possible, else block, else positional-with-randomness.
    const winNow = findWinningMove(board, me);
    if (winNow !== null) return winNow;
    const blockNow = findWinningMove(board, foe);
    if (blockNow !== null) return blockNow;
    // 60% strategic position, 40% random — mixes strong and human-ish moves.
    return Math.random() < 0.6 ? positionalMove(board) : pick(open);
  }

  // HARD — optimal minimax.
  return bestMove(board, me);
}

export { WIN_LINES };
