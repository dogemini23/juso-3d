/* tex-core.js — canvas drawing helpers, ground / structure / sky textures */
import * as THREE from '../vendor/three.module.js';

export const FONT = `"Noto Sans JP","Noto Sans CJK JP","Hiragino Kaku Gothic ProN","Hiragino Sans","Yu Gothic","YuGothic","Meiryo","IPAGothic","Noto Sans CJK KR",sans-serif`;
export const SERIF = `"Noto Serif JP","Noto Serif CJK JP","Hiragino Mincho ProN","Yu Mincho","Georgia","IPAGothic",serif`;

/* ---------------------------------------------------------------- basics */

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h, c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = opts.aniso ?? 8;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.wrap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.needsUpdate = true;
  return t;
}

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, fill, stroke = null, lw = 0) {
  rr(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

/* text helper: faux-bold via stroke so IPAGothic in headless looks heavy too */
export function txt(ctx, s, x, y, size, color, o = {}) {
  const {
    weight = 800, font = FONT, align = 'center', base = 'middle',
    stroke = null, strokeW = size * 0.12, shadow = null, sx = 0.045, sy = 0.055,
    maxW = null, faux = null, alpha = 1,
  } = o;
  ctx.save();
  ctx.globalAlpha = alpha;
  let sz = size;
  ctx.font = `${weight} ${sz}px ${font}`;
  if (maxW) {
    const w = ctx.measureText(s).width;
    if (w > maxW) {
      sz = Math.max(4, sz * maxW / w);
      ctx.font = `${weight} ${sz}px ${font}`;
    }
  }
  ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
  const useFaux = faux === null ? weight >= 700 : faux;
  if (shadow) {
    ctx.fillStyle = shadow;
    ctx.fillText(s, x + sz * sx, y + sz * sy);
    if (useFaux) { ctx.strokeStyle = shadow; ctx.lineWidth = sz * 0.05; ctx.strokeText(s, x + sz * sx, y + sz * sy); }
  }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = strokeW; ctx.strokeText(s, x, y); }
  else if (useFaux) { ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.2, sz * 0.05); ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
  ctx.restore();
  return sz;
}

export function fitTxt(ctx, s, x, y, maxW, size, color, o = {}) {
  let sz = size;
  ctx.save();
  ctx.font = `${o.weight || 800} ${sz}px ${o.font || FONT}`;
  const w = ctx.measureText(s).width;
  ctx.restore();
  if (w > maxW) sz = Math.floor(sz * maxW / w);
  return txt(ctx, s, x, y, sz, color, o);
}

/* vertical Japanese text; yTop is the top of the first glyph cell */
export function vtxt(ctx, s, x, yTop, size, color, o = {}) {
  const arr = [...s];
  const gap = o.gap ?? 1.04;
  const pad = o.pad ?? 0;
  if (o.bg) {
    fillRR(ctx, x - size * 0.62 - pad, yTop - pad, size * 1.24 + pad * 2, arr.length * size * gap + pad * 2, o.radius ?? size * 0.1, o.bg, o.border, o.borderW ?? size * 0.05);
  }
  arr.forEach((ch, i) => {
    if (ch === ' ' || ch === '　') return;
    txt(ctx, ch, x, yTop + size * (0.5 + i * gap), size, color, { ...o, align: 'center', base: 'middle' });
  });
}

/* ---------------------------------------------------------------- patterns */

export function brick(ctx, x, y, w, h, bw, bh, c1, c2, mortar = '#2a2420', seed = 7, lineAlpha = 1) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.globalAlpha = lineAlpha;
  ctx.fillStyle = mortar; ctx.fillRect(x, y, w, h);
  let row = 0;
  for (let yy = y; yy < y + h; yy += bh, row++) {
    const off = (row % 2) * bw * 0.5;
    for (let xx = x - bw + off; xx < x + w; xx += bw) {
      const r = rng();
      ctx.fillStyle = r < 0.3 ? c2 : c1;
      if (r < 0.12) ctx.fillStyle = shade(c1, -10);
      if (r > 0.88) ctx.fillStyle = shade(c2, 10);
      ctx.fillRect(xx + 1.5, yy + 1.5, bw - 3, bh - 3);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      ctx.fillRect(xx + 1.5, yy + 1.5, bw - 3, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.fillRect(xx + 1.5, yy + bh - 4, bw - 3, 2.5);
    }
  }
  ctx.restore();
}

export function shade(hex, amt) {
  const c = new THREE.Color(hex);
  const h = {}; c.getHSL(h);
  c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + amt / 100)));
  return '#' + c.getHexString();
}

