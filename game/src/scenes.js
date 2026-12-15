// scenes.js — the six hand-drawn twin pictures.
// Each scene is one draw function run twice: the left panel with no
// alterations, the right panel with every difference switched on. A
// difference is a named toggle inside the drawing, so the two pictures
// can never drift apart anywhere else.
import { rng, rr, circ, ell, tri, poly, line, skyGrad, stars, sparkle, glow, lantern, lanternString, pineTree, bird, flower, cloud, bunting } from './art.js';
import { PANEL_W as PW, PANEL_H as PH } from './config.js';

const has = (alt, id) => alt.has(id);

// ---------------------------------------------------------------- scene 1
function drawNightMarket(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#1c1450'], [0.55, '#3a2568'], [1, '#6b3a6e']]);
  stars(ctx, 11, 90, PW, 210);
  // moon (difference: full moon vs crescent)
  glow(ctx, 492, 58, 62, 'rgba(255,240,190,0.5)');
  circ(ctx, 492, 58, 27, '#ffeec2');
  circ(ctx, 482, 50, 5, '#f2d894'); circ(ctx, 502, 68, 4, '#f2d894');
  if (has(alt, 'moon')) circ(ctx, 478, 48, 24, '#2a1c5c');
  // rooftops
  ctx.fillStyle = '#2a1c52';
  poly(ctx, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#2a1c52');
  poly(ctx, [[400, 210], [400, 140], [480, 108], [560, 142], [560, 210]], '#2a1c52');
  poly(ctx, [[150, 210], [150, 168], [280, 138], [410, 168], [410, 210]], '#33235f');
  for (const [x, y] of [[40, 168], [92, 180], [210, 182], [320, 176], [452, 162], [516, 176]]) {
    rr(ctx, x, y, 16, 20, 3); ctx.fillStyle = '#ffca6a'; ctx.fill();
    line(ctx, x + 8, y, x + 8, y + 20, '#8a5a1e', 2);
  }
  // one window goes dark (difference)
  rr(ctx, 258, 160, 16, 20, 3);
  ctx.fillStyle = has(alt, 'window') ? '#241845' : '#ffca6a'; ctx.fill();
  // ground: cobbled lane
  ctx.fillStyle = '#4a2c5a'; ctx.fillRect(0, 330, PW, PH - 330);
  const rand = rng(23);
  for (let i = 0; i < 70; i++) {
    ell(ctx, rand() * PW, 338 + rand() * 94, 12 + rand() * 16, 4 + rand() * 3,
      rand() > 0.5 ? 'rgba(255,200,150,0.13)' : 'rgba(20,10,40,0.25)');
  }
  ell(ctx, 280, 398, 250, 30, 'rgba(255,180,90,0.14)');
  // stalls
  const stall = (x, awningA, awningB, goods) => {
    rr(ctx, x, 252, 150, 92, 6); ctx.fillStyle = '#7a4a2a'; ctx.fill();
    rr(ctx, x, 252, 150, 14, 6); ctx.fillStyle = '#96603a'; ctx.fill();
    line(ctx, x + 8, 252, x + 8, 196, '#5d3a20', 6);
    line(ctx, x + 142, 252, x + 142, 196, '#5d3a20', 6);
    for (let i = 0; i < 6; i++) {
      poly(ctx, [[x - 8 + i * 28, 196], [x + 20 + i * 28, 196], [x + 14 + i * 28, 222], [x - 14 + i * 28, 222]],
        i % 2 ? awningA : awningB);
    }
    goods(x);
  };
  // left stall: fruit pyramids (awning colours swap = difference)
  stall(28, has(alt, 'awning') ? '#1fb6a6' : '#e8435f', has(alt, 'awning') ? '#fff1d6' : '#fff1d6', (x) => {
    const fruit = (cx, cy, c) => { circ(ctx, cx, cy, 10, c); circ(ctx, cx - 3, cy - 3, 3, 'rgba(255,255,255,0.5)'); };
    for (const [dx, c] of [[34, '#ff8a3a'], [76, '#e8435f'], [118, '#ffd23a']]) {
      fruit(x + dx - 12, 242, c); fruit(x + dx + 12, 242, c); fruit(x + dx, 226, c);
      rr(ctx, x + dx - 24, 248, 48, 10, 3); ctx.fillStyle = '#5d3a20'; ctx.fill();
    }
    rr(ctx, x + 16, 292, 44, 34, 4); ctx.fillStyle = '#96603a'; ctx.fill();
    rr(ctx, x + 88, 292, 44, 34, 4); ctx.fillStyle = '#8a5634'; ctx.fill();
    line(ctx, x + 16, 309, x + 60, 309, '#5d3a20', 3);
    line(ctx, x + 88, 309, x + 132, 309, '#5d3a20', 3);
  });
  // right stall: jars and teapots (one extra blue jar = difference)
  stall(382, '#7a4fd0', '#fff1d6', (x) => {
    const jar = (cx, cy, c) => {
      ell(ctx, cx, cy, 13, 16, c);
      rr(ctx, cx - 7, cy - 22, 14, 8, 3); ctx.fillStyle = c; ctx.fill();
      ell(ctx, cx - 4, cy - 4, 4, 8, 'rgba(255,255,255,0.4)');
    };
    jar(x + 30, 234, '#1fb6a6'); jar(x + 66, 234, '#e8435f'); jar(x + 102, 234, '#ffb43a');
    if (has(alt, 'jar')) jar(x + 128, 238, '#3a86ff');
    for (let i = 0; i < 3; i++) {
      ell(ctx, x + 32 + i * 44, 306, 17, 13, ['#ff8a3a', '#1fb6a6', '#e8435f'][i]);
      circ(ctx, x + 32 + i * 44, 292, 5, '#5d3a20');
    }
    // steam curls
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const dx of [32, 76, 120]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, 282);
      ctx.bezierCurveTo(x + dx - 8, 268, x + dx + 8, 258, x + dx, 244);
      ctx.stroke();
    }
  });
  // hanging fish sign between the stalls (flips = difference)
  line(ctx, 280, 196, 280, 222, '#2a1c52', 4);
  ctx.save();
  ctx.translate(280, 240);
  if (has(alt, 'fish')) ctx.scale(-1, 1);
  ell(ctx, 0, 0, 34, 15, '#ffb43a');
  tri(ctx, -30, 0, -52, -16, -52, 16, '#e07b1f');
  circ(ctx, 18, -3, 4.5, '#241a3f');
  ctx.beginPath(); ctx.arc(2, 0, 12, -0.9, 0.9);
  ctx.strokeStyle = '#e07b1f'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  rr(ctx, 238, 268, 84, 30, 8); ctx.fillStyle = '#241a3f'; ctx.fill();
  ctx.fillStyle = '#ffd23a'; ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.fillText('NOODLES', 280, 289);
  // lantern strings + the big hero lantern (colour = difference)
  lanternString(ctx, -10, 92, 270, 60, 26, 6, ['#e8435f', '#ffb43a', '#1fb6a6', '#ff8a3a']);
  lanternString(ctx, 300, 56, 570, 96, 24, 6, ['#ffb43a', '#e8435f', '#7a4fd0', '#1fb6a6']);
  line(ctx, 150, 40, 150, 74, 'rgba(30,18,50,0.9)', 3);
  lantern(ctx, 150, 108, 34, has(alt, 'heroLantern') ? '#1fb6a6' : '#e8435f');
  line(ctx, 414, 36, 414, 66, 'rgba(30,18,50,0.9)', 3);
  lantern(ctx, 414, 96, 28, '#ffb43a');
  // crates, barrel, and the market cat (cat vanishes = difference)
  rr(ctx, 206, 356, 58, 48, 5); ctx.fillStyle = '#96603a'; ctx.fill();
  line(ctx, 206, 380, 264, 380, '#6b4226', 4);
  line(ctx, 206, 356, 264, 404, '#6b4226', 3);
  ell(ctx, 322, 388, 24, 30, '#7a4a2a');
  ell(ctx, 322, 362, 24, 8, '#96603a');
  line(ctx, 300, 378, 344, 378, '#5d3a20', 4);
  line(ctx, 300, 398, 344, 398, '#5d3a20', 4);
  if (!has(alt, 'cat')) {
    ell(ctx, 235, 344, 24, 13, '#ff9a4a');               // body
    circ(ctx, 256, 332, 13, '#ff9a4a');                  // head
    tri(ctx, 247, 324, 250, 310, 256, 322, '#ff9a4a');   // ears
    tri(ctx, 258, 322, 265, 311, 267, 325, '#ff9a4a');
    circ(ctx, 252, 331, 2, '#241a3f'); circ(ctx, 261, 331, 2, '#241a3f');
    ctx.beginPath(); ctx.moveTo(213, 340);
    ctx.quadraticCurveTo(196, 330, 200, 312);
    ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    line(ctx, 228, 334, 228, 350, '#e07b1f', 4);
    line(ctx, 240, 334, 240, 350, '#e07b1f', 4);
  } else {
    ell(ctx, 235, 350, 26, 7, 'rgba(255,200,150,0.18)'); // warm spot where the cat sat
  }
  // potted plants framing the lane
  for (const x of [66, 494]) {
    poly(ctx, [[x - 20, 404], [x + 20, 404], [x + 14, 436], [x - 14, 436]], '#b0503a');
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x, 404);
      ctx.quadraticCurveTo(x + i * 16, 372, x + i * 22, 356 + Math.abs(i) * 8);
      ctx.strokeStyle = '#2e9e6b'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
    }
    flower(ctx, x - 18, 368, 7, '#ff8fab'); flower(ctx, x + 20, 374, 6, '#ffd23a');
  }
}

