// state.js — single in-memory session store. No persistence (resets on reload).
import { createBoard } from './engine.js';

export const MODES = { PVC: 'pvc', PVP: 'pvp' };
export const DIFFICULTY = { EASY: 'easy', MEDIUM: 'medium', HARD: 'hard' };

// The one and only mutable game state. UI reads from here; engine stays pure.
export const state = {
  mode: MODES.PVC,
  difficulty: DIFFICULTY.HARD,
  soundOn: true,

  board: createBoard(),
  turn: 'X', // whose move it is
  status: 'playing', // 'playing' | 'won' | 'draw'
  winner: null, // { mark, line } when status === 'won'
  locked: false, // input lock (e.g. while computer "thinks" or animating)

  scores: { X: 0, O: 0, draw: 0 },
};

/** Reset only the round (keeps mode / difficulty / sound / scores). */
export function resetRound() {
  state.board = createBoard();
  state.turn = 'X';
  state.status = 'playing';
  state.winner = null;
  state.locked = false;
}

/** Zero the scoreboard. */
export function resetScores() {
  state.scores = { X: 0, O: 0, draw: 0 };
}

/** In PvC the human is always X and the computer is always O. */
export const isComputerTurn = () =>
  state.mode === MODES.PVC && state.turn === 'O' && state.status === 'playing';
