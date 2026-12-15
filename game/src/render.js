// render.js — everything drawn on screen: HUD, twin panels, markers,
// title, level map, pause and the win / time-up cards.
import { W, H, PANEL_W, PANEL_H, PANEL_L, PANEL_R, INK, PAPER, GOLD, GOLD_DEEP, TEAL, ROSE, NIGHT, NIGHT_DEEP, FONT, FONT_DISPLAY } from './config.js';
import { LEVELS, drawScene } from './scenes.js';
import { level, remaining } from './state.js';
import { rr, circ, ell, line, sparkle, glow, lantern, rng } from './art.js';

// Offscreen copies of the two pictures (markers are drawn live on top).
const panelCache = { key: -1, left: null, right: null };
function panelImages(levelIndex) {
  if (panelCache.key !== levelIndex) {
    const make = (altered) => {
      const c = document.createElement('canvas');
      c.width = PANEL_W; c.height = PANEL_H;
      drawScene(c.getContext('2d'), LEVELS[levelIndex], altered);
      return c;
    };
    panelCache.left = make(false);
    panelCache.right = make(true);
    panelCache.key = levelIndex;
  }
  return panelCache;
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold', font = FONT) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// Clickable regions per screen; main.js hit-tests the same list we draw.
export function buttonsFor(state) {
  const b = [];
  if (state.screen === 'title') {
    b.push({ id: 'play', x: 490, y: 556, w: 300, h: 64, label: '▶  START THE HUNT' });
    b.push({ id: 'map', x: 490, y: 632, w: 300, h: 48, label: 'LEVEL MAP' });
  } else if (state.screen === 'map') {
    b.push({ id: 'back', x: 36, y: 28, w: 130, h: 46, label: '‹  TITLE' });
    LEVELS.forEach((lv, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      b.push({ id: `level:${i}`, x: 56 + col * 404, y: 128 + row * 282, w: 364, h: 252, level: i });
    });
  } else if (state.screen === 'play' && !state.paused) {
    b.push({ id: 'hint', x: 936, y: 600, w: 188, h: 58, label: 'HINT' });
    b.push({ id: 'magnifier', x: 1136, y: 600, w: 108, h: 58, label: 'ZOOM' });
    b.push({ id: 'pause', x: 1168, y: 22, w: 76, h: 44, label: '❚❚' });
    b.push({ id: 'toMap', x: 1080, y: 22, w: 76, h: 44, label: 'MAP' });
  } else if (state.paused) {
    b.push({ id: 'resume', x: 500, y: 424, w: 280, h: 58, label: 'RESUME' });
    b.push({ id: 'restart', x: 500, y: 496, w: 280, h: 52, label: 'RESTART LEVEL' });
    b.push({ id: 'toMap', x: 500, y: 562, w: 280, h: 52, label: 'LEVEL MAP' });
  } else if (state.screen === 'win') {
    if (state.levelIndex < LEVELS.length - 1) {
      b.push({ id: 'next', x: 428, y: 572, w: 200, h: 56, label: 'NEXT HUNT ›' });
    }
    b.push({ id: 'replay', x: 644, y: 572, w: 200, h: 56, label: 'REPLAY' });
    b.push({ id: 'toMap', x: 540, y: 640, w: 200, h: 44, label: 'LEVEL MAP' });
  } else if (state.screen === 'timeout') {
    b.push({ id: 'retry', x: 428, y: 560, w: 200, h: 60, label: 'TRY AGAIN' });
    b.push({ id: 'toMap', x: 644, y: 560, w: 200, h: 60, label: 'LEVEL MAP' });
  }
  return b;
}

function drawButton(ctx, state, btn, primary = false) {
  const hover = state.mouse.x >= btn.x && state.mouse.x <= btn.x + btn.w &&
    state.mouse.y >= btn.y && state.mouse.y <= btn.y + btn.h;
  ctx.save();
  if (primary || hover) glow(ctx, btn.x + btn.w / 2, btn.y + btn.h / 2, btn.w * 0.62, 'rgba(255,180,58,0.35)');
  rr(ctx, btn.x, btn.y, btn.w, btn.h, 16);
  ctx.fillStyle = primary ? GOLD : (hover ? '#3a2c6e' : '#2a1f56');
  ctx.fill();
  ctx.strokeStyle = primary ? GOLD_DEEP : 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1, btn.fontSize || (btn.h > 54 ? 24 : 19),
    primary ? INK : PAPER, 'center');
  ctx.restore();
}