export function tileGrid(ctx, x, y, w, h, tw, th, base, grout, seed = 3, vary = 6, lineW = 2) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = grout; ctx.fillRect(x, y, w, h);
  for (let yy = y; yy < y + h; yy += th) {
    for (let xx = x; xx < x + w; xx += tw) {
      const d = (rng() - 0.5) * 2 * vary;
      ctx.fillStyle = shade(base, d);
      ctx.fillRect(xx + lineW / 2, yy + lineW / 2, tw - lineW, th - lineW);
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(xx + lineW / 2, yy + lineW / 2, tw - lineW, 1.5);
    }
  }
  ctx.restore();
}

export function speckle(ctx, x, y, w, h, n, seed = 11, colors = ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.07)'], min = 1, max = 3) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    const s = min + rng() * (max - min);
    ctx.fillRect(x + rng() * w, y + rng() * h, s, s);
  }
  ctx.restore();
}

/* diagonal gradient glass panel */
export function glass(ctx, x, y, w, h, o = {}) {
  const g = ctx.createLinearGradient(x, y, x + w * 0.85, y + h);
  g.addColorStop(0, o.c1 || '#dbe7ec');
  g.addColorStop(0.42, o.c2 || '#9db5c2');
  g.addColorStop(0.56, o.c3 || '#6d8795');
  g.addColorStop(0.58, o.c4 || '#b7c9d2');
  g.addColorStop(1, o.c5 || '#8ba3af');
  ctx.fillStyle = o.tint || g;
  ctx.fillRect(x, y, w, h);
  if (o.ref !== 0) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.globalAlpha = o.ref ?? 0.22;
    ctx.fillStyle = '#ffffff';
    const k = o.streak ?? 0.32;
    ctx.beginPath();
    ctx.moveTo(x + w * (0.08 + k * 0.2), y); ctx.lineTo(x + w * 0.28, y);
    ctx.lineTo(x + w * 0.72, y + h); ctx.lineTo(x + w * 0.5, y + h); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.46, y); ctx.lineTo(x + w * 0.54, y);
    ctx.lineTo(x + w * 0.98, y + h); ctx.lineTo(x + w * 0.88, y + h); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

/* warm convenience-store / restaurant interior seen through glass */
export function warmInterior(ctx, x, y, w, h, o = {}) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, o.top || '#ffe7b8');
  g.addColorStop(0.55, o.mid || '#f5c987');
  g.addColorStop(1, o.bot || '#c98f52');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const rng = makeRng(o.seed || 5);
  // ceiling light rows
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const rows = o.rows ?? 2;
  for (let r = 0; r < rows; r++) {
    const yy = y + h * (0.10 + r * 0.10);
    for (let xx = x + w * 0.05; xx < x + w * 0.95; xx += w * 0.18) ctx.fillRect(xx, yy, w * 0.11, Math.max(2, h * 0.022));
  }
  // shelves / display blocks
  const cols = o.cols ?? 5;
  for (let i = 0; i < cols; i++) {
    const sw = w / cols;
    const sx = x + i * sw + sw * 0.08;
    const sh = h * (0.30 + rng() * 0.18);
    ctx.fillStyle = o.shelf || `rgba(${120 + rng() * 60 | 0},${70 + rng() * 40 | 0},${40 + rng() * 30 | 0},0.55)`;
    ctx.fillRect(sx, y + h - sh - h * 0.08, sw * 0.84, sh);
    // colorful goods
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = `hsl(${(rng() * 360) | 0},${26 + rng() * 18 | 0}%,${46 + rng() * 18 | 0}%)`;
      ctx.fillRect(sx + sw * 0.05 + (k % 4) * sw * 0.2, y + h - sh - h * 0.08 + Math.floor(k / 4) * sh * 0.5, sw * 0.16, sh * 0.36);
    }
  }
}

