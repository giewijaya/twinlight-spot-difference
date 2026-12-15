// scenes.js — the six hand-painted Twinlight scenes and their planted
// differences. Every scene is drawn in a 600x600 space by code: the left
// panel paints with no differences active, the right panel paints with the
// scene's difference set active, so a "difference" is one small branch in
// the painter (a flag gone, a colour swapped, a window dark). Difference
// coordinates are normalised 0..1 for hit-testing on either panel.

import {
  makeRng, skyGradient, circle, ellipse, roundRect, rect, poly, line,
  star, glow, cloud, pineTree, flower, lantern, bunting, gull, windowPane,
  sparkles,
} from './paint-kit.js';

const S = 600;
const d = (id, x, y, r, label) => ({ id, x: x / S, y: y / S, r: r / S, label });

// ---------------------------------------------------------------- harbor
function paintHarbor(ctx, diff) {
  const rng = makeRng(1201);
  skyGradient(ctx, S, S, [[0, '#2e4a7a'], [0.42, '#7fb0d8'], [0.62, '#f6c98b'], [0.72, '#f9e2b8']]);
  glow(ctx, 468, 150, 150, 'rgba(255,214,140,0.55)');
  circle(ctx, 468, 150, 44, '#ffd98a');
  circle(ctx, 468, 150, 36, '#fff0c4');
  cloud(ctx, 110, 84, 1.1, 'rgba(255,244,230,0.9)');
  cloud(ctx, 300, 56, 0.8, 'rgba(255,240,224,0.8)');
  cloud(ctx, 540, 250, 0.7, 'rgba(255,238,220,0.75)');
  // distant headland + lighthouse
  poly(ctx, [[0, 430], [0, 360], [90, 322], [190, 348], [240, 430]], '#4a6a8a');
  poly(ctx, [[0, 430], [0, 392], [120, 362], [240, 430]], '#3c5a78');
  const lx = 118;
  poly(ctx, [[lx - 20, 348], [lx + 20, 348], [lx + 14, 238], [lx - 14, 238]], '#f4ead8');
  rect(ctx, lx - 17, 292, 34, 20, diff.has('lighthouse-band') ? '#2e8f86' : '#d94f4f');
  rect(ctx, lx - 15, 252, 30, 14, '#d94f4f');
  rect(ctx, lx - 16, 224, 32, 16, '#33415e');
  circle(ctx, lx, 232, 6, '#ffe9a8');
  poly(ctx, [[lx - 20, 224], [lx + 20, 224], [lx, 202]], '#d94f4f');
  glow(ctx, lx, 232, 44, 'rgba(255,233,168,0.5)');
  // sea (gradient only below the horizon, so the dawn sky stays)
  const seaGrad = ctx.createLinearGradient(0, 429, 0, S);
  seaGrad.addColorStop(0, '#3f7fae');
  seaGrad.addColorStop(1, '#27567e');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 429, S, S - 429);
  ctx.fillStyle = 'rgba(255,220,150,0.35)';
  for (let i = 0; i < 26; i++) {
    const y = 438 + rng() * 140;
    const wdt = 14 + rng() * 46;
    const x = 468 - wdt / 2 + (rng() - 0.5) * (y - 420) * 0.9;
    roundRect(ctx, x, y, wdt, 3.4, 2, 'rgba(255,224,160,0.5)');
  }
  ctx.strokeStyle = 'rgba(220,240,255,0.5)';
  for (let i = 0; i < 34; i++) {
    const x = rng() * S, y = 436 + rng() * 152, wdt = 12 + rng() * 30;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, wdt / 2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  // harbor houses on the right shore
  const houses = [
    [356, 348, 62, 82, '#e8b4a0', '#b0524a'], [424, 330, 56, 100, '#f2d8a7', '#8a5a44'],
    [486, 352, 64, 78, '#a8c8b8', '#4a7a6a'], [544, 338, 52, 92, '#e8c8d8', '#9a5a7a'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rect(ctx, x, y, w, h, wall);
    poly(ctx, [[x - 5, y], [x + w + 5, y], [x + w / 2, y - 30]], roof);
    windowPane(ctx, x + 9, y + 16, 16, 20, '#5a4632', '#ffe9a8');
    windowPane(ctx, x + w - 25, y + 16, 16, 20, '#5a4632', '#cfe4f2');
    roundRect(ctx, x + w / 2 - 9, y + h - 34, 18, 34, 7, '#6a4a34');
  }
  // the one window that goes dark in the twin
  windowPane(ctx, 445, 372, 16, 20, '#5a4632', diff.has('dark-window') ? '#33415e' : '#ffe9a8');
  // dock
  rect(ctx, 0, 520, S, 14, '#7a5a3e');
  for (let x = 8; x < S; x += 34) rect(ctx, x, 520, 3, 80, 'rgba(60,40,24,0.35)');
  rect(ctx, 0, 534, S, 66, '#5f4630');
  for (let x = 20; x < S; x += 72) rect(ctx, x, 534, 12, 66, '#4c3826');
  // big sailboat centre-left
  const bx = 238, by = 486;
  line(ctx, bx, by - 168, bx, by - 6, '#5a4632', 5);
  poly(ctx, [[bx + 6, by - 164], [bx + 6, by - 22], [bx + 96, by - 22]], '#fdf6e8');
  poly(ctx, [[bx + 6, by - 120], [bx + 6, by - 96], [bx + 58, by - 96]],
    diff.has('sail-stripe') ? '#2e8f86' : '#e2604f');
  poly(ctx, [[bx - 6, by - 150], [bx - 6, by - 22], [bx - 72, by - 22]], '#f6e3c2');
  if (!diff.has('missing-flag')) {
    poly(ctx, [[bx, by - 176], [bx + 34, by - 166], [bx, by - 156]], '#e9b44c');
  }
  poly(ctx, [[bx - 92, by], [bx + 108, by], [bx + 78, by + 34], [bx - 58, by + 34]], '#8a4a3a');
  rect(ctx, bx - 92, by - 8, 200, 10, '#a85f49');
  circle(ctx, bx - 34, by + 16, 8, '#f2d8a7'); circle(ctx, bx + 6, by + 16, 8, '#f2d8a7');
  circle(ctx, bx + 46, by + 16, 8, '#f2d8a7');
  ellipse(ctx, bx + 8, by + 44, 104, 8, 'rgba(20,50,80,0.35)');
  // little rowboat right
  poly(ctx, [[452, 500], [540, 500], [522, 524], [468, 524]], '#2e8f86');
  rect(ctx, 452, 492, 88, 9, '#37a89c');
  line(ctx, 486, 492, 520, 468, '#7a5a3e', 4);
  ellipse(ctx, 496, 532, 52, 6, 'rgba(20,50,80,0.3)');
  // buoy
  const buoyX = 92, buoyY = 478;
  poly(ctx, [[buoyX - 16, buoyY + 22], [buoyX + 16, buoyY + 22], [buoyX + 9, buoyY - 14], [buoyX - 9, buoyY - 14]],
    diff.has('buoy-colour') ? '#e9b44c' : '#d94f4f');
  rect(ctx, buoyX - 13, buoyY + 2, 26, 8, '#fdf6e8');
  circle(ctx, buoyX, buoyY - 20, 6, '#ffe9a8');
  ellipse(ctx, buoyX, buoyY + 30, 30, 5, 'rgba(20,50,80,0.3)');
  // crates, barrels, rope on the dock
  roundRect(ctx, 356, 478, 44, 42, 4, '#a87c50');
  line(ctx, 356, 478, 400, 520, '#7a5a3e', 3); line(ctx, 400, 478, 356, 520, '#7a5a3e', 3);
  roundRect(ctx, 366, 444, 36, 36, 4, '#bc8c5c');
  const barrel = (x, color) => {
    ellipse(ctx, x, 486, 17, 7, color);
    rect(ctx, x - 17, 486, 34, 32, color);
    ellipse(ctx, x, 518, 17, 6, color);
    rect(ctx, x - 17, 494, 34, 4, 'rgba(40,26,16,0.4)');
    rect(ctx, x - 17, 508, 34, 4, 'rgba(40,26,16,0.4)');
  };
  barrel(428, '#8a5a44');
  barrel(468, diff.has('barrel-colour') ? '#2e6a8f' : '#8a5a44');
  ctx.strokeStyle = '#c8a878'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(150, 506, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(150, 506, 10, 0, Math.PI * 2); ctx.stroke();
  // gulls
  gull(ctx, 180, 120, 1, '#33415e');
  gull(ctx, 262, 88, 0.8, '#33415e');
  if (!diff.has('missing-gull')) gull(ctx, 352, 150, 0.9, '#33415e');
  gull(ctx, 96, 190, 0.7, '#46587a');
  // dock cat silhouette
  ellipse(ctx, 316, 512, 16, 9, '#33415e');
  circle(ctx, 330, 502, 8, '#33415e');
  poly(ctx, [[324, 497], [326, 489], [330, 496]], '#33415e');
  poly(ctx, [[332, 496], [336, 489], [337, 497]], '#33415e');
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(298, 502, 10, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
}

const harbor = {
  id: 'harbor', name: 'Harbor at Dawn', seed: 1201, seconds: 150,
  blurb: 'Gulls, sails and first light over the little port.',
  paint: paintHarbor,
  differences: [
    d('missing-flag', 254, 316, 30, 'The golden pennant on the mast is gone'),
    d('sail-stripe', 272, 378, 34, 'The sail stripe changed colour'),
    d('lighthouse-band', 118, 302, 30, 'The lighthouse band changed colour'),
    d('dark-window', 453, 382, 26, 'A lit window went dark'),
    d('buoy-colour', 92, 484, 32, 'The buoy changed colour'),
    d('barrel-colour', 468, 502, 30, 'A dock barrel changed colour'),
    d('missing-gull', 352, 150, 30, 'One gull flew away'),
  ],
};

// ---------------------------------------------------------------- market
function paintMarket(ctx, diff) {
  const rng = makeRng(2407);
  skyGradient(ctx, S, S, [[0, '#1c1a3e'], [0.55, '#3a2a5e'], [1, '#5e3a5e']]);
  sparkles(ctx, rng, S, 240, 90, '#ffeecf', 1.8);
  glow(ctx, 512, 78, 90, 'rgba(255,240,200,0.4)');
  circle(ctx, 512, 78, 34, '#fdf3d0');
  circle(ctx, 498, 68, 30, '#2a2450');
  // rooftops silhouette
  poly(ctx, [[0, 300], [0, 210], [80, 168], [160, 210], [160, 300]], '#241d44');
  poly(ctx, [[420, 300], [420, 196], [500, 152], [600, 208], [600, 300]], '#241d44');
  for (let i = 0; i < 12; i++) {
    const x = 14 + rng() * 560, y = 196 + rng() * 84;
    if (x > 170 && x < 410) continue;
    rect(ctx, x, y, 12, 16, rng() > 0.4 ? '#ffca7a' : '#3a3468');
  }
  // street
  rect(ctx, 0, 470, S, 130, '#3a2c4e');
  for (let i = 0; i < 40; i++) {
    ellipse(ctx, rng() * S, 482 + rng() * 108, 16 + rng() * 22, 5 + rng() * 4, 'rgba(255,220,180,0.07)');
  }
  // string lights across the top
  const bulbRow = (y, sag, skipIndex) => {
    ctx.strokeStyle = 'rgba(20,16,40,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-6, y);
    ctx.quadraticCurveTo(300, y + sag, 606, y - 10); ctx.stroke();
    for (let i = 0; i < 13; i++) {
      if (i === skipIndex) continue;
      const t = (i + 0.5) / 13;
      const px = (1 - t) * (1 - t) * -6 + 2 * (1 - t) * t * 300 + t * t * 606;
      const py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag) + t * t * (y - 10);
      const cols = ['#ffb35c', '#ff7a8a', '#7ad8c8', '#ffe28a'];
      glow(ctx, px, py + 9, 15, 'rgba(255,190,110,0.45)');
      circle(ctx, px, py + 9, 5, cols[i % 4]);
    }
  };
  bulbRow(96, 64, diff.has('missing-bulb') ? 6 : -1);
  bulbRow(158, 52, -1);
  // left stall: fruit
  const stall = (x, awningA, awningB) => {
    rect(ctx, x, 330, 176, 150, '#6a4a34');
    rect(ctx, x + 8, 342, 160, 128, '#7d5a40');
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 12 + i * 34, 330], [x + 22 + i * 34, 330], [x + 14 + i * 34, 288], [x - 4 + i * 34, 288]],
        i % 2 ? awningA : awningB);
    }
    rect(ctx, x - 14, 326, 204, 10, 'rgba(30,20,40,0.35)');
  };
  stall(28, '#d94f6a', '#fdf0dc');
  stall(396, diff.has('awning-colour') ? '#2e8f86' : '#e9a13c', '#fdf0dc');
  // fruit piles left stall
  const pile = (x, y, color, leaf) => {
    for (const [dx, dy] of [[-26, 0], [0, 0], [26, 0], [-13, -16], [13, -16], [0, -30]]) {
      circle(ctx, x + dx, y + dy, 14, color);
      ellipse(ctx, x + dx + 4, y + dy - 12, 6, 3.4, leaf, -0.6);
    }
    poly(ctx, [[x - 46, y + 12], [x + 46, y + 12], [x + 36, y + 34], [x - 36, y + 34]], '#8a5a3a');
  };
  pile(76, 404, '#f28c3c', '#4a9a5a');
  pile(162, 404, diff.has('fruit-colour') ? '#b45fd9' : '#d94f4f', '#4a9a5a');
  pile(76, 462, '#f2d13c', '#4a9a5a');
  pile(162, 462, '#7ac74f', '#3a7a44');
  // right stall: lanterns for sale
  lantern(ctx, 438, 392, 1.15, '#ff7a5c', '#7a2e3a');
  lantern(ctx, 492, 384, 1.3, diff.has('lantern-colour') ? '#4fc8d9' : '#ffb35c', '#7a4a2e');
  if (!diff.has('missing-lantern')) lantern(ctx, 546, 392, 1.15, '#ff8ab0', '#7a2e4a');
  lantern(ctx, 464, 452, 1.0, '#ffe28a', '#7a5a2e');
  lantern(ctx, 522, 452, 1.0, '#9ad97a', '#3a6a34');
  rect(ctx, 410, 470, 168, 10, '#5a3e2a');
  // centre sign post
  rect(ctx, 292, 300, 14, 190, '#5a4030');
  roundRect(ctx, 238, 262, 124, 62, 10, '#7d5a40');
  roundRect(ctx, 246, 270, 108, 46, 8, '#fdf0dc');
  if (diff.has('sign-symbol')) star(ctx, 300, 293, 17, '#e9a13c');
  else { circle(ctx, 300, 293, 16, '#e9a13c'); circle(ctx, 309, 287, 14, '#fdf0dc'); }
  lantern(ctx, 262, 356, 1.0, '#ff8a5c', '#7a3a2e');
  lantern(ctx, 340, 356, 1.0, '#7ad8c8', '#2e5a54');
  // teapot cart centre
  roundRect(ctx, 244, 442, 112, 16, 6, '#8a5a3a');
  circle(ctx, 268, 478, 15, '#4a3468'); circle(ctx, 332, 478, 15, '#4a3468');
  ellipse(ctx, 300, 420, 30, 22, '#c85a7a');
  poly(ctx, [[272, 414], [250, 402], [268, 428]], '#c85a7a');
  ctx.strokeStyle = '#c85a7a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(334, 418, 13, -1.1, 1.1); ctx.stroke();
  circle(ctx, 300, 398, 6, '#8a3a54');
  if (!diff.has('missing-steam')) {
    ctx.strokeStyle = 'rgba(255,244,230,0.85)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-12, 2, 16]) {
      ctx.beginPath();
      ctx.moveTo(300 + dx, 388);
      ctx.bezierCurveTo(292 + dx, 374, 308 + dx, 366, 300 + dx, 352);
      ctx.stroke();
    }
  }
  for (const dx of [-44, 44]) {
    ellipse(ctx, 300 + dx, 436, 11, 6, '#fdf0dc');
    rect(ctx, 300 + dx - 9, 428, 18, 9, '#7ad8c8');
  }
  // market cat on a crate
  roundRect(ctx, 196, 496, 52, 44, 4, '#8a5a3a');
  line(ctx, 196, 496, 248, 540, '#6a422a', 3); line(ctx, 248, 496, 196, 540, '#6a422a', 3);
  ellipse(ctx, 222, 490, 20, 11, '#2e2a4e');
  circle(ctx, 240, 478, 10, '#2e2a4e');
  poly(ctx, [[232, 471], [234, 461], [239, 470]], '#2e2a4e');
  poly(ctx, [[242, 470], [247, 461], [248, 471]], '#2e2a4e');
  circle(ctx, 237, 478, 1.8, '#ffe28a'); circle(ctx, 244, 478, 1.8, '#ffe28a');
  ctx.strokeStyle = '#2e2a4e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(200, 478, 12, Math.PI * 0.3, Math.PI * 1.4); ctx.stroke();
  // paper umbrella leaning right
  const ux = 572;
  poly(ctx, [[ux - 34, 520], [ux + 20, 520], [ux - 6, 452]], diff.has('umbrella-colour') ? '#7a5fd9' : '#d94f6a');
  line(ctx, ux - 6, 452, ux - 2, 556, '#5a4030', 4);
}

