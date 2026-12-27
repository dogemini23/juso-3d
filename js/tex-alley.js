/* tex-alley.js — 淀川区第1557号線 alley buildings, vehicles */
import * as THREE from '../vendor/three.module.js';
import {
  FONT, SERIF, makeRng, rr, fillRR, txt, fitTxt, vtxt, brick, shade, tileGrid, speckle,
  glass, warmInterior, shutter, lanternRow, upperFloors, canvasTex,
} from './tex-core.js';

function edgeShade(ctx, W, H, a = 0.2) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.07, 'rgba(0,0,0,0)');
  g.addColorStop(0.95, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createLinearGradient(0, 0, W * 0.12, 0);
  g2.addColorStop(0, `rgba(0,0,0,${a * 0.7})`); g2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W * 0.12, H);
}

function poster(ctx, x, y, w, h, o = {}) {
  fillRR(ctx, x, y, w, h, 3, o.bg || '#fff8e8', o.border || 'rgba(0,0,0,0.2)', 1.5);
  if (o.title) txt(ctx, o.title, x + w / 2, y + h * 0.24, h * 0.24, o.color || '#c62020', { maxW: w * 0.86 });
  if (o.big) txt(ctx, o.big, x + w / 2, y + h * 0.62, h * 0.38, o.bigColor || '#e52020', { maxW: w * 0.88, stroke: '#ffffff', strokeW: h * 0.05 });
}

/* ---------------------------------------------------------------- maruhachi 焼道楽 丸八 */

export function texMaruhachi(ctx, W, H) {
  const split = H * 0.50;
  upperFloors(ctx, W, split, { wall: '#6b5444', rows: 2, cols: 3, seed: 701, litRate: 0.15, frame: '#d9d2c2' });
  // ground facade: dark wood
  ctx.fillStyle = '#33261d'; ctx.fillRect(0, split, W, H - split);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = split; y < H; y += 16) ctx.fillRect(0, y, W, 3);
  // white lantern row (noren)
  lanternRow(ctx, W * 0.05, split + (H - split) * 0.06, W * 0.62, 9, (H - split) * 0.21, '焼道楽', '#b3201d');
  // warm open shop window under lanterns
  const wy = split + (H - split) * 0.34;
  warmInterior(ctx, W * 0.07, wy, W * 0.56, (H - split) * 0.50, { top: '#ffe6b0', mid: '#edb266', bot: '#8f5a2e', cols: 4, seed: 702 });
  ctx.strokeStyle = '#1f1610'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.07, wy, W * 0.56, (H - split) * 0.50);
  ctx.lineWidth = 5; for (let c = 1; c < 3; c++) { ctx.beginPath(); ctx.moveTo(W * (0.07 + c * 0.187), wy); ctx.lineTo(W * (0.07 + c * 0.187), wy + (H - split) * 0.50); ctx.stroke(); }
  // right: vertical orange sign 焼道楽 丸八 painted
  fillRR(ctx, W * 0.66, split + (H - split) * 0.04, W * 0.16, (H - split) * 0.86, 4, '#d58a2b', '#3a2a1a', 6);
  vtxt(ctx, '焼道楽丸八', W * 0.74, split + (H - split) * 0.07, W * 0.095, '#3a2414', { weight: 900 });
  // right door + white banner
  ctx.fillStyle = '#211812'; ctx.fillRect(W * 0.84, split + (H - split) * 0.10, W * 0.13, (H - split) * 0.84);
  fillRR(ctx, W * 0.86, split + (H - split) * 0.16, W * 0.09, (H - split) * 0.50, 3, '#f7f3e8');
  vtxt(ctx, 'もつ鍋', W * 0.905, split + (H - split) * 0.19, W * 0.06, '#b3201d');
  // base
  ctx.fillStyle = '#1d1611'; ctx.fillRect(0, H * 0.955, W, H * 0.045);
  // 2F band sign strip
  ctx.fillStyle = '#4a3528'; ctx.fillRect(0, split - H * 0.035, W, H * 0.035);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(0, split - H * 0.035, W, 3);
  edgeShade(ctx, W, H, 0.22);
}

/* ---------------------------------------------------------------- tenba 天羽医院 */

