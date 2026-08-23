// draw.js — hand-drawn SVG generators for X, O, board grid and the winning line.
// Everything is built from slightly jittered points so nothing is geometrically
// perfect; strokes are animated with stroke-dasharray/offset to look "drawn".

const SVGNS = 'http://www.w3.org/2000/svg';

const rand = (min, max) => min + Math.random() * (max - min);
const jit = (v, amt) => v + rand(-amt, amt);

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * A shared SVG <defs> filter that roughens strokes to look like graphite.
 * Injected once into an <svg> so marks and grid can reference it by id.
 */
function roughFilterMarkup(id, scale = 1.4) {
  return `
    <filter id="${id}" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency="0.05 0.09"
        numOctaves="2" seed="${Math.floor(rand(0, 999))}" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n"
        scale="${scale}" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
}

/** Build a jittered path `d` for an X's single diagonal stroke. */
function diagonalPath(x1, y1, x2, y2, j) {
  const mx = (x1 + x2) / 2 + rand(-j, j);
  const my = (y1 + y2) / 2 + rand(-j, j);
  return `M ${jit(x1, j)} ${jit(y1, j)} Q ${mx} ${my} ${jit(x2, j)} ${jit(y2, j)}`;
}

/** Build a jittered, slightly-open circular path for an O. */
function circlePath(cx, cy, r, j) {
  const steps = 14;
  const startA = rand(-0.4, 0.1);
  const gap = rand(0.25, 0.5); // intentional open gap (imperfect closure)
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = startA + (i / steps) * (Math.PI * 2 - gap);
    const rr = r + rand(-j, j);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * rand(0.94, 1.06)]);
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const cxp = (px + x) / 2 + rand(-j * 0.4, j * 0.4);
    const cyp = (py + y) / 2 + rand(-j * 0.4, j * 0.4);
    d += ` Q ${cxp.toFixed(1)} ${cyp.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

/**
 * Create an SVG element for a mark ('X' or 'O').
 * @param {boolean} opts.animate  animate the draw-in
 * @param {boolean} opts.preview  faint hover-preview styling
 */
export function createMark(mark, { animate = true, preview = false } = {}) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', `mark mark--${mark.toLowerCase()}${preview ? ' mark--preview' : ''}`);
  svg.setAttribute('aria-hidden', 'true');

  const fid = `rough-${mark}-${Math.random().toString(36).slice(2, 7)}`;
  const defs = document.createElementNS(SVGNS, 'defs');
  defs.innerHTML = roughFilterMarkup(fid, preview ? 0.8 : 1.4);
  svg.appendChild(defs);

  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('filter', `url(#${fid})`);
  svg.appendChild(g);

  const paths = [];
  if (mark === 'X') {
    paths.push(makePath(diagonalPath(22, 22, 78, 78, 3)));
    paths.push(makePath(diagonalPath(78, 24, 24, 76, 3)));
  } else {
    paths.push(makePath(circlePath(50, 50, 30, 2.5)));
  }
  paths.forEach((p) => g.appendChild(p));

  const reduce = prefersReducedMotion();
  if (animate && !reduce && !preview) {
    animateStrokes(paths, mark);
  }
  return svg;
}

function makePath(d) {
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  // subtle per-stroke width variation
  p.setAttribute('stroke-width', rand(5.5, 7).toFixed(1));
  return p;
}

/** Animate each path drawing itself in sequence via stroke-dashoffset. */
function animateStrokes(paths, mark) {
  const perStroke = mark === 'X' ? 200 : 520;
  paths.forEach((p, i) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    // stagger the second X stroke after the first
    const delay = mark === 'X' ? i * (perStroke - 20) : 0;
    p.style.animation = `draw-stroke ${perStroke}ms ease-out ${delay}ms forwards`;
  });
}

/**
 * Build the hand-drawn board grid as an SVG (two vertical + two horizontal
 * lines, jittered, with slight overshoot at the ends).
 */
export function createBoardGrid() {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 300 300');
  svg.setAttribute('class', 'board-grid');
  svg.setAttribute('aria-hidden', 'true');

  const fid = `rough-grid-${Math.random().toString(36).slice(2, 7)}`;
  const defs = document.createElementNS(SVGNS, 'defs');
  defs.innerHTML = roughFilterMarkup(fid, 2);
  svg.appendChild(defs);

  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('filter', `url(#${fid})`);
  svg.appendChild(g);

  const line = (x1, y1, x2, y2) => {
    const p = document.createElementNS(SVGNS, 'path');
    // overshoot ends a touch, curve the middle slightly
    const mx = (x1 + x2) / 2 + rand(-4, 4);
    const my = (y1 + y2) / 2 + rand(-4, 4);
    const d = `M ${jit(x1, 3)} ${jit(y1, 3)} Q ${mx} ${my} ${jit(x2, 3)} ${jit(y2, 3)}`;
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-width', rand(3.5, 5).toFixed(1));
    p.setAttribute('class', 'grid-line');
    g.appendChild(p);
    return p;
  };

  // two verticals, two horizontals with slight overshoot beyond 0..300
  line(102, -4, 99, 304);
  line(201, -6, 199, 302);
  line(-4, 101, 304, 104);
  line(-6, 200, 302, 198);
  return svg;
}

/**
 * Build an animated winning line across three cell-center coordinates.
 * `centers` = array of [x,y] in 0..300 board space (start & end used).
 */
export function createWinLine(centers) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 300 300');
  svg.setAttribute('class', 'win-line');
  svg.setAttribute('aria-hidden', 'true');

  const [sx, sy] = centers[0];
  const [ex, ey] = centers[centers.length - 1];
  // extend a bit past the outer cells so it reads as a swipe
  const dx = ex - sx;
  const dy = ey - sy;
  const nrm = Math.hypot(dx, dy) || 1;
  const ext = 24;
  const x1 = sx - (dx / nrm) * ext;
  const y1 = sy - (dy / nrm) * ext;
  const x2 = ex + (dx / nrm) * ext;
  const y2 = ey + (dy / nrm) * ext;
  const mx = (x1 + x2) / 2 + rand(-6, 6);
  const my = (y1 + y2) / 2 + rand(-6, 6);

  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`);
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-width', rand(6, 8).toFixed(1));
  svg.appendChild(p);

  if (!prefersReducedMotion()) {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    p.style.animation = 'draw-stroke 480ms ease-out forwards';
  }
  return svg;
}

/** Center coordinate [x,y] in 0..300 board space for a cell index 0..8. */
export function cellCenter(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return [50 + col * 100, 50 + row * 100];
}