// ---------------------------------------------------------------- scene 2
function drawHarbor(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#2b3a7a'], [0.45, '#c65d7b'], [0.72, '#ff9a5c'], [1, '#ffc46b']]);
  stars(ctx, 31, 40, PW, 90);
  // low sun (a cloud crosses it = difference)
  glow(ctx, 150, 238, 110, 'rgba(255,190,90,0.65)');
  circ(ctx, 150, 238, 44, '#ffd98a');
  if (has(alt, 'sunCloud')) cloud(ctx, 150, 232, 1.15, '#8a4a6e');
  cloud(ctx, 70, 70, 1, 'rgba(90,60,110,0.85)');
  cloud(ctx, 330, 52, 0.8, 'rgba(90,60,110,0.8)');
  cloud(ctx, 500, 96, 0.7, 'rgba(120,70,110,0.75)');
  // gulls (one missing = difference)
  bird(ctx, 250, 84, 1, '#2b2350'); bird(ctx, 292, 108, 0.8, '#2b2350');
  bird(ctx, 96, 140, 0.9, '#2b2350'); bird(ctx, 420, 66, 0.75, '#2b2350');
  if (!has(alt, 'gull')) bird(ctx, 356, 140, 1.05, '#2b2350');
  // headland + lighthouse (stripe colour = difference)
  poly(ctx, [[430, 300], [560, 262], [560, 440], [430, 440]], '#3a2c5e');
  poly(ctx, [[452, 318], [560, 286], [560, 440], [470, 440]], '#2e2350');
  const lx = 498;
  poly(ctx, [[lx - 20, 268], [lx + 20, 268], [lx + 14, 168], [lx - 14, 168]], '#fff3e0');
  poly(ctx, [[lx - 18, 238], [lx + 18, 238], [lx + 16, 210], [lx - 16, 210]],
    has(alt, 'lighthouse') ? '#1fb6a6' : '#e8435f');
  poly(ctx, [[lx - 15, 192], [lx + 15, 192], [lx + 14, 168], [lx - 14, 168]],
    has(alt, 'lighthouse') ? '#1fb6a6' : '#e8435f');
  rr(ctx, lx - 16, 140, 32, 28, 4); ctx.fillStyle = '#241a3f'; ctx.fill();
  circ(ctx, lx, 154, 10, '#ffe98a');
  glow(ctx, lx, 154, 46, 'rgba(255,233,138,0.55)');
  poly(ctx, [[lx, 154], [lx - 170, 196], [lx - 170, 238]], 'rgba(255,233,138,0.20)');
  tri(ctx, lx - 20, 140, lx + 20, 140, lx, 118, '#e8435f');
  rr(ctx, lx - 7, 240, 14, 28, 6); ctx.fillStyle = '#241a3f'; ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 268, 0, PH);
  sea.addColorStop(0, '#7a4a7e'); sea.addColorStop(0.35, '#3a4a8a'); sea.addColorStop(1, '#22306e');
  ctx.fillStyle = sea; ctx.fillRect(0, 268, PW, PH - 268);
  // sun glitter path
  const rand = rng(41);
  for (let i = 0; i < 46; i++) {
    const y = 276 + rand() * 150;
    const spread = 14 + (y - 268) * 0.45;
    const x = 150 + (rand() - 0.5) * 2 * spread;
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    rr(ctx, x - 8 - rand() * 12, y, 16 + rand() * 24, 3, 2);
    ctx.fillStyle = '#ffca6a'; ctx.fill();
  }
  ctx.globalAlpha = 1;
  // wave caps
  const rand2 = rng(43);
  ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 34; i++) {
    const x = rand2() * PW, y = 282 + rand2() * 146, w = 12 + rand2() * 20;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y); ctx.stroke();
  }
  // sailboats (sail emblem + flag colour = differences)
  const boat = (x, y, s, hull, emblem) => {
    line(ctx, x, y, x, y - 74 * s, '#3a2a1a', 4 * s);
    poly(ctx, [[x + 4 * s, y - 72 * s], [x + 4 * s, y - 8 * s], [x + 44 * s, y - 8 * s]], '#fff6e3');
    poly(ctx, [[x - 4 * s, y - 64 * s], [x - 4 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], '#ffe3c2');
    if (emblem === 'star') sparkle(ctx, x + 18 * s, y - 34 * s, 11 * s, '#e8435f');
    if (emblem === 'moon') { circ(ctx, x + 18 * s, y - 34 * s, 10 * s, '#7a4fd0'); circ(ctx, x + 23 * s, y - 38 * s, 8 * s, '#fff6e3'); }
    poly(ctx, [[x - 40 * s, y], [x + 48 * s, y], [x + 34 * s, y + 18 * s], [x - 26 * s, y + 18 * s]], hull);
    rr(ctx, x - 40 * s, y - 4 * s, 88 * s, 7 * s, 3 * s); ctx.fillStyle = '#5d3a20'; ctx.fill();
  };
  boat(150, 330, 1.05, '#b0503a', has(alt, 'sail') ? 'moon' : 'star');
  boat(330, 306, 0.72, '#1f7a8c', 'star');
  boat(70, 392, 0.8, '#7a4fd0', null);
  // pennant on the middle boat (colour = difference)
  tri(ctx, 330, 306 - 53, 330, 306 - 40, 356, 306 - 47, has(alt, 'flag') ? '#ffd23a' : '#e8435f');
  // buoy (colour = difference)
  ell(ctx, 428, 386, 20, 10, 'rgba(190,220,255,0.35)');
  poly(ctx, [[414, 386], [442, 386], [434, 356], [422, 356]], has(alt, 'buoy') ? '#3a86ff' : '#e8435f');
  rr(ctx, 418, 368, 20, 7, 2); ctx.fillStyle = '#fff6e3'; ctx.fill();
  circ(ctx, 428, 350, 6, '#ffd23a');
  // dock foreground with crates and barrels (extra barrel = difference)
  ctx.fillStyle = '#4a3220'; ctx.fillRect(0, 404, 330, 36);
  for (let x = 6; x < 330; x += 42) { line(ctx, x, 404, x, 440, '#38260f', 3); }
  rr(ctx, 24, 366, 42, 40, 4); ctx.fillStyle = '#96603a'; ctx.fill();
  line(ctx, 24, 386, 66, 386, '#6b4226', 3);
  rr(ctx, 72, 378, 34, 28, 4); ctx.fillStyle = '#8a5634'; ctx.fill();
  const barrel = (x) => {
    ell(ctx, x, 384, 17, 22, '#7a4a2a');
    ell(ctx, x, 366, 17, 6, '#96603a');
    line(ctx, x - 16, 378, x + 16, 378, '#4a3220', 4);
    line(ctx, x - 16, 392, x + 16, 392, '#4a3220', 4);
  };
  barrel(140); barrel(178);
  if (has(alt, 'barrel')) barrel(216);
  // coiled rope + lantern post on the dock
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(268, 398, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(268, 398, 9, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 308, 406, 308, 330, '#33235f', 6);
  lantern(ctx, 308, 316, 15, '#ffb43a');
}

// ---------------------------------------------------------------- scene 3
function drawGlasshouse(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#bfe8d8'], [0.6, '#e8f6dc'], [1, '#fdf3d0']]);
  // arched glass panes
  ctx.strokeStyle = 'rgba(70,140,120,0.45)'; ctx.lineWidth = 4;
  for (const cx of [93, 280, 467]) {
    ctx.beginPath();
    ctx.moveTo(cx - 86, 440); ctx.lineTo(cx - 86, 150);
    ctx.arc(cx, 150, 86, Math.PI, 0);
    ctx.lineTo(cx + 86, 440); ctx.stroke();
    line(ctx, cx, 64, cx, 440, 'rgba(70,140,120,0.3)', 3);
    line(ctx, cx - 86, 240, cx + 86, 240, 'rgba(70,140,120,0.3)', 3);
  }
  glow(ctx, 470, 70, 90, 'rgba(255,240,170,0.7)');
  circ(ctx, 470, 70, 30, '#fff3b0');
  // hanging plants (one pot blooms = difference)
  const hanging = (x, bloom) => {
    line(ctx, x, 0, x, 74, 'rgba(70,110,80,0.8)', 3);
    poly(ctx, [[x - 22, 74], [x + 22, 74], [x + 15, 104], [x - 15, 104]], '#c96f4a');
    const rand = rng(x);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      ell(ctx, x + Math.cos(a) * 20, 70 + Math.sin(a) * 10 - 4, 13, 7,
        i % 2 ? '#2e9e6b' : '#3cb87e', a);
      if (rand() > 0.4) {
        ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 18, 78);
        ctx.quadraticCurveTo(x + Math.cos(a) * 30, 104, x + Math.cos(a) * 24, 128 + rand() * 22);
        ctx.strokeStyle = '#2e9e6b'; ctx.lineWidth = 3.4; ctx.stroke();
      }
    }
    if (bloom) { flower(ctx, x - 14, 62, 9, '#ff5d8f'); flower(ctx, x + 16, 68, 8, '#ff8fab'); flower(ctx, x + 2, 54, 8, '#ff5d8f'); }
  };
  hanging(96, false);
  hanging(280, has(alt, 'hangingBloom'));
  hanging(452, false);
  // big monstera leaves left (a leaf gains holes = difference, drawn as pale spots)
  const leaf = (x, y, s, rot, holes) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ell(ctx, 0, 0, 34 * s, 52 * s, '#1e7a4f');
    ell(ctx, -8 * s, -10 * s, 20 * s, 36 * s, '#2e9e6b');
    line(ctx, 0, -50 * s, 0, 54 * s, '#14532f', 3 * s);
    if (holes) for (const [hx, hy] of [[-16, -18], [14, 2], [-10, 22]]) {
      ell(ctx, hx * s, hy * s, 6 * s, 10 * s, '#dff2d8', 0.4);
    }
    ctx.restore();
  };
  leaf(66, 268, 1.15, -0.35, has(alt, 'leafHoles'));
  leaf(126, 300, 0.9, 0.3, false);
  leaf(36, 340, 0.85, -0.7, false);
  // tall sunflower right (petals change colour = difference)
  line(ctx, 500, 420, 500, 250, '#2e7a3f', 7);
  ell(ctx, 478, 340, 24, 11, '#3cb87e', -0.5);
  ell(ctx, 522, 306, 24, 11, '#2e9e6b', 0.5);
  const petal = has(alt, 'sunflower') ? '#ff8fab' : '#ffb43a';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ell(ctx, 500 + Math.cos(a) * 34, 216 + Math.sin(a) * 34, 17, 9, petal, a);
  }
  circ(ctx, 500, 216, 26, '#7a4a2a');
  const randS = rng(7);
  for (let i = 0; i < 26; i++) circ(ctx, 500 + (randS() - 0.5) * 38, 216 + (randS() - 0.5) * 38, 2.4, '#5d3a20');
  // shelf of potted flowers (one flower missing = difference)
  rr(ctx, 168, 316, 240, 12, 4); ctx.fillStyle = '#8a5634'; ctx.fill();
  line(ctx, 186, 328, 186, 356, '#6b4226', 6); line(ctx, 390, 328, 390, 356, '#6b4226', 6);
  const potFlower = (x, color, show) => {
    poly(ctx, [[x - 17, 282], [x + 17, 282], [x + 12, 316], [x - 12, 316]], '#c96f4a');
    rr(ctx, x - 19, 274, 38, 10, 3); ctx.fillStyle = '#b0503a'; ctx.fill();
    ell(ctx, x - 12, 268, 13, 7, '#2e9e6b', -0.5);
    ell(ctx, x + 12, 268, 13, 7, '#3cb87e', 0.5);
    if (show) { line(ctx, x, 274, x, 248, '#2e7a3f', 4); flower(ctx, x, 240, 13, color); }
  };
  potFlower(206, '#ff5d8f', true);
  potFlower(262, '#7a4fd0', !has(alt, 'potFlower'));
  potFlower(318, '#ff8a3a', true);
  potFlower(374, '#3a86ff', true);
  // butterfly (wing colour = difference) + bee
  const bx = 196, by = 168;
  const wing = has(alt, 'butterfly') ? '#3a86ff' : '#ff8a3a';
  ell(ctx, bx - 16, by - 8, 17, 11, wing, -0.6);
  ell(ctx, bx + 16, by - 8, 17, 11, wing, 0.6);
  ell(ctx, bx - 13, by + 10, 13, 9, wing, 0.5);
  ell(ctx, bx + 13, by + 10, 13, 9, wing, -0.5);
  circ(ctx, bx - 17, by - 9, 4, '#fff6e3'); circ(ctx, bx + 17, by - 9, 4, '#fff6e3');
  ell(ctx, bx, by, 4.5, 15, '#33235f');
  line(ctx, bx, by - 14, bx - 10, by - 26, '#33235f', 2.4);
  line(ctx, bx, by - 14, bx + 10, by - 26, '#33235f', 2.4);
  ell(ctx, 392, 196, 13, 10, '#ffd23a');
  line(ctx, 388, 187, 388, 205, '#33235f', 4); line(ctx, 397, 188, 397, 204, '#33235f', 4);
  ell(ctx, 392, 182, 10, 6, 'rgba(255,255,255,0.75)', -0.4);
  ctx.setLineDash([4, 6]);
  ctx.beginPath(); ctx.moveTo(360, 216);
  ctx.bezierCurveTo(380, 236, 410, 224, 430, 240);
  ctx.strokeStyle = 'rgba(90,90,90,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.setLineDash([]);
  // pond with lily pads and the frog (frog vanishes = difference)
  ell(ctx, 280, 402, 238, 40, '#7fd4c9');
  ell(ctx, 280, 398, 238, 38, '#9fe4da');
  const pad = (x, y, s) => {
    ctx.beginPath(); ctx.arc(x, y, 24 * s, 0.5, Math.PI * 2 - 0.5);
    ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = '#2e9e6b'; ctx.fill();
  };
  pad(140, 396, 1); pad(420, 408, 0.85); pad(330, 420, 0.7);
  flower(ctx, 140, 388, 10, '#ff8fab');
  if (!has(alt, 'frog')) {
    ell(ctx, 420, 396, 17, 12, '#57b84a');
    circ(ctx, 410, 384, 7, '#57b84a'); circ(ctx, 430, 384, 7, '#57b84a');
    circ(ctx, 410, 383, 3.4, '#ffffff'); circ(ctx, 430, 383, 3.4, '#ffffff');
    circ(ctx, 410, 383, 1.8, '#241a3f'); circ(ctx, 430, 383, 1.8, '#241a3f');
    ctx.beginPath(); ctx.arc(420, 394, 8, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#2e7a3f'; ctx.lineWidth = 2.6; ctx.stroke();
    ell(ctx, 420, 402, 10, 6, '#d8f2c0');
  }
  // watering can (colour = difference)
  const can = has(alt, 'can') ? '#e8435f' : '#1f9e8c';
  rr(ctx, 452, 366, 46, 40, 8); ctx.fillStyle = can; ctx.fill();
  poly(ctx, [[452, 378], [424, 356], [418, 366], [452, 394]], can);
  circ(ctx, 420, 360, 8, can);
  ctx.beginPath(); ctx.arc(498, 386, 16, -1.2, 1.2);
  ctx.strokeStyle = can; ctx.lineWidth = 7; ctx.stroke();
  circ(ctx, 475, 360, 7, can);
  // mushrooms + grass tufts along the bottom
  const mushroom = (x, y, s, cap) => {
    rr(ctx, x - 5 * s, y - 14 * s, 10 * s, 15 * s, 4 * s); ctx.fillStyle = '#fff1d6'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 12 * s, 15 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = cap; ctx.fill();
    circ(ctx, x - 6 * s, y - 19 * s, 3 * s, '#ffffff');
    circ(ctx, x + 5 * s, y - 16 * s, 2.4 * s, '#ffffff');
  };
  mushroom(84, 432, 1, '#e8435f'); mushroom(112, 436, 0.7, '#ff8a3a');
  const randG = rng(53);
  ctx.strokeStyle = '#3cb87e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 40; i++) {
    const x = randG() * PW, y = 424 + randG() * 14;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 3, y - 12, x + (randG() - 0.5) * 14, y - 16 - randG() * 8);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- scene 4
