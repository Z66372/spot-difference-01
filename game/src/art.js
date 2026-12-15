// art.js — tiny deterministic drawing helpers every scene is built from.
// All scene art is original and drawn with canvas shapes; no image assets.

// Seeded RNG so the left and right panels render pixel-identical bases.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circ(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.stroke();
}

export function skyGrad(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function stars(ctx, seed, count, w, maxY, color = '#ffffff') {
  const rand = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w, y = rand() * maxY, r = 0.8 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circ(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}

export function sparkle(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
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

// A paper lantern: ribbed oval, caps, tassel. The game's namesake.
export function lantern(ctx, x, y, r, body, rib = 'rgba(90,20,20,0.35)') {
  glow(ctx, x, y, r * 2.1, 'rgba(255,190,90,0.35)');
  ell(ctx, x, y, r * 0.82, r, body);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = rib; ctx.lineWidth = 1.4;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(k) * r + 2, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ell(ctx, x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.4, 'rgba(255,255,255,0.35)');
  ctx.restore();
  rr(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2); ctx.fillStyle = '#7a3b12'; ctx.fill();
  rr(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2); ctx.fillStyle = '#7a3b12'; ctx.fill();
  line(ctx, x, y + r + 4, x, y + r + 14, '#e8a13a', 2.4);
  circ(ctx, x, y + r + 17, 3.4, '#e8a13a');
}

// A sagging string of small round lanterns between two points.
export function lanternString(ctx, x1, y1, x2, y2, sag, count, colors, r = 11) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(30,18,50,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    line(ctx, x, y, x, y + 7, 'rgba(30,18,50,0.8)', 1.6);
    lantern(ctx, x, y + 7 + r, r, colors[i % colors.length]);
  }
}

export function pineTree(ctx, x, y, s, green = '#1e6b4f', snow = null) {
  rr(ctx, x - 4 * s, y - 16 * s, 8 * s, 18 * s, 3 * s); ctx.fillStyle = '#6b4226'; ctx.fill();
  const tiers = [[46, 0], [36, 34], [25, 64]];
  for (const [w, dy] of tiers) {
    tri(ctx, x - w * s, y - dy * s, x + w * s, y - dy * s, x, y - (dy + 52) * s, green);
    if (snow) {
      tri(ctx, x - w * 0.55 * s, y - (dy + 24) * s, x + w * 0.55 * s, y - (dy + 24) * s, x, y - (dy + 52) * s, snow);
    }
  }
}

export function bird(ctx, x, y, s, color) {
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 8 * s, x + 12 * s, y);
  ctx.strokeStyle = color; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
  ctx.stroke();
}

export function flower(ctx, x, y, r, petal, center = '#ffd23a') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circ(ctx, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.62, petal);
  }
  circ(ctx, x, y, r * 0.5, center);
}

export function cloud(ctx, x, y, s, color) {
  ell(ctx, x, y, 34 * s, 15 * s, color);
  ell(ctx, x - 24 * s, y + 4 * s, 24 * s, 11 * s, color);
  ell(ctx, x + 26 * s, y + 4 * s, 26 * s, 12 * s, color);
  ell(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, color);
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.strokeStyle = 'rgba(40,26,60,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 0.82) / n;
    const pt = (t) => [
      (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2,
      (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2,
    ];
    const [ax, ay] = pt(t0), [bx, by] = pt(t1);
    tri(ctx, ax, ay, bx, by, (ax + bx) / 2, Math.max(ay, by) + 20, colors[i % colors.length]);
  }
}