export function texTenba(ctx, W, H) {
  const split = H * 0.64;
  upperFloors(ctx, W, split, { wall: '#d9d3c5', rows: 3, cols: 3, seed: 711, litRate: 0.2, balcony: false, frame: '#f2eee4' });
  // ground floor: beige tile
  tileGrid(ctx, 0, split, W, H - split, 56, 36, '#d2ccbe', '#aaa394', 712, 3, 2);
  // green cross sign board
  const gx = W * 0.07, gy = split + (H - split) * 0.10, gs = (H - split) * 0.22;
  fillRR(ctx, gx, gy, gs * 1.5, gs, 6, '#f7f5ee', '#1e8a4b', 5);
  ctx.fillStyle = '#1e8a4b';
  ctx.fillRect(gx + gs * 0.60, gy + gs * 0.14, gs * 0.30, gs * 0.72);
  ctx.fillRect(gx + gs * 0.39, gy + gs * 0.35, gs * 0.72, gs * 0.30);
  // name plate
  fillRR(ctx, W * 0.25, split + (H - split) * 0.07, W * 0.44, (H - split) * 0.18, 4, '#fffdf6', '#3a4a6a', 5);
  txt(ctx, '天羽医院', W * 0.47, split + (H - split) * 0.16, (H - split) * 0.13, '#1f3d78', { maxW: W * 0.40 });
  // glass entrance
  const ey = split + (H - split) * 0.34;
  ctx.fillStyle = '#e8e4da'; ctx.fillRect(W * 0.08, ey, W * 0.56, (H - split) * 0.60);
  glass(ctx, W * 0.10, ey + (H - split) * 0.04, W * 0.52, (H - split) * 0.54, { c1: '#d7e4ea', c2: '#93acbb', c3: '#5f7889', c4: '#a8bfcb', c5: '#7d98a8', ref: 0.2 });
  ctx.strokeStyle = '#9aa1a6'; ctx.lineWidth = 8; ctx.strokeRect(W * 0.10, ey + (H - split) * 0.04, W * 0.52, (H - split) * 0.54);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W * 0.36, ey + (H - split) * 0.04); ctx.lineTo(W * 0.36, ey + (H - split) * 0.58); ctx.stroke();
  // small white plate & bulletin
  fillRR(ctx, W * 0.68, split + (H - split) * 0.20, W * 0.27, (H - split) * 0.30, 4, '#f8f5ec', '#8a8a8a', 4);
  txt(ctx, '診療時間', W * 0.815, split + (H - split) * 0.28, (H - split) * 0.06, '#1f3d78', { maxW: W * 0.24 });
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(50,50,55,0.7)'; ctx.fillRect(W * 0.70, split + (H - split) * (0.34 + i * 0.035), W * 0.23, (H - split) * 0.012);
  }
  // posters
  poster(ctx, W * 0.70, split + (H - split) * 0.56, W * 0.12, (H - split) * 0.28, { bg: '#f7d22c', title: '健康診断', big: '受付中', color: '#1f3d78' });
  poster(ctx, W * 0.84, split + (H - split) * 0.56, W * 0.12, (H - split) * 0.28, { bg: '#e9f2fb', title: '予防接種', color: '#1e8a4b', big: '実施', bigColor: '#1e8a4b' });
  ctx.fillStyle = '#4c4a45'; ctx.fillRect(0, H * 0.955, W, H * 0.045);
  edgeShade(ctx, W, H, 0.2);
}

/* ---------------------------------------------------------------- Metro Grazie */

