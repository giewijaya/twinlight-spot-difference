// render.js — draws Twinlight Atelier: the gilded frame, both painted
// panels, found markers, the remaining counter, timer pressure, menu
// gallery and end-of-level overlays. Scene paintings are cached on
// offscreen canvases so each frame is cheap.

import { SCENES, SCENE_SIZE } from './scenes.js';
import { state, scene, remaining, formatTime, VIEW, PANEL } from './game.js';
import { isMuted } from './audio.js';

export const buttons = [];

const INK = '#f6ead2';
const GOLD = '#e9b44c';
const panelCache = new Map();
const thumbCache = new Map();

function paintedPanel(levelIndex, twin) {
  const key = `${levelIndex}-${twin ? 'twin' : 'orig'}`;
  if (!panelCache.has(key)) {
    const c = document.createElement('canvas');
    c.width = SCENE_SIZE;
    c.height = SCENE_SIZE;
    const ctx = c.getContext('2d');
    const sc = SCENES[levelIndex];
    sc.paint(ctx, twin ? new Set(sc.differences.map((x) => x.id)) : new Set());
    panelCache.set(key, c);
  }
  return panelCache.get(key);
}

function thumbnail(levelIndex) {
  if (!thumbCache.has(levelIndex)) {
    const c = document.createElement('canvas');
    c.width = 300;
    c.height = 190;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.scale(0.5, 0.5);
    ctx.translate(0, -96);
    SCENES[levelIndex].paint(ctx, new Set());
    ctx.restore();
    thumbCache.set(levelIndex, c);
  }
  return thumbCache.get(levelIndex);
}