/* striped transom glass (yellow / white / red like KFC & TSUTAYA) */
export function stripeTransom(ctx, x, y, w, h, cols = ['#f2c230', '#f5f2ea', '#d8422c', '#f5f2ea', '#e9b02a'], n = 9) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(x + i * sw, y, sw + 1, h);
  }
  // glass diagonal sheen
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(x + w * 0.1, y); ctx.lineTo(x + w * 0.22, y); ctx.lineTo(x + w * 0.12, y + h); ctx.lineTo(x, y + h); ctx.fill();
  // mullions
  ctx.globalAlpha = 1; ctx.fillStyle = '#e8e6e0';
  for (let i = 0; i <= n; i += 3) ctx.fillRect(x + i * sw - 2, y, 4, h);
  ctx.fillRect(x, y, w, 3); ctx.fillRect(x, y + h - 3, w, 3);
  ctx.restore();
}

export function shutter(ctx, x, y, w, h, base = '#8a8d92', seed = 4) {
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 1.5;
  for (let yy = y + 5; yy < y + h; yy += 7) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  speckle(ctx, x, y, w, h, 150, seed, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.05)']);
}

export function lanternRow(ctx, x, y, w, n, size, text = '', fg = '#b3201d', o = {}) {
  // row of round white paper lanterns (居酒屋 / 焼道楽 lanterns)
  for (let i = 0; i < n; i++) {
    const cx = x + (i + 0.5) * (w / n);
    const cy = y + size * 0.5;
    const r = size * 0.46;
    ctx.save();
    if (o.glow !== false) {
      const gg = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.9);
      gg.addColorStop(0, 'rgba(255,240,200,0.55)'); gg.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2); ctx.fill();
    }
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f5eee0'); g.addColorStop(1, '#cfc4ae');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,0.45)'; ctx.lineWidth = Math.max(1, size * 0.035);
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(cx, cy, r * (0.95 - Math.abs(k) * 0.02), 0, Math.PI * 2); ctx.stroke(); if (k === 2) break; }
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.98, 0, 0, Math.PI * 2); ctx.stroke();
    // top & bottom caps
    ctx.fillStyle = '#2a2320'; ctx.fillRect(cx - r * 0.36, cy - r * 1.08, r * 0.72, r * 0.16); ctx.fillRect(cx - r * 0.36, cy + r * 0.92, r * 0.72, r * 0.16);
    if (text) txt(ctx, text, cx, cy, size * 0.34, fg, { weight: 800, maxW: r * 1.7 });
    ctx.restore();
  }
}

/* ---------------------------------------------------------------- ground */

