// board.js — renders the board, handles cell interaction, hover previews,
// keyboard navigation, mark drawing and the erase animation. Reads game state
// but never decides game rules — it calls back into the caller via onMove.
import { state } from './state.js';
import { createMark, createBoardGrid, createWinLine, cellCenter } from './draw.js';

const CELL_LABELS = [
  'Top left', 'Top center', 'Top right',
  'Center left', 'Center', 'Center right',
  'Bottom left', 'Bottom center', 'Bottom right',
];

let boardEl = null;
let cells = [];
let gridLayer = null;
let winLayer = null;
let onMove = () => {};

/** Build the board DOM once. `handler(index)` is called on a valid activation. */
export function initBoard(container, handler) {
  onMove = handler;
  container.innerHTML = '';

  boardEl = document.createElement('div');
  boardEl.className = 'board';
  boardEl.setAttribute('role', 'grid');
  boardEl.setAttribute('aria-label', 'Tic-tac-toe board');

  // hand-drawn grid behind the cells
  gridLayer = document.createElement('div');
  gridLayer.className = 'board-grid-layer';
  gridLayer.appendChild(createBoardGrid());
  boardEl.appendChild(gridLayer);

  // winning-line overlay (populated on win)
  winLayer = document.createElement('div');
  winLayer.className = 'win-line-layer';
  boardEl.appendChild(winLayer);

  const cellsWrap = document.createElement('div');
  cellsWrap.className = 'cells';
  cells = [];
  for (let i = 0; i < 9; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cell';
    btn.dataset.index = String(i);
    btn.setAttribute('role', 'gridcell');
    btn.setAttribute('tabindex', i === 0 ? '0' : '-1');
    updateCellLabel(btn, i, null);

    btn.addEventListener('click', () => tryActivate(i));
    btn.addEventListener('keydown', (e) => onKey(e, i));
    btn.addEventListener('pointerenter', () => showPreview(i));
    btn.addEventListener('pointerleave', () => clearPreview(i));
    btn.addEventListener('focus', () => showPreview(i));
    btn.addEventListener('blur', () => clearPreview(i));

    cells.push(btn);
    cellsWrap.appendChild(btn);
  }
  boardEl.appendChild(cellsWrap);
  container.appendChild(boardEl);
}

function updateCellLabel(btn, i, mark) {
  const label = mark ? `${CELL_LABELS[i]} — ${mark}` : `${CELL_LABELS[i]} — empty`;
  btn.setAttribute('aria-label', label);
}

function tryActivate(i) {
  if (state.locked || state.status !== 'playing') return;
  if (state.board[i] !== null) return;
  onMove(i);
}

// Arrow-key grid navigation + Enter/Space activation.
function onKey(e, i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  let target = null;
  switch (e.key) {
    case 'ArrowRight': target = row * 3 + (col + 1) % 3; break;
    case 'ArrowLeft': target = row * 3 + (col + 2) % 3; break;
    case 'ArrowDown': target = ((row + 1) % 3) * 3 + col; break;
    case 'ArrowUp': target = ((row + 2) % 3) * 3 + col; break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      tryActivate(i);
      return;
    default:
      return;
  }
  if (target !== null) {
    e.preventDefault();
    focusCell(target);
  }
}

function focusCell(i) {
  cells.forEach((c, idx) => c.setAttribute('tabindex', idx === i ? '0' : '-1'));
  cells[i].focus();
}

function showPreview(i) {
  if (state.locked || state.status !== 'playing') return;
  if (state.board[i] !== null) return;
  const cell = cells[i];
  if (cell.querySelector('.mark')) return;
  const preview = createMark(state.turn, { animate: false, preview: true });
  preview.classList.add('preview-mark');
  cell.appendChild(preview);
}

function clearPreview(i) {
  const p = cells[i].querySelector('.preview-mark');
  if (p) p.remove();
}

/** Place a finished, animated mark in a cell and update its a11y label. */
export function drawMark(i, mark) {
  const cell = cells[i];
  clearPreview(i);
  cell.innerHTML = '';
  cell.appendChild(createMark(mark, { animate: true }));
  updateCellLabel(cell, i, mark);
  cell.classList.add('cell--filled');
}

/** Draw the winning line across the three winning cells. */
export function drawWinLine(line) {
  winLayer.innerHTML = '';
  const centers = line.map((idx) => cellCenter(idx));
  winLayer.appendChild(createWinLine(centers));
  line.forEach((idx) => cells[idx].classList.add('cell--win'));
}

/** Erase animation, then clear the board back to empty. Returns a promise. */
export function eraseBoard() {
  return new Promise((resolve) => {
    boardEl.classList.add('erasing');
    const done = () => {
      boardEl.classList.remove('erasing');
      cells.forEach((c, i) => {
        c.innerHTML = '';
        c.classList.remove('cell--filled', 'cell--win');
        updateCellLabel(c, i, null);
      });
      winLayer.innerHTML = '';
      // fresh hand-drawn grid so it looks re-sketched
      gridLayer.innerHTML = '';
      gridLayer.appendChild(createBoardGrid());
      resolve();
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(done, reduce ? 0 : 360);
  });
}

/** Reflect state onto cells (disabled look when game is over / locked). */
export function refreshBoardInteractivity() {
  const interactive = state.status === 'playing' && !state.locked;
  boardEl.classList.toggle('board--locked', !interactive);
}

export function focusFirstEmpty() {
  const idx = state.board.findIndex((c) => c === null);
  if (idx >= 0) focusCell(idx);
}