function rr(ctx, x, y, w, h, r, fill, stroke = null, lineWidth = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 600, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function backdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#241b3e');
  g.addColorStop(0.55, '#2e2150');
  g.addColorStop(1, '#1b1430');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // faint gallery stars / dust
  ctx.fillStyle = 'rgba(246,234,210,0.16)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % VIEW.w, y = (i * 97) % VIEW.h;
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function button(ctx, id, x, y, w, h, label, opts = {}) {
  const hover = opts.hover;
  rr(ctx, x, y, w, h, h / 2, hover ? '#f2c66d' : opts.fill || 'rgba(246,234,210,0.12)',
    opts.stroke || 'rgba(233,180,76,0.65)', 1.6);
  text(ctx, label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    hover ? '#2e2150' : opts.color || INK, 'center', 700, 'Verdana, sans-serif');
  buttons.push({ id, x, y, w, h });
}

export function draw(ctx, pointer) {
  buttons.length = 0;
  backdrop(ctx);
  if (state.screen === 'menu') drawMenu(ctx, pointer);
  else drawPlay(ctx, pointer);
}

function drawMenu(ctx, pointer) {
  text(ctx, 'TWINLIGHT ATELIER', VIEW.w / 2, 62, 52, GOLD, 'center', 700);
  text(ctx, 'Spot the differences between twin paintings — click either picture to mark one', VIEW.w / 2, 104, 19, '#cfc2e8', 'center', 400, 'Verdana, sans-serif');
  const cardW = 372, cardH = 238, gapX = 28, gapY = 22;
  const x0 = (VIEW.w - cardW * 3 - gapX * 2) / 2, y0 = 140;
  SCENES.forEach((sc, i) => {
    const x = x0 + (i % 3) * (cardW + gapX);
    const y = y0 + Math.floor(i / 3) * (cardH + gapY);
    const hover = pointer.x >= x && pointer.x <= x + cardW && pointer.y >= y && pointer.y <= y + cardH;
    rr(ctx, x - 4, y - 4, cardW + 8, cardH + 8, 16, hover ? 'rgba(233,180,76,0.35)' : 'rgba(233,180,76,0.14)');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, 168, 12);
    ctx.clip();
    ctx.drawImage(thumbnail(i), x, y, cardW, 168);
    ctx.restore();
    rr(ctx, x, y + 168, cardW, cardH - 168, 12, '#352a5c');
    ctx.fillRect(x, y + 168, cardW, 14);
    text(ctx, `${i + 1}. ${sc.name}`, x + 16, y + 192, 21, INK, 'left', 700);
    text(ctx, `${sc.differences.length} differences · ${formatTime(sc.seconds)}`, x + cardW - 16, y + 192, 15, GOLD, 'right', 700, 'Verdana, sans-serif');
    text(ctx, sc.blurb, x + 16, y + 218, 14.5, '#bdb0dd', 'left', 400, 'Verdana, sans-serif');
    const stars = state.stars[sc.id] || 0;
    for (let s = 0; s < 3; s++) {
      drawStar(ctx, x + cardW - 58 + s * 24, y + 218, 10, s < stars ? GOLD : 'rgba(246,234,210,0.25)');
    }
    buttons.push({ id: `level-${i}`, x, y, w: cardW, h: cardH });
  });
  text(ctx, 'Mouse or keyboard: arrows move the ring · Tab switches picture · Enter marks · H hint · P pause · M mute',
    VIEW.w / 2, 692, 15, '#9d8fc4', 'center', 400, 'Verdana, sans-serif');
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function panelOrigin(panel) {
  return { x: panel === 0 ? PANEL.leftX : PANEL.rightX, y: PANEL.y };
}

function drawPlay(ctx, pointer) {
  const sc = scene();
  const shakeX = state.shake > 0 ? Math.sin(state.elapsed * 70) * 7 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);

  // ---- header
  text(ctx, 'TWINLIGHT', 36, 34, 25, GOLD, 'left', 700);
  text(ctx, `Scene ${state.levelIndex + 1} of ${SCENES.length} · ${sc.name}`, 36, 66, 19, INK, 'left', 600);
  // counter pill, centre: pips + words, readable at a glance
  const total = sc.differences.length;
  const found = state.found.size;
  const pillW = 430, pillX = (VIEW.w - pillW) / 2;
  rr(ctx, pillX, 14, pillW, 64, 32, 'rgba(20,14,40,0.72)', 'rgba(233,180,76,0.8)', 2);
  for (let i = 0; i < total; i++) {
    const cx = pillX + pillW / 2 + (i - (total - 1) / 2) * 30;
    ctx.beginPath();
    ctx.arc(cx, 34, 10, 0, Math.PI * 2);
    if (i < found) { ctx.fillStyle = '#37c8a8'; ctx.fill(); }
    ctx.strokeStyle = i < found ? '#37c8a8' : 'rgba(246,234,210,0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    if (i < found) {
      ctx.strokeStyle = '#123b32';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 4.6, 34);
      ctx.lineTo(cx - 1.4, 37.4);
      ctx.lineTo(cx + 5, 30.4);
      ctx.stroke();
    }
  }
  text(ctx, `${found} found · ${remaining()} ${remaining() === 1 ? 'difference' : 'differences'} remain`,
    VIEW.w / 2, 62, 19, INK, 'center', 700, 'Verdana, sans-serif');
  // score + timer right
  text(ctx, `SCORE ${state.screen === 'complete' || state.screen === 'finale' ? state.totalScore : state.totalScore + state.levelScore}`, VIEW.w - 36, 30, 21, INK, 'right', 700, 'Verdana, sans-serif');
  const lowTime = state.timeLeft <= 30 && state.screen === 'play';
  const pulse = lowTime ? 0.65 + 0.35 * Math.sin(state.elapsed * 7) : 1;
  ctx.globalAlpha = pulse;
  text(ctx, `⏱ ${formatTime(state.timeLeft)}`, VIEW.w - 36, 62, 24, lowTime ? '#ff7a8a' : GOLD, 'right', 700, 'Verdana, sans-serif');
  ctx.globalAlpha = 1;
  // timer bar under header
  const frac = Math.max(0, state.timeLeft / sc.seconds);
  rr(ctx, 36, 92, VIEW.w - 72, 12, 6, 'rgba(246,234,210,0.14)');
  rr(ctx, 36, 92, (VIEW.w - 72) * frac, 12, 6, lowTime ? '#ff5c72' : frac < 0.45 ? '#f2a65c' : '#37c8a8');
  // message line
  if (state.elapsed < state.messageUntil && state.message) {
    text(ctx, state.message, VIEW.w / 2, 116, 16.5, '#ffe9b8', 'center', 600, 'Verdana, sans-serif');
  }

  // ---- panels
  for (let panel = 0; panel < 2; panel++) {
    const { x, y } = panelOrigin(panel);
    rr(ctx, x - 7, y - 7, PANEL.size + 14, PANEL.size + 14, 14, '#17102c', 'rgba(233,180,76,0.75)', 2.4);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, PANEL.size, PANEL.size, 9);
    ctx.clip();
    ctx.drawImage(paintedPanel(state.levelIndex, panel === 1), x, y, PANEL.size, PANEL.size);
    drawMarkers(ctx, panel, x, y);
    drawParticles(ctx, panel, x, y);
    ctx.restore();
    // panel label tab
    const label = panel === 0 ? 'ORIGINAL' : 'THE TWIN';
    rr(ctx, x + 14, y + 12, 128, 30, 15, 'rgba(20,14,40,0.78)', 'rgba(233,180,76,0.55)', 1.4);
    text(ctx, label, x + 78, y + 28, 14.5, INK, 'center', 700, 'Verdana, sans-serif');
  }
  // centre divider medallion
  const mx = VIEW.w / 2, my = PANEL.y + PANEL.size / 2;
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#2e2150'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, 'VS', mx, my + 1, 24, GOLD, 'center', 700);

  // keyboard ring cursor
  if (state.cursor.visible && state.screen === 'play') {
    const { x, y } = panelOrigin(state.cursor.panel);
    const cx = x + state.cursor.x * PANEL.size, cy = y + state.cursor.y * PANEL.size;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 29, state.elapsed * 2, state.elapsed * 2 + 4.4); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, Math.PI * 2); ctx.fill();
  }

  // ---- footer controls
  const fy = PANEL.y + PANEL.size + 12;
  text(ctx, `Mistakes ${state.mistakes}`, 36, fy + 10, 16, '#cfc2e8', 'left', 600, 'Verdana, sans-serif');
  if (state.combo >= 2) {
    text(ctx, `🔥 Combo ×${state.combo}`, 190, fy + 10, 16, '#ffb35c', 'left', 700, 'Verdana, sans-serif');
  }
  const hintLabel = `💡 Hint (${state.hintsLeft})`;
  button(ctx, 'hint', VIEW.w / 2 - 210, fy - 4, 150, 34, hintLabel, { size: 16, color: state.hintsLeft ? INK : '#8d7fb8' });
  button(ctx, 'pause', VIEW.w / 2 - 46, fy - 4, 104, 34, state.screen === 'paused' ? '▶ Resume' : '⏸ Pause', { size: 16 });
  button(ctx, 'restart', VIEW.w / 2 + 72, fy - 4, 118, 34, '↺ Restart', { size: 16 });
  button(ctx, 'menu', VIEW.w - 196, fy - 4, 96, 34, '☰ Scenes', { size: 16 });
  button(ctx, 'mute', VIEW.w - 90, fy - 4, 54, 34, isMuted() ? '🔇' : '🔊', { size: 16 });

  ctx.restore();

  if (state.screen === 'paused') overlay(ctx, 'Paused', 'The paintings wait for you.', [
    ['resume', '▶ Resume'], ['restart', '↺ Restart scene'], ['menu', '☰ All scenes'],
  ], pointer);
  if (state.screen === 'complete' || state.screen === 'finale') drawComplete(ctx, pointer);
  if (state.screen === 'failed') {
    overlay(ctx, 'Time slipped away', `${remaining()} ${remaining() === 1 ? 'difference' : 'differences'} still hiding in ${sc.name}.`, [
      ['restart', '↺ Try again'], ['menu', '☰ All scenes'],
    ], pointer);
  }
}

