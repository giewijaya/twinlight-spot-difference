// input.js — mouse, touch and full keyboard play. Clicking either
// picture marks a spot; the keyboard ring (arrows/WASD, Tab to switch
// picture, Enter to mark) plays the whole game without a mouse.

import { state, scene, mark, useHint, startLevel, PANEL, VIEW } from './game.js';
import { buttons } from './render.js';
import * as audio from './audio.js';

export const pointer = { x: -99, y: -99 };

function toView(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

export function handleAction(id) {
  audio.playClick();
  if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint();
  else if (id === 'pause') { if (state.screen === 'play') state.screen = 'paused'; }
  else if (id === 'resume') { if (state.screen === 'paused') state.screen = 'play'; }
  else if (id === 'restart') startLevel(state.levelIndex, state.screen === 'complete' || state.screen === 'finale');
  else if (id === 'next') startLevel(state.levelIndex + 1, true);
  else if (id === 'menu') state.screen = 'menu';
  else if (id === 'mute') audio.setMuted(!audio.isMuted());
}

export function installInput(canvas) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toView(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toView(canvas, event);
    pointer.x = p.x;
    pointer.y = p.y;
    // Buttons first (they sit above panels in overlays).
    for (let i = buttons.length - 1; i >= 0; i--) {
      const b = buttons[i];
      if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
        handleAction(b.id);
        return;
      }
    }
    if (state.screen !== 'play') return;
    for (let panel = 0; panel < 2; panel++) {
      const ox = panel === 0 ? PANEL.leftX : PANEL.rightX;
      if (p.x >= ox && p.x <= ox + PANEL.size && p.y >= PANEL.y && p.y <= PANEL.y + PANEL.size) {
        state.cursor = { panel, x: (p.x - ox) / PANEL.size, y: (p.y - PANEL.y) / PANEL.size, visible: false };
        mark(panel, state.cursor.x, state.cursor.y);
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const cursor = state.cursor;
    const step = event.shiftKey ? 0.012 : 0.045;
    let used = true;
    if (key === 'arrowleft' || key === 'a') { cursor.x = Math.max(0.01, cursor.x - step); cursor.visible = true; }
    else if (key === 'arrowright' || key === 'd') { cursor.x = Math.min(0.99, cursor.x + step); cursor.visible = true; }
    else if (key === 'arrowup' || key === 'w') { cursor.y = Math.max(0.01, cursor.y - step); cursor.visible = true; }
    else if (key === 'arrowdown' || key === 's') { cursor.y = Math.min(0.99, cursor.y + step); cursor.visible = true; }
    else if (key === 'tab') { cursor.panel = 1 - cursor.panel; cursor.visible = true; }
    else if (key === 'enter' || key === ' ') {
      if (state.screen === 'play') mark(cursor.panel, cursor.x, cursor.y);
      else if (state.screen === 'menu') startLevel(0);
      else if (state.screen === 'complete') handleAction('next');
      else if (state.screen === 'paused') handleAction('resume');
      else if (state.screen === 'failed' || state.screen === 'finale') handleAction('restart');
    }
    else if (key === 'h') useHint();
    else if (key === 'p') handleAction(state.screen === 'paused' ? 'resume' : 'pause');
    else if (key === 'm') handleAction('mute');
    else if (key === 'r' && state.screen !== 'menu') handleAction('restart');
    else if (key === 'escape') state.screen = state.screen === 'play' ? 'paused' : 'menu';
    else if (/^[1-6]$/.test(key) && state.screen === 'menu') startLevel(Number(key) - 1);
    else used = false;
    if (used) event.preventDefault();
  });
}

export function currentSceneName() { return scene().name; }