export function texMetroGrazie(ctx, W, H) {
  ctx.fillStyle = '#17191d'; ctx.fillRect(0, 0, W, H);
  // horizontal metal siding on the left strip
  for (let y = 0; y < H * 0.66; y += 9) { ctx.fillStyle = y % 18 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.35)'; ctx.fillRect(0, y, W * 0.06, 4); }
  // giant MG monogram x2
  const cxm = W * 0.50;
  const drawMG = (cy, sz) => {
    ctx.save();
    ctx.font = `900 ${sz}px ${FONT}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9dcdf';
    ctx.strokeStyle = '#d9dcdf'; ctx.lineWidth = sz * 0.045; ctx.lineJoin = 'round';
    // stylised tall blocky MG
    const s = sz * 0.50;
    // M
    const mx = cxm - s * 0.98;
    ctx.beginPath();
    ctx.moveTo(mx, cy + s); ctx.lineTo(mx, cy - s); ctx.lineTo(mx + s * 0.5, cy); ctx.lineTo(mx + s, cy - s); ctx.lineTo(mx + s, cy + s);
    ctx.lineTo(mx + s * 0.74, cy + s); ctx.lineTo(mx + s * 0.74, cy - s * 0.2); ctx.lineTo(mx + s * 0.5, cy + s * 0.28); ctx.lineTo(mx + s * 0.26, cy - s * 0.2); ctx.lineTo(mx + s * 0.26, cy + s);
    ctx.closePath(); ctx.fill();
    // G
    const gx2 = cxm + s * 0.10;
    ctx.lineWidth = s * 0.30; ctx.strokeStyle = '#d9dcdf'; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(gx2 + s * 0.5, cy, s * 0.72, -Math.PI * 0.32, Math.PI * 0.82); ctx.stroke();
    ctx.fillStyle = '#d9dcdf'; ctx.fillRect(gx2 + s * 0.52, cy - s * 0.08, s * 0.62, s * 0.28); ctx.fillRect(gx2 + s * 0.90, cy - s * 0.08, s * 0.24, s * 0.80);
    ctx.restore();
  };
  drawMG(H * 0.185, H * 0.28);
  // Metro Grazie between
  txt(ctx, 'Metro Grazie', W * 0.50, H * 0.345, H * 0.060, '#e4e6e8', { font: `700 ${H * 0.060}px ${SERIF}`, faux: true, weight: 700, stroke: '#17191d', strokeW: 4 });
  drawMG(H * 0.520, H * 0.28);
  // glossy reflections over the black wall
  const rg = ctx.createLinearGradient(0, 0, W, H * 0.66);
  rg.addColorStop(0, 'rgba(255,255,255,0.07)'); rg.addColorStop(0.35, 'rgba(255,255,255,0.0)'); rg.addColorStop(0.6, 'rgba(255,255,255,0.05)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H * 0.66);
  // marquee poster strip
  const my = H * 0.665, mh = H * 0.105;
  ctx.fillStyle = '#0c0d10'; ctx.fillRect(0, my - 6, W, mh + 12);
  const pg = ctx.createLinearGradient(0, my, W, my);
  pg.addColorStop(0, '#ff9ac9'); pg.addColorStop(0.18, '#7a6bff'); pg.addColorStop(0.36, '#ff6fae');
  pg.addColorStop(0.52, '#ffd54a'); pg.addColorStop(0.68, '#ff5aa0'); pg.addColorStop(0.84, '#6f7bff'); pg.addColorStop(1, '#ff8fc4');
  ctx.fillStyle = pg; ctx.fillRect(W * 0.02, my, W * 0.96, mh);
  // anime-ish silhouettes (abstract faces: hair arcs + eyes)
  const cols = ['#ffe0ef', '#d9dcff', '#ffe9b8', '#ffd0e4', '#c6ccff', '#ffe4c4', '#ffd3e6', '#d2d6ff'];
  for (let i = 0; i < 8; i++) {
    const cx = W * (0.085 + i * 0.118), cy = my + mh * 0.56;
    ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(cx, cy - mh * 0.02, mh * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ['#5a3b8a', '#3b4a9a', '#b23a6a', '#3a6a5a', '#c26a3a', '#8a3a5a', '#3a5a8a', '#7a3a8a'][i];
    ctx.beginPath(); ctx.arc(cx, cy - mh * 0.22, mh * 0.32, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.fillStyle = '#2c2434';
    ctx.beginPath(); ctx.ellipse(cx - mh * 0.11, cy, mh * 0.055, mh * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + mh * 0.11, cy, mh * 0.055, mh * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  }
  // marquee text
  txt(ctx, '最新スマスロ2', W * 0.46, my + mh * 0.50, mh * 0.54, '#ffe11f', { maxW: W * 0.50, stroke: '#c2185b', strokeW: mh * 0.10, shadow: 'rgba(40,5,30,0.7)' });
  txt(ctx, '大人気スマスロ', W * 0.46, my + mh * 0.86, mh * 0.20, '#ffffff', { maxW: W * 0.40 });
  // bottom ground floor: black entrance + red floral panels
  const gy = H * 0.785;
  ctx.fillStyle = '#101114'; ctx.fillRect(0, gy, W, H - gy);
  ctx.fillStyle = '#1b1d22'; ctx.fillRect(0, gy, W, H * 0.035);
  // red floral side panels
  for (const px of [W * 0.015, W * 0.84]) {
    fillRR(ctx, px, gy + H * 0.05, W * 0.13, H * 0.15, 0, '#8a1b36');
    const rng = makeRng(721 + px);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = ['#d94a6a', '#b3204a', '#f08aa4', '#6a1030'][i % 4];
      ctx.beginPath(); ctx.arc(px + rng() * W * 0.13, gy + H * 0.05 + rng() * H * 0.15, 5 + rng() * 9, 0, Math.PI * 2); ctx.fill();
    }
  }
  // entrance glass (dark, subtle reflection)
  ctx.fillStyle = '#1d2126'; ctx.fillRect(W * 0.17, gy + H * 0.05, W * 0.64, H * 0.155);
  glass(ctx, W * 0.18, gy + H * 0.06, W * 0.62, H * 0.135, { c1: '#3f4a55', c2: '#232b34', c3: '#0e1216', c4: '#2f3a44', c5: '#171d24', ref: 0.10 });
  ctx.strokeStyle = '#2f343a'; ctx.lineWidth = 8;
  for (let c = 0; c <= 4; c++) { ctx.beginPath(); ctx.moveTo(W * (0.18 + c * 0.155), gy + H * 0.06); ctx.lineTo(W * (0.18 + c * 0.155), gy + H * 0.195); ctx.stroke(); }
  ctx.strokeRect(W * 0.17, gy + H * 0.05, W * 0.64, H * 0.155);
  // small Metro Grazie on right
  txt(ctx, 'Metro Grazie', W * 0.91, gy + H * 0.12, H * 0.030, '#e4e6e8', { font: `700 ${H * 0.030}px ${SERIF}`, weight: 700, maxW: W * 0.13 });
  ctx.fillStyle = '#0a0b0d'; ctx.fillRect(0, H * 0.972, W, H * 0.028);
  edgeShade(ctx, W, H, 0.2);
}

/* ---------------------------------------------------------------- Gyu-Kaku 焼肉牛角 (+ まえで red awning) */

export function texGyukaku(ctx, W, H) {
  // ---- upper: red brick building with balconies
  const brickH = H * 0.40;
  brick(ctx, 0, 0, W, brickH, 42, 17, '#a3453f', '#8f3934', '#5c2725', 731);
  // balconies: dark horizontal openings with railings
  for (let r = 0; r < 2; r++) {
    const by = H * (0.04 + r * 0.185), bh = H * 0.12;
    ctx.fillStyle = '#2a2420'; ctx.fillRect(W * 0.05, by, W * 0.90, bh);
    // railing
    ctx.fillStyle = '#4a4440'; ctx.fillRect(W * 0.05, by + bh * 0.62, W * 0.90, bh * 0.07);
    for (let k = 0; k < 18; k++) ctx.fillRect(W * (0.05 + k * 0.05), by + bh * 0.28, 3, bh * 0.36);
    // windows inside
    ctx.fillStyle = '#3c4248'; ctx.fillRect(W * 0.09, by + bh * 0.12, W * 0.34, bh * 0.48); ctx.fillRect(W * 0.55, by + bh * 0.12, W * 0.34, bh * 0.48);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(W * 0.09, by + bh * 0.12, W * 0.34, bh * 0.16);
    // AC unit
    ctx.fillStyle = '#d9d6ce'; ctx.fillRect(W * 0.44, by + bh * 0.70, W * 0.09, bh * 0.34);
    ctx.fillStyle = '#8a8a8a'; ctx.beginPath(); ctx.arc(W * 0.485, by + bh * 0.87, bh * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  // ---- middle: black facade with Gyu-Kaku logo
  const midY = brickH, midH = H * 0.30;
  ctx.fillStyle = '#1b1c1f'; ctx.fillRect(0, midY, W, midH);
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let y = midY; y < midY + midH; y += 10) ctx.fillRect(0, y, W, 2);
  // white square emblem
  const ex = W * 0.09, ey = midY + midH * 0.26, es = midH * 0.46;
  fillRR(ctx, ex, ey, es, es, 8, '#f4f1e8', '#1b1c1f', 5);
  ctx.fillStyle = '#1b1c1f'; ctx.fillRect(ex + es * 0.20, ey + es * 0.16, es * 0.60, es * 0.14);
  ctx.fillRect(ex + es * 0.20, ey + es * 0.44, es * 0.60, es * 0.14);
  ctx.fillRect(ex + es * 0.42, ey + es * 0.10, es * 0.16, es * 0.80);
  ctx.fillRect(ex + es * 0.20, ey + es * 0.12, es * 0.14, es * 0.42); ctx.fillRect(ex + es * 0.66, ey + es * 0.12, es * 0.14, es * 0.42);
  // Gyu-Kaku script
  txt(ctx, 'Gyu-Kaku', W * 0.60, midY + midH * 0.40, midH * 0.34, '#f6f3ea', { maxW: W * 0.60, font: `italic 800 ${midH * 0.34}px ${SANS_SCRIPT}`, weight: 800, stroke: '#1b1c1f', strokeW: 4, shadow: 'rgba(0,0,0,0.5)' });
  // red/black wave band at bottom of mid
  const wy = midY + midH * 0.70, wh = midH * 0.30;
  ctx.fillStyle = '#a3221c'; ctx.fillRect(0, wy, W, wh);
  ctx.save(); ctx.beginPath(); ctx.rect(0, wy, W, wh); ctx.clip();
  ctx.strokeStyle = '#f1e6d8'; ctx.lineWidth = 4;
  const rr2 = wh * 0.36;
  for (let row = 0; row < 2; row++) for (let i = -1; i < 12; i++) {
    const cx = i * rr2 * 2 + (row % 2) * rr2, cy = wy + wh * (0.95 - row * 0.55);
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, rr2 * (1 - k * 0.28), Math.PI, 0); ctx.stroke(); }
  }
  ctx.restore();
  // vertical まえで brush-sign panel at right edge
  fillRR(ctx, W * 0.855, midY + midH * 0.06, W * 0.125, midH * 0.86, 4, '#18110f', '#f1e6d8', 5);
  vtxt(ctx, 'まえで', W * 0.9175, midY + midH * 0.10, W * 0.095, '#f7f1e2', { weight: 900 });
  // ---- ground: red awning + dark storefront
  const gy = midY + midH;
  const gh = H - gy;
  // red awning
  ctx.fillStyle = '#c0302a'; ctx.fillRect(0, gy, W, gh * 0.14);
  ctx.fillStyle = '#8f1e1a'; ctx.fillRect(0, gy + gh * 0.14, W, gh * 0.03);
  // awning stripes
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let x = 0; x < W; x += 44) ctx.fillRect(x, gy, 16, gh * 0.14);
  txt(ctx, '焼肉 まえで ・ 牛角', W * 0.5, gy + gh * 0.07, gh * 0.075, '#fff3e2', { maxW: W * 0.6 });
  // storefront dark glass with warm glow
  warmInterior(ctx, W * 0.04, gy + gh * 0.20, W * 0.58, gh * 0.62, { top: '#ffdf9e', mid: '#e59a4e', bot: '#7a4520', cols: 4, seed: 732 });
  ctx.strokeStyle = '#15100d'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.04, gy + gh * 0.20, W * 0.58, gh * 0.62);
  ctx.lineWidth = 5; for (let c = 1; c < 3; c++) { ctx.beginPath(); ctx.moveTo(W * (0.04 + c * 0.193), gy + gh * 0.20); ctx.lineTo(W * (0.04 + c * 0.193), gy + gh * 0.82); ctx.stroke(); }
  // standing まえで poster
  fillRR(ctx, W * 0.66, gy + gh * 0.30, W * 0.17, gh * 0.62, 4, '#c0302a', '#f7f1e2', 6);
  vtxt(ctx, 'まえで', W * 0.745, gy + gh * 0.33, W * 0.095, '#fff7ea', { weight: 900 });
  poster(ctx, W * 0.85, gy + gh * 0.30, W * 0.115, gh * 0.30, { bg: '#fff4d8', title: '焼肉', big: '90分', color: '#b3201d', sub: '食べ放題' });
  poster(ctx, W * 0.85, gy + gh * 0.62, W * 0.115, gh * 0.30, { bg: '#16110f', title: '牛角', big: '宴会', color: '#f7c944', bigColor: '#f7c944' });
  ctx.fillStyle = '#100d0b'; ctx.fillRect(0, H * 0.965, W, H * 0.035);
  edgeShade(ctx, W, H, 0.22);
}

/* italic script stack for Gyu-Kaku */
const SANS_SCRIPT = `"Segoe Script","Brush Script MT","Noto Serif JP","Noto Serif CJK JP","Georgia",${SERIF}`;

/* ---------------------------------------------------------------- PADIO + 森山鍼灸整骨院 building */

export function texPadio(ctx, W, H) {
  // beige 3 story wall
  const wallH = H * 0.72;
  const g = ctx.createLinearGradient(0, 0, 0, wallH);
  g.addColorStop(0, '#d8cdb8'); g.addColorStop(1, '#c4b8a2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, wallH);
  speckle(ctx, 0, 0, W, wallH, 500, 741, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.05)'], 1, 3);
  // 2F/3F big windows
  for (let r = 0; r < 2; r++) {
    const y = H * (0.08 + r * 0.25), h = H * 0.17;
    ctx.fillStyle = '#8a8272'; ctx.fillRect(W * 0.07, y - 6, W * 0.56, h + 12);
    glass(ctx, W * 0.07, y, W * 0.56, h, { c1: '#cfdfe8', c2: '#8fa8b8', c3: '#5d7688', c4: '#a5bcc9', c5: '#7e98a8', ref: 0.2 });
    ctx.strokeStyle = '#e9e4d8'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(W * 0.07 + W * 0.187, y); ctx.lineTo(W * 0.07 + W * 0.187, y + h);
    ctx.moveTo(W * 0.07 + W * 0.373, y); ctx.lineTo(W * 0.07 + W * 0.373, y + h); ctx.stroke();
    ctx.strokeRect(W * 0.07, y, W * 0.56, h);
    // AC unit + pipes
    ctx.fillStyle = '#e9e6de'; ctx.fillRect(W * 0.66, y + h * 0.55, W * 0.14, h * 0.42);
    ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.arc(W * 0.73, y + h * 0.76, h * 0.14, 0, Math.PI * 2); ctx.fill();
  }
  // PADIO sign (yellow/white) top right
  const px = W * 0.63, py = H * 0.05, pw = W * 0.34, ph = H * 0.20;
  fillRR(ctx, px, py, pw, ph, 5, '#f5f1e4', '#6a655c', 5);
  ctx.fillStyle = '#f2d21e'; ctx.fillRect(px + 5, py + 5, pw - 10, ph * 0.52);
  txt(ctx, 'ピューティーサロン', px + pw * 0.5, py + ph * 0.16, ph * 0.15, '#2a3540', { maxW: pw * 0.9 });
  txt(ctx, 'PADIO', px + pw * 0.5, py + ph * 0.42, ph * 0.30, '#1b2733', { maxW: pw * 0.86, weight: 900, font: `900 ${ph * 0.3}px ${SERIF}` });
  txt(ctx, 'TEL 06-6304-8415', px + pw * 0.5, py + ph * 0.76, ph * 0.13, '#2a3540', { maxW: pw * 0.9 });
  // vertical white 森山鍼灸整骨院 sign (right edge, from 1F up)
  const sx = W * 0.745, sy = H * 0.30, sw = W * 0.215, sh = H * 0.52;
  fillRR(ctx, sx, sy, sw, sh, 6, '#f7f6f1', '#2a6a4a', 6);
  // green cross
  ctx.fillStyle = '#249a5c'; const cs = sw * 0.40, cx2 = sx + sw * 0.5, cy2 = sy + sh * 0.074;
  ctx.fillRect(cx2 - cs * 0.26, cy2 - cs * 0.5, cs * 0.52, cs); ctx.fillRect(cx2 - cs * 0.5, cy2 - cs * 0.26, cs, cs * 0.52);
  vtxt(ctx, '森山鍼灸整骨院', cx2, sy + sh * 0.145, sw * 0.60, '#1f5fa8', { weight: 800, gap: 1.0 });
  // phone small
  vtxt(ctx, 'TEL 06-6304-3801', sx + sw * 0.14, sy + sh * 0.16, sw * 0.095, '#333', { weight: 600, faux: false });
  // ground floor: brown tile entrance
  const gy = H * 0.72, gh = H * 0.28;
  tileGrid(ctx, 0, gy, W, gh, 54, 34, '#7a5a44', '#55392a', 742, 4, 2);
  // arch entrance
  ctx.save();
  ctx.beginPath(); ctx.moveTo(W * 0.10, H); ctx.lineTo(W * 0.10, gy + gh * 0.36); ctx.arc(W * 0.30, gy + gh * 0.36, W * 0.20, Math.PI, 0); ctx.lineTo(W * 0.50, H); ctx.closePath();
  ctx.fillStyle = '#4b3527'; ctx.fill();
  ctx.clip();
  glass(ctx, W * 0.14, gy + gh * 0.20, W * 0.32, gh * 0.80, { c1: '#6a7884', c2: '#3e4b57', c3: '#1f2830', c4: '#4c5a66', c5: '#2a343d', ref: 0.15 });
  ctx.restore();
  // entrance sign
  fillRR(ctx, W * 0.56, gy + gh * 0.16, W * 0.16, gh * 0.36, 3, '#ffffff', '#1f5fa8', 4);
  txt(ctx, '森山鍼灸', W * 0.64, gy + gh * 0.27, gh * 0.10, '#1f5fa8', { maxW: W * 0.145 });
  txt(ctx, '整骨院', W * 0.64, gy + gh * 0.40, gh * 0.10, '#1f5fa8', { maxW: W * 0.145 });
  // blue small banner
  fillRR(ctx, W * 0.045, gy + gh * 0.30, W * 0.045, gh * 0.55, 3, '#2a7ab8');
  vtxt(ctx, '整骨', W * 0.0675, gy + gh * 0.34, W * 0.036, '#ffffff');
  ctx.fillStyle = '#3a2a1f'; ctx.fillRect(0, H * 0.977, W, H * 0.023);
  edgeShade(ctx, W, H, 0.2);
}

/* ---------------------------------------------------------------- generic alley filler building factory */

export function texAlleyBuilding(cfg) {
  const {
    seed = 800, wall = '#d2cec4', rows = 3, cols = 3, litRate = 0.2, balcony = false,
    wall2 = null, sign = null, ground = 'glass', awning = null, signSide = 'band',
  } = cfg;
  return (ctx, W, H) => {
    const split = H * 0.60;
    if (wall2) {
      // two-tone upper: top part wall2
      upperFloors(ctx, W, split * 0.55, { wall: wall2, rows: Math.max(1, rows - 2), cols, seed: seed + 1, litRate, balcony, frame: '#e6e2d8' });
      upperFloors(ctx, W, split * 0.45, { wall, rows: 2, cols, seed, litRate, balcony, frame: '#e6e2d8' });
      ctx.save(); ctx.translate(0, split * 0.55);
      // overlay section for lower upper part → simpler: draw directly
      ctx.restore();
    } else {
      upperFloors(ctx, W, split, { wall, rows, cols, seed, litRate, balcony, frame: '#e6e2d8' });
    }
    // ledge
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, split - H * 0.012, W, H * 0.012);
    ctx.fillStyle = shade(wall, -12); ctx.fillRect(0, split, W, H * 0.014);
    // ground
    const gy = split + H * 0.014, gh = H - gy;
    ctx.fillStyle = '#d8d2c4'; ctx.fillRect(0, gy, W, gh);
    let sy = gy + gh * 0.03, sh = gh * 0.21;
    if (sign) {
      // sign band
      const horizontal = signSide === 'band';
      if (horizontal) {
        fillRR(ctx, W * 0.02, sy, W * 0.96, sh, 4, sign.bg || '#b3231d', sign.border || 'rgba(0,0,0,0.25)', 4);
        txt(ctx, sign.text, W * 0.5, sy + sh * 0.48, sh * 0.58, sign.fg || '#ffffff', { maxW: W * 0.90 });
        if (sign.sub) txt(ctx, sign.sub, W * 0.5, sy + sh * 0.86, sh * 0.20, sign.fg2 || sign.fg || '#fff', { maxW: W * 0.88, weight: 600, faux: false });
      } else {
        // vertical sign at right
        fillRR(ctx, W * 0.76, sy, W * 0.22, gh * 0.62, 4, sign.bg || '#c2255c', sign.border || '#ffffff', 5);
        vtxt(ctx, sign.text, W * 0.87, sy + gh * 0.03, W * 0.16, sign.fg || '#fff', { weight: 900 });
        if (sign.sub) txt(ctx, sign.sub, W * 0.37, sy + sh * 0.5, sh * 0.5, '#2a2a2a', { maxW: W * 0.66 });
      }
    }
    // awning
    let top = sy + sh + gh * 0.02;
    if (awning) {
      ctx.fillStyle = awning; ctx.fillRect(W * 0.02, top, W * 0.96, gh * 0.07);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(W * 0.02, top + gh * 0.07, W * 0.96, gh * 0.02);
      top += gh * 0.10;
    }
    const areaX = sign && signSide === 'vertical' ? W * 0.04 : W * 0.04;
    const areaW = sign && signSide === 'vertical' ? W * 0.68 : W * 0.92;
    const areaH = H * 0.955 - top;
    if (ground === 'glass') {
      warmInterior(ctx, areaX, top, areaW, areaH, { top: '#fff0cf', mid: '#edc088', bot: '#a47545', cols: 4, seed: seed + 7 });
      ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 8; ctx.strokeRect(areaX, top, areaW, areaH);
      ctx.lineWidth = 4; for (let c = 1; c < 3; c++) { ctx.beginPath(); ctx.moveTo(areaX + c * areaW / 3, top); ctx.lineTo(areaX + c * areaW / 3, top + areaH); ctx.stroke(); }
      // posters
      poster(ctx, areaX + areaW * 0.04, top + areaH * 0.10, areaW * 0.20, areaH * 0.46, { bg: '#fff6e2', title: 'おすすめ', big: 'セット', color: '#b3201d' });
    } else if (ground === 'shutter') {
      shutter(ctx, areaX, top, areaW, areaH, '#83868b', seed + 5);
      ctx.strokeStyle = '#3c3e42'; ctx.lineWidth = 8; ctx.strokeRect(areaX, top, areaW, areaH);
      ctx.fillStyle = '#3c3e42'; for (let c = 1; c < 4; c++) ctx.fillRect(areaX + (c * areaW / 4) - 3, top, 6, areaH);
      poster(ctx, areaX + areaW * 0.06, top + areaH * 0.12, areaW * 0.20, areaH * 0.40, { bg: '#f7d22c', title: '貼紙', big: '営業中', color: '#b3201d' });
    } else {
      // half glass half shutter
      warmInterior(ctx, areaX, top, areaW * 0.55, areaH, { top: '#fff0cf', mid: '#edc088', bot: '#a47545', cols: 3, seed: seed + 7 });
      shutter(ctx, areaX + areaW * 0.58, top, areaW * 0.42, areaH, '#7f8287', seed + 6);
      ctx.strokeStyle = '#4a4038'; ctx.lineWidth = 8; ctx.strokeRect(areaX, top, areaW, areaH);
      ctx.beginPath(); ctx.moveTo(areaX + areaW * 0.565, top); ctx.lineTo(areaX + areaW * 0.565, top + areaH); ctx.stroke();
    }
    ctx.fillStyle = '#3c3a36'; ctx.fillRect(0, H * 0.955, W, H * 0.045);
    edgeShade(ctx, W, H, 0.22);
  };
}

/* ---------------------------------------------------------------- vehicles */

export function texTruckRear(ctx, W, H) {
  // white box truck rear (丸八運輸)
  ctx.fillStyle = '#eceff0'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#b9bfc2'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
  // seams
  ctx.fillStyle = '#c9cfd2'; ctx.fillRect(W * 0.5 - 3, 0, 6, H);
  // red company text
  txt(ctx, '丸八運輸', W * 0.5, H * 0.34, H * 0.26, '#c2252a', { maxW: W * 0.84 });
  txt(ctx, 'MARUHACHI UNYU', W * 0.5, H * 0.55, H * 0.085, '#3a3a3a', { weight: 700 });
  // hazard strip bottom
  ctx.save();
  ctx.beginPath(); ctx.rect(W * 0.04, H * 0.78, W * 0.92, H * 0.14); ctx.clip();
  ctx.fillStyle = '#f2d21e'; ctx.fillRect(0, H * 0.78, W, H * 0.14);
  ctx.fillStyle = '#1c1c1c';
  for (let x = -H * 0.14; x < W + H * 0.14; x += 70) {
    ctx.beginPath(); ctx.moveTo(x, H * 0.92); ctx.lineTo(x + H * 0.14, H * 0.78); ctx.lineTo(x + H * 0.14 + 34, H * 0.78); ctx.lineTo(x + 34, H * 0.92); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // tail lights
  for (const lx of [W * 0.08, W * 0.86]) {
    ctx.fillStyle = '#d42b2b'; ctx.fillRect(lx, H * 0.70, W * 0.06, H * 0.06);
    ctx.fillStyle = '#f2a51e'; ctx.fillRect(lx, H * 0.765, W * 0.06, H * 0.025);
  }
  // bumper
  ctx.fillStyle = '#4a4d52'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
}

export function texTruckSide(ctx, W, H) {
  ctx.fillStyle = '#eceff0'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#b9bfc2'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8);
  for (let x = W * 0.2; x < W; x += W * 0.2) { ctx.fillStyle = '#c9cfd2'; ctx.fillRect(x - 2, 0, 4, H); }
  txt(ctx, '丸八運輸', W * 0.5, H * 0.45, H * 0.34, '#c2252a', { maxW: W * 0.70 });
  txt(ctx, 'TEL 06-6301-0080', W * 0.5, H * 0.74, H * 0.12, '#3a3a3a', { weight: 700, faux: false });
}

export function texVanFront(ctx, W, H) {
  // white kei van front (rounded boxy)
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f4f5f2'); g.addColorStop(1, '#dfe2df');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // windshield
  fillRR(ctx, W * 0.06, H * 0.06, W * 0.88, H * 0.30, H * 0.05, '#1c2328', '#9aa0a2', 6);
  glass(ctx, W * 0.09, H * 0.09, W * 0.82, H * 0.24, { c1: '#cfdfe8', c2: '#7d95a4', c3: '#3f5260', c4: '#93aab8', c5: '#566c7a', ref: 0.25 });
  // wipers
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W * 0.25, H * 0.335); ctx.lineTo(W * 0.5, H * 0.27); ctx.moveTo(W * 0.55, H * 0.335); ctx.lineTo(W * 0.8, H * 0.27); ctx.stroke();
  // badge
  txt(ctx, 'S', W * 0.50, H * 0.435, H * 0.08, '#8a8f93', { weight: 900 });
  // grille (black slats)
  fillRR(ctx, W * 0.16, H * 0.48, W * 0.68, H * 0.085, 8, '#1c1d1f');
  ctx.fillStyle = '#3a3c40'; for (let i = 0; i < 4; i++) ctx.fillRect(W * 0.18, H * (0.49 + i * 0.018), W * 0.64, H * 0.010);
  // headlights
  for (const lx of [W * 0.10, W * 0.74]) {
    fillRR(ctx, lx, H * 0.50, W * 0.16, H * 0.11, 8, '#e9ece8', '#8a8f92', 5);
    ctx.fillStyle = 'rgba(255,255,220,0.75)'; ctx.beginPath(); ctx.arc(lx + W * 0.08, H * 0.555, W * 0.042, 0, Math.PI * 2); ctx.fill();
  }
  // yellow kei plate
  fillRR(ctx, W * 0.36, H * 0.63, W * 0.28, H * 0.12, 5, '#f4d51c', '#2a2a2a', 4);
  txt(ctx, 'なにわ 480', W * 0.50, H * 0.665, H * 0.032, '#1c1c1c', { maxW: W * 0.25, weight: 700 });
  txt(ctx, '55-12', W * 0.50, H * 0.718, H * 0.058, '#1c1c1c', { maxW: W * 0.25 });
  // bumper
  ctx.fillStyle = '#d2d5d2'; ctx.fillRect(0, H * 0.80, W, H * 0.10);
  ctx.fillStyle = '#9a9e9a'; ctx.fillRect(0, H * 0.895, W, H * 0.02);
  // lower shadow
  ctx.fillStyle = '#1c1d1f'; ctx.fillRect(0, H * 0.93, W, H * 0.07);
}

export function texVanSide(ctx, W, H) {
  ctx.fillStyle = '#f1f2ef'; ctx.fillRect(0, 0, W, H);
  // window band
  fillRR(ctx, W * 0.10, H * 0.14, W * 0.80, H * 0.34, 14, '#25303a');
  glass(ctx, W * 0.11, H * 0.15, W * 0.78, H * 0.32, { c1: '#cddde6', c2: '#7d95a4', c3: '#3f5260', c4: '#93aab8', c5: '#566c7a', ref: 0.22 });
  ctx.fillStyle = '#e2e5e2'; ctx.fillRect(W * 0.375, H * 0.14, W * 0.025, H * 0.34); // pillar
  ctx.fillStyle = '#e2e5e2'; ctx.fillRect(W * 0.63, H * 0.14, W * 0.025, H * 0.34);
  // sliding door lines
  ctx.strokeStyle = '#b9bdb9'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W * 0.39, H * 0.52); ctx.lineTo(W * 0.39, H * 0.92); ctx.moveTo(W * 0.80, H * 0.52); ctx.lineTo(W * 0.80, H * 0.92); ctx.stroke();
  ctx.fillStyle = '#d0d3cf'; ctx.fillRect(W * 0.70, H * 0.60, W * 0.06, H * 0.04);
  // wheel cut hint
  ctx.fillStyle = '#202226'; ctx.beginPath(); ctx.arc(W * 0.22, H, H * 0.22, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(W * 0.74, H, H * 0.22, Math.PI, 0); ctx.fill();
}

/* ---------------------------------------------------------------- far covered walkway arch & end bridge (canvas) */

export function texFarBridge(ctx, W, H) {
  // distant elevated pedestrian bridge facade (white-gray steel, with truss & red railing)
  ctx.clearRect(0, 0, W, H);
  // deck box
  const dy = H * 0.42, dh = H * 0.34;
  const g = ctx.createLinearGradient(0, dy, 0, dy + dh);
  g.addColorStop(0, '#d5d8d8'); g.addColorStop(0.6, '#aeb3b5'); g.addColorStop(1, '#7d8386');
  ctx.fillStyle = g; ctx.fillRect(W * 0.04, dy, W * 0.92, dh);
  // panel seams
  ctx.fillStyle = 'rgba(70,75,80,0.45)';
  for (let x = W * 0.04; x < W * 0.96; x += W * 0.07) ctx.fillRect(x, dy, 3, dh);
  ctx.fillStyle = 'rgba(70,75,80,0.4)'; ctx.fillRect(W * 0.04, dy + dh * 0.55, W * 0.92, 3);
  // top railing (red-white)
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = i % 2 ? '#f0efe9' : '#c03a34';
    ctx.fillRect(W * (0.05 + i * 0.041), dy - H * 0.10, W * 0.035, H * 0.035);
  }
  ctx.fillStyle = '#8a9093'; ctx.fillRect(W * 0.04, dy - H * 0.12, W * 0.92, H * 0.018);
  // truss lines
  ctx.strokeStyle = '#9aa1a5'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(W * 0.04, dy - H * 0.10); ctx.lineTo(W * 0.50, dy - H * 0.28); ctx.lineTo(W * 0.96, dy - H * 0.10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W * 0.04, dy - H * 0.10); ctx.lineTo(W * 0.27, dy - H * 0.28); ctx.lineTo(W * 0.50, dy - H * 0.10); ctx.lineTo(W * 0.73, dy - H * 0.28); ctx.lineTo(W * 0.96, dy - H * 0.10); ctx.stroke();
  // center opening (dark passage under bridge)
  const ow = W * 0.30, ox = W * 0.5 - ow / 2;
  ctx.clearRect(ox, dy + dh, ow, H - dy - dh);
  ctx.fillStyle = 'rgba(36,40,46,0.9)'; ctx.fillRect(ox, dy + dh, ow, H - dy - dh);
}

/* direction / end marker board */
export function texEndBoard(ctx, W, H) {
  fillRR(ctx, 0, 0, W, H, 28, 'rgba(20,24,32,0.92)', '#ffd23f', 10);
  txt(ctx, '100걸음 지점', W * 0.5, H * 0.36, H * 0.36, '#ffd23f', { maxW: W * 0.86 });
  txt(ctx, '十三駅前通 ・ 淀川区第1557号線  〜 100 steps', W * 0.5, H * 0.72, H * 0.15, '#e8ecf2', { maxW: W * 0.86, weight: 700, faux: false });
}