function backdrop(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, NIGHT);
  g.addColorStop(1, NIGHT_DEEP);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const rand = rng(99);
  for (let i = 0; i < 110; i++) {
    ctx.globalAlpha = 0.12 + rand() * 0.4;
    circ(ctx, rand() * W, rand() * H, 0.8 + rand() * 1.6, '#ffe9b8');
  }
  ctx.globalAlpha = 1;
  // swaying lanterns in the top corners
  const sway = Math.sin(state.now * 0.0011) * 5;
  line(ctx, 60, 0, 60 + sway, 34, 'rgba(255,220,160,0.5)', 2);
  lantern(ctx, 60 + sway, 58, 19, '#e8435f');
  line(ctx, 1220, 0, 1220 - sway, 30, 'rgba(255,220,160,0.5)', 2);
  lantern(ctx, 1220 - sway, 52, 16, TEAL);
}

function drawPanel(ctx, state, origin, image, label, side) {
  const shake = state.now < state.shakeUntil
    ? Math.sin(state.now * 0.09) * 5 * ((state.shakeUntil - state.now) / 320) : 0;
  const x = origin.x + shake, y = origin.y;
  ctx.save();
  rr(ctx, x - 7, y - 7, PANEL_W + 14, PANEL_H + 14, 20);
  ctx.fillStyle = '#0d0824'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.beginPath();
  rr(ctx, x, y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.drawImage(image, x, y);
  // markers on every difference found so far
  const lv = level(state);
  for (const diff of lv.diffs) {
    if (!state.found.has(diff.id)) continue;
    const born = state.foundAt.get(diff.id) || 0;
    const pop = Math.min(1, (state.now - born) / 260);
    const scale = 1 + (1 - pop) * 0.9;
    const r = Math.max(24, diff.r * 0.82) * scale;
    ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,12,40,0.65)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    // check badge
    const bx = x + diff.x + r * 0.74, by = y + diff.y - r * 0.74;
    circ(ctx, bx, by, 13, TEAL);
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 6, by); ctx.lineTo(bx - 1.5, by + 5); ctx.lineTo(bx + 7, by - 5);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke();
  }
  // hint ring pulses on one unfound difference
  if (state.hintId && state.now < state.hintUntil) {
    const diff = lv.diffs.find((d) => d.id === state.hintId);
    if (diff) {
      const pulse = 1 + Math.sin(state.now * 0.012) * 0.14;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, Math.max(30, diff.r + 8) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, Math.max(30, diff.r + 8) * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = ROSE; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // on time-up, reveal the ones that got away
  if (state.screen === 'timeout') {
    for (const diff of lv.diffs) {
      if (state.found.has(diff.id)) continue;
      ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.arc(x + diff.x, y + diff.y, Math.max(24, diff.r * 0.85), 0, Math.PI * 2);
      ctx.strokeStyle = ROSE; ctx.lineWidth = 4; ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong-tap flash
  if (state.wrongFlash && state.wrongFlash.panel === side && state.now < state.wrongFlash.until) {
    const f = state.wrongFlash;
    const a = (f.until - state.now) / 520;
    ctx.globalAlpha = Math.min(1, a + 0.25);
    ctx.strokeStyle = ROSE; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const r = 17;
    line(ctx, x + f.x - r, y + f.y - r, x + f.x + r, y + f.y + r, ROSE, 6);
    line(ctx, x + f.x + r, y + f.y - r, x + f.x - r, y + f.y + r, ROSE, 6);
    ctx.beginPath(); ctx.arc(x + f.x, y + f.y, 27, 0, Math.PI * 2);
    ctx.strokeStyle = ROSE; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // keyboard reticle, mirrored on both pictures
  if (state.showReticle && state.screen === 'play') {
    const rx = x + state.reticle.x, ry = y + state.reticle.y;
    const active = state.reticleSide === side;
    ctx.globalAlpha = active ? 1 : 0.45;
    ctx.beginPath(); ctx.arc(rx, ry, 21, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.arc(rx, ry, 21, 0, Math.PI * 2);
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2.8; ctx.stroke();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      line(ctx, rx + dx * 0.72, ry + dy * 0.72, rx + dx, ry + dy, TEAL, 3.4);
    }
    circ(ctx, rx, ry, 3, TEAL);
    ctx.globalAlpha = 1;
  }
  // hover ring under the mouse
  if (state.screen === 'play' && !state.magnifier && state.mouse.panel === side) {
    ctx.beginPath(); ctx.arc(x + state.mouse.sx, y + state.mouse.sy, 19, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6; ctx.stroke();
    circ(ctx, x + state.mouse.sx, y + state.mouse.sy, 2.6, 'rgba(255,255,255,0.9)');
  }
  ctx.restore();
  // picture label chip
  rr(ctx, x + 14, y + 12, 118, 32, 16);
  ctx.fillStyle = 'rgba(18,12,48,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,140,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
  text(ctx, label, x + 73, y + 29, 16, '#ffe9b8', 'center');
}

function drawMagnifier(ctx, state) {
  if (!state.magnifier || state.mouse.panel < 0 || state.screen !== 'play') return;
  const images = panelImages(state.levelIndex);
  const img = state.mouse.panel === 0 ? images.left : images.right;
  const mx = state.mouse.x, my = state.mouse.y;
  const R = 92, zoom = 1.9;
  ctx.save();
  glow(ctx, mx, my, R + 26, 'rgba(255,190,90,0.35)');
  ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2); ctx.clip();
  const srcW = (R * 2) / zoom;
  ctx.drawImage(img, state.mouse.sx - srcW / 2, state.mouse.sy - srcW / 2, srcW, srcW,
    mx - R, my - R, R * 2, R * 2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(mx, my, R, 0, Math.PI * 2);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(mx, my, R + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.2; ctx.stroke();
  line(ctx, mx + R * 0.72, my + R * 0.72, mx + R * 1.12, my + R * 1.12, GOLD_DEEP, 13);
  // crosshair at lens centre
  line(ctx, mx - 13, my, mx + 13, my, 'rgba(255,93,115,0.9)', 2.6);
  line(ctx, mx, my - 13, mx, my + 13, 'rgba(255,93,115,0.9)', 2.6);
}

function drawHud(ctx, state) {
  const lv = level(state);
  // logo
  lantern(ctx, 118, 46, 17, '#e8435f');
  text(ctx, 'TWIN LANTERNS', 146, 38, 25, PAPER, 'left', 'bold', FONT_DISPLAY);
  text(ctx, 'spot the difference', 147, 64, 15, '#c9b8ff', 'left', 'normal');
  // level name centre
  text(ctx, lv.name, 640, 36, 31, PAPER, 'center', 'bold', FONT_DISPLAY);
  text(ctx, `Level ${state.levelIndex + 1} of ${LEVELS.length}  ·  ${lv.place}  ·  ${lv.diffs.length} differences`,
    640, 68, 16, '#c9b8ff', 'center', 'normal');
  // score + clock
  text(ctx, 'SCORE', 884, 30, 14, '#c9b8ff', 'center');
  text(ctx, state.score.toLocaleString('en-US'), 884, 58, 30, GOLD, 'center');
  const urgent = state.timeLeft <= 30 && state.screen === 'play';
  const blink = urgent && Math.floor(state.now / 420) % 2 === 0;
  rr(ctx, 952, 18, 112, 52, 16);
  ctx.fillStyle = blink ? ROSE : '#2a1f56'; ctx.fill();
  ctx.strokeStyle = urgent ? ROSE : 'rgba(255,214,140,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
  text(ctx, `◷ ${fmtTime(state.timeLeft)}`, 1008, 45, 27, blink ? '#ffffff' : PAPER, 'center');
  // time bar: the lanterns burning down
  const frac = Math.max(0, Math.min(1, state.timeLeft / lv.time));
  rr(ctx, 36, 96, W - 72, 13, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill();
  if (frac > 0) {
    rr(ctx, 36, 96, (W - 72) * frac, 13, 7);
    ctx.fillStyle = frac > 0.45 ? TEAL : (frac > 0.22 ? GOLD : ROSE);
    ctx.fill();
  }
  sparkle(ctx, 36 + (W - 72) * frac, 102, 10, '#ffe9b8');
}

function drawBottomBar(ctx, state) {
  const lv = level(state);
  const left = remaining(state);
  // found pips + remaining counter — the heart of the game, kept huge
  lv.diffs.forEach((diff, i) => {
    const x = 52 + i * 42, y = 622;
    const got = state.found.has(diff.id);
    circ(ctx, x, y, 16, got ? TEAL : 'rgba(255,255,255,0.14)');
    ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.strokeStyle = got ? '#b8fff2' : 'rgba(255,233,184,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
    if (got) {
      ctx.beginPath();
      ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y - 6);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      text(ctx, '?', x, y + 1, 19, '#ffe9b8', 'center');
    }
  });
  const counter = left === 0 ? 'ALL FOUND!' : `${left} LEFT TO FIND`;
  text(ctx, counter, 52, 672, 34, left <= 2 && left > 0 ? GOLD : PAPER, 'left', 'bold', FONT_DISPLAY);
  text(ctx, `${state.found.size} of ${lv.diffs.length} differences marked`, 54, 700, 15, '#c9b8ff', 'left', 'normal');
  // centre message: last find, or a nudge (play only; cards cover it later)
  if (state.screen !== 'play') {
    // counter and pips stay as a backdrop; nothing else
  } else if (state.lastFindLabel && state.now < state.lastFindUntil) {
    rr(ctx, 420, 606, 500, 52, 26);
    ctx.fillStyle = 'rgba(31,182,166,0.22)'; ctx.fill();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, `✓  ${state.lastFindLabel}`, 670, 633, 21, '#d8fff6', 'center');
  } else {
    text(ctx, 'Click either picture where they differ', 670, 626, 20, '#e8defc', 'center', 'normal');
    text(ctx, 'Wrong taps burn 5 seconds — hunt carefully!', 670, 652, 15, '#a894e0', 'center', 'normal');
  }
  // streak + mistakes
  if (state.screen !== 'play') {
    // hidden behind the end-of-level card
  } else if (state.streak >= 2) {
    text(ctx, `STREAK ×${state.streak}`, 670, 690, 20, GOLD, 'center');
  } else if (state.mistakes > 0) {
    text(ctx, `${state.mistakes} wrong tap${state.mistakes > 1 ? 's' : ''}`, 670, 690, 16, '#ff9aa8', 'center', 'normal');
  }
  // hint + zoom buttons with live counts
  for (const btn of buttonsFor(state)) {
    if (btn.id === 'hint') {
      const usable = state.hintsLeft > 0;
      ctx.save();
      if (!usable) ctx.globalAlpha = 0.45;
      drawButton(ctx, state, { ...btn, label: `✦ HINT ×${state.hintsLeft}` }, usable);
      ctx.restore();
    } else if (btn.id === 'magnifier') {
      drawButton(ctx, state, { ...btn, fontSize: 19, label: state.magnifier ? '◎ ZOOM ON' : '◎ ZOOM' }, state.magnifier);
    } else if (btn.id === 'pause' || btn.id === 'toMap') {
      drawButton(ctx, state, btn);
    }
  }
  text(ctx, 'Arrows + Enter · H hint · Z zoom · P pause',
    1090, 690, 14, '#a894e0', 'center', 'normal');
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const age = (state.now - p.born) / 700;
    if (age >= 1) continue;
    const x = p.x + p.vx * age * 0.7;
    const y = p.y + p.vy * age * 0.7 + 60 * age * age;
    ctx.globalAlpha = 1 - age;
    sparkle(ctx, x, y, p.r * (1 - age * 0.5), p.color);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    const age = (state.now - f.born) / 1100;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age * age;
    text(ctx, f.text, f.x, f.y - age * 54, 27, f.color, 'center');
  }
  ctx.globalAlpha = 1;
}

function drawPlay(ctx, state) {
  const images = panelImages(state.levelIndex);
  drawHud(ctx, state);
  drawPanel(ctx, state, PANEL_L, images.left, 'ORIGINAL', 0);
  drawPanel(ctx, state, PANEL_R, images.right, 'THE TWIN', 1);
  // versus badge between the panels
  circ(ctx, 640, 348, 27, GOLD);
  ctx.beginPath(); ctx.arc(640, 348, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, '≠', 640, 350, 30, INK, 'center');
  drawBottomBar(ctx, state);
  drawParticles(ctx, state);
  drawMagnifier(ctx, state);
}

function drawTitle(ctx, state) {
  // twin preview of the first scene, already mid-hunt
  const images = panelImages(0);
  const scale = 0.66;
  const pw = PANEL_W * scale, ph = PANEL_H * scale;
  const y = 196;
  for (const [i, img, label] of [[0, images.left, 'ORIGINAL'], [1, images.right, 'THE TWIN']]) {
    const x = 640 - pw - 26 + i * (pw + 52);
    ctx.save();
    rr(ctx, x - 6, y - 6, pw + 12, ph + 12, 18);
    ctx.fillStyle = '#0d0824'; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); rr(ctx, x, y, pw, ph, 12); ctx.clip();
    ctx.drawImage(img, x, y, pw, ph);
    for (const diff of [LEVELS[0].diffs[1], LEVELS[0].diffs[4]]) {
      ctx.beginPath();
      ctx.arc(x + diff.x * scale, y + diff.y * scale, 30 * scale + 8, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD; ctx.lineWidth = 4.4; ctx.stroke();
      circ(ctx, x + (diff.x + 26) * scale, y + (diff.y - 26) * scale, 12, TEAL);
      text(ctx, '✓', x + (diff.x + 26) * scale, y + (diff.y - 26) * scale + 1, 15, '#ffffff', 'center');
    }
    ctx.restore();
    rr(ctx, x + 12, y + 10, 104, 30, 15);
    ctx.fillStyle = 'rgba(18,12,48,0.82)'; ctx.fill();
    text(ctx, label, x + 64, y + 26, 14, '#ffe9b8', 'center');
  }
  circ(ctx, 640, y + ph / 2, 26, GOLD);
  text(ctx, '≠', 640, y + ph / 2 + 2, 29, INK, 'center');
  lantern(ctx, 330, 88, 26, '#e8435f');
  lantern(ctx, 950, 88, 26, TEAL);
  text(ctx, 'TWIN LANTERNS', 640, 84, 66, PAPER, 'center', 'bold', FONT_DISPLAY);
  text(ctx, 'Two pictures. A handful of sneaky differences. One burning clock.',
    640, 136, 22, '#e8defc', 'center', 'normal');
  text(ctx, '6 hand-drawn scenes  ·  42 differences  ·  hints, streaks & a magnifier',
    640, 166, 17, GOLD, 'center');
  const totalStars = state.progress.stars.reduce((a, b) => a + b, 0);
  if (totalStars > 0) {
    text(ctx, `★ ${totalStars} of ${LEVELS.length * 3} stars earned so far`, 640, 524, 18, '#ffe9b8', 'center');
  }
  for (const btn of buttonsFor(state)) drawButton(ctx, state, btn, btn.id === 'play');
}

function drawMap(ctx, state) {
  text(ctx, 'THE LANTERN TRAIL', 640, 52, 42, PAPER, 'center', 'bold', FONT_DISPLAY);
  text(ctx, 'Six twin pictures to untangle — later scenes hide smaller, sneakier changes',
    640, 92, 18, '#c9b8ff', 'center', 'normal');
  for (const btn of buttonsFor(state)) {
    if (btn.id === 'back') { drawButton(ctx, state, btn); continue; }
    const i = btn.level;
    const lv = LEVELS[i];
    const locked = i >= state.progress.unlocked;
    const hover = !locked && state.mouse.x >= btn.x && state.mouse.x <= btn.x + btn.w &&
      state.mouse.y >= btn.y && state.mouse.y <= btn.y + btn.h;
    ctx.save();
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 20);
    ctx.fillStyle = hover ? '#34266a' : '#241a4e'; ctx.fill();
    ctx.strokeStyle = hover ? GOLD : 'rgba(255,214,140,0.45)';
    ctx.lineWidth = hover ? 3.4 : 2.2; ctx.stroke();
    // scene thumbnail (the altered twin, so the card itself teases a hunt)
    const tw = btn.w - 28, th = 146;
    ctx.beginPath(); rr(ctx, btn.x + 14, btn.y + 14, tw, th, 12); ctx.clip();
    ctx.save();
    ctx.translate(btn.x + 14, btn.y + 14);
    ctx.scale(tw / PANEL_W, th / PANEL_H);
    drawScene(ctx, lv, true);
    ctx.restore();
    if (locked) {
      ctx.fillStyle = 'rgba(16,10,40,0.72)';
      ctx.fillRect(btn.x + 14, btn.y + 14, tw, th);
    }
    ctx.restore();
    if (locked) {
      text(ctx, 'LOCKED', btn.x + btn.w / 2, btn.y + 78, 30, PAPER, 'center');
      text(ctx, 'Finish the previous hunt to unlock', btn.x + btn.w / 2, btn.y + 118, 16, '#c9b8ff', 'center', 'normal');
    }
    text(ctx, `${i + 1}. ${lv.name}`, btn.x + 20, btn.y + 186, 20, locked ? '#8a7ab8' : PAPER, 'left', 'bold', FONT_DISPLAY);
    text(ctx, `${lv.place}  ·  ${lv.diffs.length} differences  ·  ${fmtTime(lv.time)}`,
      btn.x + 20, btn.y + 216, 16, '#c9b8ff', 'left', 'normal');
    const stars = state.progress.stars[i];
    for (let s = 0; s < 3; s++) {
      text(ctx, '★', btn.x + btn.w - 84 + s * 30, btn.y + 188, 26,
        s < stars ? GOLD : 'rgba(255,255,255,0.22)', 'center');
    }
    if (state.progress.best[i] > 0 && !locked) {
      rr(ctx, btn.x + btn.w - 132, btn.y + 24, 118, 30, 15);
      ctx.fillStyle = 'rgba(18,12,48,0.85)'; ctx.fill();
      text(ctx, `BEST ${state.progress.best[i].toLocaleString('en-US')}`,
        btn.x + btn.w - 73, btn.y + 40, 15, GOLD, 'center');
    }
  }
}

function drawCard(ctx, state, title, subtitle) {
  ctx.fillStyle = 'rgba(10,6,32,0.62)';
  ctx.fillRect(0, 0, W, H);
  rr(ctx, 360, 116, 560, 572, 28);
  ctx.fillStyle = '#241a4e'; ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4; ctx.stroke();
  lantern(ctx, 428, 186, 20, '#e8435f');
  lantern(ctx, 852, 186, 20, TEAL);
  text(ctx, title, 640, 186, 42, PAPER, 'center', 'bold', FONT_DISPLAY);
  text(ctx, subtitle, 640, 228, 19, '#c9b8ff', 'center', 'normal');
}

function drawWin(ctx, state) {
  drawPlay(ctx, state);
  const r = state.result;
  drawCard(ctx, state, 'HUNT COMPLETE!', `${level(state).name} — every difference found`);
  for (let s = 0; s < 3; s++) {
    const pop = Math.max(0, Math.min(1, (state.now - (state.winAt || 0) - s * 240) / 320));
    const size = 30 + pop * 44;
    text(ctx, '★', 640 + (s - 1) * 104, 300, size,
      s < r.stars ? GOLD : 'rgba(255,255,255,0.2)', 'center');
  }
  const rows = [
    ['Time to spare', `${fmtTime(r.timeLeft)}  (+${r.timeBonus})`],
    ['Best streak', `×${r.bestStreak}`],
    ['Wrong taps', `${r.mistakes}`],
    ['Hints used', `${r.hintsUsed}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 470, 372 + i * 38, 20, '#c9b8ff', 'left', 'normal');
    text(ctx, v, 810, 372 + i * 38, 20, PAPER, 'right');
  });
  line(ctx, 470, 516, 810, 516, 'rgba(255,214,140,0.4)', 2);
  text(ctx, 'SCORE', 470, 540, 22, GOLD, 'left');
  text(ctx, r.score.toLocaleString('en-US'), 810, 540, 34, GOLD, 'right');
  for (const btn of buttonsFor(state)) {
    if (btn.id === 'hint' || btn.id === 'magnifier' || btn.id === 'pause') continue;
    drawButton(ctx, state, btn, btn.id === 'next' || btn.id === 'replay');
  }
}

function drawTimeout(ctx, state) {
  drawPlay(ctx, state);
  const left = remaining(state);
  drawCard(ctx, state, 'THE LANTERNS BURNED DOWN',
    `You found ${state.found.size} of ${level(state).diffs.length} — the ${left} that got away are ringed in rose`);
  text(ctx, '◷', 640, 330, 84, ROSE, 'center');
  text(ctx, `Score ${state.score.toLocaleString('en-US')}  ·  best streak ×${state.bestStreak}`,
    640, 420, 24, PAPER, 'center');
  text(ctx, 'Tip: the magnifier (Z) and a hint (H) beat a wild guess — wrong taps burn 5 seconds.',
    640, 466, 17, '#c9b8ff', 'center', 'normal');
  for (const btn of buttonsFor(state)) {
    if (btn.id === 'hint' || btn.id === 'magnifier' || btn.id === 'pause') continue;
    drawButton(ctx, state, btn, btn.id === 'retry');
  }
}

function drawPause(ctx, state) {
  drawPlay(ctx, state);
  drawCard(ctx, state, 'PAUSED', 'The lanterns wait for you');
  const lines = [
    'Click either picture where the twins differ.',
    'Arrow keys / WASD move the reticle, Enter marks.',
    'H spends a hint · Z toggles the magnifier.',
    'Wrong taps burn 5 seconds. Streaks pay bonus points.',
  ];
  lines.forEach((s, i) => text(ctx, s, 640, 282 + i * 30, 18, '#e8defc', 'center', 'normal'));
  for (const btn of buttonsFor(state)) {
    if (btn.id === 'hint' || btn.id === 'magnifier' || btn.id === 'pause') continue;
    drawButton(ctx, state, btn, btn.id === 'resume');
  }
}

export function draw(ctx, state) {
  backdrop(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'map') drawMap(ctx, state);
  else if (state.screen === 'win') drawWin(ctx, state);
  else if (state.screen === 'timeout') drawTimeout(ctx, state);
  else if (state.paused) drawPause(ctx, state);
  else drawPlay(ctx, state);
  if (state.muted) text(ctx, 'muted (M)', 1228, 700, 14, '#a894e0', 'right', 'normal');
}