/* seamless pointy-top hex pavers; canvas 592x342, 6 cols x 4 rows, s = 57px */
export function texHexPavers(ctx, W, H) {
  const s = 57, w = Math.sqrt(3) * s; // 98.73
  const rowH = 1.5 * s; // 85.5
  const rng = makeRng(21);
  ctx.fillStyle = '#8d9095'; ctx.fillRect(0, 0, W, H);
  const cols = 6, rows = 4;
  for (let k = 0; k < rows; k++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + (k % 2 ? 0.5 : 0)) * w;
      const cy = k * rowH;
      const tone = 71 + Math.floor((rng() - 0.5) * 9);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const x = cx + ox * W, y = cy + oy * H;
        if (x < -s || x > W + s || y < -s || y > H + s) continue;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 180) * (60 * i + 30);
          const px = x + Math.cos(a) * (s - 1.6), py = y + Math.sin(a) * (s - 1.6);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const g = ctx.createLinearGradient(x - s, y - s, x + s, y + s);
        g.addColorStop(0, `hsl(210,4%,${tone + 5}%)`);
        g.addColorStop(1, `hsl(210,4%,${tone - 4}%)`);
        ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(50,52,58,0.55)'; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.35, s * 0.12, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  speckle(ctx, 0, 0, W, H, 2200, 31, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)', 'rgba(60,55,45,0.05)'], 1, 2.5);
  // subtle stains
  for (let i = 0; i < 14; i++) {
    const x = rng() * W, y = rng() * H, r = 20 + rng() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(30,30,35,0.07)'); g.addColorStop(1, 'rgba(30,30,35,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

/* seamless arcade floor tiles; canvas 512x512 = 3.4m x 3.4m, 8x8 tiles (0.425m) */
export function texArcadeTiles(ctx, W, H) {
  tileGrid(ctx, 0, 0, W, H, 64, 64, '#b3aea4', '#8b877f', 41, 5, 2.4);
  speckle(ctx, 0, 0, W, H, 1400, 42, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.05)'], 1, 2);
  // gentle polish reflections
  const rng = makeRng(43);
  for (let i = 0; i < 6; i++) {
    const x = rng() * W, y = rng() * H, r = 40 + rng() * 90;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function texAccentTile(ctx, W, H) {
  tileGrid(ctx, 0, 0, W, H, W, H, '#4d545e', '#2f343b', 45, 4, 3);
  speckle(ctx, 0, 0, W, H, 60, 46, ['rgba(255,255,255,0.08)', 'rgba(0,0,0,0.15)'], 1, 2);
}

export function texAsphalt(ctx, W, H) {
  ctx.fillStyle = '#55575b'; ctx.fillRect(0, 0, W, H);
  speckle(ctx, 0, 0, W, H, 9000, 51, ['rgba(20,20,22,0.35)', 'rgba(255,255,255,0.10)', 'rgba(90,90,95,0.4)', 'rgba(30,30,32,0.25)'], 1, 2.6);
  const rng = makeRng(52);
  // tar patch lines
  ctx.strokeStyle = 'rgba(25,25,28,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    let x = rng() * W, y = rng() * H; ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (rng() - 0.5) * 120; y += rng() * 80; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  // faded blotches
  for (let i = 0; i < 8; i++) {
    const x = rng() * W, y = rng() * H, r = 30 + rng() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(120,120,124,0.12)'); g.addColorStop(1, 'rgba(120,120,124,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

export function texGrating(ctx, W, H) {
  ctx.fillStyle = '#6f7276'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#3b3e42';
  for (let x = 4; x < W; x += 12) ctx.fillRect(x, 4, 6, H - 8);
  ctx.fillStyle = '#8b8e92'; ctx.fillRect(0, 0, W, 4); ctx.fillRect(0, H - 4, W, 4);
  speckle(ctx, 0, 0, W, H, 300, 61, ['rgba(0,0,0,0.2)', 'rgba(255,255,255,0.1)'], 1, 2);
}

/* ---------------------------------------------------------------- arch / sky */

/* 十三駅前通 maroon entrance facade. Canvas = 8.4m x 6.8m, bottom y = 0 (spring at 5.0m).
   Semicircular fan window (r = 3.42m) is cut out at bottom-centre. */
export function texEntranceFacade(ctx, W, H) {
  const ppm = W / 8.4;
  // maroon tile wall
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#7c2c26'); g.addColorStop(0.5, '#6c2521'); g.addColorStop(1, '#5a1d1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // subtle tile grid
  ctx.strokeStyle = 'rgba(30,10,8,0.35)'; ctx.lineWidth = 2;
  const tile = ppm * 0.36;
  for (let y = 0; y < H; y += tile) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let x = 0; x < W; x += tile) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  // panel highlight & stains
  speckle(ctx, 0, 0, W, H, 900, 71, ['rgba(0,0,0,0.10)', 'rgba(255,210,190,0.05)'], 1, 3);
  // outer border trim
  ctx.strokeStyle = '#4a1613'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, W - 14, H - 14);
  ctx.strokeStyle = 'rgba(255,200,180,0.12)'; ctx.lineWidth = 3; ctx.strokeRect(18, 18, W - 36, H - 36);
  // 3D block letters 十三駅前通
  const size = ppm * 1.20;
  const text = '十三駅前通';
  const cy = ppm * 1.00;
  ctx.save();
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const gap = size * 1.04;
  const startX = W / 2 - (text.length - 1) * gap / 2;
  [...text].forEach((ch, i) => {
    const x = startX + i * gap;
    ctx.fillStyle = 'rgba(20,6,5,0.75)';
    ctx.fillText(ch, x + size * 0.06, cy + size * 0.08);
    ctx.strokeStyle = 'rgba(20,6,5,0.85)'; ctx.lineWidth = size * 0.10; ctx.strokeText(ch, x + size * 0.06, cy + size * 0.08);
    ctx.strokeStyle = '#cfc6b6'; ctx.lineWidth = size * 0.085; ctx.lineJoin = 'round'; ctx.strokeText(ch, x, cy);
    ctx.fillStyle = '#f4efe2'; ctx.fillText(ch, x, cy);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = size * 0.03; ctx.strokeText(ch, x - 1, cy - 1.5);
  });
  ctx.restore();
  // small subtitle above the arch
  txt(ctx, 'JUSO EKIMAE DORI', W / 2, ppm * 1.86, ppm * 0.17, 'rgba(245,230,215,0.7)', { weight: 700, faux: false });
  // cut out semicircular fan window (centre bottom)
  const R = 3.42 * ppm;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(W / 2, H, R, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  // frame ring around cutout
  ctx.save();
  ctx.strokeStyle = '#f1ead9'; ctx.lineWidth = ppm * 0.10;
  ctx.beginPath(); ctx.arc(W / 2, H, R + ppm * 0.03, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

/* semicircular fan window texture for CircleGeometry(…, 0, π): square canvas, fan in top half */
export function texFanWindow(ctx, W, H) {
  const cx = W / 2, cy = H / 2, R = W / 2;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, R - 3, Math.PI, 0); ctx.closePath(); ctx.clip();
  // glass
  const g = ctx.createLinearGradient(0, 0, 0, cy);
  g.addColorStop(0, '#eef5f8'); g.addColorStop(0.6, '#c6d8e2'); g.addColorStop(1, '#9fb7c5');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, cy);
  // pane variants
  const rng = makeRng(81);
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.05 + rng() * 0.14})`;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, Math.PI + i * Math.PI / 16, Math.PI + (i + 1) * Math.PI / 16); ctx.closePath(); ctx.fill();
  }
  // spokes
  ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = W * 0.016; ctx.lineCap = 'round';
  const nSpokes = 9;
  for (let i = 1; i < nSpokes; i++) {
    const a = Math.PI + (i / nSpokes) * Math.PI;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 0.30, cy + Math.sin(a) * R * 0.30); ctx.lineTo(cx + Math.cos(a) * R * 0.95, cy + Math.sin(a) * R * 0.95); ctx.stroke();
  }
  // inner ring + outer ring
  ctx.lineWidth = W * 0.020;
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.30, Math.PI, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.95, Math.PI, 0); ctx.stroke();
  ctx.restore();
  // outer frame
  ctx.strokeStyle = '#efe9da'; ctx.lineWidth = W * 0.03;
  ctx.beginPath(); ctx.arc(cx, cy, R - 5, Math.PI, 0); ctx.stroke();
}

/* glass barrel-vault texture: u = across arc, v = along corridor. 1024x512 */
export function texVault(ctx, W, H) {
  // background: translucent sky-tinted glass panes
  ctx.fillStyle = '#cfdde6'; ctx.fillRect(0, 0, W, H);
  const rng = makeRng(91);
  const cols = 10; // longitudinal panes across arc
  const cw = W / cols;
  for (let i = 0; i < cols; i++) {
    const tint = 0.82 + rng() * 0.18;
    ctx.fillStyle = `rgba(255,255,255,${(1 - tint) * 0.6 + 0.05})`;
    ctx.fillRect(i * cw, 0, cw, H);
    // alternate slightly darker blue glass
    if (i % 2 === 0) { ctx.fillStyle = 'rgba(140,170,190,0.20)'; ctx.fillRect(i * cw, 0, cw, H); }
  }
  // soft sky glow band along the crown
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, 'rgba(90,110,125,0.35)'); g.addColorStop(0.28, 'rgba(255,255,255,0.10)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.35)'); g.addColorStop(0.72, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(90,110,125,0.35)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // longitudinal purlins
  ctx.fillStyle = '#8f8b80';
  for (let i = 0; i <= cols; i++) ctx.fillRect(i * cw - 2.5, 0, 5, H);
  // cross seams (between 3D ribs)
  ctx.fillStyle = 'rgba(105,100,90,0.55)';
  for (let yy = 0; yy < H; yy += 64) ctx.fillRect(0, yy, W, 2.5);
  // dirty streaks
  for (let i = 0; i < 40; i++) {
    const x = rng() * W, y = rng() * H, len = 30 + rng() * 120;
    ctx.fillStyle = 'rgba(70,66,58,0.10)';
    ctx.fillRect(x, y, 2 + rng() * 3, len);
  }
}

/* ---------------------------------------------------------------- sky */

export const SKY_CANVAS = { day: ['#3f7fca', '#8fc0e8', '#dce9f2', '#eef1f0', '#8d8f8c'], sunset: ['#2a2f6b', '#8a5f97', '#f08a5c', '#ffc27a', '#7a5644'], night: ['#04070f', '#0a1326', '#1b2a4a', '#2a3350', '#0c0e14'] };

export function paintSky(ctx, W, H, cols) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, cols[0]);
  g.addColorStop(0.26, cols[1]);
  g.addColorStop(0.42, cols[2]);
  g.addColorStop(0.495, cols[3]);
  g.addColorStop(0.52, cols[4]);
  g.addColorStop(1, cols[4]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* radial glow sprite */
export function texGlow(ctx, W, H) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

/* ---------------------------------------------------------------- generic architecture */

/* generic upper-floor facade with windows; draw(ctx,W,H,o) o = {wall, wall2, rows, cols, win, lit, seed, balcony} */
export function upperFloors(ctx, W, H, o = {}) {
  const rng = makeRng(o.seed || 101);
  const base = o.wall || '#cfc7b8';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, shade(base, 4)); g.addColorStop(1, shade(base, -6));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  speckle(ctx, 0, 0, W, H, 500, (o.seed || 101) + 3, ['rgba(0,0,0,0.05)', 'rgba(255,255,255,0.05)'], 1, 3);
  const rows = o.rows ?? 2, cols = o.cols ?? 3;
  const mx = W * 0.06, my = H * 0.10;
  const cw = (W - mx * 2) / cols, rh = (H - my * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = mx + c * cw + cw * 0.12, y = my + r * rh + rh * 0.16;
      const w = cw * 0.76, h = rh * 0.62;
      // frame
      ctx.fillStyle = o.frame || '#e8e4dc';
      ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
      // glass
      const lit = rng() < (o.litRate ?? 0.0);
      if (lit) {
        const wg = ctx.createLinearGradient(x, y, x, y + h);
        wg.addColorStop(0, '#fff2c4'); wg.addColorStop(1, '#e8b25c');
        ctx.fillStyle = wg; ctx.fillRect(x, y, w, h);
      } else {
        glass(ctx, x, y, w, h, { c1: '#9fb6c4', c2: '#6f8a9a', c3: '#46596a', c4: '#7f97a6', c5: '#5a7182', ref: 0.18 });
      }
      // mullion
      ctx.fillStyle = o.frame || '#e8e4dc';
      ctx.fillRect(x + w / 2 - 2.5, y, 5, h);
      ctx.fillRect(x, y + h * 0.52 - 2, w, 4);
      // sill
      ctx.fillStyle = 'rgba(0,0,0,0.20)'; ctx.fillRect(x - 8, y + h + 5, w + 16, 5);
      if (o.balcony) {
        ctx.fillStyle = 'rgba(40,40,45,0.65)';
        ctx.fillRect(x - cw * 0.08, y + h + 8, w + cw * 0.16, 4);
        for (let k = 0; k <= 8; k++) ctx.fillRect(x - cw * 0.08 + k * (w + cw * 0.16) / 8, y + h * 0.45, 2.5, h * 0.6);
      }
    }
  }
  // horizontal ledge lines
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let r = 1; r < rows; r++) ctx.fillRect(0, my + r * rh - 4, W, 4);
  if (o.edge) { ctx.fillStyle = o.edge; ctx.fillRect(0, 0, W, H * 0.05); }
}

/* high-rise tower texture + its lit-windows emissive map */
export function towerPair(seed = 201, cols = 12, rows = 26) {
  const rng = makeRng(seed);
  const W = 512, H = 1024;
  const draw = (emissive) => (ctx) => {
    if (emissive) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
    else {
      const g = ctx.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, '#7f8b99'); g.addColorStop(0.5, '#a9b4c0'); g.addColorStop(1, '#6d7885');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const cw = W / cols, ch = H / rows;
    for (let r = 0; r < rows; r++) {
      if (!emissive) {
        ctx.fillStyle = r % 3 === 0 ? '#cfd6dd' : '#7c8895';
        ctx.fillRect(0, r * ch + ch * 0.86, W, ch * 0.14);
      }
      for (let c = 0; c < cols; c++) {
        const lit = rng() < 0.22;
        const x = c * cw + cw * 0.14, y = r * ch + ch * 0.14, w = cw * 0.72, h = ch * 0.62;
        if (emissive) {
          if (lit) {
            ctx.fillStyle = rng() < 0.75 ? '#ffd98a' : '#bfe0ff';
            ctx.fillRect(x, y, w, h);
          }
        } else {
          ctx.fillStyle = '#3d4a58';
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = 'rgba(180,200,220,0.25)';
          ctx.fillRect(x, y, w, h * 0.35);
        }
      }
    }
  };
  return {
    map: canvasTex(W, H, draw(false), { aniso: 4 }),
    emissive: canvasTex(W, H, draw(true), { aniso: 4 }),
  };
}