function drawMarkers(ctx, panel, ox, oy) {
  const sc = scene();
  for (const diff of sc.differences) {
    const cx = ox + diff.x * PANEL.size, cy = oy + diff.y * PANEL.size;
    const r = diff.r * PANEL.size;
    if (state.found.has(diff.id)) {
      const age = state.elapsed - (state.lastFoundAt[diff.id] || 0);
      const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.92 * pop, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(55,200,168,0.20)'; ctx.fill();
      ctx.strokeStyle = '#2ee6b8'; ctx.lineWidth = 4.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.92 * pop + 3.4, 0, Math.PI * 2); ctx.stroke();
      // check badge
      const bx = cx + r * 0.72, by = cy - r * 0.72;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#37c8a8'; ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = '#0c352b'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5.4, by + 0.4);
      ctx.lineTo(bx - 1.6, by + 4.4);
      ctx.lineTo(bx + 5.8, by - 4.2);
      ctx.stroke();
    } else if (state.hintId === diff.id && state.elapsed < state.hintUntil) {
      const pulse = 0.75 + 0.25 * Math.sin(state.elapsed * 9);
      ctx.strokeStyle = `rgba(255,209,102,${pulse})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -state.elapsed * 40;
      ctx.beginPath(); ctx.arc(cx, cy, r * 1.25, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // miss X marks
  for (const miss of state.misses) {
    if (miss.panel !== panel) continue;
    const age = state.elapsed - miss.at;
    const cx = ox + miss.x * PANEL.size, cy = oy + miss.y * PANEL.size;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.9);
    ctx.strokeStyle = '#ff5c72';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // floating score text
  for (const f of state.floaters) {
    if (f.panel !== panel) continue;
    const age = state.elapsed - f.at;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.25);
    text(ctx, f.text, ox + f.x * PANEL.size, oy + f.y * PANEL.size - 34 - age * 44,
      24, f.bad ? '#ff8a9a' : '#ffe28a', 'center', 700, 'Verdana, sans-serif');
    ctx.globalAlpha = 1;
  }
}

function drawParticles(ctx, panel, ox, oy) {
  for (const p of state.particles) {
    if (p.panel !== panel) continue;
    const age = state.elapsed - p.born;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = p.color;
    if (p.confetti) {
      ctx.save();
      ctx.translate(ox + p.x * PANEL.size, oy + p.y * PANEL.size);
      ctx.rotate(age * 5 + p.r);
      ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(ox + p.x * PANEL.size, oy + p.y * PANEL.size, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function overlay(ctx, title, sub, actions, pointer) {
  ctx.fillStyle = 'rgba(16,10,34,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 520, h = 120 + actions.length * 66;
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  rr(ctx, x, y, w, h, 22, '#2e2150', 'rgba(233,180,76,0.85)', 2.4);
  text(ctx, title, VIEW.w / 2, y + 52, 38, GOLD, 'center', 700);
  text(ctx, sub, VIEW.w / 2, y + 92, 17, '#cfc2e8', 'center', 400, 'Verdana, sans-serif');
  actions.forEach(([id, label], i) => {
    const bx = VIEW.w / 2 - 140, by = y + 118 + i * 66;
    const hover = pointer.x >= bx && pointer.x <= bx + 280 && pointer.y >= by && pointer.y <= by + 50;
    button(ctx, id, bx, by, 280, 50, label, { size: 19, hover, fill: 'rgba(233,180,76,0.18)' });
  });
}

function drawComplete(ctx, pointer) {
  const finale = state.screen === 'finale';
  ctx.fillStyle = 'rgba(16,10,34,0.66)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 560, h = finale ? 430 : 396;
  const x = (VIEW.w - w) / 2, y = (VIEW.h - h) / 2;
  rr(ctx, x, y, w, h, 24, '#2e2150', 'rgba(233,180,76,0.9)', 2.6);
  text(ctx, finale ? '🏆 Gallery Complete!' : '✨ Scene Complete!', VIEW.w / 2, y + 54, 38, GOLD, 'center', 700);
  text(ctx, finale
    ? 'Every twin painting solved — a true Twinlight eye.'
    : `${scene().name} — all ${scene().differences.length} differences found`,
    VIEW.w / 2, y + 96, 17, '#cfc2e8', 'center', 400, 'Verdana, sans-serif');
  for (let s = 0; s < 3; s++) {
    const earned = s < (state.earnedStars || 1);
    drawStar(ctx, VIEW.w / 2 + (s - 1) * 64, y + 148, s === 1 ? 30 : 24,
      earned ? GOLD : 'rgba(246,234,210,0.22)');
  }
  const rows = [
    ['Time left', formatTime(state.timeLeft)],
    ['Mistakes', String(state.mistakes)],
    ['Time bonus', `+${state.timeBonus || 0}`],
    ['Scene score', String(state.levelScore)],
    ['Total score', String(state.totalScore)],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 196 + i * 30;
    text(ctx, k, x + 120, ry, 17, '#bdb0dd', 'left', 400, 'Verdana, sans-serif');
    text(ctx, v, x + w - 120, ry, 17, INK, 'right', 700, 'Verdana, sans-serif');
  });
  const actions = finale
    ? [['menu', '☰ All scenes'], ['restart', '↺ Replay scene']]
    : [['next', '▶ Next scene'], ['restart', '↺ Replay'], ['menu', '☰ All scenes']];
  actions.forEach(([id, label], i) => {
    const bw = finale ? 220 : 160;
    const totalW = bw * actions.length + 16 * (actions.length - 1);
    const bx = VIEW.w / 2 - totalW / 2 + i * (bw + 16);
    const by = y + h - 72;
    const hover = pointer.x >= bx && pointer.x <= bx + bw && pointer.y >= by && pointer.y <= by + 50;
    button(ctx, id, bx, by, bw, 50, label, { size: 18, hover, fill: 'rgba(233,180,76,0.2)' });
  });
}