const market = {
  id: 'market', name: 'Night Market', seed: 2407, seconds: 170,
  blurb: 'Lanterns and fruit stalls after dark.',
  paint: paintMarket,
  differences: [
    d('missing-bulb', 300, 138, 30, 'A string-light bulb went out'),
    d('fruit-colour', 162, 392, 36, 'A fruit pile changed colour'),
    d('lantern-colour', 492, 384, 32, 'A hanging lantern changed colour'),
    d('missing-lantern', 546, 392, 32, 'A lantern for sale is gone'),
    d('sign-symbol', 300, 293, 30, 'The sign moon became a star'),
    d('missing-steam', 300, 368, 32, 'The teapot steam vanished'),
    d('awning-colour', 484, 308, 40, 'The right awning changed colour'),
    d('umbrella-colour', 566, 492, 36, 'The paper umbrella changed colour'),
  ],
};

// ---------------------------------------------------------------- library
function paintLibrary(ctx, diff) {
  const rng = makeRng(3711);
  skyGradient(ctx, S, S, [[0, '#4a3428'], [0.7, '#5e4232'], [1, '#3c2a20']]);
  // wallpaper diamonds
  ctx.fillStyle = 'rgba(255,220,170,0.06)';
  for (let x = 24; x < S; x += 48) for (let y = 24; y < 470; y += 48) {
    poly(ctx, [[x, y - 9], [x + 9, y], [x, y + 9], [x - 9, y]], 'rgba(255,220,170,0.06)');
  }
  rect(ctx, 0, 470, S, 130, '#4c3423');
  for (let x = 0; x < S; x += 60) rect(ctx, x, 470, 3, 130, 'rgba(30,18,10,0.5)');
  ellipse(ctx, 300, 540, 230, 44, '#7a3a44');
  ellipse(ctx, 300, 540, 196, 34, '#8f4753');
  ellipse(ctx, 300, 540, 150, 24, '#7a3a44');
  // bookcase left + right
  const bookcase = (x, shelfSeed, skip) => {
    const r = makeRng(shelfSeed);
    roundRect(ctx, x, 60, 168, 420, 6, '#3a281c');
    const cols = ['#b0524a', '#2e7a8f', '#e0a13c', '#5a8f4a', '#7a5fa8', '#c87a4a', '#4a6aa8', '#a84a6e'];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 84 + shelf * 102;
      rect(ctx, x + 10, sy + 74, 148, 9, '#2c1e14');
      let bx = x + 16;
      let idx = 0;
      while (bx < x + 146) {
        const bw = 13 + r() * 10, bh = 52 + r() * 20;
        const col = cols[Math.floor(r() * cols.length)];
        if (!(skip && skip.shelf === shelf && idx === skip.index)) {
          roundRect(ctx, bx, sy + 74 - bh, bw, bh, 2, col);
          rect(ctx, bx + 2, sy + 74 - bh + 7, bw - 4, 3, 'rgba(255,240,210,0.55)');
          rect(ctx, bx + 2, sy + 66, bw - 4, 3, 'rgba(255,240,210,0.4)');
        }
        bx += bw + 2.5;
        idx++;
      }
    }
  };
  bookcase(24, 501, diff.has('missing-book') ? { shelf: 1, index: 3 } : null);
  bookcase(408, 902, null);
  // one book recoloured on the right case (drawn over its slot)
  if (diff.has('book-colour')) {
    roundRect(ctx, 470, 96, 17, 62, 2, '#37c8a8');
    rect(ctx, 472, 103, 13, 3, 'rgba(255,240,210,0.55)');
  } else {
    roundRect(ctx, 470, 96, 17, 62, 2, '#b0524a');
    rect(ctx, 472, 103, 13, 3, 'rgba(255,240,210,0.55)');
  }
  // arched window centre with night sky
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath();
  ctx.moveTo(232, 330); ctx.lineTo(232, 150);
  ctx.arc(300, 150, 68, Math.PI, 0);
  ctx.lineTo(368, 330); ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(232, 330); ctx.lineTo(232, 150);
  ctx.arc(300, 150, 68, Math.PI, 0);
  ctx.lineTo(368, 330); ctx.closePath(); ctx.clip();
  sparkles(ctx, rng, S, 330, 60, '#ffeecf', 1.6);
  circle(ctx, 332, 128, 20, '#fdf3d0');
  circle(ctx, 322, 120, 17, '#2c3a5e');
  poly(ctx, [[220, 330], [280, 272], [340, 330]], '#22304e');
  poly(ctx, [[300, 330], [368, 284], [400, 330]], '#1c2842');
  ctx.restore();
  ctx.strokeStyle = '#3a281c'; ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(232, 330); ctx.lineTo(232, 150);
  ctx.arc(300, 150, 68, Math.PI, 0);
  ctx.lineTo(368, 330); ctx.stroke();
  line(ctx, 300, 84, 300, 330, '#3a281c', 7);
  line(ctx, 232, 216, 368, 216, '#3a281c', 7);
  // curtains
  poly(ctx, [[222, 92], [252, 92], [240, 330], [218, 330]], '#8f4753');
  poly(ctx, [[378, 92], [348, 92], [360, 330], [382, 330]], '#8f4753');
  // wall clock
  circle(ctx, 300, 392, 30, '#3a281c');
  circle(ctx, 300, 392, 24, '#fdf0dc');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 300 + Math.cos(a) * 19, 392 + Math.sin(a) * 19, 1.8, '#5a4632');
  }
  const hourA = diff.has('clock-time') ? -0.6 : -2.2;
  line(ctx, 300, 392, 300 + Math.cos(hourA) * 13, 392 + Math.sin(hourA) * 13, '#3a281c', 4);
  line(ctx, 300, 392, 300 + Math.cos(-1.2) * 19, 392 + Math.sin(-1.2) * 19, '#3a281c', 3);
  circle(ctx, 300, 392, 3.4, '#b0524a');
  // reading chair + side table centre
  roundRect(ctx, 238, 452, 124, 74, 18, '#5a7a6a');
  roundRect(ctx, 226, 486, 34, 62, 14, '#4c6a5c');
  roundRect(ctx, 340, 486, 34, 62, 14, '#4c6a5c');
  roundRect(ctx, 254, 470, 92, 40, 12, '#6a8a7a');
  roundRect(ctx, 276, 486, 48, 34, 8, '#e0a13c');
  // open book on the chair
  poly(ctx, [[282, 528], [300, 520], [300, 540], [282, 546]], '#fdf6e8');
  poly(ctx, [[318, 528], [300, 520], [300, 540], [318, 546]], '#f2e4c8');
  // side table with candle + teacup
  ellipse(ctx, 440, 500, 46, 10, '#3a281c');
  rect(ctx, 434, 500, 12, 56, '#3a281c');
  rect(ctx, 452, 482, 10, 20, '#fdf0dc');
  if (!diff.has('candle-out')) {
    glow(ctx, 457, 468, 30, 'rgba(255,190,90,0.5)');
    ellipse(ctx, 457, 470, 5, 9, '#ffb35c');
    ellipse(ctx, 457, 473, 2.6, 5, '#fff0c4');
  }
  if (!diff.has('missing-teacup')) {
    ellipse(ctx, 418, 494, 15, 4.6, '#fdf0dc');
    poly(ctx, [[406, 484], [430, 484], [426, 494], [410, 494]], '#7ad8c8');
    ctx.strokeStyle = '#7ad8c8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(432, 488, 5, -1.2, 1.2); ctx.stroke();
  }
  // globe left of chair
  circle(ctx, 158, 486, 34, '#7ab8d8');
  ellipse(ctx, 146, 474, 15, 10, diff.has('globe-land') ? '#e0a13c' : '#5a9a5a', 0.4);
  ellipse(ctx, 172, 498, 12, 8, '#5a9a5a', -0.4);
  ellipse(ctx, 150, 504, 9, 6, '#6aaa6a', 0.2);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(158, 486, 38, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  rect(ctx, 150, 526, 16, 26, '#5a4632');
  ellipse(ctx, 158, 556, 28, 6, '#3a281c');
  // plant on the window sill
  poly(ctx, [[330, 344], [362, 344], [356, 370], [336, 370]], '#b0524a');
  const leaves = diff.has('plant-leaf') ? 4 : 6;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
    ellipse(ctx, 346 + Math.cos(a) * 17, 338 + Math.sin(a) * 17, 13, 5.4, '#4a9a5a', a);
  }
  // framed picture right wall gap
  roundRect(ctx, 262, 40, 76, 56, 4, '#8a6a3a');
  rect(ctx, 268, 46, 64, 44, '#2c3a5e');
  if (diff.has('picture-sun')) {
    circle(ctx, 300, 68, 13, '#ffd98a');
    poly(ctx, [[268, 90], [292, 72], [314, 90]], '#4a6a4a');
    poly(ctx, [[300, 90], [320, 76], [332, 90]], '#3c5a3e');
  } else {
    circle(ctx, 314, 60, 9, '#fdf3d0');
    circle(ctx, 309, 57, 8, '#2c3a5e');
    star(ctx, 284, 58, 5, '#ffeecf');
    poly(ctx, [[268, 90], [292, 72], [314, 90]], '#22304e');
    poly(ctx, [[300, 90], [320, 76], [332, 90]], '#1c2842');
  }
  // sleeping cat on rug
  ellipse(ctx, 452, 562, 34, 13, '#c87a4a');
  circle(ctx, 482, 554, 12, '#c87a4a');
  poly(ctx, [[474, 546], [476, 537], [481, 545]], '#c87a4a');
  poly(ctx, [[484, 545], [489, 537], [490, 546]], '#c87a4a');
  line(ctx, 476, 556, 482, 556, '#5a3a24', 2.4);
  ctx.strokeStyle = '#c87a4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(418, 552, 13, Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
}

