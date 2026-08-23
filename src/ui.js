// ui.js — screen switching and all text/score rendering. Pure view layer:
// reads from `state`, writes to the DOM. No game rules here.
import { state, MODES, DIFFICULTY } from './state.js';

const $ = (id) => document.getElementById(id);

// ---- Screens -----------------------------------------------------------------
export function showStartScreen() {
  $('start-screen').hidden = false;
  $('game-screen').hidden = true;
  syncStartControls();
}

export function showGameScreen() {
  $('start-screen').hidden = true;
  $('game-screen').hidden = false;
  updateModeLabel();
  updateScoreboard();
  updateSoundButtons();
}

// ---- Start-screen controls ---------------------------------------------------
export function syncStartControls() {
  // mode buttons
  document.querySelectorAll('[data-mode]').forEach((b) => {
    const active = b.dataset.mode === state.mode;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  // difficulty row only relevant vs computer
  $('difficulty-row').hidden = state.mode !== MODES.PVC;
  document.querySelectorAll('[data-difficulty]').forEach((b) => {
    const active = b.dataset.difficulty === state.difficulty;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  updateSoundButtons();
}

// ---- Header / status ---------------------------------------------------------
export function updateModeLabel() {
  const label =
    state.mode === MODES.PVC
      ? `vs Computer · ${cap(state.difficulty)}`
      : 'vs Player';
  $('mode-label').textContent = label;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Turn indicator text — handwritten style, also drives the aria-live region. */
export function updateTurnIndicator() {
  const el = $('turn-indicator');
  let text = '';
  if (state.status === 'won') {
    const who = winnerName(state.winner.mark);
    text = `${who} — ${state.winner.mark} wins!`;
  } else if (state.status === 'draw') {
    text = 'Draw — nobody wins this round.';
  } else if (state.mode === MODES.PVC) {
    text = state.turn === 'X' ? 'Your turn' : "Computer's turn";
  } else {
    text =
      state.turn === 'X'
        ? 'Player 1 — X'
        : 'Player 2 — O';
  }
  el.textContent = text;
  // mark whose turn for subtle accent styling (not the only cue)
  el.dataset.turn = state.status === 'playing' ? state.turn : 'over';
}

export function setThinking(on) {
  const el = $('turn-indicator');
  if (on) {
    el.textContent = 'Computer is thinking…';
    el.dataset.turn = 'thinking';
  }
}

function winnerName(mark) {
  if (state.mode === MODES.PVC) return mark === 'X' ? 'You' : 'Computer';
  return mark === 'X' ? 'Player 1' : 'Player 2';
}

// ---- Scoreboard --------------------------------------------------------------
export function updateScoreboard() {
  const pvc = state.mode === MODES.PVC;
  $('score-x-label').textContent = pvc ? 'You' : 'Player 1';
  $('score-o-label').textContent = pvc ? 'Computer' : 'Player 2';
  $('score-draw-label').textContent = 'Draws';
  $('score-x-value').textContent = state.scores.X;
  $('score-o-value').textContent = state.scores.O;
  $('score-draw-value').textContent = state.scores.draw;
}

// ---- Sound toggle (start + header stay in sync) ------------------------------
export function updateSoundButtons() {
  document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(state.soundOn));
    const on = state.soundOn;
    btn.classList.toggle('is-on', on);
    const txt = btn.querySelector('.toggle-text');
    if (txt) txt.textContent = on ? 'Sound on' : 'Sound off';
    btn.setAttribute('aria-label', on ? 'Sound on. Click to mute.' : 'Sound off. Click to enable.');
  });
}

// ---- End overlay -------------------------------------------------------------
export function showEndOverlay() {
  const overlay = $('end-overlay');
  const title = $('end-title');
  const sub = $('end-sub');
  if (state.status === 'won') {
    title.textContent = `${state.winner.mark} WINS!`;
    sub.textContent = `${winnerName(state.winner.mark)} took this round.`;
  } else {
    title.textContent = 'DRAW';
    sub.textContent = 'Nobody wins this round.';
  }
  overlay.hidden = false;
  overlay.classList.add('is-visible');
  // move focus to the primary action for keyboard users
  requestAnimationFrame(() => $('play-again-btn').focus());
}

export function hideEndOverlay() {
  const overlay = $('end-overlay');
  overlay.classList.remove('is-visible');
  overlay.hidden = true;
}

export { MODES, DIFFICULTY };