function drawAlpineTea(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#7ab8e8'], [0.55, '#cfe8f8'], [1, '#fdf3e0']]);
  cloud(ctx, 90, 56, 0.9, 'rgba(255,255,255,0.92)');
  cloud(ctx, 430, 42, 0.75, 'rgba(255,255,255,0.9)');
  bird(ctx, 250, 66, 0.9, '#3a5a7a'); bird(ctx, 292, 88, 0.7, '#3a5a7a');
  // peaks (summit flag = difference)
  const peak = (x, base, h, w) => {
    tri(ctx, x - w, base, x + w, base, x, base - h, '#8aa8c8');
    tri(ctx, x - w * 0.34, base - h * 0.66, x + w * 0.34, base - h * 0.66, x, base - h, '#ffffff');
    tri(ctx, x, base - h, x + w, base, x + w * 0.3, base, 'rgba(70,100,140,0.35)');
  };
  peak(110, 300, 210, 150);
  peak(300, 300, 250, 170);
  peak(492, 300, 190, 140);
  if (!has(alt, 'summitFlag')) {
    line(ctx, 300, 50, 300, 26, '#5d3a20', 3);
    tri(ctx, 300, 26, 300, 40, 324, 33, '#e8435f');
  }
  // snowy ground
  ctx.fillStyle = '#f4f9ff'; ctx.fillRect(0, 296, PW, PH - 296);
  ell(ctx, 120, 330, 190, 42, '#e4f0fc');
  ell(ctx, 470, 348, 180, 46, '#eaf4fe');
  const rand = rng(61);
  for (let i = 0; i < 40; i++) sparkle(ctx, rand() * PW, 306 + rand() * 126, 3 + rand() * 3, 'rgba(160,200,240,0.7)');
  // tea house centre (round window lights up = difference)
  rr(ctx, 216, 252, 150, 104, 6); ctx.fillStyle = '#a86a42'; ctx.fill();
  for (let y = 268; y < 352; y += 16) line(ctx, 216, y, 366, y, 'rgba(90,55,30,0.5)', 2.4);
  poly(ctx, [[198, 258], [384, 258], [344, 208], [238, 208]], '#6b4226');
  poly(ctx, [[198, 258], [384, 258], [372, 242], [210, 242]], '#ffffff');
  rr(ctx, 262, 206, 26, 34, 3); ctx.fillStyle = '#8a8a96'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(275, 200);
  ctx.bezierCurveTo(262, 178, 292, 166, 280, 142); ctx.stroke();
  circ(ctx, 282, 132, 11, 'rgba(255,255,255,0.8)');
  circ(ctx, 272, 116, 8, 'rgba(255,255,255,0.65)');
  if (!has(alt, 'smokePuff')) circ(ctx, 292, 100, 6, 'rgba(255,255,255,0.55)');
  rr(ctx, 272, 292, 38, 64, 8); ctx.fillStyle = '#5d3a20'; ctx.fill();
  circ(ctx, 302, 326, 4, '#ffd23a');
  circ(ctx, 238, 292, 17, has(alt, 'teaWindow') ? '#ffd98a' : '#bfe0f2');
  ctx.beginPath(); ctx.arc(238, 292, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#5d3a20'; ctx.lineWidth = 5; ctx.stroke();
  line(ctx, 238, 275, 238, 309, '#5d3a20', 3); line(ctx, 221, 292, 255, 292, '#5d3a20', 3);
  rr(ctx, 324, 278, 30, 30, 4); ctx.fillStyle = '#ffd98a'; ctx.fill();
  line(ctx, 339, 278, 339, 308, '#5d3a20', 3);
  lantern(ctx, 212, 272, 13, '#e8435f');
  lantern(ctx, 372, 272, 13, has(alt, 'houseLantern') ? '#1fb6a6' : '#ffb43a');
  bunting(ctx, 206, 226, 378, 226, 16, ['#e8435f', '#ffd23a', '#1fb6a6', '#ff8a3a']);
  // pines (star on the tall pine = difference)
  pineTree(ctx, 70, 368, 1.25, '#1e6b4f', '#ffffff');
  pineTree(ctx, 140, 392, 0.95, '#256f52', '#ffffff');
  pineTree(ctx, 452, 376, 1.15, '#1e6b4f', '#ffffff');
  pineTree(ctx, 516, 398, 0.85, '#256f52', '#ffffff');
  if (!has(alt, 'pineStar')) sparkle(ctx, 70, 368 - 128, 13, '#ffd23a');
  for (const [x, y] of [[52, 322], [88, 344], [70, 300], [436, 330], [468, 352]]) {
    circ(ctx, x, y, 5, '#e8435f');
  }
  // snowman (scarf colour = difference)
  circ(ctx, 168, 398, 30, '#ffffff');
  circ(ctx, 168, 352, 21, '#ffffff');
  circ(ctx, 161, 348, 2.6, '#241a3f'); circ(ctx, 175, 348, 2.6, '#241a3f');
  tri(ctx, 168, 352, 168, 358, 188, 356, '#ff8a3a');
  circ(ctx, 168, 390, 3.4, '#241a3f'); circ(ctx, 168, 404, 3.4, '#241a3f');
  const scarf = has(alt, 'scarf') ? '#7a4fd0' : '#e8435f';
  rr(ctx, 146, 366, 44, 11, 5); ctx.fillStyle = scarf; ctx.fill();
  rr(ctx, 178, 372, 12, 30, 5); ctx.fillStyle = scarf; ctx.fill();
  line(ctx, 148, 356, 122, 332, '#6b4226', 5);
  line(ctx, 188, 356, 214, 336, '#6b4226', 5);
  // sled (colour = difference)
  const sled = has(alt, 'sled') ? '#1fb6a6' : '#e8435f';
  rr(ctx, 392, 402, 74, 10, 5); ctx.fillStyle = sled; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(ctx, 398 + i * 18, 388, 8, 16, 3); ctx.fillStyle = sled; ctx.fill(); }
  ctx.strokeStyle = '#8a5634'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(390, 424); ctx.lineTo(462, 424);
  ctx.quadraticCurveTo(480, 424, 478, 408); ctx.stroke();
  line(ctx, 404, 412, 404, 424, '#8a5634', 5); line(ctx, 448, 412, 448, 424, '#8a5634', 5);
  // tea table with cups (one cup missing = difference)
  rr(ctx, 250, 386, 92, 10, 4); ctx.fillStyle = '#7a4a2a'; ctx.fill();
  line(ctx, 262, 396, 256, 428, '#5d3a20', 6); line(ctx, 330, 396, 336, 428, '#5d3a20', 6);
  const cup = (x) => {
    poly(ctx, [[x - 11, 368], [x + 11, 368], [x + 8, 386], [x - 8, 386]], '#fff6e3');
    ell(ctx, x, 368, 11, 3.6, '#b06a35');
    ctx.strokeStyle = 'rgba(160,170,190,0.8)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x, 362);
    ctx.bezierCurveTo(x - 5, 354, x + 5, 348, x, 340); ctx.stroke();
  };
  cup(272); cup(300);
  if (!has(alt, 'cup')) cup(326);
  ell(ctx, 296, 392, 40, 5, 'rgba(120,160,210,0.35)');
  // footprints in the snow
  const randF = rng(67);
  for (let i = 0; i < 8; i++) {
    ell(ctx, 60 + i * 26 + randF() * 6, 428 - i * 3 + (i % 2) * 8, 7, 4, 'rgba(150,190,230,0.55)', 0.4);
  }
}