const library = {
  id: 'library', name: 'The Cozy Library', seed: 3711, seconds: 180,
  blurb: 'Candlelight, tall shelves and a sleeping cat.',
  paint: paintLibrary,
  differences: [
    d('missing-book', 82, 222, 30, 'A book left a gap on the shelf'),
    d('book-colour', 478, 127, 28, 'A book spine changed colour'),
    d('picture-sun', 300, 68, 32, 'The picture moon became a sun'),
    d('clock-time', 300, 392, 32, 'The clock shows a different hour'),
    d('candle-out', 457, 472, 28, 'The candle flame went out'),
    d('missing-teacup', 418, 490, 28, 'The teacup is gone'),
    d('globe-land', 146, 474, 30, 'A continent on the globe changed colour'),
    d('plant-leaf', 346, 330, 32, 'The plant lost two leaves'),
  ],
};

// ---------------------------------------------------------------- garden
function paintGarden(ctx, diff) {
  const rng = makeRng(4813);
  skyGradient(ctx, S, S, [[0, '#8fd0e8'], [0.5, '#c8ecf4'], [0.72, '#fdf3d0']]);
  glow(ctx, 84, 80, 110, 'rgba(255,230,160,0.6)');
  circle(ctx, 84, 80, 36, '#ffe28a');
  circle(ctx, 84, 80, 29, '#fff3c4');
  cloud(ctx, 300, 70, 1.0, 'rgba(255,255,255,0.95)');
  cloud(ctx, 500, 120, 0.8, 'rgba(255,255,255,0.9)');
  cloud(ctx, 150, 160, 0.65, 'rgba(255,255,255,0.85)');
  // rolling hills + lawn
  ellipse(ctx, 90, 470, 330, 150, '#8fce7a');
  ellipse(ctx, 530, 480, 320, 160, '#7ac46a');
  rect(ctx, 0, 452, S, 148, '#86c96e');
  ellipse(ctx, 300, 610, 420, 120, '#79bd60');
  // picket fence
  for (let x = 6; x < S; x += 40) {
    if (diff.has('missing-picket') && x === 446) continue;
    poly(ctx, [[x, 402], [x + 22, 402], [x + 22, 452], [x, 452]], '#fdf6e8');
    poly(ctx, [[x, 402], [x + 11, 386], [x + 22, 402]], '#fdf6e8');
  }
  rect(ctx, 0, 416, S, 8, 'rgba(220,205,180,0.9)');
  rect(ctx, 0, 438, S, 8, 'rgba(220,205,180,0.9)');
  // big tree left
  poly(ctx, [[66, 470], [92, 470], [84, 330], [74, 330]], '#7a5238');
  line(ctx, 80, 360, 40, 300, '#7a5238', 9);
  line(ctx, 82, 350, 128, 296, '#7a5238', 9);
  for (const [x, y, r, c] of [[80, 240, 78, '#4a9a5a'], [30, 286, 52, '#5aaa68'], [134, 282, 56, '#57a562'], [84, 196, 54, '#63b572']]) {
    circle(ctx, x, y, r, c);
  }
  for (let i = 0; i < 22; i++) {
    const a = rng() * Math.PI * 2, rr = rng() * 76;
    circle(ctx, 82 + Math.cos(a) * rr, 244 + Math.sin(a) * rr * 0.8, 6, '#d94f4f');
  }
  // swing from branch
  line(ctx, 128, 300, 118, 392, '#8a6a4a', 3);
  line(ctx, 158, 306, 168, 392, '#8a6a4a', 3);
  rect(ctx, 110, 392, 66, 9, '#a87c50');
  // flower beds
  const bed = (x, y, w, petal) => {
    ellipse(ctx, x, y, w, 26, '#5e9a4c');
    for (let i = 0; i < 14; i++) {
      flower(ctx, x - w + 14 + rng() * (w * 2 - 28), y - 12 + rng() * 24, 0.9, petal, '#ffe28a');
    }
  };
  bed(120, 540, 104, '#ff8ab0');
  bed(500, 548, 96, diff.has('flower-colour') ? '#7a9ae8' : '#ffb35c');
  bed(300, 574, 120, '#c89ae8');
  // tea table centre
  ellipse(ctx, 300, 470, 150, 26, 'rgba(60,110,50,0.35)');
  poly(ctx, [[196, 416], [404, 416], [428, 486], [172, 486]], '#fdf6e8');
  poly(ctx, [[196, 416], [404, 416], [414, 452], [186, 452]], '#f6e8d8');
  for (let i = 0; i < 7; i++) circle(ctx, 210 + i * 30, 482, 9, '#fdf6e8');
  rect(ctx, 286, 486, 28, 62, '#8a6a4a');
  // cake stand with cherries
  rect(ctx, 356, 392, 8, 26, '#b8c4cc');
  ellipse(ctx, 360, 392, 46, 9, '#dfe8ec');
  roundRect(ctx, 322, 352, 76, 38, 8, '#fdf0dc');
  roundRect(ctx, 322, 352, 76, 14, 7, '#ff9ab8');
  const cherries = diff.has('missing-cherry') ? 3 : 5;
  for (let i = 0; i < cherries; i++) {
    circle(ctx, 334 + i * 14, 348, 6.4, '#c22e4a');
    line(ctx, 334 + i * 14, 343, 338 + i * 14, 336, '#4a7a3a', 2);
  }
  // teapot
  ellipse(ctx, 252, 392, 34, 25, diff.has('teapot-colour') ? '#7a5fd9' : '#e2604f');
  poly(ctx, [[222, 386], [196, 372], [216, 402]], diff.has('teapot-colour') ? '#7a5fd9' : '#e2604f');
  ctx.strokeStyle = diff.has('teapot-colour') ? '#7a5fd9' : '#e2604f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(290, 390, 15, -1.1, 1.1); ctx.stroke();
  circle(ctx, 252, 366, 7, '#8a3a2e');
  ellipse(ctx, 252, 386, 20, 12, 'rgba(255,255,255,0.35)');
  // cups + cupcake
  for (const dx of [-96, 96]) {
    ellipse(ctx, 300 + dx, 424, 17, 5, '#dfe8ec');
    poly(ctx, [[300 + dx - 13, 410], [300 + dx + 13, 410], [300 + dx + 9, 424], [300 + dx - 9, 424]], '#7ad8c8');
  }
  if (!diff.has('missing-cupcake')) {
    poly(ctx, [[292, 430], [316, 430], [310, 452], [298, 452]], '#e0a13c');
    circle(ctx, 304, 426, 13, '#ff9ab8');
    circle(ctx, 304, 414, 5, '#c22e4a');
  }
  // chairs
  for (const [x, flip] of [[150, 1], [450, -1]]) {
    roundRect(ctx, x - 30, 428, 60, 14, 6, '#a87c50');
    rect(ctx, x - 26, 442, 9, 62, '#8a6a4a');
    rect(ctx, x + 17, 442, 9, 62, '#8a6a4a');
    roundRect(ctx, x + flip * 22 - 7, 356, 14, 76, 7, '#a87c50');
    rect(ctx, x + flip * 22 - 20, 372, 40, 9, '#bc8c5c');
    rect(ctx, x + flip * 22 - 20, 396, 40, 9, '#bc8c5c');
  }
  // sun hat left on chair
  ellipse(ctx, 150, 424, 34, 9, '#f2d8a7');
  ellipse(ctx, 150, 416, 19, 12, '#f6e3b8');
  rect(ctx, 131, 418, 38, 6, diff.has('hat-ribbon') ? '#2e8f86' : '#d94f6a');
  // watering can right
  roundRect(ctx, 496, 468, 44, 36, 8, diff.has('can-colour') ? '#e2604f' : '#4a9a8f');
  poly(ctx, [[496, 478], [468, 458], [462, 468], [494, 492]], diff.has('can-colour') ? '#e2604f' : '#4a9a8f');
  ellipse(ctx, 464, 462, 9, 6, '#8a8f96', -0.7);
  ctx.strokeStyle = diff.has('can-colour') ? '#e2604f' : '#4a9a8f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(518, 462, 16, Math.PI, 0); ctx.stroke();
  // butterflies + bird
  const butterfly = (x, y, color) => {
    ellipse(ctx, x - 11, y - 6, 12, 8, color, -0.6);
    ellipse(ctx, x + 11, y - 6, 12, 8, color, 0.6);
    ellipse(ctx, x - 9, y + 7, 9, 6, color, 0.5);
    ellipse(ctx, x + 9, y + 7, 9, 6, color, -0.5);
    ellipse(ctx, x, y, 3.4, 11, '#3a3428');
  };
  butterfly(452, 240, diff.has('butterfly-colour') ? '#ff8a3c' : '#7a9ae8');
  butterfly(210, 210, '#ff8ab0');
  if (!diff.has('missing-bird')) {
    ellipse(ctx, 516, 196, 15, 10, '#4a7ab8', -0.3);
    circle(ctx, 528, 188, 8, '#5a8ac8');
    poly(ctx, [[535, 188], [545, 191], [535, 194]], '#e0a13c');
    ellipse(ctx, 510, 194, 11, 6, '#3a6498', -0.5);
    poly(ctx, [[503, 202], [488, 212], [506, 210]], '#3a6498');
    circle(ctx, 530, 187, 1.8, '#1c2430');
  }
  // bunting between tree and fence post
  bunting(ctx, 140, 262, 560, 330, 66, ['#ff8ab0', '#ffe28a', '#7ad8c8', '#c89ae8', '#ffb35c'], 11);
  // grass tufts
  ctx.strokeStyle = '#5e9a4c'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = rng() * S, y = 470 + rng() * 122;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 4, y - 11);
    ctx.moveTo(x + 4, y); ctx.lineTo(x + 7, y - 12);
    ctx.stroke();
  }
}

