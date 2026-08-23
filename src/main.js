// main.js — bootstraps the app: wires controls, runs the game loop, coordinates
// engine + AI + board + sound + ui. Keeps all rule decisions in the engine.
import { state, MODES, DIFFICULTY, resetRound, resetScores, isComputerTurn } from './state.js';
import { applyMove, getWinner, isDraw } from './engine.js';
import { chooseMove } from './ai.js';
import {
  initBoard, drawMark, drawWinLine, eraseBoard,
  refreshBoardInteractivity, focusFirstEmpty,
} from './board.js';
import {
  showStartScreen, showGameScreen, syncStartControls, updateModeLabel,
  updateTurnIndicator, setThinking, updateScoreboard, updateSoundButtons,
  showEndOverlay, hideEndOverlay,
} from './ui.js';
import {
  unlockAudio, playDrawX, playDrawO, playWin, playTie, playClick, playErase,
} from './sound.js';

const $ = (id) => document.getElementById(id);
let aiTimer = null;

// --- boot ---------------------------------------------------------------------
function boot() {
  initBoard($('board-container'), onCellMove);
  wireControls();
  showStartScreen();
}

function wireControls() {
  // Mode selection (start screen)
  document.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      state.mode = btn.dataset.mode;
      playClick();
      syncStartControls();
    });
  });

  // Difficulty selection (start screen)
  document.querySelectorAll('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      state.difficulty = btn.dataset.difficulty;
      playClick();
      syncStartControls();
    });
  });

  // Sound toggles (start + header share the [data-sound-toggle] hook)
  document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      state.soundOn = !state.soundOn;
      updateSoundButtons();
      playClick();
    });
  });

  // Start game
  $('start-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    startGame();
  });

  // Header: restart current round
  $('restart-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    restartRound();
  });

  // Header: new game (back to start screen)
  $('new-game-header-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    toStartScreen();
  });

  // Scoreboard reset
  $('reset-score-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    resetScores();
    updateScoreboard();
  });

  // End overlay actions
  $('play-again-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    hideEndOverlay();
    restartRound();
  });
  $('new-game-btn').addEventListener('click', () => {
    unlockAudio();
    playClick();
    hideEndOverlay();
    toStartScreen();
  });
}

// --- game lifecycle -----------------------------------------------------------
function startGame() {
  resetRound();
  showGameScreen();
  hideEndOverlay();
  eraseBoard().then(() => {
    updateTurnIndicator();
    refreshBoardInteractivity();
    focusFirstEmpty();
  });
}

function toStartScreen() {
  clearTimeout(aiTimer);
  showStartScreen();
}

function restartRound() {
  clearTimeout(aiTimer);
  playErase();
  eraseBoard().then(() => {
    resetRound();
    updateTurnIndicator();
    refreshBoardInteractivity();
    focusFirstEmpty();
    // (In PvC the human is X and always starts, so no AI kick-off needed.)
  });
}

// --- moves --------------------------------------------------------------------
function onCellMove(index) {
  placeMark(index, state.turn);
}

function placeMark(index, mark) {
  state.board = applyMove(state.board, index, mark);
  drawMark(index, mark);
  mark === 'X' ? playDrawX() : playDrawO();

  const win = getWinner(state.board);
  if (win) return finishRound('won', win);
  if (isDraw(state.board)) return finishRound('draw', null);

  // hand turn to the other side
  state.turn = mark === 'X' ? 'O' : 'X';
  updateTurnIndicator();

  if (isComputerTurn()) scheduleComputerMove();
}

function scheduleComputerMove() {
  state.locked = true;
  refreshBoardInteractivity();
  setThinking(true);
  // 300–700ms so it never feels instant or sluggish
  const delay = 300 + Math.random() * 400;
  aiTimer = setTimeout(() => {
    const move = chooseMove(state.board, state.difficulty, 'O');
    state.locked = false;
    refreshBoardInteractivity();
    if (move >= 0) placeMark(move, 'O');
  }, delay);
}

function finishRound(result, win) {
  state.status = result;
  state.locked = true;
  refreshBoardInteractivity();

  if (result === 'won') {
    state.winner = win;
    state.scores[win.mark] += 1;
    drawWinLine(win.line);
    playWin();
  } else {
    state.scores.draw += 1;
    playTie();
  }

  updateTurnIndicator();
  updateScoreboard();
  // let the win-line / final mark animate before the overlay slides in
  setTimeout(showEndOverlay, result === 'won' ? 650 : 450);
}

// Kick off once DOM is ready.
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
