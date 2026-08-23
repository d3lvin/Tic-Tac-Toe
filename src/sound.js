// sound.js — synthesized pencil-on-paper sound effects via Web Audio.
// No audio files. AudioContext is created lazily on the first user gesture so
// we never violate browser autoplay policy.
import { state } from './state.js';

let ctx = null;
let noiseBuffer = null;
let master = null;

/** Create (once) the AudioContext + a reusable white-noise buffer. */
function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);

  const seconds = 1;
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return ctx;
}

/** Call from a user gesture (click/keydown) to unlock/resume audio. */
export function unlockAudio() {
  const c = ensureContext();
  if (c && c.state === 'suspended') c.resume();
}

/**
 * A single filtered-noise "scratch": bandpassed white noise with a soft
 * attack/decay envelope. Params tune length, pitch, and loudness.
 */
function scratch({ start = 0, duration = 0.18, freq = 1400, q = 0.8, gain = 0.16, sweep = 0 }) {
  const t0 = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;

  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.setValueAtTime(freq, t0);
  band.Q.value = q;
  if (sweep) band.frequency.linearRampToValueAtTime(freq + sweep, t0 + duration);

  const hp = ctx.createBiquadFilter(); // trim rumble so it reads as "graphite"
  hp.type = 'highpass';
  hp.frequency.value = 500;

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + duration * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  src.connect(band);
  band.connect(hp);
  hp.connect(g);
  g.connect(master);
  src.start(t0);
  src.stop(t0 + duration + 0.02);
}

/** A soft sine "tap" for win/draw cues. */
function tap({ start = 0, freq = 320, duration = 0.16, gain = 0.12 }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Guard: only make sound when enabled and audio is available. */
function canPlay() {
  if (!state.soundOn) return false;
  ensureContext();
  return !!ctx;
}

// ---- Public cues -------------------------------------------------------------

export function playDrawX() {
  if (!canPlay()) return;
  // two short bursts — one per diagonal stroke
  scratch({ start: 0, duration: 0.14, freq: 1600, gain: 0.16 });
  scratch({ start: 0.16, duration: 0.14, freq: 1300, gain: 0.15 });
}

export function playDrawO() {
  if (!canPlay()) return;
  // one longer, softer sweeping stroke
  scratch({ start: 0, duration: 0.46, freq: 1100, q: 0.6, gain: 0.13, sweep: 300 });
}

export function playWin() {
  if (!canPlay()) return;
  scratch({ start: 0, duration: 0.28, freq: 1200, gain: 0.12, sweep: 400 });
  tap({ start: 0.06, freq: 440, gain: 0.1 });
  tap({ start: 0.2, freq: 620, gain: 0.11 });
}

export function playTie() {
  if (!canPlay()) return;
  tap({ start: 0, freq: 300, duration: 0.22, gain: 0.1 });
}

export function playClick() {
  if (!canPlay()) return;
  scratch({ start: 0, duration: 0.05, freq: 2000, q: 1.2, gain: 0.07 });
}

export function playErase() {
  if (!canPlay()) return;
  scratch({ start: 0, duration: 0.34, freq: 800, q: 0.4, gain: 0.1, sweep: -300 });
}
