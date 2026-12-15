// audio.js — every Twinlight sound is synthesised with WebAudio: soft
// chimes for a find, a low buzz for a miss, a sparkle for a hint and a
// little fanfare when a scene is finished. No audio files, no network.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16, slideTo = null) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick() { tone(660, 0, 0.07, 'triangle', 0.08); }

export function playFind(combo = 1) {
  const base = 523.25 * Math.pow(1.0595, Math.min(combo - 1, 7));
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.25, 0.07, 0.24, 'sine', 0.16);
  tone(base * 1.5, 0.14, 0.34, 'triangle', 0.15);
}

export function playMiss() {
  tone(196, 0, 0.2, 'square', 0.05, 147);
  tone(98, 0, 0.24, 'triangle', 0.1, 82);
}

export function playHint() {
  for (let i = 0; i < 5; i++) tone(1046 + i * 196, i * 0.06, 0.18, 'sine', 0.07);
}

export function playTick() { tone(880, 0, 0.05, 'square', 0.035); }

export function playFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
  tone(261.63, 0, 0.9, 'sine', 0.08);
  tone(392, 0.26, 0.9, 'sine', 0.07);
}

export function playFail() {
  tone(392, 0, 0.3, 'triangle', 0.12, 370);
  tone(330, 0.24, 0.34, 'triangle', 0.12, 311);
  tone(262, 0.5, 0.55, 'triangle', 0.12, 247);
}
