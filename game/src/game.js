// game.js — Twinlight Atelier rules and state: levels, timer, score,
// combo streaks, hints, mistakes and win/fail. Rendering and input read
// this state; nothing here touches the canvas.

import { SCENES } from './scenes.js';
import * as audio from './audio.js';

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { size: 540, y: 122, leftX: 56, rightX: 684 };

export const state = {
  screen: 'menu', // menu | play | paused | complete | failed | finale
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelScore: 0,
  totalScore: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintId: null,
  hintUntil: 0,
  timeLeft: 0,
  combo: 0,
  lastFindAt: -99,
  elapsed: 0,
  shake: 0,
  particles: [],
  floaters: [],
  misses: [], // {panel, x, y, at}
  lastFoundAt: {}, // diff id -> elapsed, for marker pop animation
  stars: loadStars(),
  cursor: { panel: 0, x: 0.5, y: 0.5, visible: false },
  message: '',
  messageUntil: 0,
  shotMode: false,
};

function loadStars() {
  try {
    return JSON.parse(localStorage.getItem('twinlight-stars') || '{}');
  } catch {
    return {};
  }
}

export function scene() { return SCENES[state.levelIndex]; }
export function remaining() { return scene().differences.length - state.found.size; }

export function startLevel(index, keepTotal = false) {
  state.levelIndex = Math.max(0, Math.min(SCENES.length - 1, index));
  state.screen = 'play';
  state.found = new Set();
  state.levelScore = 0;
  if (!keepTotal) state.totalScore = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintId = null;
  state.timeLeft = scene().seconds;
  state.combo = 0;
  state.lastFindAt = -99;
  state.particles = [];
  state.floaters = [];
  state.misses = [];
  state.lastFoundAt = {};
  state.cursor = { panel: 0, x: 0.5, y: 0.5, visible: false };
  say(`${scene().name} — find ${scene().differences.length} differences`, 2.6);
}

export function say(text, seconds = 2) {
  state.message = text;
  state.messageUntil = state.elapsed + seconds;
}

// A click (or keyboard mark) at normalised panel coordinates.
export function mark(panel, x, y) {
  if (state.screen !== 'play') return null;
  const hit = scene().differences.find((diff) => {
    if (state.found.has(diff.id)) return false;
    const dx = x - diff.x, dy = y - diff.y;
    return dx * dx + dy * dy <= diff.r * diff.r;
  });
  if (hit) {
    state.found.add(hit.id);
    state.lastFoundAt[hit.id] = state.elapsed;
    state.combo = state.elapsed - state.lastFindAt < 9 ? state.combo + 1 : 1;
    state.lastFindAt = state.elapsed;
    const gained = 100 + (state.combo - 1) * 25;
    state.levelScore += gained;
    if (state.hintId === hit.id) state.hintId = null;
    burst(panel, hit.x, hit.y);
    burst(1 - panel, hit.x, hit.y);
    state.floaters.push({ panel, x: hit.x, y: hit.y, text: `+${gained}`, at: state.elapsed });
    audio.playFind(state.combo);
    if (remaining() === 0) finishLevel();
    else say(hit.label, 2.4);
    return hit;
  }
  // A miss: time and points sting, the frame shakes.
  state.mistakes++;
  state.combo = 0;
  state.levelScore = Math.max(0, state.levelScore - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.shake = 1;
  state.misses.push({ panel, x, y, at: state.elapsed });
  state.floaters.push({ panel, x, y, text: '-5s', at: state.elapsed, bad: true });
  audio.playMiss();
  say('Not there — 5 seconds gone', 1.4);
  if (state.timeLeft <= 0) failLevel();
  return null;
}

export function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const open = scene().differences.filter((diff) => !state.found.has(diff.id));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft--;
  state.hintId = pick.id;
  state.hintUntil = state.elapsed + 2.8;
  state.levelScore = Math.max(0, state.levelScore - 60);
  audio.playHint();
  say('A hint glows on both pictures…', 2);
}

