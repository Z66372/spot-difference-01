// audio.js — every sound is synthesized with WebAudio; no audio assets.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  click() { tone(660, 0, 0.09, 'triangle', 0.1); },
  // The find chime climbs a pentatonic ladder with the streak.
  find(streak) {
    const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = ladder[Math.min(streak, ladder.length - 1)];
    tone(base, 0, 0.34, 'sine', 0.2);
    tone(base * 1.5, 0.07, 0.3, 'sine', 0.13);
    tone(base * 2, 0.14, 0.36, 'triangle', 0.09);
  },
  wrong() {
    tone(196, 0, 0.22, 'sawtooth', 0.07);
    tone(147, 0.05, 0.26, 'sawtooth', 0.06);
  },
  hint() {
    tone(1318.51, 0, 0.2, 'sine', 0.1);
    tone(1760, 0.09, 0.26, 'sine', 0.09);
  },
  tick() { tone(1046.5, 0, 0.06, 'square', 0.045); },
  win() {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.11, 0.5, 'triangle', 0.16));
    tone(1567.98, 0.58, 0.8, 'sine', 0.14);
  },
  timeout() {
    [392, 329.63, 261.63].forEach((f, i) => tone(f, i * 0.16, 0.42, 'triangle', 0.13));
  },
};
