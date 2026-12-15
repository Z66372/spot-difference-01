// shots.js — deterministic staged states of the real game for screenshots.
// ?shot=cover|harbor|map|victory freezes the clock and sets up the exact
// mid-hunt moments the screenshots show. Nothing here fakes a render:
// every pixel comes from the same draw code a player sees.
import { startLevel, finishLevel } from './state.js';
import { LEVELS } from './scenes.js';

function markFound(state, ids, score, streak) {
  for (const id of ids) {
    state.found.add(id);
    state.foundAt.set(id, state.now - 900); // settled markers, no pop
  }
  state.score = score;
  state.streak = streak;
  state.bestStreak = Math.max(state.bestStreak, streak);
}

export function applyShot(state, name) {
  state.now = 60000;
  if (name === 'cover') {
    // Night Market, half hunted: three ringed, three still hiding.
    startLevel(state, 0);
    markFound(state, ['heroLantern', 'fish', 'cat'], 375, 3);
    state.timeLeft = 72;
    state.lastFindLabel = 'The market cat slipped away';
    state.lastFindUntil = state.now + 60000;
    state.reticle = { x: 492, y: 58 };
    state.reticleSide = 1;
    state.showReticle = true;
    return true;
  }
  if (name === 'harbor') {
    // Harbour at dusk with a hint ring burning and the magnifier up.
    startLevel(state, 1);
    markFound(state, ['gull', 'sail', 'buoy'], 350, 2);
    state.mistakes = 1;
    state.timeLeft = 96;
    state.hintsLeft = 2;
    state.hintId = 'lighthouse';
    state.hintUntil = state.now + 60000;
    state.magnifier = true;
    state.mouse = { x: 684 + 498, y: 128 + 206, panel: 1, sx: 498, sy: 206 };
    state.lastFindLabel = 'The buoy changed colour';
    state.lastFindUntil = state.now + 60000;
    return true;
  }
  if (name === 'map') {
    state.screen = 'map';
    state.progress = {
      unlocked: 4,
      stars: [3, 3, 2, 0, 0, 0],
      best: [1240, 1185, 990, 0, 0, 0],
    };
    return true;
  }
  if (name === 'victory') {
    // Glasshouse cleared: all seven ringed behind the star card.
    startLevel(state, 2);
    markFound(state, LEVELS[2].diffs.map((d) => d.id), 925, 5);
    state.timeLeft = 64;
    state.winAt = state.now - 4000; // stars fully popped
    finishLevel(state);
    return true;
  }
  return false;
}