function finishLevel() {
  const timeBonus = Math.round(state.timeLeft) * 2;
  state.levelScore += timeBonus;
  state.totalScore += state.levelScore;
  const ratio = state.timeLeft / scene().seconds;
  const stars = state.mistakes === 0 && ratio > 0.35 ? 3 : ratio > 0.15 && state.mistakes <= 3 ? 2 : 1;
  state.earnedStars = stars;
  state.timeBonus = timeBonus;
  const id = scene().id;
  if (!state.shotMode && (state.stars[id] || 0) < stars) {
    state.stars[id] = stars;
    try { localStorage.setItem('twinlight-stars', JSON.stringify(state.stars)); } catch { /* private mode */ }
  }
  state.screen = state.levelIndex === SCENES.length - 1 ? 'finale' : 'complete';
  audio.playFanfare();
  for (let i = 0; i < 90; i++) {
    state.particles.push({
      x: Math.random(), y: -0.05 - Math.random() * 0.3, panel: Math.random() < 0.5 ? 0 : 1,
      vx: (Math.random() - 0.5) * 0.08, vy: 0.12 + Math.random() * 0.16,
      r: 3 + Math.random() * 5, life: 3.2, born: state.elapsed,
      color: ['#ffd166', '#ff8ab0', '#7ad8c8', '#c89ae8', '#8fd0e8'][i % 5],
      confetti: true,
    });
  }
}

function failLevel() {
  state.screen = 'failed';
  audio.playFail();
}

function burst(panel, x, y) {
  const colors = ['#ffd166', '#fff3c4', '#7ad8c8', '#ff8ab0'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const sp = 0.08 + Math.random() * 0.22;
    state.particles.push({
      panel, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.05,
      r: 2 + Math.random() * 3.6, life: 0.85, born: state.elapsed,
      color: colors[i % colors.length],
    });
  }
}

let lastTickSecond = -1;

export function update(dt) {
  state.elapsed += dt;
  state.shake = Math.max(0, state.shake - dt * 3.2);
  state.particles = state.particles.filter((p) => state.elapsed - p.born < p.life);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.confetti) p.vy += 0.24 * dt;
  }
  state.floaters = state.floaters.filter((f) => state.elapsed - f.at < 1.25);
  state.misses = state.misses.filter((m) => state.elapsed - m.at < 0.9);
  if (state.screen !== 'play') return;
  state.timeLeft -= dt;
  const whole = Math.ceil(state.timeLeft);
  if (whole !== lastTickSecond) {
    lastTickSecond = whole;
    if (whole <= 10 && whole > 0) audio.playTick();
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    failLevel();
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Deterministic poses for the maker's screenshots (?shot=cover etc.):
// real game states, reached through the same mark() rules a player uses.
export function poseForShot(kind) {
  state.shotMode = true;
  if (kind === 'menu') {
    state.screen = 'menu';
    state.stars = { harbor: 3, market: 2, library: 3, garden: 1 };
    return;
  }
  if (kind === 'reef') {
    startLevel(5);
    for (const id of ['fish-stripe', 'missing-pearl', 'crab-claw', 'jelly-tentacle']) {
      const diff = scene().differences.find((x) => x.id === id);
      mark(1, diff.x, diff.y);
    }
    state.timeLeft = 96;
    state.levelScore = 425;
    state.message = '';
    return;
  }
  if (kind === 'complete') {
    startLevel(3);
    state.timeLeft = 74;
    for (const diff of scene().differences) mark(0, diff.x, diff.y);
    return;
  }
  // cover: harbor mid-hunt, three found, four still hiding
  startLevel(0);
  for (const id of ['sail-stripe', 'lighthouse-band', 'buoy-colour']) {
    const diff = scene().differences.find((x) => x.id === id);
    mark(0, diff.x, diff.y);
  }
  state.timeLeft = 107;
  state.levelScore = 300;
  state.hintsLeft = 2;
  state.message = '';
}
