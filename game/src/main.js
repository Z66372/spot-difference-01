// main.js — game loop, input (mouse + keyboard) and every player action.
import { W, H, PANEL_W, PANEL_H, PANEL_L, PANEL_R, RULES, GOLD, TEAL, ROSE } from './config.js';
import { LEVELS } from './scenes.js';
import { newGame, startLevel, finishLevel, level, remaining } from './state.js';
import { draw, buttonsFor } from './render.js';
import { sfx, setMuted } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = newGame();

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotMode = shotName ? applyShot(state, shotName) : false;

function announce(msg) { if (status) status.textContent = msg; }

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

// Convert a pointer event to logical 1280x720 game coordinates.
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = rect.left + (rect.width - W * scale) / 2;
  const oy = rect.top + (rect.height - H * scale) / 2;
  return { x: (e.clientX - ox) / scale, y: (e.clientY - oy) / scale };
}

function panelAt(x, y) {
  for (const [side, origin] of [[0, PANEL_L], [1, PANEL_R]]) {
    const sx = x - origin.x, sy = y - origin.y;
    if (sx >= 0 && sx <= PANEL_W && sy >= 0 && sy <= PANEL_H) return { side, sx, sy };
  }
  return null;
}

function burst(sx, sy, side) {
  const origin = side === 0 ? PANEL_L : PANEL_R;
  const colors = [GOLD, TEAL, '#ff8fab', '#ffffff', '#ffd23a'];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 60 + Math.random() * 130;
    state.particles.push({
      x: origin.x + sx, y: origin.y + sy,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      r: 4 + Math.random() * 6,
      color: colors[i % colors.length],
      born: state.now,
    });
  }
}

// The core verb: mark a spot on either picture.
export function markSpot(sx, sy, side) {
  if (state.screen !== 'play' || state.paused) return 'ignored';
  const lv = level(state);
  let nearest = null, nearestDist = Infinity;
  for (const diff of lv.diffs) {
    const d = Math.hypot(sx - diff.x, sy - diff.y);
    if (d < nearestDist) { nearestDist = d; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.r + RULES.clickSlack) {
    if (state.found.has(nearest.id)) return 'already';
    state.found.add(nearest.id);
    state.foundAt.set(nearest.id, state.now);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = RULES.findBaseScore + (state.streak - 1) * RULES.streakBonus;
    state.score += points;
    if (state.hintId === nearest.id) state.hintId = null;
    state.lastFindLabel = nearest.label;
    state.lastFindUntil = state.now + 2600;
    burst(nearest.x, nearest.y, side);
    const origin = side === 0 ? PANEL_L : PANEL_R;
    state.floaters.push({
      x: origin.x + nearest.x, y: origin.y + nearest.y - nearest.r - 8,
      text: `+${points}`, color: GOLD, born: state.now,
    });
    sfx.find(state.streak - 1);
    announce(`${nearest.label}. ${remaining(state)} left to find.`);
    if (remaining(state) === 0) {
      state.winAt = state.now;
      finishLevel(state);
      sfx.win();
      announce(`Hunt complete. Score ${state.score}.`);
    }
    return 'found';
  }
  // Wrong tap: the lanterns burn faster.
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - RULES.mistakeScorePenalty);
  state.timeLeft = Math.max(0, state.timeLeft - RULES.mistakeTimePenalty);
  state.wrongFlash = { x: sx, y: sy, panel: side, until: state.now + 520 };
  state.shakeUntil = state.now + 320;
  const origin = side === 0 ? PANEL_L : PANEL_R;
  state.floaters.push({
    x: origin.x + sx, y: origin.y + sy - 30,
    text: `-${RULES.mistakeTimePenalty}s`, color: ROSE, born: state.now,
  });
  sfx.wrong();
  announce(`Not a difference. ${RULES.mistakeTimePenalty} seconds burned.`);
  return 'wrong';
}

export function useHint() {
  if (state.screen !== 'play' || state.paused || state.hintsLeft <= 0) return false;
  const unfound = level(state).diffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return false;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - RULES.hintScorePenalty);
  state.hintId = pick.id;
  state.hintUntil = state.now + 2400;
  sfx.hint();
  announce('A hint ring marks one difference.');
  return true;
}

