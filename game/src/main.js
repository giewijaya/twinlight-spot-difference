// main.js — Twinlight Atelier boot: canvas sizing, the animation loop,
// screenshot poses (?shot=cover|menu|reef|complete) and the status line
// screen readers announce.

import { state, update, poseForShot, scene, remaining, VIEW } from './game.js';
import { draw } from './render.js';
import { installInput, pointer } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.w, window.innerHeight / VIEW.h);
  canvas.width = VIEW.w * 2;
  canvas.height = VIEW.h * 2;
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
}

window.addEventListener('resize', fitCanvas);
fitCanvas();
installInput(canvas);

const shot = new URLSearchParams(location.search).get('shot');
if (shot) poseForShot(shot);

let last = performance.now();
let lastStatus = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(ctx, pointer);
  const line = state.screen === 'menu'
    ? 'Twinlight Atelier menu. Choose a scene to hunt for differences.'
    : `${scene().name}. ${state.found.size} found, ${remaining()} differences remain.`;
  if (line !== lastStatus) {
    lastStatus = line;
    if (status) status.textContent = line;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