const garden = {
  id: 'garden', name: 'Garden Tea Party', seed: 4813, seconds: 190,
  blurb: 'Cake, teapots and butterflies on the lawn.',
  paint: paintGarden,
  differences: [
    d('teapot-colour', 252, 392, 36, 'The teapot changed colour'),
    d('missing-cherry', 360, 346, 32, 'Two cherries left the cake'),
    d('missing-cupcake', 304, 432, 28, 'The cupcake is gone'),
    d('hat-ribbon', 150, 420, 32, 'The hat ribbon changed colour'),
    d('butterfly-colour', 452, 240, 32, 'A butterfly changed colour'),
    d('missing-bird', 516, 198, 32, 'The little bird flew off'),
    d('flower-colour', 500, 542, 44, 'A flower bed changed colour'),
    d('missing-picket', 457, 420, 30, 'A fence picket is missing'),
    d('can-colour', 514, 484, 36, 'The watering can changed colour'),
  ],
};

// ---------------------------------------------------------------- cabin
function paintCabin(ctx, diff) {
  const rng = makeRng(5927);
  skyGradient(ctx, S, S, [[0, '#1e2c52'], [0.5, '#3a5a8a'], [0.78, '#8fb8d8']]);
  sparkles(ctx, rng, S, 260, 110, '#ffffff', 1.7);
  glow(ctx, 96, 84, 90, 'rgba(240,248,255,0.45)');
  circle(ctx, 96, 84, 32, '#f4f8ff');
  circle(ctx, 84, 76, 7, '#d8e4f2'); circle(ctx, 108, 96, 5, '#d8e4f2');
  // aurora ribbons
  for (const [y, color] of [[70, 'rgba(110,255,190,0.20)'], [104, 'rgba(140,180,255,0.16)']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(180, y + 40);
    ctx.bezierCurveTo(320, y - 30, 460, y + 50, 620, y - 16);
    ctx.lineTo(620, y + 26);
    ctx.bezierCurveTo(460, y + 92, 320, y + 12, 180, y + 82);
    ctx.closePath(); ctx.fill();
  }
  // mountains
  poly(ctx, [[-20, 420], [140, 220], [300, 420]], '#5a7aa8');
  poly(ctx, [[104, 266], [140, 220], [178, 268], [156, 258], [140, 274], [122, 256]], '#eef6ff');
  poly(ctx, [[300, 420], [470, 240], [620, 420]], '#4c6a98');
  poly(ctx, [[436, 282], [470, 240], [506, 284], [486, 272], [470, 288], [454, 270]], '#eef6ff');
  // snow field
  rect(ctx, 0, 414, S, 186, '#e8f1fa');
  ellipse(ctx, 120, 470, 260, 70, '#f4f9ff');
  ellipse(ctx, 520, 560, 300, 90, '#f4f9ff');
  sparkles(ctx, rng, S, 190, 40, '#ffffff', 1.6);
  ctx.save(); ctx.translate(0, 414); sparkles(ctx, rng, S, 180, 50, '#cfe2f4', 1.8); ctx.restore();
  // pine forest edges
  pineTree(ctx, 36, 452, 1.5, '#4a3826', '#2e5a4a', '#eef6ff');
  pineTree(ctx, 84, 470, 1.15, '#4a3826', '#356a54', '#eef6ff');
  pineTree(ctx, 556, 458, 1.4, '#4a3826', '#2e5a4a', '#eef6ff');
  pineTree(ctx, 512, 478, 1.05, '#4a3826', '#356a54', '#eef6ff');
  // cabin centre
  rect(ctx, 196, 330, 208, 140, '#7a5238');
  for (let y = 344; y < 470; y += 18) rect(ctx, 196, y, 208, 3, 'rgba(50,32,18,0.45)');
  poly(ctx, [[176, 336], [424, 336], [300, 238]], '#5a3e2a');
  poly(ctx, [[176, 336], [424, 336], [402, 312], [198, 312]], '#f4f9ff');
  poly(ctx, [[252, 278], [348, 278], [300, 238]], '#f4f9ff');
  // icicles
  const icicles = diff.has('icicle-count') ? 5 : 8;
  for (let i = 0; i < icicles; i++) {
    const x = 196 + i * 28;
    poly(ctx, [[x, 336], [x + 9, 336], [x + 4.5, 336 + 16 + (i % 3) * 7]], 'rgba(210,235,255,0.9)');
  }
  // chimney + smoke
  rect(ctx, 348, 238, 30, 62, '#8a5a4a');
  rect(ctx, 344, 232, 38, 12, '#f4f9ff');
  if (!diff.has('missing-smoke')) {
    for (const [x, y, r, a] of [[368, 214, 13, 0.85], [382, 190, 17, 0.65], [402, 162, 22, 0.45], [428, 132, 27, 0.3]]) {
      ctx.globalAlpha = a;
      circle(ctx, x, y, r, '#eef4fb');
    }
    ctx.globalAlpha = 1;
  }
  // door with wreath
  roundRect(ctx, 278, 386, 46, 84, 8, '#5a3e2a');
  circle(ctx, 314, 430, 4, '#e0a13c');
  if (!diff.has('missing-wreath')) {
    ctx.strokeStyle = '#2e7a4a'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(301, 410, 14, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      circle(ctx, 301 + Math.cos(a) * 14, 410 + Math.sin(a) * 14, 3, '#d94f4f');
    }
    poly(ctx, [[301, 424], [292, 436], [310, 436]], '#d94f6a');
  }
  // windows warm
  windowPane(ctx, 220, 366, 38, 44, '#4a3826', '#ffca7a');
  windowPane(ctx, 344, 366, 38, 44, '#4a3826', diff.has('cabin-window-dark') ? '#33415e' : '#ffca7a');
  glow(ctx, 239, 388, 46, 'rgba(255,190,100,0.35)');
  // string lights under eaves
  for (let i = 0; i < 9; i++) {
    const x = 206 + i * 24, y = 344 + Math.sin(i * 1.2) * 4;
    const cols = ['#ffb35c', '#ff7a8a', '#7ad8c8', '#ffe28a'];
    glow(ctx, x, y, 13, 'rgba(255,200,120,0.5)');
    circle(ctx, x, y, 4.4, cols[i % 4]);
  }
  // snowman left
  ellipse(ctx, 128, 512, 52, 14, 'rgba(160,190,220,0.5)');
  circle(ctx, 128, 478, 36, '#ffffff');
  circle(ctx, 128, 428, 26, '#ffffff');
  circle(ctx, 128, 390, 19, '#ffffff');
  circle(ctx, 121, 386, 2.8, '#26303e'); circle(ctx, 135, 386, 2.8, '#26303e');
  if (!diff.has('missing-nose')) poly(ctx, [[128, 392], [152, 397], [128, 400]], '#f28c3c');
  for (let i = 0; i < 5; i++) circle(ctx, 118 + i * 5, 400 + Math.abs(i - 2) * 2, 1.8, '#26303e');
  rect(ctx, 104, 406, 48, 11, diff.has('scarf-colour') ? '#7a5fd9' : '#d94f4f');
  rect(ctx, 138, 414, 12, 30, diff.has('scarf-colour') ? '#7a5fd9' : '#d94f4f');
  circle(ctx, 128, 436, 3.4, '#26303e'); circle(ctx, 128, 454, 3.4, '#26303e');
  line(ctx, 104, 428, 66, 402, '#6a4a30', 5);
  line(ctx, 152, 428, 188, 404, '#6a4a30', 5);
  line(ctx, 76, 410, 64, 396, '#6a4a30', 3.4);
  // decorated pine right with star
  pineTree(ctx, 470, 540, 1.9, '#4a3826', '#2e6a4e', '#eef6ff');
  const ornCols = ['#ff7a8a', '#ffe28a', '#7ad8c8', '#ffb35c'];
  for (let i = 0; i < 12; i++) {
    const y = 452 + i * 7.4;
    const spread = 8 + (y - 440) * 0.32;
    circle(ctx, 470 + (rng() - 0.5) * 2 * spread, y, 4.4, ornCols[i % 4]);
  }
  if (!diff.has('missing-star')) {
    glow(ctx, 470, 424, 30, 'rgba(255,226,138,0.55)');
    star(ctx, 470, 424, 13, '#ffe28a');
  }
  // sled + gifts
  poly(ctx, [[236, 540], [330, 540], [318, 522], [248, 522]], diff.has('sled-colour') ? '#2e8f86' : '#c23a4a');
  ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(228, 552); ctx.lineTo(338, 552); ctx.arc(338, 544, 8, Math.PI / 2, -Math.PI / 2, true); ctx.stroke();
  roundRect(ctx, 258, 494, 34, 30, 3, '#7a5fd9');
  rect(ctx, 272, 494, 6, 30, '#ffe28a'); rect(ctx, 258, 506, 34, 6, '#ffe28a');
  roundRect(ctx, 298, 502, 28, 24, 3, '#2e8f86');
  rect(ctx, 309, 502, 5, 24, '#ff8ab0');
  // deer silhouette far right
  ellipse(ctx, 540, 392, 26, 15, '#3a4a68');
  line(ctx, 560, 384, 572, 362, '#3a4a68', 9);
  ellipse(ctx, 576, 358, 11, 8, '#3a4a68', 0.4);
  ctx.strokeStyle = '#3a4a68'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(572, 352); ctx.lineTo(562, 332); ctx.moveTo(566, 342); ctx.lineTo(554, 338); ctx.stroke();
  if (!diff.has('deer-antler')) {
    ctx.beginPath(); ctx.moveTo(580, 352); ctx.lineTo(590, 330); ctx.moveTo(586, 342); ctx.lineTo(598, 338); ctx.stroke();
  }
  for (const dx of [-16, -8, 12, 20]) rect(ctx, 540 + dx, 402, 5, 30, '#3a4a68');
  // falling snow
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.5 + rng() * 0.5;
    circle(ctx, rng() * S, rng() * S, 1.4 + rng() * 2.4, '#ffffff');
  }
  ctx.globalAlpha = 1;
}