// ---------------------------------------------------------------- scene 5
function drawOasis(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#ffd98a'], [0.5, '#ffb46b'], [1, '#ff8a6b']]);
  // big sun (rays appear = difference)
  glow(ctx, 448, 86, 104, 'rgba(255,230,160,0.8)');
  if (has(alt, 'sunRays')) {
    ctx.strokeStyle = '#fff0b0'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      line(ctx, 448 + Math.cos(a) * 52, 86 + Math.sin(a) * 52,
        448 + Math.cos(a) * 72, 86 + Math.sin(a) * 72, '#fff0b0', 6);
    }
  }
  circ(ctx, 448, 86, 42, '#fff3b0');
  cloud(ctx, 110, 62, 0.9, 'rgba(255,240,220,0.9)');
  cloud(ctx, 280, 44, 0.65, 'rgba(255,240,220,0.85)');
  bird(ctx, 180, 110, 0.9, '#7a4a3a'); bird(ctx, 222, 132, 0.7, '#7a4a3a');
  if (!has(alt, 'desertBird')) bird(ctx, 130, 146, 1, '#7a4a3a');
  // dunes
  poly(ctx, [[0, 250], [150, 196], [330, 244], [560, 200], [560, 440], [0, 440]], '#f2b56b');
  poly(ctx, [[0, 320], [190, 262], [400, 318], [560, 282], [560, 440], [0, 440]], '#eda453');
  poly(ctx, [[0, 392], [240, 344], [560, 384], [560, 440], [0, 440]], '#e8943f');
  ctx.strokeStyle = 'rgba(180,110,50,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x, y, w] of [[60, 300, 90], [330, 286, 110], [120, 366, 120], [400, 352, 90]]) {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 12, x + w, y); ctx.stroke();
  }
  // oasis pool
  ell(ctx, 150, 396, 118, 32, '#3ab8c9');
  ell(ctx, 150, 392, 104, 27, '#6fd4de');
  const rand = rng(71);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 10; i++) {
    const x = 70 + rand() * 160, y = 380 + rand() * 26;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 12, y - 4, x + 24, y); ctx.stroke();
  }
  // palms (coconut count = difference)
  const palm = (x, y, s, coconuts) => {
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 14 * s, y - 70 * s, x + 30 * s, y - 128 * s);
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 13 * s; ctx.lineCap = 'round'; ctx.stroke();
    const tx = x + 30 * s, ty = y - 128 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.08 + i * 0.14);
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty - Math.sin(a) * 40 * s - 16 * s,
        tx + Math.cos(a) * 84 * s, ty - Math.sin(a) * 34 * s + 22 * s);
      ctx.strokeStyle = i % 2 ? '#2e9e6b' : '#1e7a4f'; ctx.lineWidth = 7 * s; ctx.stroke();
    }
    for (let i = 0; i < coconuts; i++) {
      circ(ctx, tx - 10 * s + i * 13 * s, ty + 10 * s, 7.5 * s, '#6b4226');
    }
  };
  palm(66, 392, 1.1, has(alt, 'coconuts') ? 2 : 4);
  palm(500, 372, 0.9, 3);
  palm(262, 330, 0.62, 3);
  // tents (stripe colour = difference)
  const tent = (x, y, s, stripe) => {
    poly(ctx, [[x - 66 * s, y], [x + 66 * s, y], [x, y - 78 * s]], '#fff1d6');
    poly(ctx, [[x - 66 * s, y], [x - 22 * s, y], [x - 8 * s, y - 52 * s]], stripe);
    poly(ctx, [[x + 22 * s, y], [x + 66 * s, y], [x + 8 * s, y - 52 * s]], stripe);
    poly(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x, y - 46 * s]], '#5d3a20');
    line(ctx, x, y - 78 * s, x, y - 96 * s, '#5d3a20', 3.4 * s);
    tri(ctx, x, y - 96 * s, x, y - 84 * s, x + 22 * s, y - 90 * s, stripe);
  };
  tent(398, 368, 1.05, has(alt, 'tentStripe') ? '#1fb6a6' : '#e8435f');
  tent(300, 322, 0.66, '#7a4fd0');
  // camel resting by the pool (blanket colour = difference)
  const cx = 322, cy = 402;
  ell(ctx, cx, cy, 52, 26, '#d99a55');
  ell(ctx, cx - 8, cy - 26, 26, 18, '#d99a55');                 // hump
  ctx.beginPath(); ctx.moveTo(cx + 42, cy - 12);
  ctx.quadraticCurveTo(cx + 66, cy - 34, cx + 62, cy - 58);
  ctx.strokeStyle = '#d99a55'; ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.stroke();
  ell(ctx, cx + 66, cy - 62, 17, 11, '#d99a55', 0.35);          // head
  circ(ctx, cx + 60, cy - 66, 2.6, '#3a2a1a');
  tri(ctx, cx + 52, cy - 70, cx + 56, cy - 82, cx + 62, cy - 70, '#c9853f');
  line(ctx, cx - 34, cy + 16, cx - 40, cy + 34, '#c9853f', 11);
  line(ctx, cx + 30, cy + 16, cx + 38, cy + 34, '#c9853f', 11);
  const blanket = has(alt, 'blanket') ? '#3a86ff' : '#e8435f';
  rr(ctx, cx - 34, cy - 34, 52, 34, 7); ctx.fillStyle = blanket; ctx.fill();
  poly(ctx, [[cx - 8, cy - 30], [cx + 6, cy - 17], [cx - 8, cy - 4], [cx - 22, cy - 17]], '#ffd23a');
  for (let i = 0; i < 5; i++) line(ctx, cx - 30 + i * 12, cy, cx - 30 + i * 12, cy + 9, blanket, 3.4);
  ctx.beginPath(); ctx.moveTo(cx - 50, cy - 6);
  ctx.quadraticCurveTo(cx - 66, cy + 8, cx - 60, cy + 26);
  ctx.strokeStyle = '#c9853f'; ctx.lineWidth = 6; ctx.stroke();
  // rug, jars and a lantern (one jar missing = difference)
  poly(ctx, [[420, 416], [540, 404], [556, 434], [436, 440]], '#7a2c4a');
  poly(ctx, [[448, 418], [512, 410], [524, 430], [460, 436]], '#e8435f');
  poly(ctx, [[482, 414], [498, 424], [482, 434], [466, 424]], '#ffd23a');
  const jar = (x, y, s, c) => {
    ell(ctx, x, y, 13 * s, 17 * s, c);
    rr(ctx, x - 6 * s, y - 24 * s, 12 * s, 9 * s, 3); ctx.fillStyle = c; ctx.fill();
    ell(ctx, x - 4 * s, y - 4 * s, 4 * s, 8 * s, 'rgba(255,255,255,0.4)');
  };
  jar(452, 392, 1, '#b0503a');
  if (!has(alt, 'oasisJar')) jar(486, 396, 0.85, '#1f7a8c');
  jar(516, 390, 1.1, '#7a4fd0');
  lantern(ctx, 250, 392, 14, '#ffb43a');
  line(ctx, 250, 362, 250, 374, '#5d3a20', 3.4);
  // cactus with a flower (flower colour = difference)
  const cactus = (x, y, s) => {
    rr(ctx, x - 11 * s, y - 66 * s, 22 * s, 68 * s, 11 * s); ctx.fillStyle = '#2e9e6b'; ctx.fill();
    rr(ctx, x - 30 * s, y - 48 * s, 12 * s, 30 * s, 6 * s); ctx.fillStyle = '#2e9e6b'; ctx.fill();
    rr(ctx, x - 30 * s, y - 26 * s, 20 * s, 11 * s, 5 * s); ctx.fillStyle = '#2e9e6b'; ctx.fill();
    rr(ctx, x + 19 * s, y - 56 * s, 12 * s, 34 * s, 6 * s); ctx.fillStyle = '#2e9e6b'; ctx.fill();
    rr(ctx, x + 10 * s, y - 30 * s, 20 * s, 11 * s, 5 * s); ctx.fillStyle = '#2e9e6b'; ctx.fill();
  };
  cactus(196, 348, 0.9);
  flower(ctx, 196, 280, 10, has(alt, 'cactusFlower') ? '#3a86ff' : '#ff5d8f');
  cactus(528, 330, 0.62);
  // scattered stones and dry grass
  const rand2 = rng(73);
  for (let i = 0; i < 22; i++) {
    ell(ctx, rand2() * PW, 340 + rand2() * 92, 5 + rand2() * 9, 3 + rand2() * 3, 'rgba(160,100,50,0.5)');
  }
}