function pressButton(id) {
  sfx.click();
  if (id === 'play') {
    const next = Math.min(state.progress.unlocked - 1, LEVELS.length - 1);
    startLevel(state, state.progress.stars.every((s) => s > 0) ? 0 : next);
  } else if (id === 'map' || id === 'toMap') {
    state.screen = 'map'; state.paused = false;
  } else if (id === 'back') {
    state.screen = 'title';
  } else if (id.startsWith('level:')) {
    const i = Number(id.slice(6));
    if (i < state.progress.unlocked) startLevel(state, i);
  } else if (id === 'hint') {
    useHint();
  } else if (id === 'magnifier') {
    state.magnifier = !state.magnifier;
  } else if (id === 'pause') {
    state.paused = true;
  } else if (id === 'resume') {
    state.paused = false;
  } else if (id === 'restart' || id === 'retry' || id === 'replay') {
    startLevel(state, state.levelIndex);
  } else if (id === 'next') {
    startLevel(state, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  }
  announce(`${level(state).name}. ${remaining(state)} differences to find.`);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGame(e);
  const hit = panelAt(p.x, p.y);
  state.mouse = {
    x: p.x, y: p.y,
    panel: hit ? hit.side : -1,
    sx: hit ? hit.sx : 0, sy: hit ? hit.sy : 0,
  };
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  state.mouse.x = p.x; state.mouse.y = p.y;
  for (const btn of buttonsFor(state)) {
    if (btn.id.startsWith('level:') && Number(btn.id.slice(6)) >= state.progress.unlocked) continue;
    if (p.x >= btn.x && p.x <= btn.x + btn.w && p.y >= btn.y && p.y <= btn.y + btn.h) {
      pressButton(btn.id);
      return;
    }
  }
  const hit = panelAt(p.x, p.y);
  if (hit) {
    state.showReticle = false;
    state.reticle = { x: hit.sx, y: hit.sy };
    state.reticleSide = hit.side;
    markSpot(hit.sx, hit.sy, hit.side);
  }
});

addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  if (key === 'm') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { pressButton('play'); return; }
  if (state.screen === 'map' && /^[1-6]$/.test(key)) { pressButton(`level:${Number(key) - 1}`); return; }
  if (state.screen === 'win' && key === 'enter') {
    pressButton(state.levelIndex < LEVELS.length - 1 ? 'next' : 'replay');
    return;
  }
  if (state.screen === 'timeout' && key === 'enter') { pressButton('retry'); return; }
  if (key === 'escape') {
    if (state.screen === 'play') state.paused = !state.paused;
    else if (state.screen === 'map') state.screen = 'title';
    return;
  }
  if (state.screen !== 'play') return;
  if (key === 'p') { state.paused = !state.paused; return; }
  if (state.paused) return;
  if (key === 'h') { useHint(); return; }
  if (key === 'z') { state.magnifier = !state.magnifier; return; }
  if (key === 'r') { startLevel(state, state.levelIndex); return; }
  if (key === 'tab') {
    e.preventDefault();
    state.reticleSide = 1 - state.reticleSide;
    state.showReticle = true;
    return;
  }
  const step = e.shiftKey ? 4 : 16;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0],
    arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step],
    arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x + moves[key][0]));
    state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y + moves[key][1]));
    state.showReticle = true;
    // keep the magnifier glued to the reticle for keyboard hunters
    const origin = state.reticleSide === 0 ? PANEL_L : PANEL_R;
    state.mouse = {
      x: origin.x + state.reticle.x, y: origin.y + state.reticle.y,
      panel: state.reticleSide, sx: state.reticle.x, sy: state.reticle.y,
    };
    return;
  }
  if (key === 'enter' || key === ' ') {
    state.showReticle = true;
    markSpot(state.reticle.x, state.reticle.y, state.reticleSide);
  }
});

let last = performance.now();
let lastWholeSecond = -1;
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  if (!shotMode) {
    state.now = now;
    if (state.screen === 'play' && !state.paused) {
      state.timeLeft -= dt / 1000;
      const whole = Math.ceil(state.timeLeft);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        if (whole <= 10 && whole > 0) sfx.tick();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.screen = 'timeout';
        sfx.timeout();
        announce('Time up. The missed differences are ringed in rose.');
      }
    }
    state.particles = state.particles.filter((p) => now - p.born < 750);
    state.floaters = state.floaters.filter((f) => now - f.born < 1150);
  }
  // letterbox the 1280x720 stage into the window
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d0824';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing; harmless in normal play.
window.__twinLanterns = { state, markSpot, useHint, pressButton, startLevel: (i) => startLevel(state, i) };