const cabin = {
  id: 'cabin', name: 'Snowy Cabin', seed: 5927, seconds: 200,
  blurb: 'Aurora, a snowman, warm windows.',
  paint: paintCabin,
  differences: [
    d('missing-smoke', 392, 176, 44, 'The chimney smoke vanished'),
    d('icicle-count', 300, 346, 52, 'Three icicles melted away'),
    d('missing-wreath', 301, 412, 30, 'The door wreath is gone'),
    d('cabin-window-dark', 363, 388, 32, 'A cabin window went dark'),
    d('missing-nose', 138, 396, 28, 'The snowman lost his carrot nose'),
    d('scarf-colour', 128, 414, 32, 'The snowman scarf changed colour'),
    d('missing-star', 470, 424, 30, 'The tree-top star is gone'),
    d('sled-colour', 283, 532, 44, 'The sled changed colour'),
    d('deer-antler', 586, 340, 30, 'The deer lost an antler'),
  ],
};

// ---------------------------------------------------------------- reef
function paintReef(ctx, diff) {
  const rng = makeRng(6719);
  skyGradient(ctx, S, S, [[0, '#7ad8e8'], [0.45, '#2e9ab8'], [1, '#14607e']]);
  // god rays
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 104;
    poly(ctx, [[x, 0], [x + 34, 0], [x + 96, 420], [x + 30, 420]], 'rgba(255,255,230,0.10)');
  }
  // distant reef silhouettes
  ellipse(ctx, 60, 520, 190, 110, 'rgba(20,90,110,0.55)');
  ellipse(ctx, 560, 530, 200, 120, 'rgba(20,90,110,0.55)');
  // sandy floor
  ellipse(ctx, 300, 660, 460, 150, '#f2dfae');
  ellipse(ctx, 300, 640, 420, 120, '#f6e8c0');
  for (let i = 0; i < 36; i++) {
    ellipse(ctx, rng() * S, 540 + rng() * 54, 8 + rng() * 16, 3 + rng() * 3, 'rgba(210,180,120,0.5)');
  }
  // kelp strands
  const kelp = (x, hgt, color) => {
    ctx.strokeStyle = color; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 580);
    ctx.bezierCurveTo(x - 22, 580 - hgt * 0.4, x + 22, 580 - hgt * 0.7, x - 6, 580 - hgt);
    ctx.stroke();
    for (let i = 1; i < 5; i++) {
      const y = 580 - (hgt / 5) * i;
      ellipse(ctx, x + (i % 2 ? 13 : -13), y, 13, 6, color, i % 2 ? -0.6 : 0.6);
    }
  };
  kelp(44, 300, '#2e9a6a');
  kelp(88, 220, '#37b078');
  kelp(556, 320, '#2e9a6a');
  kelp(516, 210, '#37b078');
  // coral clusters
  const coral = (x, y, s, color) => {
    ctx.strokeStyle = color; ctx.lineCap = 'round';
    const branch = (bx, by, len, ang, wdt, depth) => {
      if (depth === 0 || len < 8) { circle(ctx, bx, by, wdt * 0.8, color); return; }
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      ctx.lineWidth = wdt;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      branch(ex, ey, len * 0.72, ang - 0.45, wdt * 0.72, depth - 1);
      branch(ex, ey, len * 0.72, ang + 0.4, wdt * 0.72, depth - 1);
    };
    branch(x, y, 44 * s, -Math.PI / 2, 11 * s, 4);
  };
  coral(140, 566, 1.0, '#ff7a8a');
  coral(452, 572, 1.1, diff.has('coral-colour') ? '#7a9ae8' : '#ff9a5c');
  coral(330, 584, 0.7, '#c86ad9');
  // anemones
  const anemone = (x, y, color) => {
    ellipse(ctx, x, y, 26, 12, color);
    ctx.strokeStyle = color; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i / 10) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 16, y + Math.sin(a) * 6);
      ctx.quadraticCurveTo(
        x + Math.cos(a) * 26, y + Math.sin(a) * 22 - 8,
        x + Math.cos(a) * 30, y + Math.sin(a) * 30 - 16);
      ctx.stroke();
      circle(ctx, x + Math.cos(a) * 30, y + Math.sin(a) * 30 - 16, 3.6, color);
    }
  };
  anemone(222, 556, diff.has('anemone-colour') ? '#37c8a8' : '#ff8ab0');
  anemone(398, 548, '#b48ae8');
  // sea turtle top-left
  ellipse(ctx, 150, 128, 58, 40, '#4a9a6a');
  ellipse(ctx, 150, 122, 46, 31, '#5aaa7a');
  for (const [dx, dy] of [[-24, -10], [4, -16], [26, -6], [-12, 8], [16, 10]]) {
    poly(ctx, [[150 + dx - 11, 122 + dy], [150 + dx, 122 + dy - 9], [150 + dx + 11, 122 + dy], [150 + dx, 122 + dy + 9]], '#3c8a5c');
  }
  circle(ctx, 214, 118, 15, '#6aba8a');
  circle(ctx, 219, 114, 2.6, '#14301e');
  ellipse(ctx, 116, 166, 22, 10, '#6aba8a', 0.7);
  ellipse(ctx, 188, 164, 22, 10, '#6aba8a', -0.7);
  ellipse(ctx, 104, 96, 18, 8, '#6aba8a', -0.6);
  // clownfish pair centre
  const clown = (x, y, s, flip, stripe) => {
    ellipse(ctx, x, y, 30 * s, 19 * s, '#f28c3c');
    poly(ctx, [[x - flip * 28 * s, y], [x - flip * 48 * s, y - 16 * s], [x - flip * 48 * s, y + 16 * s]], '#f28c3c');
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x, y, 30 * s, 19 * s, 0, 0, Math.PI * 2); ctx.clip();
    rect(ctx, x + flip * 8 * s - 6 * s, y - 20 * s, 12 * s, 40 * s, stripe);
    rect(ctx, x - flip * 14 * s - 5 * s, y - 20 * s, 10 * s, 40 * s, stripe);
    ctx.restore();
    circle(ctx, x + flip * 20 * s, y - 5 * s, 3.4 * s, '#14301e');
    ellipse(ctx, x - flip * 2 * s, y + 6 * s, 11 * s, 6 * s, '#e07a2e', flip * 0.5);
  };
  clown(300, 250, 1.15, 1, diff.has('fish-stripe') ? '#7ad8e8' : '#ffffff');
  clown(398, 318, 0.85, -1, '#ffffff');
  clown(206, 330, 0.7, 1, '#ffffff');
  // blue tang + yellow school
  ellipse(ctx, 470, 180, 34, 20, '#2e6ad9');
  poly(ctx, [[438, 180], [416, 162], [416, 198]], '#f2d13c');
  ellipse(ctx, 472, 176, 20, 10, '#1c4a9e', -0.2);
  circle(ctx, 492, 174, 3.6, '#0e2438');
  for (let i = 0; i < 7; i++) {
    const x = 84 + (i % 4) * 44, y = 268 + Math.floor(i / 4) * 40 + (i % 2) * 12;
    ellipse(ctx, x, y, 16, 9, '#f2d13c');
    poly(ctx, [[x - 15, y], [x - 27, y - 8], [x - 27, y + 8]], '#e0b82e');
    circle(ctx, x + 9, y - 2, 2.2, '#3a3410');
  }
  // seahorse right
  const shx = 512, shy = 330;
  const shColor = diff.has('seahorse-colour') ? '#37c8a8' : '#e0a13c';
  ctx.strokeStyle = shColor; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shx, shy - 44);
  ctx.bezierCurveTo(shx + 22, shy - 10, shx - 18, shy + 16, shx + 6, shy + 44);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(shx + 14, shy + 52, 12, Math.PI * 0.6, Math.PI * 2.1); ctx.stroke();
  ellipse(ctx, shx + 4, shy - 52, 15, 11, shColor, 0.3);
  poly(ctx, [[shx + 16, shy - 50], [shx + 36, shy - 46], [shx + 16, shy - 42]], shColor);
  circle(ctx, shx + 6, shy - 56, 2.8, '#14301e');
  for (let i = 0; i < 4; i++) poly(ctx, [[shx - 6, shy - 40 + i * 22], [shx - 20, shy - 32 + i * 22], [shx - 4, shy - 26 + i * 22]], shColor);
  ellipse(ctx, shx + 16, shy - 6, 13, 7, 'rgba(255,255,255,0.45)', -0.7);
  // jellyfish top-right
  const jx = 392, jy = 96;
  ctx.fillStyle = 'rgba(255,154,200,0.75)';
  ctx.beginPath(); ctx.arc(jx, jy, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
  ellipse(ctx, jx, jy, 34, 8, 'rgba(255,180,220,0.8)');
  circle(ctx, jx - 12, jy - 16, 6, 'rgba(255,255,255,0.5)');
  ctx.strokeStyle = 'rgba(255,154,200,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const tentacles = diff.has('jelly-tentacle') ? 4 : 6;
  for (let i = 0; i < tentacles; i++) {
    const x = jx - 26 + i * (52 / Math.max(1, tentacles - 1));
    ctx.beginPath();
    ctx.moveTo(x, jy + 4);
    ctx.bezierCurveTo(x - 8, jy + 34, x + 8, jy + 52, x - 4, jy + 80);
    ctx.stroke();
  }
  // giant clam with pearl
  ellipse(ctx, 300, 540, 52, 20, '#8a7ab8');
  ctx.fillStyle = '#a894cc';
  ctx.beginPath(); ctx.arc(300, 540, 52, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.08 + i * 0.14);
    line(ctx, 300, 540, 300 + Math.cos(a) * 50, 540 + Math.sin(a) * 50, 'rgba(90,70,140,0.5)', 3);
  }
  ellipse(ctx, 300, 536, 40, 13, '#f6d8e8');
  if (!diff.has('missing-pearl')) {
    glow(ctx, 300, 526, 26, 'rgba(255,255,255,0.7)');
    circle(ctx, 300, 526, 11, '#ffffff');
    circle(ctx, 296, 522, 3.6, '#e8f4ff');
  }
  // crab bottom-left
  ellipse(ctx, 108, 552, 30, 19, '#e2604f');
  circle(ctx, 96, 536, 5, '#ffffff'); circle(ctx, 120, 536, 5, '#ffffff');
  circle(ctx, 96, 537, 2.4, '#2e1a14'); circle(ctx, 120, 537, 2.4, '#2e1a14');
  circle(ctx, 66, 528, 14, '#e2604f');
  poly(ctx, [[58, 518], [46, 506], [66, 510]], '#c84a3a');
  if (!diff.has('crab-claw')) {
    circle(ctx, 152, 528, 14, '#e2604f');
    poly(ctx, [[158, 518], [172, 506], [152, 510]], '#c84a3a');
  }
  ctx.strokeStyle = '#c84a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(108 + sgn * 26, 556 + i * 5);
    ctx.lineTo(108 + sgn * (44 + i * 4), 566 + i * 6);
    ctx.stroke();
  }
  // starfish + shells on sand
  if (!diff.has('missing-starfish')) star(ctx, 478, 552, 20, '#ff9a5c', 5, -0.4);
  star(ctx, 176, 576, 14, '#c86ad9', 5, 0.3);
  ellipse(ctx, 392, 578, 15, 10, '#ffb8cc', 0.4);
  ellipse(ctx, 240, 584, 12, 8, '#ffe0b8', -0.3);
  // treasure coins spilling right
  roundRect(ctx, 520, 520, 58, 40, 6, '#7a5238');
  poly(ctx, [[520, 522], [578, 522], [566, 500], [532, 500]], '#8a6244');
  rect(ctx, 544, 514, 11, 16, '#e0a13c');
  const coins = diff.has('coin-count') ? 4 : 7;
  for (let i = 0; i < coins; i++) {
    circle(ctx, 506 + (i % 4) * 17, 566 + Math.floor(i / 4) * 13, 7.6, '#f2c84c');
    circle(ctx, 506 + (i % 4) * 17, 566 + Math.floor(i / 4) * 13, 4.6, '#ffe28a');
  }
  // bubbles rising
  const bubbleCols = [[250, 180], [268, 128], [452, 262], [120, 420]];
  for (const [x, y] of bubbleCols) {
    for (let i = 0; i < 4; i++) {
      const r = 4 + i * 2.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(x + Math.sin(i * 2.1) * 7, y - i * 30, r, 0, Math.PI * 2); ctx.stroke();
      circle(ctx, x + Math.sin(i * 2.1) * 7 - r * 0.35, y - i * 30 - r * 0.35, r * 0.28, 'rgba(255,255,255,0.8)');
    }
  }
  if (!diff.has('bubble-column')) {
    for (let i = 0; i < 4; i++) {
      const r = 4 + i * 2.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(356 + Math.sin(i * 1.7) * 7, 420 - i * 30, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // plankton sparkle
  sparkles(ctx, rng, S, S, 70, 'rgba(255,255,255,0.8)', 1.5);
}

const reef = {
  id: 'reef', name: 'Coral Reef', seed: 6719, seconds: 220,
  blurb: 'Turtles, clownfish and a pearl in the clam.',
  paint: paintReef,
  differences: [
    d('fish-stripe', 312, 250, 34, 'The clownfish stripes changed colour'),
    d('seahorse-colour', 512, 330, 40, 'The seahorse changed colour'),
    d('jelly-tentacle', 392, 140, 44, 'The jellyfish lost two tentacles'),
    d('missing-pearl', 300, 526, 32, 'The pearl left the clam'),
    d('crab-claw', 154, 524, 32, 'The crab lost a claw'),
    d('anemone-colour', 222, 544, 38, 'An anemone changed colour'),
    d('coral-colour', 452, 520, 44, 'A coral changed colour'),
    d('missing-starfish', 478, 552, 30, 'A starfish wandered off'),
    d('coin-count', 530, 572, 36, 'Three gold coins vanished'),
    d('bubble-column', 356, 378, 40, 'A column of bubbles stopped'),
  ],
};

export const SCENES = [harbor, market, library, garden, cabin, reef];
export const SCENE_SIZE = S;
