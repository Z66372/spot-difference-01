// state.js — game state, level flow and saved progress.
import { LEVELS } from './scenes.js';
import { RULES } from './config.js';

const SAVE_KEY = 'twin-lanterns-v1';

export function loadProgress() {
  const fresh = { unlocked: 1, stars: LEVELS.map(() => 0), best: LEVELS.map(() => 0) };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.stars) || !Array.isArray(data.best)) return fresh;
    return {
      unlocked: Math.max(1, Math.min(LEVELS.length, data.unlocked || 1)),
      stars: LEVELS.map((_, i) => data.stars[i] || 0),
      best: LEVELS.map((_, i) => data.best[i] || 0),
    };
  } catch {
    return fresh;
  }
}

export function saveProgress(progress) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
}

export function newGame() {
  return {
    screen: 'title',           // title | map | play | win | timeout
    paused: false,
    levelIndex: 0,
    found: new Set(),          // difference ids found this level
    foundAt: new Map(),        // id -> time found (marker pop animation)
    timeLeft: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: RULES.hintsPerLevel,
    hintId: null,
    hintUntil: 0,
    reticle: { x: 280, y: 220 },
    reticleSide: 0,            // 0 left panel, 1 right panel
    showReticle: false,
    mouse: { x: -100, y: -100, panel: -1, sx: 0, sy: 0 },
    magnifier: false,
    wrongFlash: null,          // {x, y, panel, until}
    shakeUntil: 0,
    particles: [],
    floaters: [],              // {x, y, text, color, born}
    lastFindLabel: '',
    lastFindUntil: 0,
    muted: false,
    now: 0,
    result: null,              // win breakdown
    progress: loadProgress(),
  };
}

export function level(state) { return LEVELS[state.levelIndex]; }
export function remaining(state) { return level(state).diffs.length - state.found.size; }

export function startLevel(state, index) {
  state.levelIndex = index;
  state.screen = 'play';
  state.paused = false;
  state.found = new Set();
  state.foundAt = new Map();
  state.timeLeft = LEVELS[index].time;
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = RULES.hintsPerLevel;
  state.hintId = null;
  state.wrongFlash = null;
  state.particles = [];
  state.floaters = [];
  state.lastFindLabel = '';
  state.result = null;
  state.reticle = { x: 280, y: 220 };
}

// Stars: clean hunts earn three. Mistakes and hints each cost goodwill.
export function starsFor(state) {
  const slips = state.mistakes + (RULES.hintsPerLevel - state.hintsLeft);
  if (slips <= 1) return 3;
  if (slips <= 4) return 2;
  return 1;
}

export function finishLevel(state) {
  const timeBonus = Math.round(state.timeLeft) * RULES.timeBonusPerSecond;
  state.score += timeBonus;
  const stars = starsFor(state);
  state.result = {
    stars,
    timeBonus,
    timeLeft: Math.ceil(state.timeLeft),
    mistakes: state.mistakes,
    hintsUsed: RULES.hintsPerLevel - state.hintsLeft,
    bestStreak: state.bestStreak,
    score: state.score,
  };
  const p = state.progress;
  p.stars[state.levelIndex] = Math.max(p.stars[state.levelIndex], stars);
  p.best[state.levelIndex] = Math.max(p.best[state.levelIndex], state.score);
  p.unlocked = Math.max(p.unlocked, Math.min(LEVELS.length, state.levelIndex + 2));
  saveProgress(p);
  state.screen = 'win';
}