// ---------------------------------------------------------------- scene 6
function drawObservatory(ctx, alt) {
  skyGrad(ctx, PW, PH, [[0, '#141038'], [0.6, '#2c1c5e'], [1, '#4a2c6e']]);
  stars(ctx, 83, 130, PW, 300);
  circ(ctx, 66, 56, 22, '#ffeec2');
  circ(ctx, 56, 48, 19, '#1c1448');
  // fireworks (burst colour = difference)
  const firework = (x, y, r, color) => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35,
        x + Math.cos(a) * r, y + Math.sin(a) * r, color, 3.4);
      circ(ctx, x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08, 3.4, color);
    }
    circ(ctx, x, y, 5, '#ffffff');
  };
  firework(150, 92, 46, has(alt, 'firework') ? '#3ae8c9' : '#ff5d8f');
  firework(330, 64, 34, '#ffd23a');
  firework(486, 116, 40, '#7ab8ff');
  sparkle(ctx, 238, 130, 9, '#ffffff'); sparkle(ctx, 420, 44, 8, '#ffe98a');
  // observatory dome + telescope (telescope stripe = difference)
  rr(ctx, 196, 300, 168, 96, 8); ctx.fillStyle = '#5a4a8a'; ctx.fill();
  for (let y = 318; y < 392; y += 18) line(ctx, 196, y, 364, y, 'rgba(30,20,60,0.45)', 2.6);
  ctx.beginPath(); ctx.arc(280, 302, 88, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = '#8a7ac0'; ctx.fill();
  ctx.beginPath(); ctx.arc(280, 302, 88, Math.PI, 0);
  ctx.strokeStyle = 'rgba(40,28,80,0.6)'; ctx.lineWidth = 4; ctx.stroke();
  for (const dx of [-56, -28, 0, 28, 56]) {
    ctx.beginPath();
    ctx.moveTo(280 + dx, 302);
    ctx.quadraticCurveTo(280 + dx * 0.7, 236, 280, 214);
    ctx.strokeStyle = 'rgba(40,28,80,0.4)'; ctx.lineWidth = 3; ctx.stroke();
  }
  // open slit with the telescope poking out
  poly(ctx, [[262, 302], [298, 302], [292, 218], [268, 218]], '#1c1448');
  ctx.save();
  ctx.translate(280, 262); ctx.rotate(-0.62);
  rr(ctx, -13, -86, 26, 96, 9); ctx.fillStyle = '#e8b34a'; ctx.fill();
  rr(ctx, -13, -52, 26, 14, 4);
  ctx.fillStyle = has(alt, 'telescope') ? '#1fb6a6' : '#e8435f'; ctx.fill();
  rr(ctx, -16, -94, 32, 14, 5); ctx.fillStyle = '#8a5a1e'; ctx.fill();
  circ(ctx, 0, -87, 8, '#bfe8ff');
  ctx.restore();
  rr(ctx, 262, 340, 36, 56, 14); ctx.fillStyle = '#33235f'; ctx.fill();
  circ(ctx, 290, 370, 3.6, '#ffd23a');
  rr(ctx, 216, 330, 26, 26, 5); ctx.fillStyle = has(alt, 'domeWindow') ? '#33235f' : '#ffd98a'; ctx.fill();
  rr(ctx, 318, 330, 26, 26, 5); ctx.fillStyle = '#ffd98a'; ctx.fill();
  line(ctx, 229, 330, 229, 356, '#5a4a8a', 3); line(ctx, 331, 330, 331, 356, '#5a4a8a', 3);
  // garden: hedges, path, fountain (fountain jet height = difference)
  ctx.fillStyle = '#1e4a3a'; ctx.fillRect(0, 392, PW, 48);
  poly(ctx, [[252, 440], [308, 440], [292, 396], [268, 396]], '#c9b18a');
  for (const [x, r] of [[52, 40], [128, 30], [432, 30], [508, 40]]) {
    circ(ctx, x, 398, r, '#256f52');
    circ(ctx, x - r * 0.4, 386, r * 0.55, '#2e9e6b');
  }
  const rand = rng(89);
  for (let i = 0; i < 26; i++) {
    flower(ctx, rand() * PW, 404 + rand() * 30, 4.5,
      ['#ff8fab', '#ffd23a', '#b49ae8'][i % 3]);
  }
  ell(ctx, 128, 424, 52, 13, '#7ab8e8');
  ell(ctx, 128, 420, 52, 12, '#a8d4f2');
  rr(ctx, 122, 392, 12, 28, 4); ctx.fillStyle = '#8a9ab8'; ctx.fill();
  ell(ctx, 128, 392, 24, 7, '#a8d4f2');
  const jet = has(alt, 'fountain') ? 30 : 52;
  ctx.strokeStyle = 'rgba(190,230,255,0.9)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const dx of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(128, 388);
    ctx.quadraticCurveTo(128 + dx * 0.4, 388 - jet, 128 + dx, 414);
    ctx.stroke();
  }
  circ(ctx, 128, 388 - jet + 6, 4, '#dff2ff');
  // string lights across the garden
  lanternString(ctx, -8, 250, 196, 300, 20, 5, ['#e8435f', '#ffd23a', '#1fb6a6'], 9);
  lanternString(ctx, 364, 300, 568, 246, 20, 5, ['#ffd23a', '#ff8a3a', '#7a4fd0'], 9);
  // owl on a branch (eyes open vs shut = difference)
  ctx.beginPath(); ctx.moveTo(560, 330);
  ctx.quadraticCurveTo(492, 312, 452, 326);
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.stroke();
  ell(ctx, 492, 300, 22, 27, '#8a5a8c');
  ell(ctx, 492, 308, 14, 18, '#e8d8f2');
  circ(ctx, 483, 288, 9, '#ffffff'); circ(ctx, 501, 288, 9, '#ffffff');
  if (has(alt, 'owl')) {
    ctx.strokeStyle = '#33235f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(483, 286, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(501, 286, 5.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else {
    circ(ctx, 483, 288, 4, '#33235f'); circ(ctx, 501, 288, 4, '#33235f');
    circ(ctx, 484.5, 286.5, 1.4, '#ffffff'); circ(ctx, 502.5, 286.5, 1.4, '#ffffff');
  }
  tri(ctx, 487, 296, 497, 296, 492, 303, '#ffb43a');
  tri(ctx, 474, 276, 480, 262, 486, 274, '#8a5a8c');
  tri(ctx, 498, 274, 504, 262, 510, 276, '#8a5a8c');
  ell(ctx, 468, 302, 9, 18, '#7a4a7e', 0.35);
  ell(ctx, 516, 302, 9, 18, '#7a4a7e', -0.35);
  // balloons by the gate (one balloon missing = difference)
  const balloon = (x, y, c) => {
    ell(ctx, x, y, 17, 21, c);
    ell(ctx, x - 6, y - 7, 5, 9, 'rgba(255,255,255,0.45)');
    tri(ctx, x - 4, y + 20, x + 4, y + 20, x, y + 27, c);
    ctx.beginPath(); ctx.moveTo(x, y + 27);
    ctx.bezierCurveTo(x - 8, y + 48, x + 8, y + 62, x, y + 84);
    ctx.strokeStyle = 'rgba(230,220,255,0.7)'; ctx.lineWidth = 2; ctx.stroke();
  };
  balloon(74, 300, '#e8435f');
  balloon(112, 282, '#ffd23a');
  if (!has(alt, 'balloon')) balloon(42, 276, '#1fb6a6');
  // little astronomer cat with a scarf by the door
  ell(ctx, 352, 410, 20, 11, '#3a3a52');
  circ(ctx, 370, 400, 11, '#3a3a52');
  tri(ctx, 363, 393, 365, 382, 370, 391, '#3a3a52');
  tri(ctx, 372, 391, 378, 381, 380, 393, '#3a3a52');
  circ(ctx, 367, 399, 1.8, '#ffe98a'); circ(ctx, 374, 399, 1.8, '#ffe98a');
  rr(ctx, 360, 407, 20, 7, 3); ctx.fillStyle = has(alt, 'catScarf') ? '#ffd23a' : '#e8435f'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(334, 406);
  ctx.quadraticCurveTo(320, 396, 324, 382);
  ctx.strokeStyle = '#3a3a52'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
}

