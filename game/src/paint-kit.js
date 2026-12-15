// paint-kit.js — drawing primitives every Twinlight scene is painted with.
// A seeded rng keeps both panels pixel-identical except for the planted
// differences: each panel replays the same seed, so texture, stars, waves
// and confetti land in exactly the same places on the left and the right.

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function skyGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function star(ctx, x, y, r, color, points = 5, rot = -Math.PI / 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function cloud(ctx, x, y, s, color) {
  ellipse(ctx, x, y, 34 * s, 15 * s, color);
  ellipse(ctx, x - 24 * s, y + 5 * s, 24 * s, 11 * s, color);
  ellipse(ctx, x + 26 * s, y + 5 * s, 26 * s, 12 * s, color);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, color);
}

export function pineTree(ctx, x, y, s, trunk, leaf, snow = null) {
  rect(ctx, x - 3 * s, y - 14 * s, 6 * s, 14 * s, trunk);
  for (let i = 0; i < 3; i++) {
    const wdt = (30 - i * 7) * s;
    const top = y - (58 - i * 15) * s;
    poly(ctx, [[x - wdt / 2, top + 22 * s], [x + wdt / 2, top + 22 * s], [x, top]], leaf);
    if (snow) poly(ctx, [[x - wdt / 4, top + 11 * s], [x + wdt / 4, top + 11 * s], [x, top]], snow);
  }
}

export function flower(ctx, x, y, s, petal, center) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(ctx, x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.2 * s, petal);
  }
  circle(ctx, x, y, 3.2 * s, center);
}

export function lantern(ctx, x, y, s, body, cap) {
  glow(ctx, x, y, 26 * s, 'rgba(255,190,90,0.35)');
  ellipse(ctx, x, y, 10 * s, 13 * s, body);
  rect(ctx, x - 6 * s, y - 16 * s, 12 * s, 4 * s, cap);
  rect(ctx, x - 6 * s, y + 12 * s, 12 * s, 4 * s, cap);
  line(ctx, x, y + 16 * s, x, y + 24 * s, cap, 2 * s);
  circle(ctx, x, y + 27 * s, 3 * s, cap);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors, count = 9) {
  ctx.strokeStyle = 'rgba(40,30,60,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    poly(ctx, [[px - 8, py], [px + 8, py], [px, py + 15]], colors[i % colors.length]);
  }
}

export function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

export function windowPane(ctx, x, y, w, h, frame, glass) {
  roundRect(ctx, x, y, w, h, 3, frame);
  rect(ctx, x + 3, y + 3, w - 6, h - 6, glass);
  line(ctx, x + w / 2, y + 3, x + w / 2, y + h - 3, frame, 2.5);
  line(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, frame, 2.5);
}

export function sparkles(ctx, rng, w, h, count, color, maxR = 2) {
  for (let i = 0; i < count; i++) {
    const x = rng() * w, y = rng() * h, r = 0.6 + rng() * maxR;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}