// ---------------------------------------------------------------- levels
// diffs: centre + radius in panel space, and the label shown when found.
export const LEVELS = [
  {
    id: 'night-market', name: 'The Night Market Twins', place: 'Lantern Lane',
    time: 150, draw: drawNightMarket,
    diffs: [
      { id: 'moon', x: 492, y: 58, r: 30, label: 'The moon turned crescent' },
      { id: 'heroLantern', x: 150, y: 108, r: 38, label: 'The big lantern changed colour' },
      { id: 'awning', x: 103, y: 209, r: 34, label: 'The fruit stall awning swapped' },
      { id: 'fish', x: 280, y: 240, r: 36, label: 'The fish sign flipped round' },
      { id: 'cat', x: 238, y: 338, r: 32, label: 'The market cat slipped away' },
      { id: 'jar', x: 510, y: 238, r: 26, label: 'An extra blue jar appeared' },
    ],
  },
  {
    id: 'harbor', name: 'Harbour at Dusk', place: 'Gullwater Bay',
    time: 165, draw: drawHarbor,
    diffs: [
      { id: 'gull', x: 356, y: 140, r: 24, label: 'A gull flew off' },
      { id: 'sunCloud', x: 150, y: 232, r: 42, label: 'A cloud crossed the sun' },
      { id: 'lighthouse', x: 498, y: 206, r: 34, label: 'The lighthouse stripes changed' },
      { id: 'sail', x: 169, y: 294, r: 28, label: 'The sail emblem changed' },
      { id: 'flag', x: 343, y: 259, r: 22, label: 'The pennant changed colour' },
      { id: 'buoy', x: 428, y: 372, r: 28, label: 'The buoy changed colour' },
      { id: 'barrel', x: 216, y: 384, r: 26, label: 'An extra barrel rolled in' },
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', place: 'Fernwick Gardens',
    time: 180, draw: drawGlasshouse,
    diffs: [
      { id: 'hangingBloom', x: 280, y: 66, r: 34, label: 'The hanging plant bloomed' },
      { id: 'butterfly', x: 196, y: 168, r: 32, label: 'The butterfly changed colour' },
      { id: 'sunflower', x: 500, y: 216, r: 44, label: 'The sunflower turned pink' },
      { id: 'leafHoles', x: 66, y: 268, r: 40, label: 'Holes appeared in the big leaf' },
      { id: 'potFlower', x: 262, y: 252, r: 28, label: 'A potted flower vanished' },
      { id: 'frog', x: 420, y: 392, r: 28, label: 'The frog hopped away' },
      { id: 'can', x: 468, y: 384, r: 34, label: 'The watering can changed colour' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Tea Terrace', place: 'Snowpeak Lodge',
    time: 195, draw: drawAlpineTea,
    diffs: [
      { id: 'summitFlag', x: 312, y: 36, r: 24, label: 'The summit flag is gone' },
      { id: 'pineStar', x: 70, y: 240, r: 26, label: 'The pine lost its star' },
      { id: 'teaWindow', x: 238, y: 292, r: 26, label: 'The round window lit up' },
      { id: 'scarf', x: 168, y: 378, r: 30, label: 'The snowman swapped scarves' },
      { id: 'cup', x: 326, y: 362, r: 24, label: 'A teacup went missing' },
      { id: 'sled', x: 430, y: 404, r: 36, label: 'The sled changed colour' },
      { id: 'houseLantern', x: 372, y: 272, r: 24, label: 'The lodge lantern changed' },
      { id: 'smokePuff', x: 292, y: 100, r: 22, label: 'A smoke puff drifted off' },
    ],
  },
  {
    id: 'oasis', name: 'Caravan Oasis', place: 'The Amber Dunes',
    time: 210, draw: drawOasis,
    diffs: [
      { id: 'sunRays', x: 448, y: 86, r: 52, label: 'The sun grew rays' },
      { id: 'desertBird', x: 130, y: 146, r: 24, label: 'A desert bird vanished' },
      { id: 'cactusFlower', x: 196, y: 280, r: 24, label: 'The cactus flower changed' },
      { id: 'coconuts', x: 99, y: 262, r: 30, label: 'Coconuts went missing' },
      { id: 'tentStripe', x: 398, y: 330, r: 44, label: 'The tent stripes changed' },
      { id: 'blanket', x: 314, y: 384, r: 38, label: 'The camel blanket changed' },
      { id: 'oasisJar', x: 486, y: 396, r: 26, label: 'A jar went missing' },
    ],
  },
  {
    id: 'observatory', name: 'Festival Observatory', place: 'Starfall Hill',
    time: 225, draw: drawObservatory,
    diffs: [
      { id: 'firework', x: 150, y: 92, r: 50, label: 'The firework changed colour' },
      { id: 'balloon', x: 42, y: 276, r: 30, label: 'A balloon floated away' },
      { id: 'telescope', x: 254, y: 225, r: 34, label: 'The telescope stripe changed' },
      { id: 'owl', x: 492, y: 292, r: 32, label: 'The owl fell asleep' },
      { id: 'fountain', x: 128, y: 372, r: 38, label: 'The fountain jet sank' },
      { id: 'domeWindow', x: 229, y: 343, r: 24, label: 'A dome window went dark' },
      { id: 'catScarf', x: 368, y: 404, r: 24, label: 'The cat swapped scarves' },
    ],
  },
];

export function drawScene(ctx, level, altered) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, PW, PH);
  ctx.clip();
  level.draw(ctx, altered ? new Set(level.diffs.map((d) => d.id)) : new Set());
  ctx.restore();
}
