/* tex-arcade.js — plaza & arcade shop facades, station, train (drawn on canvas) */
import * as THREE from '../vendor/three.module.js';
import {
  FONT, SERIF, makeRng, rr, fillRR, txt, fitTxt, vtxt, brick, shade, tileGrid, speckle,
  glass, warmInterior, stripeTransom, shutter, lanternRow, upperFloors, canvasTex,
} from './tex-core.js';

/* helper: standard base strip + subtle edge shading */
function edgeShade(ctx, W, H, a = 0.22) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.08, 'rgba(0,0,0,0)');
  g.addColorStop(0.94, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a * 0.9})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function poster(ctx, x, y, w, h, o = {}) {
  fillRR(ctx, x, y, w, h, o.r ?? 3, o.bg || '#fff8e8', o.border || 'rgba(0,0,0,0.2)', 1.5);
  if (o.title) txt(ctx, o.title, x + w / 2, y + h * 0.24, h * 0.24, o.color || '#c62020', { maxW: w * 0.86 });
  if (o.big) txt(ctx, o.big, x + w / 2, y + h * 0.62, h * 0.38, o.bigColor || '#e52020', { maxW: w * 0.88, stroke: '#ffffff', strokeW: h * 0.05 });
  if (o.sub) txt(ctx, o.sub, x + w / 2, y + h * 0.87, h * 0.14, o.subColor || '#333', { maxW: w * 0.86, weight: 600, faux: false });
}

/* ---------------------------------------------------------------- plaza */

export function texStationGate(ctx, W, H) {
  // beige concrete surround
  ctx.fillStyle = '#c8c1b1'; ctx.fillRect(0, 0, W, H);
  speckle(ctx, 0, 0, W, H, 500, 301, ['rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)'], 1, 3);
  tileGrid(ctx, 0, 0, W, H, 128, 128, '#c6bfae', '#a7a091', 302, 3, 2);
  // opening
  const ox = W * 0.07, ow = W * 0.86, oy = H * 0.20, oh = H * 0.80;
  // top sign band
  ctx.fillStyle = '#10251f'; ctx.fillRect(ox, oy, ow, H * 0.17);
  ctx.strokeStyle = '#e8e2d2'; ctx.lineWidth = 4; ctx.strokeRect(ox + 4, oy + 4, ow - 8, H * 0.17 - 8);
  // icons
  fillRR(ctx, ox + ow * 0.035, oy + H * 0.035, H * 0.10, H * 0.10, 6, '#f4f1e8');
  txt(ctx, '▲', ox + ow * 0.035 + H * 0.05, oy + H * 0.086, H * 0.065, '#10251f');
  txt(ctx, '阪急のりば', ox + ow * 0.44, oy + H * 0.087, H * 0.095, '#ffffff', { maxW: ow * 0.5 });
  fillRR(ctx, ox + ow * 0.70, oy + H * 0.035, ow * 0.26, H * 0.10, 6, '#f4f1e8');
  txt(ctx, '東改札口', ox + ow * 0.70 + ow * 0.13, oy + H * 0.086, H * 0.085, '#10251f', { maxW: ow * 0.24 });
  txt(ctx, 'Hankyu Line  ·  East Gate', ox + ow * 0.45, oy + H * 0.152, H * 0.036, 'rgba(255,255,255,0.8)', { weight: 600, faux: false });
  // interior dark hall
  const ix = ox + 8, iw = ow - 16, iy = oy + H * 0.17, ih = oh - H * 0.17 - 4;
  const g = ctx.createLinearGradient(0, iy, 0, iy + ih);
  g.addColorStop(0, '#2c3038'); g.addColorStop(0.55, '#4a4a4c'); g.addColorStop(0.82, '#8d8371'); g.addColorStop(1, '#b3a996');
  ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, ih);
  // ceiling light bars receding
  ctx.fillStyle = 'rgba(255,250,235,0.95)';
  for (let i = 0; i < 4; i++) {
    const t = i / 4;
    ctx.fillRect(ix + iw * (0.10 + t * 0.10), iy + ih * (0.05 + t * 0.07), iw * (0.28 - t * 0.04), ih * 0.018);
    ctx.fillRect(ix + iw * (0.60 - t * 0.10), iy + ih * (0.05 + t * 0.07), iw * (0.28 - t * 0.04), ih * 0.018);
  }
  // back wall: ticket gates (silver boxes with green arrows)
  for (let i = 0; i < 5; i++) {
    const bx = ix + iw * (0.12 + i * 0.075), by = iy + ih * 0.48, bw = iw * 0.055, bh = ih * 0.22;
    ctx.fillStyle = '#c9ccd0'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#5b6068'; ctx.fillRect(bx, by, bw, bh * 0.12);
    ctx.fillStyle = '#39c06a'; ctx.fillRect(bx + bw * 0.2, by + bh * 0.2, bw * 0.6, bh * 0.12);
    ctx.fillStyle = '#2c3038'; ctx.fillRect(bx, by + bh, bw, 4);
  }
  // ticket machines right
  for (let i = 0; i < 2; i++) {
    const bx = ix + iw * (0.78 - i * 0.105), by = iy + ih * 0.24, bw = iw * 0.085, bh = ih * 0.58;
    ctx.fillStyle = '#e4e1d8'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#b7d7e8'; ctx.fillRect(bx + bw * 0.12, by + bh * 0.08, bw * 0.76, bh * 0.22);
    ctx.fillStyle = '#3b8c5a'; ctx.fillRect(bx + bw * 0.12, by + bh * 0.38, bw * 0.76, bh * 0.10);
    ctx.fillStyle = '#7a7f86'; ctx.fillRect(bx + bw * 0.12, by + bh * 0.58, bw * 0.76, bh * 0.20);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(bx, by + bh, bw, 5);
  }
  // blue departure board
  ctx.fillStyle = '#213a5e'; ctx.fillRect(ix + iw * 0.10, iy + ih * 0.22, iw * 0.22, ih * 0.13);
  ctx.fillStyle = '#f6c94a'; for (let k = 0; k < 4; k++) ctx.fillRect(ix + iw * 0.12, iy + ih * (0.245 + k * 0.026), iw * 0.18, ih * 0.012);
  // floor tiles
  tileGrid(ctx, ix, iy + ih * 0.80, iw, ih * 0.20, iw / 12, ih * 0.066, '#b9ae98', '#8b816e', 303, 5, 2);
  // yellow tactile strip
  ctx.fillStyle = '#e7c22e'; ctx.fillRect(ix, iy + ih * 0.78, iw, ih * 0.022);
  // interior side columns
  ctx.fillStyle = '#ddd8ca'; ctx.fillRect(ix, iy, iw * 0.035, ih); ctx.fillRect(ix + iw * 0.965, iy, iw * 0.035, ih);
  // a red beacon box on the right outer column
  ctx.fillStyle = '#2a2b30'; ctx.fillRect(W * 0.935, H * 0.10, W * 0.05, H * 0.86);
  ctx.fillStyle = '#8b1520'; ctx.fillRect(W * 0.905, H * 0.17, W * 0.06, H * 0.07);
  ctx.fillStyle = '#e23a45'; ctx.fillRect(W * 0.918, H * 0.185, W * 0.034, H * 0.036);
  // frame
  ctx.strokeStyle = '#8f8878'; ctx.lineWidth = 10; ctx.strokeRect(ox, oy, ow, H * 0.17 + oh);
  edgeShade(ctx, W, H, 0.18);
}

export function texUnderpass(ctx, W, H) {
  tileGrid(ctx, 0, 0, W, H, 128, 128, '#b7b3a7', '#98948a', 311, 4, 2.5);
  speckle(ctx, 0, 0, W, H, 800, 312, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.05)'], 1, 3);
  // opening (ramp down under tracks)
  const ox = W * 0.20, ow = W * 0.60, oy = H * 0.42, oh = H * 0.58;
  const g = ctx.createLinearGradient(0, oy, 0, oy + oh);
  g.addColorStop(0, '#16171a'); g.addColorStop(0.45, '#2b2c2f'); g.addColorStop(0.75, '#5a5a5c'); g.addColorStop(1, '#86827a');
  ctx.fillStyle = g; ctx.fillRect(ox, oy, ow, oh);
  // tunnel side walls
  const gw = ctx.createLinearGradient(ox, 0, ox + ow, 0);
  gw.addColorStop(0, 'rgba(120,118,110,0.85)'); gw.addColorStop(0.16, 'rgba(70,68,64,0.5)'); gw.addColorStop(0.84, 'rgba(70,68,64,0.5)'); gw.addColorStop(1, 'rgba(120,118,110,0.85)');
  ctx.fillStyle = gw; ctx.fillRect(ox, oy, ow, oh);
  // far light at end of underpass
  const eg = ctx.createRadialGradient(ox + ow * 0.5, oy + oh * 0.72, 4, ox + ow * 0.5, oy + oh * 0.72, ow * 0.3);
  eg.addColorStop(0, 'rgba(230,225,210,0.55)'); eg.addColorStop(1, 'rgba(230,225,210,0)');
  ctx.fillStyle = eg; ctx.fillRect(ox, oy, ow, oh);
  // hazard stripe lintel
  const ly = H * 0.31, lh = H * 0.105;
  ctx.save();
  ctx.beginPath(); ctx.rect(W * 0.06, ly, W * 0.88, lh); ctx.clip();
  ctx.fillStyle = '#e9e5da'; ctx.fillRect(0, ly, W, lh);
  ctx.fillStyle = '#dd6a24';
  for (let x = -lh; x < W + lh; x += 56) {
    ctx.beginPath(); ctx.moveTo(x, ly + lh); ctx.lineTo(x + lh * 0.9, ly); ctx.lineTo(x + lh * 0.9 + 26, ly); ctx.lineTo(x + 26, ly + lh); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = '#6d6a62'; ctx.lineWidth = 5; ctx.strokeRect(W * 0.06, ly, W * 0.88, lh);
  // white limit sign
  const sx = W * 0.24, sw = W * 0.52, sy = ly + lh * 0.16, sh = lh * 0.68;
  fillRR(ctx, sx, sy, sw, sh, 5, '#f6f4ec', '#4a4842', 4);
  txt(ctx, '桁下制限高 1.8 m', sx + sw / 2, sy + sh * 0.5, sh * 0.66, '#1f1e1b', { maxW: sw * 0.9, weight: 800 });
  // blue pedestrian circle sign on wall (left)
  const bx = W * 0.085, by = H * 0.13, br = W * 0.062;
  ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fillStyle = '#1f5fbf'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#f2f2f0'; ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(bx - br * 0.05, by - br * 0.45, br * 0.17, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(bx - br * 0.2, by - br * 0.24, br * 0.32, br * 0.52);
  ctx.fillRect(bx - br * 0.34, by + br * 0.26, br * 0.2, br * 0.46); ctx.fillRect(bx + br * 0.12, by + br * 0.26, br * 0.2, br * 0.46);
  fillRR(ctx, bx - br * 0.42, by + br * 1.15, br * 0.84, br * 0.62, 4, '#f6f4ec', '#1c1c1c', 4);
  txt(ctx, '7-0', bx, by + br * 1.46, br * 0.44, '#1f1e1b');
  // small notice
  fillRR(ctx, W * 0.07, H * 0.56, W * 0.095, H * 0.14, 3, '#efece1', '#777', 2);
  txt(ctx, '足元注意', W * 0.07 + W * 0.0475, H * 0.60, W * 0.024, '#b3201d', { maxW: W * 0.085 });
  txt(ctx, '通行注意', W * 0.07 + W * 0.0475, H * 0.65, W * 0.022, '#222', { maxW: W * 0.085 });
  // dark lower wall
  ctx.fillStyle = 'rgba(50,48,44,0.4)'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
  edgeShade(ctx, W, H, 0.2);
}

export function texHankyuSoba(ctx, W, H) {
  ctx.fillStyle = '#d8d2c4'; ctx.fillRect(0, 0, W, H);
  // navy sign band
  const by = H * 0.03, bh = H * 0.30;
  ctx.fillStyle = '#16223f'; ctx.fillRect(0, by, W, bh);
  ctx.fillStyle = '#c9a34a'; ctx.fillRect(0, by, W, bh * 0.05); ctx.fillRect(0, by + bh * 0.95, W, bh * 0.05);
  // よはうどん plate
  fillRR(ctx, W * 0.025, by + bh * 0.18, W * 0.24, bh * 0.62, 6, '#f3efe3');
  txt(ctx, 'よはうどん', W * 0.145, by + bh * 0.50, bh * 0.40, '#1a2540', { maxW: W * 0.22 });
  // main 阪急そば
  txt(ctx, '阪急そば', W * 0.58, by + bh * 0.52, bh * 0.62, '#f6f3ea', { maxW: W * 0.44, stroke: '#0d1730', strokeW: 5 });
  // bowl emblem
  const ex = W * 0.86, ey = by + bh * 0.5, er = bh * 0.38;
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fillStyle = '#d9a94e'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#f7f1dd'; ctx.stroke();
  ctx.fillStyle = '#7a3b17'; ctx.beginPath(); ctx.arc(ex, ey + er * 0.12, er * 0.58, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#7a3b17'; ctx.lineWidth = 5;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(ex + i * er * 0.2, ey - er * 0.05); ctx.quadraticCurveTo(ex + i * er * 0.2 + 8, ey - er * 0.3, ex + i * er * 0.2 - 4, ey - er * 0.5); ctx.stroke(); }
  // upper wall: white tile & transom
  tileGrid(ctx, 0, by + bh, W, H * 0.06, 48, 32, '#e7e2d6', '#bdb7a8', 321, 3, 2);
  // storefront
  const sy = H * 0.40, sh = H * 0.52;
  ctx.fillStyle = '#d9d3c4'; ctx.fillRect(0, sy, W, sh);
  // left glass sliding doors with warm interior
  const gx = W * 0.05, gw = W * 0.46;
  warmInterior(ctx, gx, sy + sh * 0.05, gw, sh * 0.92, { top: '#ffefc9', mid: '#f1c58a', bot: '#b57f4a', cols: 4, seed: 322 });
  // door frames
  ctx.strokeStyle = '#4a3a2c'; ctx.lineWidth = 8;
  ctx.strokeRect(gx, sy + sh * 0.05, gw, sh * 0.92);
  ctx.beginPath(); ctx.moveTo(gx + gw * 0.5, sy + sh * 0.05); ctx.lineTo(gx + gw * 0.5, sy + sh * 0.97); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(gx, sy + sh * 0.36); ctx.lineTo(gx + gw, sy + sh * 0.36); ctx.stroke();
  // noren curtain (dark navy) over top of door
  ctx.fillStyle = '#1b2948';
  for (let i = 0; i < 3; i++) ctx.fillRect(gx + 4 + i * (gw - 8) / 3 + 2, sy + sh * 0.06, (gw - 8) / 3 - 4, sh * 0.16);
  txt(ctx, '阪急そば', gx + gw * 0.5, sy + sh * 0.15, sh * 0.11, '#f4efe2', { maxW: gw * 0.9 });
  // menu photo grid on right wall
  const mx = W * 0.55, my = sy + sh * 0.06, mw = W * 0.26, mh = sh * 0.88;
  ctx.fillStyle = '#2a2622'; ctx.fillRect(mx, my, mw, mh);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const px = mx + mw * (0.05 + c * 0.48), py = my + mh * (0.04 + r * 0.32), pw = mw * 0.42, ph = mh * 0.27;
    fillRR(ctx, px, py, pw, ph, 3, '#f4ecd8');
    // bowl photo
    ctx.fillStyle = '#6d3f1c'; ctx.beginPath(); ctx.ellipse(px + pw * 0.5, py + ph * 0.58, pw * 0.32, ph * 0.2, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#e9c36b'; ctx.beginPath(); ctx.ellipse(px + pw * 0.5, py + ph * 0.55, pw * 0.3, ph * 0.16, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#3f8f45'; ctx.beginPath(); ctx.arc(px + pw * 0.42, py + ph * 0.6, ph * 0.06, 0, Math.PI * 2); ctx.fill();
    txt(ctx, ['かけうどん', 'きつねそば', '天ぷらそば', '月見そば', 'カレー丼', '定食'][r * 2 + c], px + pw * 0.5, py + ph * 0.16, ph * 0.16, '#b3231f', { maxW: pw * 0.9 });
  }
  // vertical white sign
  fillRR(ctx, W * 0.835, sy + sh * 0.04, W * 0.12, sh * 0.9, 4, '#f4f1e6', '#3b3b3b', 5);
  vtxt(ctx, '阪急そば', W * 0.895, sy + sh * 0.08, W * 0.095, '#1a2540', { weight: 800 });
  // small red そば lantern-like plate
  fillRR(ctx, W * 0.76, sy + sh * 0.68, W * 0.06, sh * 0.24, 4, '#b3201d');
  vtxt(ctx, 'そば', W * 0.79, sy + sh * 0.72, W * 0.038, '#fff');
  // base
  ctx.fillStyle = '#3c3a36'; ctx.fillRect(0, H * 0.93, W, H * 0.07);
  edgeShade(ctx, W, H, 0.22);
}

export function texMiyakoRamen(ctx, W, H) {
  // yellow wall
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f3d052'); g.addColorStop(1, '#e7bd3c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  speckle(ctx, 0, 0, W, H, 400, 331, ['rgba(120,80,0,0.06)', 'rgba(255,255,255,0.08)'], 1, 3);
  // red trim
  ctx.fillStyle = '#b5231d'; ctx.fillRect(0, 0, W, H * 0.06); ctx.fillRect(0, 0, W * 0.035, H); ctx.fillRect(W * 0.965, 0, W * 0.035, H);
  ctx.fillStyle = '#8a1712'; ctx.fillRect(0, H * 0.055, W, 6);
  // small white にしのみや plate
  fillRR(ctx, W * 0.085, H * 0.10, W * 0.18, H * 0.115, 4, '#f8f4e8', '#7a1a15', 4);
  txt(ctx, 'にしのみや', W * 0.175, H * 0.16, H * 0.062, '#2b2b2b', { maxW: W * 0.16 });
  // main sign
  txt(ctx, '宮っ子ラーメン', W * 0.545, H * 0.245, H * 0.185, '#c2201a', { maxW: W * 0.80, stroke: '#fbf5e2', strokeW: H * 0.036, shadow: 'rgba(90,10,5,0.35)' });
  // red awning lip
  ctx.fillStyle = '#b5201a'; ctx.fillRect(W * 0.04, H * 0.365, W * 0.92, H * 0.045);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(W * 0.04, H * 0.405, W * 0.92, H * 0.02);
  // left entrance door
  const dx = W * 0.085, dy = H * 0.47, dw = W * 0.30, dh = H * 0.45;
  ctx.fillStyle = '#9c1d17'; ctx.fillRect(dx - 8, dy - 8, dw + 16, dh + 16);
  warmInterior(ctx, dx, dy, dw, dh, { top: '#ffe9b8', mid: '#f0bd79', bot: '#9e6a3d', cols: 3, seed: 332 });
  ctx.fillStyle = 'rgba(20,10,5,0.35)'; ctx.fillRect(dx, dy, dw, dh * 0.14);
  txt(ctx, '営業中', dx + dw * 0.5, dy + dh * 0.08, dh * 0.07, '#fff3d6', { weight: 700 });
  ctx.strokeStyle = '#7c1511'; ctx.lineWidth = 10; ctx.strokeRect(dx, dy, dw, dh);
  ctx.beginPath(); ctx.moveTo(dx + dw * 0.5, dy); ctx.lineTo(dx + dw * 0.5, dy + dh); ctx.stroke();
  // menu posters between
  poster(ctx, W * 0.41, H * 0.47, W * 0.12, H * 0.20, { bg: '#fbf4e0', title: '餃子', big: '¥300', color: '#b5201a' });
  poster(ctx, W * 0.41, H * 0.70, W * 0.12, H * 0.21, { bg: '#b5201a', title: '宮っ子', big: 'セット', color: '#ffe27a', bigColor: '#ffe27a' });
  // big window with ramen photo (right)
  const wx = W * 0.56, wy = H * 0.47, ww = W * 0.385, wh = H * 0.42;
  ctx.fillStyle = '#a31e18'; ctx.fillRect(wx - 10, wy - 10, ww + 20, wh + 20);
  ctx.fillStyle = '#3a2415'; ctx.fillRect(wx, wy, ww, wh);
  // ramen bowl illustration
  const bx = wx + ww * 0.5, by = wy + wh * 0.64, br = ww * 0.36;
  ctx.fillStyle = '#23150c'; ctx.beginPath(); ctx.ellipse(bx, by + br * 0.42, br * 1.05, br * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  const bg = ctx.createLinearGradient(0, by - br * 0.3, 0, by + br * 0.5);
  bg.addColorStop(0, '#e7b25e'); bg.addColorStop(1, '#a86a2c');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(bx, by, br, br * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  // noodles swirl
  ctx.strokeStyle = '#f5dc94'; ctx.lineWidth = br * 0.06; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(bx - br * 0.3 + i * br * 0.15, by - br * 0.04, br * 0.13, 0.3, 3.2); ctx.stroke(); }
  // chashu & egg & green onion
  ctx.fillStyle = '#c98a62'; ctx.beginPath(); ctx.ellipse(bx - br * 0.4, by - br * 0.08, br * 0.22, br * 0.12, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7f2dd'; ctx.beginPath(); ctx.ellipse(bx + br * 0.3, by - br * 0.08, br * 0.16, br * 0.1, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b53a'; ctx.beginPath(); ctx.arc(bx + br * 0.3, by - br * 0.08, br * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3e9a48'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(bx - br * 0.1 + (i % 4) * br * 0.12 - br * 0.2, by + br * 0.05 + Math.floor(i / 4) * br * 0.04, br * 0.03, 0, Math.PI * 2); ctx.fill(); }
  // steam
  ctx.strokeStyle = 'rgba(255,255,255,0.30)'; ctx.lineWidth = br * 0.05;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(bx + i * br * 0.4, by - br * 0.5); ctx.quadraticCurveTo(bx + i * br * 0.4 + 16, by - br * 0.75, bx + i * br * 0.4 - 8, by - br * 0.95); ctx.stroke(); }
  // red plate under window
  fillRR(ctx, W * 0.56, H * 0.905, W * 0.385, H * 0.075, 3, '#b5201a');
  txt(ctx, '宮っ子ラーメン 十三店', W * 0.75, H * 0.943, H * 0.05, '#fff3df', { maxW: W * 0.36 });
  // stand sign hint (left bottom)
  ctx.fillStyle = '#8b1411'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
  edgeShade(ctx, W, H, 0.20);
}

export function texMisterDonut(ctx, W, H) {
  // cream wall
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f6efe1'); g.addColorStop(1, '#e9dfcb');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // top orange-brown fascia
  ctx.fillStyle = '#e7771e'; ctx.fillRect(0, 0, W, H * 0.055);
  ctx.fillStyle = '#7c3f1d'; ctx.fillRect(0, H * 0.055, W, H * 0.02);
  // upper windows row (2F-like transom)
  for (let i = 0; i < 4; i++) {
    const x = W * (0.05 + i * 0.235), y = H * 0.09, w = W * 0.19, h = H * 0.14;
    ctx.fillStyle = '#e8e2d4'; ctx.fillRect(x - 5, y - 5, w + 10, h + 10);
    glass(ctx, x, y, w, h, { c1: '#cfdfe8', c2: '#8fa8b8', c3: '#5d7688', c4: '#a5bcc9', c5: '#7e98a8', ref: 0.2 });
  }
  // sign
  const sy = H * 0.27;
  ctx.fillStyle = '#fbf6ea'; ctx.fillRect(W * 0.03, sy, W * 0.94, H * 0.175);
  ctx.strokeStyle = '#e7771e'; ctx.lineWidth = 8; ctx.strokeRect(W * 0.03, sy, W * 0.94, H * 0.175);
  txt(ctx, 'mister', W * 0.25, sy + H * 0.090, H * 0.115, '#e4661a', { weight: 900, font: SERIF });
  txt(ctx, 'Donut', W * 0.60, sy + H * 0.090, H * 0.115, '#d9423a', { weight: 900, font: SERIF });
  // donut face logo circle
  const lx = W * 0.845, ly = sy + H * 0.088, lr = H * 0.06;
  ctx.fillStyle = '#f0a53a'; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.arc(lx, ly, lr * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3016'; ctx.beginPath(); ctx.arc(lx - lr * 0.36, ly - lr * 0.1, lr * 0.09, 0, Math.PI * 2); ctx.arc(lx + lr * 0.36, ly - lr * 0.1, lr * 0.09, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3016'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(lx, ly + lr * 0.05, lr * 0.5, 0.25, Math.PI - 0.25); ctx.stroke();
  // storefront glass with donut display
  const fx = W * 0.04, fy = H * 0.47, fw = W * 0.68, fh = H * 0.40;
  warmInterior(ctx, fx, fy, fw, fh, { top: '#fff1d3', mid: '#f6d29c', bot: '#c99560', cols: 4, seed: 341, shelf: 'rgba(150,95,55,0.35)' });
  // donut trays: rows of colorful donuts
  const rng = makeRng(342);
  const dcols = ['#f2a65a', '#e37b8f', '#8a5a3b', '#f6d67a', '#c47a4a', '#e8b0c4', '#7a4a2c', '#f3e3c4'];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) {
    const cx = fx + fw * (0.07 + c * 0.115), cy = fy + fh * (0.50 + r * 0.26);
    ctx.fillStyle = dcols[(c + r * 3) % dcols.length];
    ctx.beginPath(); ctx.arc(cx, cy, fh * 0.10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(cx, cy, fh * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(50,25,10,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  }
  // glass frames
  ctx.strokeStyle = '#f2efe8'; ctx.lineWidth = 12;
  ctx.strokeRect(fx, fy, fw, fh);
  ctx.beginPath(); ctx.moveTo(fx + fw * 0.33, fy); ctx.lineTo(fx + fw * 0.33, fy + fh); ctx.moveTo(fx + fw * 0.66, fy); ctx.lineTo(fx + fw * 0.66, fy + fh); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(fx, fy + fh * 0.30); ctx.lineTo(fx + fw, fy + fh * 0.30); ctx.stroke();
  // glass sheen
  ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(fx + fw * 0.06, fy); ctx.lineTo(fx + fw * 0.16, fy); ctx.lineTo(fx + fw * 0.02, fy + fh); ctx.lineTo(fx - fw * 0.04, fy + fh); ctx.fill();
  ctx.restore();
  // door on right
  const dx = W * 0.75, dy = H * 0.48, dw = W * 0.205, dh = H * 0.42;
  warmInterior(ctx, dx, dy, dw, dh, { top: '#fff1d3', mid: '#f5cf99', bot: '#b98551', cols: 2, seed: 343 });
  ctx.strokeStyle = '#e7771e'; ctx.lineWidth = 12; ctx.strokeRect(dx, dy, dw, dh);
  ctx.beginPath(); ctx.moveTo(dx + dw * 0.5, dy); ctx.lineTo(dx + dw * 0.5, dy + dh); ctx.stroke();
  // pink poster
  poster(ctx, dx + dw * 0.12, dy + dh * 0.12, dw * 0.30, dh * 0.34, { bg: '#fbd3e0', big: 'NEW', title: 'ポン・デ', bigColor: '#d63a6a', color: '#a3365a' });
  // base
  ctx.fillStyle = '#7b4a2a'; ctx.fillRect(0, H * 0.90, W, H * 0.10);
  ctx.fillStyle = '#e7771e'; ctx.fillRect(0, H * 0.895, W, H * 0.012);
  edgeShade(ctx, W, H, 0.2);
}

export function texKFC(ctx, W, H) {
  // light gray panel wall
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d9dad6'); g.addColorStop(1, '#c3c5c2');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // red slat column at left
  ctx.fillStyle = '#9e2720'; ctx.fillRect(0, 0, W * 0.10, H);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 0; y < H; y += 12) ctx.fillRect(0, y, W * 0.10, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(0, 0, 4, H);
  // striped transom
  stripeTransom(ctx, W * 0.10, H * 0.025, W * 0.90, H * 0.115, ['#f0c12c', '#f5f2e8', '#d2402c', '#f5f2e8', '#e9ae27'], 11);
  // upper glass windows (2F-ish)
  for (let i = 0; i < 2; i++) {
    const x = W * (0.14 + i * 0.30), y = H * 0.17, w = W * 0.25, h = H * 0.23;
    ctx.fillStyle = '#b9bbb8'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    glass(ctx, x, y, w, h, { c1: '#d4e1e8', c2: '#8da6b4', c3: '#5d7584', c4: '#a4bac6', c5: '#7b95a4', ref: 0.22 });
    // interior poster
    ctx.fillStyle = 'rgba(245,240,225,0.8)'; ctx.fillRect(x + w * 0.10, y + h * 0.50, w * 0.32, h * 0.34);
    ctx.fillStyle = 'rgba(210,64,44,0.7)'; ctx.fillRect(x + w * 0.56, y + h * 0.42, w * 0.30, h * 0.42);
    ctx.strokeStyle = '#b9bbb8'; ctx.lineWidth = 6; ctx.strokeRect(x, y, w, h);
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, y); ctx.lineTo(x + w * 0.5, y + h); ctx.stroke();
  }
  // KFC 3D letters on gray (right)
  txt(ctx, 'KFC', W * 0.66, H * 0.27, H * 0.19, '#f6f5f0', { maxW: W * 0.42, stroke: '#6d7276', strokeW: H * 0.03, shadow: 'rgba(40,45,50,0.55)' });
  // Colonel poster (far right vertical)
  const px = W * 0.88, py = H * 0.155, pw = W * 0.105, ph = H * 0.24;
  fillRR(ctx, px, py, pw, ph, 4, '#b3261e', '#f2efe6', 5);
  ctx.fillStyle = '#f4efe4';
  ctx.beginPath(); ctx.arc(px + pw * 0.5, py + ph * 0.40, pw * 0.28, 0, Math.PI * 2); ctx.fill(); // hair/face
  ctx.fillStyle = '#e9c9a8'; ctx.beginPath(); ctx.arc(px + pw * 0.5, py + ph * 0.44, pw * 0.19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a2320'; ctx.fillRect(px + pw * 0.35, py + ph * 0.36, pw * 0.12, ph * 0.035); ctx.fillRect(px + pw * 0.53, py + ph * 0.36, pw * 0.12, ph * 0.035);
  ctx.fillStyle = '#f4efe4'; ctx.fillRect(px + pw * 0.40, py + ph * 0.55, pw * 0.20, ph * 0.06); ctx.fillRect(px + pw * 0.35, py + ph * 0.62, pw * 0.30, ph * 0.10);
  ctx.fillStyle = '#2a2320'; ctx.fillRect(px + pw * 0.45, py + ph * 0.72, pw * 0.10, ph * 0.05);
  txt(ctx, 'KFC', px + pw * 0.5, py + ph * 0.12, ph * 0.14, '#fff');
  // LED ticker
  ctx.fillStyle = '#121316'; ctx.fillRect(W * 0.11, H * 0.425, W * 0.88, H * 0.05);
  txt(ctx, 'チキンお得パック 1000円 ・ ランチ 12:00-15:00 ・ ペプシ', W * 0.55, H * 0.452, H * 0.028, '#ff3b2e', { weight: 700, faux: false, maxW: W * 0.84 });
  // lower white tile wall
  tileGrid(ctx, W * 0.10, H * 0.48, W * 0.90, H * 0.46, 46, 30, '#e7e6e1', '#c4c3bd', 351, 2.5, 2);
  // storefront: big windows & door
  const sy = H * 0.55, sh = H * 0.37;
  // left window
  warmInterior(ctx, W * 0.14, sy, W * 0.30, sh, { top: '#fff3cf', mid: '#f7cf8f', bot: '#c79156', cols: 3, seed: 352 });
  // poster ランチパック in window
  poster(ctx, W * 0.165, sy + sh * 0.08, W * 0.115, sh * 0.82, { bg: '#fbf6ea', title: 'ランチ', big: 'バーガー', color: '#b3261e', bigColor: '#d92b22', sub: '¥690' });
  // door (center-right)
  warmInterior(ctx, W * 0.48, sy, W * 0.30, sh, { top: '#fff4d6', mid: '#f6d096', bot: '#bd8a52', cols: 3, seed: 353 });
  // right window
  warmInterior(ctx, W * 0.80, sy, W * 0.16, sh, { top: '#fff4d6', mid: '#f4cc90', bot: '#b07c48', cols: 2, seed: 354 });
  // frames
  ctx.strokeStyle = '#f1efe9'; ctx.lineWidth = 12;
  ctx.strokeRect(W * 0.14, sy, W * 0.30, sh);
  ctx.strokeRect(W * 0.48, sy, W * 0.30, sh);
  ctx.strokeRect(W * 0.80, sy, W * 0.16, sh);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(W * 0.63, sy); ctx.lineTo(W * 0.63, sy + sh); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W * 0.20, sy); ctx.lineTo(W * 0.20, sy + sh); ctx.moveTo(W * 0.44, sy); ctx.lineTo(W * 0.44, sy + sh); ctx.stroke();
  // red vertical banner
  fillRR(ctx, W * 0.452, sy + sh * 0.10, W * 0.05, sh * 0.8, 3, '#b3261e');
  vtxt(ctx, '予約受付中', W * 0.477, sy + sh * 0.14, W * 0.034, '#fff');
  // base
  ctx.fillStyle = '#4c4e50'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
  edgeShade(ctx, W, H, 0.2);
}

export function texBigEchoTsutaya(ctx, W, H) {
  // background: white-gray master
  ctx.fillStyle = '#d9d5cb'; ctx.fillRect(0, 0, W, H);
  // ---- LEFT: BIG ECHO bay (0 .. 0.34)
  const bw = W * 0.34;
  ctx.fillStyle = '#7c1d25'; ctx.fillRect(0, 0, bw, H);
  // slats texture
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < H; y += 9) ctx.fillRect(0, y, bw, 2.5);
  // transom stripes above
  stripeTransom(ctx, bw * 0.42, H * 0.06, bw * 0.54, H * 0.30, ['#f2c230', '#f7f4ea', '#d8422c', '#f7f4ea', '#e9b02a'], 7);
  // vertical red sign
  const sx = bw * 0.04, sy = H * 0.04, sw = bw * 0.36, sh = H * 0.78;
  fillRR(ctx, sx, sy, sw, sh, 4, '#b3212c', '#f3efe6', 6);
  txt(ctx, '3F', sx + sw * 0.5, sy + sh * 0.10, sh * 0.10, '#ffe27a', { maxW: sw * 0.5 });
  txt(ctx, '受付', sx + sw * 0.5, sy + sh * 0.22, sh * 0.09, '#ffffff', { maxW: sw * 0.8 });
  vtxt(ctx, 'カラオケ', sx + sw * 0.5, sy + sh * 0.29, sw * 0.56, '#ffffff', { weight: 800 });
  txt(ctx, 'BIG', sx + sw * 0.5, sy + sh * 0.80, sh * 0.085, '#fff', { maxW: sw * 0.86 });
  txt(ctx, 'ECHO', sx + sw * 0.5, sy + sh * 0.91, sh * 0.085, '#fff', { maxW: sw * 0.86 });
  // white round 受付 sign
  const cx = bw * 0.66, cy = H * 0.53, cr = bw * 0.15;
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fillStyle = '#f7f4ec'; ctx.fill();
  ctx.strokeStyle = '#b3212c'; ctx.lineWidth = 5; ctx.stroke();
  txt(ctx, 'カラオケ', cx, cy - cr * 0.28, cr * 0.32, '#b3212c', { maxW: cr * 1.7 });
  txt(ctx, 'BIG ECHO', cx, cy + cr * 0.22, cr * 0.28, '#b3212c', { maxW: cr * 1.7 });
  // glass doors with posters
  const gx = bw * 0.42, gy = H * 0.44, gw = bw * 0.56, gh = H * 0.50;
  warmInterior(ctx, gx, gy, gw, gh, { top: '#fff2d2', mid: '#f2c58a', bot: '#a97446', cols: 3, seed: 361 });
  // poster strip
  for (let i = 0; i < 4; i++) poster(ctx, gx + gw * (0.03 + i * 0.245), gy + gh * 0.08, gw * 0.21, gh * 0.34, { bg: '#fbd3e2', title: '新人', big: '募集中', color: '#c2185b', bigColor: '#d81b60' });
  ctx.strokeStyle = '#f4f1e9'; ctx.lineWidth = 10; ctx.strokeRect(gx, gy, gw, gh);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(gx + gw * 0.5, gy); ctx.lineTo(gx + gw * 0.5, gy + gh); ctx.stroke();
  // ---- MIDDLE bay (0.34 .. 0.64): TSUTAYA transom + door
  const mx = W * 0.34, mw = W * 0.30;
  stripeTransom(ctx, mx, H * 0.10, mw, H * 0.28, ['#f2c230', '#f7f4ea', '#d8422c', '#f7f4ea', '#e9b02a'], 7);
  ctx.fillStyle = '#d9d5cb'; ctx.fillRect(mx, 0, mw, H * 0.10);
  // glass with book/DVD shelves
  ctx.fillStyle = '#262c3c'; ctx.fillRect(mx + mw * 0.04, H * 0.42, mw * 0.92, H * 0.50);
  const rng = makeRng(362);
  for (let r = 0; r < 6; r++) {
    ctx.fillStyle = 'rgba(120,125,135,0.8)'; ctx.fillRect(mx + mw * 0.05, H * (0.445 + r * 0.079), mw * 0.90, H * 0.012);
    for (let c = 0; c < 14; c++) {
      ctx.fillStyle = `hsl(${(rng() * 360) | 0},${22 + rng() * 20 | 0}%,${36 + rng() * 20 | 0}%)`;
      ctx.fillRect(mx + mw * (0.065 + c * 0.064), H * (0.452 + r * 0.079), mw * 0.05, H * 0.064);
    }
  }
  // glass sheen
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(mx + mw * 0.15, H * 0.42); ctx.lineTo(mx + mw * 0.34, H * 0.42); ctx.lineTo(mx + mw * 0.16, H * 0.92); ctx.lineTo(mx - mw * 0.03, H * 0.92); ctx.fill();
  ctx.beginPath(); ctx.moveTo(mx + mw * 0.62, H * 0.42); ctx.lineTo(mx + mw * 0.68, H * 0.42); ctx.lineTo(mx + mw * 0.5, H * 0.92); ctx.lineTo(mx + mw * 0.44, H * 0.92); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#cfd2d6'; ctx.lineWidth = 8; ctx.strokeRect(mx + mw * 0.04, H * 0.42, mw * 0.92, H * 0.50);
  // navy TSUTAYA band
  ctx.fillStyle = '#17264e'; ctx.fillRect(mx, H * 0.41, mw, H * 0.0); // spacer
  // ---- RIGHT: TSUTAYA (0.64 .. 1)
  const tx = W * 0.64, tw = W * 0.36;
  ctx.fillStyle = '#e6e1d5'; ctx.fillRect(tx, 0, tw, H);
  ctx.fillStyle = '#17264e'; ctx.fillRect(tx, H * 0.055, tw, H * 0.185);
  ctx.fillStyle = '#f2c81e'; ctx.fillRect(tx, H * 0.225, tw, H * 0.02);
  txt(ctx, 'TSUTAYA', tx + tw * 0.5, H * 0.15, H * 0.12, '#f6d32c', { maxW: tw * 0.88, weight: 900, font: FONT });
  // subtitle
  txt(ctx, 'BOOKS ・ CD ・ DVD', tx + tw * 0.5, H * 0.262, H * 0.032, '#3b4a70', { weight: 700, faux: false });
  // shelves in window
  ctx.fillStyle = '#232a3a'; ctx.fillRect(tx + tw * 0.05, H * 0.34, tw * 0.90, H * 0.58);
  for (let r = 0; r < 7; r++) {
    ctx.fillStyle = 'rgba(125,130,140,0.8)'; ctx.fillRect(tx + tw * 0.055, H * (0.36 + r * 0.081), tw * 0.89, H * 0.010);
    for (let c = 0; c < 13; c++) {
      ctx.fillStyle = `hsl(${(rng() * 360) | 0},${20 + rng() * 18 | 0}%,${34 + rng() * 20 | 0}%)`;
      ctx.fillRect(tx + tw * (0.07 + c * 0.068), H * (0.366 + r * 0.081), tw * 0.054, H * 0.068);
    }
  }
  // glass sheen
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(tx + tw * 0.12, H * 0.34); ctx.lineTo(tx + tw * 0.30, H * 0.34); ctx.lineTo(tx + tw * 0.12, H * 0.92); ctx.lineTo(tx - tw * 0.06, H * 0.92); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#e8e5dd'; ctx.lineWidth = 10; ctx.strokeRect(tx + tw * 0.05, H * 0.34, tw * 0.90, H * 0.58);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx + tw * 0.5, H * 0.34); ctx.lineTo(tx + tw * 0.5, H * 0.92); ctx.stroke();
  // base
  ctx.fillStyle = '#3e3a36'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, H * 0.935, W, 4);
  edgeShade(ctx, W, H, 0.2);
}

export function texPearlAnnex(ctx, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#f4efe8'); g.addColorStop(1, '#e7e0d6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // top pink band
  ctx.fillStyle = '#c2255c'; ctx.fillRect(0, 0, W, H * 0.05);
  ctx.fillStyle = '#e8c66a'; ctx.fillRect(0, H * 0.05, W, H * 0.012);
  // sign
  const sy = H * 0.085;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(W * 0.08, sy, W * 0.84, H * 0.16);
  ctx.strokeStyle = '#c2255c'; ctx.lineWidth = 8; ctx.strokeRect(W * 0.08, sy, W * 0.84, H * 0.16);
  txt(ctx, 'PEARL ANNEX', W * 0.5, sy + H * 0.082, H * 0.095, '#c2255c', { maxW: W * 0.76, weight: 900, font: SERIF });
  // small diamonds
  for (const dx of [W * 0.11, W * 0.89]) {
    ctx.save(); ctx.translate(dx, sy + H * 0.08); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#e2b84a'; ctx.fillRect(-H * 0.022, -H * 0.022, H * 0.044, H * 0.044); ctx.restore();
  }
  // vertical pink banners
  for (const bx of [W * 0.03, W * 0.835]) {
    fillRR(ctx, bx, H * 0.30, W * 0.135, H * 0.60, 3, '#e0559a', '#ffffff', 4);
    vtxt(ctx, 'パール', bx + W * 0.0675, H * 0.33, W * 0.085, '#ffffff', { weight: 900, gap: 1.08 });
    txt(ctx, 'ジュエリー', bx + W * 0.0675, H * 0.84, W * 0.026, '#ffe3ef', { maxW: W * 0.12 });
  }
  // glass display center
  const gx = W * 0.20, gy = H * 0.30, gw = W * 0.59, gh = H * 0.58;
  warmInterior(ctx, gx, gy, gw, gh, { top: '#fffaf0', mid: '#f6ead4', bot: '#d8c3a2', cols: 4, seed: 371, shelf: 'rgba(190,150,90,0.30)' });
  // jewelry sparkles: little diamonds
  const rng = makeRng(372);
  for (let i = 0; i < 26; i++) {
    const x = gx + gw * (0.08 + rng() * 0.84), y = gy + gh * (0.30 + rng() * 0.55);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = rng() < 0.5 ? '#ffffff' : '#ffe9a8';
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }
  ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = 10; ctx.strokeRect(gx, gy, gw, gh);
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx + gw * 0.33, gy); ctx.lineTo(gx + gw * 0.33, gy + gh); ctx.moveTo(gx + gw * 0.66, gy); ctx.lineTo(gx + gw * 0.66, gy + gh); ctx.stroke();
  // red small PEARL plate above door
  fillRR(ctx, W * 0.40, H * 0.27, W * 0.20, H * 0.06, 3, '#b0203f');
  txt(ctx, 'PEARL', W * 0.5, H * 0.30, H * 0.048, '#fff', { weight: 900, font: SERIF });
  // base
  tileGrid(ctx, 0, H * 0.90, W, H * 0.10, 120, 60, '#cfc6b8', '#a79d8c', 373, 4, 2);
  edgeShade(ctx, W, H, 0.2);
}

export function texMatsukiyo(ctx, W, H) {
  ctx.fillStyle = '#f2f0ea'; ctx.fillRect(0, 0, W, H);
  // yellow band
  const by = H * 0.035, bh = H * 0.21;
  const g = ctx.createLinearGradient(0, by, 0, by + bh);
  g.addColorStop(0, '#ffe23a'); g.addColorStop(1, '#f3ca10');
  ctx.fillStyle = g; ctx.fillRect(0, by, W, bh);
  ctx.fillStyle = '#1f4fa8'; ctx.fillRect(0, by + bh, W, H * 0.025);
  // white plate
  fillRR(ctx, W * 0.02, by + bh * 0.18, W * 0.20, bh * 0.44, 4, '#ffffff');
  txt(ctx, 'Matsumoto Kiyoshi', W * 0.12, by + bh * 0.40, bh * 0.16, '#1f4fa8', { maxW: W * 0.19, weight: 800, faux: false });
  // main マツモトキヨシ
  txt(ctx, 'マツモトキヨシ', W * 0.585, by + bh * 0.52, bh * 0.62, '#1c49a4', { maxW: W * 0.64, stroke: '#ffffff', strokeW: bh * 0.10 });
  // storefront: bright interior shelves
  const sy = by + bh + H * 0.03, sh = H * 0.60;
  const ig = ctx.createLinearGradient(0, sy, 0, sy + sh);
  ig.addColorStop(0, '#fffdf2'); ig.addColorStop(0.5, '#f8f1de'); ig.addColorStop(1, '#ddd2bb');
  ctx.fillStyle = ig; ctx.fillRect(W * 0.02, sy, W * 0.96, sh);
  // ceiling fluorescent rows
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) ctx.fillRect(W * (0.05 + c * 0.155), sy + sh * (0.05 + r * 0.075), W * 0.11, sh * 0.022);
  // shelves: columns of colorful goods
  const rng = makeRng(381);
  const colsN = 6;
  for (let c = 0; c < colsN; c++) {
    const cx = W * (0.035 + c * 0.158), cw = W * 0.148;
    for (let r = 0; r < 4; r++) {
      const ry = sy + sh * (0.22 + r * 0.175);
      ctx.fillStyle = 'rgba(120,105,85,0.75)'; ctx.fillRect(cx, ry + sh * 0.125, cw, sh * 0.02);
      for (let k = 0; k < 12; k++) {
        ctx.fillStyle = `hsl(${(rng() * 360) | 0},${26 + rng() * 20 | 0}%,${46 + rng() * 18 | 0}%)`;
        ctx.fillRect(cx + cw * (0.015 + k * 0.082), ry + sh * (0.025 + rng() * 0.02), cw * 0.065, sh * 0.10);
      }
    }
  }
  // glass sheen over shelves
  ctx.save(); ctx.globalAlpha = 0.20; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(W * 0.10, sy); ctx.lineTo(W * 0.26, sy); ctx.lineTo(W * 0.14, sy + sh * 0.72); ctx.lineTo(W * 0.02, sy + sh * 0.72); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W * 0.58, sy); ctx.lineTo(W * 0.64, sy); ctx.lineTo(W * 0.52, sy + sh * 0.72); ctx.lineTo(W * 0.46, sy + sh * 0.72); ctx.fill();
  ctx.restore();
  // promo posters along bottom
  const po = [['特価', '298', '#e5221e'], ['10%OFF', '398', '#e5221e'], ['お買得', '598', '#1f4fa8'], ['新発売', '980', '#e5221e'], ['セール', '198', '#e5221e']];
  po.forEach((p, i) => {
    const x = W * (0.05 + i * 0.185), y = sy + sh * 0.72, w = W * 0.155, h = sh * 0.25;
    fillRR(ctx, x, y, w, h, 3, '#fff8d8', '#d51c18', 5);
    txt(ctx, p[0], x + w * 0.5, y + h * 0.22, h * 0.24, p[2], { maxW: w * 0.86 });
    txt(ctx, p[1] + '円', x + w * 0.5, y + h * 0.68, h * 0.42, '#e5221e', { maxW: w * 0.88, stroke: '#fff', strokeW: h * 0.05 });
  });
  // blue vertical banner right
  fillRR(ctx, W * 0.94, sy + sh * 0.04, W * 0.052, sh * 0.92, 3, '#1f4fa8');
  vtxt(ctx, '格安', W * 0.966, sy + sh * 0.10, W * 0.044, '#ffffff');
  // door frame lines
  ctx.strokeStyle = '#cfcac0'; ctx.lineWidth = 6;
  for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(W * (0.02 + c * 0.24), sy); ctx.lineTo(W * (0.02 + c * 0.24), sy + sh); ctx.stroke(); }
  ctx.strokeRect(W * 0.02, sy, W * 0.96, sh);
  // base
  tileGrid(ctx, 0, H * 0.915, W, H * 0.085, 90, 50, '#d2cfc8', '#a7a49c', 382, 3, 2);
  edgeShade(ctx, W, H, 0.18);
}

export function texIkkenme(ctx, W, H) {
  // red facade body
  ctx.fillStyle = '#8c1420'; ctx.fillRect(0, 0, W, H);
  // big sign board
  const sx = W * 0.015, sy = H * 0.02, sw = W * 0.97, sh = H * 0.36;
  const g = ctx.createLinearGradient(0, sy, 0, sy + sh);
  g.addColorStop(0, '#d2142d'); g.addColorStop(1, '#a80f22');
  fillRR(ctx, sx, sy, sw, sh, 6, g, '#ffe23a', 8);
  // yellow top strip
  ctx.fillStyle = '#ffd51e'; ctx.fillRect(sx + 10, sy + 8, sw - 20, sh * 0.16);
  txt(ctx, '大衆酒場 ・ 一軒め酒場', sx + sw * 0.30, sy + sh * 0.085, sh * 0.115, '#1f1a17', { maxW: sw * 0.54 });
  txt(ctx, 'せんべろ', sx + sw * 0.84, sy + sh * 0.085, sh * 0.095, '#b31422', { maxW: sw * 0.26 });
  // main texts
  txt(ctx, '一軒め酒場', sx + sw * 0.30, sy + sh * 0.56, sh * 0.30, '#ffffff', { maxW: sw * 0.55, stroke: '#7a0c19', strokeW: sh * 0.04, shadow: 'rgba(50,5,10,0.6)' });
  txt(ctx, '190円', sx + sw * 0.79, sy + sh * 0.67, sh * 0.60, '#ffe11f', { maxW: sw * 0.40, stroke: '#7a0c19', strokeW: sh * 0.07, shadow: 'rgba(40,5,8,0.7)' });
  txt(ctx, '生ビール・サワー・ハイボール 全品', sx + sw * 0.30, sy + sh * 0.86, sh * 0.085, '#ffe9c4', { maxW: sw * 0.54, weight: 700 });
  // small yellow plate '190円' left
  fillRR(ctx, sx + 14, sy + sh * 0.30, sw * 0.09, sh * 0.55, 4, '#ffd51e');
  vtxt(ctx, '均一', sx + 14 + sw * 0.045, sy + sh * 0.33, sw * 0.048, '#b31422');
  // lantern row
  lanternRow(ctx, W * 0.03, sy + sh + H * 0.005, W * 0.94, 12, H * 0.125, '一軒め', '#b3201d');
  // storefront
  const gy = sy + sh + H * 0.145;
  warmInterior(ctx, W * 0.16, gy, W * 0.42, H - gy - H * 0.03, { top: '#ffe6ad', mid: '#f1b465', bot: '#9c6234', cols: 4, seed: 391 });
  // black noren
  ctx.fillStyle = '#191817';
  for (let i = 0; i < 4; i++) ctx.fillRect(W * (0.16 + i * 0.105), gy, W * 0.10, H * 0.15);
  txt(ctx, '一軒め酒場', W * 0.37, gy + H * 0.075, H * 0.08, '#fff', { maxW: W * 0.38 });
  // door frame
  ctx.strokeStyle = '#4a0d13'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.16, gy, W * 0.42, H - gy - H * 0.03);
  // right red wall with posters & glass
  poster(ctx, W * 0.62, gy + H * 0.02, W * 0.15, H * 0.20, { bg: '#fff4d8', title: '名物', big: 'もつ煮', color: '#b31422', sub: '¥390' });
  poster(ctx, W * 0.80, gy + H * 0.02, W * 0.16, H * 0.20, { bg: '#ffd51e', title: 'ハイボール', big: '190円', color: '#1f1a17', bigColor: '#b31422' });
  // door (right)
  warmInterior(ctx, W * 0.62, gy + H * 0.25, W * 0.33, H - gy - H * 0.27, { top: '#ffe6ad', mid: '#f0b162', bot: '#965d30', cols: 2, seed: 392 });
  ctx.strokeStyle = '#4a0d13'; ctx.lineWidth = 8; ctx.strokeRect(W * 0.62, gy + H * 0.25, W * 0.33, H - gy - H * 0.27);
  // red pillars
  ctx.fillStyle = '#6f0f19'; ctx.fillRect(0, 0, W * 0.02, H); ctx.fillRect(W * 0.98, 0, W * 0.02, H); ctx.fillRect(W * 0.59, gy - H * 0.02, W * 0.022, H);
  edgeShade(ctx, W, H, 0.22);
}

export function texMatsuya(ctx, W, H) {
  ctx.fillStyle = '#ece8df'; ctx.fillRect(0, 0, W, H);
  // yellow sign band
  const by = H * 0.035, bh = H * 0.21;
  ctx.fillStyle = '#f7c81e'; ctx.fillRect(0, by, W, bh);
  ctx.fillStyle = '#e7b400'; ctx.fillRect(0, by + bh - H * 0.025, W, H * 0.025);
  // blue 松屋
  txt(ctx, '松屋', W * 0.24, by + bh * 0.50, bh * 0.72, '#17479a', { maxW: W * 0.36, stroke: '#ffffff', strokeW: bh * 0.08 });
  // plate
  fillRR(ctx, W * 0.44, by + bh * 0.20, W * 0.34, bh * 0.34, 3, '#17479a');
  txt(ctx, '牛めし・カレー・定食', W * 0.61, by + bh * 0.375, bh * 0.20, '#ffffff', { maxW: W * 0.32 });
  fillRR(ctx, W * 0.44, by + bh * 0.60, W * 0.34, bh * 0.26, 3, '#d5231e');
  txt(ctx, '24時間営業', W * 0.61, by + bh * 0.735, bh * 0.20, '#ffffff', { maxW: W * 0.32 });
  // right small white plate
  fillRR(ctx, W * 0.81, by + bh * 0.25, W * 0.16, bh * 0.5, 3, '#ffffff', '#17479a', 4);
  txt(ctx, '牛めし', W * 0.89, by + bh * 0.50, bh * 0.24, '#17479a', { maxW: W * 0.14 });
  // storefront glass
  const sy = by + bh + H * 0.025, sh = H * 0.62;
  warmInterior(ctx, W * 0.03, sy, W * 0.94, sh, { top: '#fff2cf', mid: '#f5ce93', bot: '#b98350', cols: 5, seed: 401 });
  // food posters
  const items = [['牛めし', '¥430', '#7a3d16'], ['カレー', '¥560', '#8a4a15'], ['豚汁', '¥200', '#6e8a3a'], ['定食', '¥690', '#7a3d16']];
  items.forEach((it, i) => {
    const x = W * (0.05 + i * 0.165), y = sy + sh * 0.42, w = W * 0.145, h = sh * 0.50;
    fillRR(ctx, x, y, w, h, 4, '#fffaf0', '#e31e1e', 5);
    // bowl
    ctx.fillStyle = it[2]; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.46, w * 0.34, h * 0.17, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f0d28e'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.42, w * 0.32, h * 0.10, 0, 0, Math.PI * 2); ctx.fill();
    txt(ctx, it[0], x + w * 0.5, y + h * 0.12, h * 0.14, '#b31616', { maxW: w * 0.88 });
    txt(ctx, it[1], x + w * 0.5, y + h * 0.84, h * 0.2, '#e31e1e', { maxW: w * 0.88 });
  });
  // frames
  ctx.strokeStyle = '#f4f1e9'; ctx.lineWidth = 10;
  ctx.strokeRect(W * 0.03, sy, W * 0.94, sh);
  ctx.lineWidth = 5;
  for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(W * (0.03 + c * 0.235), sy); ctx.lineTo(W * (0.03 + c * 0.235), sy + sh); ctx.stroke(); }
  // orange band bottom
  ctx.fillStyle = '#e86b1a'; ctx.fillRect(0, H * 0.905, W, H * 0.06);
  ctx.fillStyle = '#2c2c2c'; ctx.fillRect(0, H * 0.965, W, H * 0.035);
  // left orange arch hint
  ctx.fillStyle = '#e86b1a'; ctx.fillRect(0, sy - 4, W * 0.02, sh + 8);
  edgeShade(ctx, W, H, 0.2);
}

export function texNovum(ctx, W, H) {
  // orange brick
  brick(ctx, 0, 0, W, H, 46, 20, '#de7a25', '#cf6a1b', '#b8500f', 411);
  // top-left white plate 3F 受付 薬店
  fillRR(ctx, W * 0.03, H * 0.03, W * 0.27, H * 0.14, 4, '#f7f4ec', '#5a5a5a', 4);
  txt(ctx, '3F 受付', W * 0.165, H * 0.065, H * 0.042, '#2d4a9c', { maxW: W * 0.24 });
  txt(ctx, '薬店', W * 0.165, H * 0.125, H * 0.055, '#1e8a4b', { maxW: W * 0.22 });
  // big NOVUM letters
  const letters = ['N', 'O', 'V', 'U', 'M'];
  const cols = ['#1f55d1', '#f6c81c', '#d8301f', '#2f9f48', '#e23a7a'];
  const cy = H * 0.36, size = H * 0.20;
  letters.forEach((ch, i) => {
    const x = W * (0.20 + i * 0.15);
    const rot = [-0.10, 0.06, -0.05, 0.08, -0.04][i];
    ctx.save(); ctx.translate(x, cy + Math.sin(i * 1.7) * H * 0.035); ctx.rotate(rot);
    ctx.font = `900 ${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(20,10,5,0.65)'; ctx.lineWidth = size * 0.16; ctx.strokeText(ch, size * 0.05, size * 0.07);
    ctx.strokeStyle = '#fffdf6'; ctx.lineWidth = size * 0.14; ctx.strokeText(ch, 0, 0);
    ctx.fillStyle = cols[i]; ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  // white plate below
  fillRR(ctx, W * 0.26, H * 0.50, W * 0.50, H * 0.07, 3, '#fffdf5', '#b9b3a4', 3);
  txt(ctx, '2F 受付 ・ ゲーム・カラオケ・麻雀', W * 0.51, H * 0.535, H * 0.036, '#3a3a3a', { maxW: W * 0.47 });
  // ground floor gray tile
  tileGrid(ctx, 0, H * 0.62, W, H * 0.38, 56, 44, '#c9c7c1', '#a09d96', 412, 4, 2);
  // orange arch doorway
  ctx.save();
  ctx.beginPath(); ctx.moveTo(W * 0.10, H); ctx.lineTo(W * 0.10, H * 0.78); ctx.arc(W * 0.23, H * 0.78, W * 0.13, Math.PI, 0); ctx.lineTo(W * 0.36, H); ctx.closePath();
  ctx.fillStyle = '#e0731c'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(W * 0.135, H); ctx.lineTo(W * 0.135, H * 0.79); ctx.arc(W * 0.23, H * 0.79, W * 0.095, Math.PI, 0); ctx.lineTo(W * 0.325, H); ctx.closePath();
  ctx.fillStyle = '#4c4038'; ctx.fill(); ctx.clip();
  shutter(ctx, W * 0.12, H * 0.68, W * 0.22, H * 0.34, '#5a544e', 413);
  ctx.restore();
  // orange panel right with small sign
  ctx.fillStyle = '#e0731c'; ctx.fillRect(W * 0.40, H * 0.70, W * 0.20, H * 0.30);
  fillRR(ctx, W * 0.42, H * 0.75, W * 0.16, H * 0.16, 3, '#fffdf5');
  txt(ctx, 'NOVUM', W * 0.50, H * 0.80, H * 0.052, '#e0731c', { maxW: W * 0.14 });
  txt(ctx, '2F', W * 0.50, H * 0.86, H * 0.04, '#3a3a3a', { maxW: W * 0.14 });
  // right window with white frame
  ctx.fillStyle = '#f2eee4'; ctx.fillRect(W * 0.64, H * 0.70, W * 0.32, H * 0.22);
  glass(ctx, W * 0.66, H * 0.72, W * 0.28, H * 0.18, { c1: '#cfdfe8', c2: '#8fa8b8', c3: '#5d7688', c4: '#a5bcc9', c5: '#7e98a8', ref: 0.2 });
  // base dark
  ctx.fillStyle = '#3c3a36'; ctx.fillRect(0, H * 0.96, W, H * 0.04);
  edgeShade(ctx, W, H, 0.2);
}

export function texVario(ctx, W, H) {
  // dark gray brick
  brick(ctx, 0, 0, W, H, 44, 18, '#46464e', '#3a3a42', '#26262b', 421);
  // framed photos
  for (let i = 0; i < 3; i++) {
    const x = W * (0.08 + i * 0.30), y = H * (0.06 + (i % 2) * 0.03), w = W * 0.20, h = H * 0.19;
    ctx.fillStyle = '#17171a'; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    const pg = ctx.createLinearGradient(x, y, x + w, y + h);
    pg.addColorStop(0, '#c9c6bf'); pg.addColorStop(0.5, '#8d8a84'); pg.addColorStop(1, '#e6e3dc');
    ctx.fillStyle = pg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(40,40,40,0.55)'; ctx.beginPath(); ctx.ellipse(x + w * 0.5, y + h * 0.55, w * 0.20, h * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Vario script
  txt(ctx, 'Vario', W * 0.52, H * 0.36, H * 0.15, '#f3efe6', { weight: 700, font: `italic 700 ${H * 0.15}px ${SERIF}`, faux: false, shadow: 'rgba(0,0,0,0.5)' });
  txt(ctx, 'CAFE & BAR', W * 0.52, H * 0.435, H * 0.035, '#cfc9bb', { weight: 600, faux: false, font: SERIF });
  // dark wood cornice
  ctx.fillStyle = '#3a2a1f'; ctx.fillRect(0, H * 0.47, W, H * 0.07);
  ctx.fillStyle = '#5b4331'; ctx.fillRect(0, H * 0.47, W, H * 0.015);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, H * 0.53, W, H * 0.012);
  // shutter door left
  shutter(ctx, W * 0.06, H * 0.55, W * 0.52, H * 0.41, '#5c5e63', 422);
  ctx.strokeStyle = '#2f2f34'; ctx.lineWidth = 8; ctx.strokeRect(W * 0.06, H * 0.55, W * 0.52, H * 0.41);
  // right door dark glass
  ctx.fillStyle = '#20232a'; ctx.fillRect(W * 0.64, H * 0.55, W * 0.30, H * 0.41);
  glass(ctx, W * 0.66, H * 0.57, W * 0.26, H * 0.30, { c1: '#5a6a78', c2: '#3a4754', c3: '#1f2830', c4: '#485866', c5: '#26323c', ref: 0.15 });
  // Italian tricolor lantern on wall
  const lx = W * 0.78, ly = H * 0.66, lr = W * 0.075;
  ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fillStyle = '#f4f0e6'; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#2f9a52'; ctx.fillRect(lx - lr, ly - lr, lr * 0.8, lr * 2);
  ctx.fillStyle = '#d5322c'; ctx.fillRect(lx + lr * 0.2, ly - lr, lr * 0.8, lr * 2);
  ctx.fillStyle = '#f6b62c'; ctx.fillRect(lx - lr * 0.3, ly - lr * 0.12, lr * 0.6, lr * 0.24);
  ctx.restore();
  ctx.lineWidth = 5; ctx.strokeStyle = '#2a2a2e'; ctx.stroke();
  // small red Vario hanging-plate painted
  fillRR(ctx, W * 0.05, H * 0.80, W * 0.42, H * 0.11, 4, '#8d2027');
  txt(ctx, 'Vario', W * 0.26, H * 0.855, H * 0.075, '#f6efe2', { font: `italic 700 ${H * 0.075}px ${SERIF}`, faux: false });
  // base
  ctx.fillStyle = '#2a2a2e'; ctx.fillRect(0, H * 0.955, W, H * 0.045);
  edgeShade(ctx, W, H, 0.22);
}

export function texKitchenOrigin(ctx, W, H) {
  // dark brown wall
  ctx.fillStyle = '#3b2a21'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.04)'; for (let y = 0; y < H; y += 14) ctx.fillRect(0, y, W, 3);
  // orange band
  const by = H * 0.035, bh = H * 0.18;
  ctx.fillStyle = '#ef6c1c'; ctx.fillRect(0, by, W, bh);
  // white cube ORIGIN logo
  fillRR(ctx, W * 0.03, by + bh * 0.16, W * 0.15, bh * 0.68, 6, '#f7f4ec', '#2a2a2a', 5);
  txt(ctx, 'ORIGIN', W * 0.105, by + bh * 0.50, bh * 0.24, '#2a2a2a', { maxW: W * 0.135, weight: 800 });
  // text
  txt(ctx, 'KITCHEN ORIGIN', W * 0.59, by + bh * 0.50, bh * 0.52, '#ffffff', { maxW: W * 0.72 });
  // orange 299 banner
  ctx.fillStyle = '#f27b1f'; ctx.fillRect(W * 0.02, by + bh + H * 0.015, W * 0.78, H * 0.075);
  txt(ctx, 'お弁当 ・ おそうざい  299円均一', W * 0.41, by + bh + H * 0.053, H * 0.05, '#fff9ea', { maxW: W * 0.74 });
  // storefront glass with deli interior
  const sy = by + bh + H * 0.10, sh = H * 0.50;
  warmInterior(ctx, W * 0.04, sy, W * 0.74, sh, { top: '#fff1cf', mid: '#f4c98c', bot: '#b07c4b', cols: 5, seed: 431 });
  // bento trays on shelves
  const rng = makeRng(432);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
    const x = W * (0.06 + c * 0.072), y = sy + sh * (0.36 + r * 0.20);
    ctx.fillStyle = '#1e1e1e'; ctx.fillRect(x, y, W * 0.06, sh * 0.12);
    ctx.fillStyle = ['#e8d9a8', '#d57a2e', '#8a4f2a', '#e8b84a', '#6f9a3c', '#c94a2c'][(c + r * 2) % 6];
    ctx.fillRect(x + 3, y + 3, W * 0.06 - 6, sh * 0.05);
    ctx.fillStyle = '#f4efe2'; ctx.fillRect(x + 3, y + sh * 0.07, W * 0.06 - 6, sh * 0.04);
  }
  // poster 290円 etc
  poster(ctx, W * 0.06, sy + sh * 0.06, W * 0.12, sh * 0.24, { bg: '#f7d22c', title: 'からあげ', big: '290円', color: '#b3231f' });
  poster(ctx, W * 0.60, sy + sh * 0.06, W * 0.15, sh * 0.24, { bg: '#fff8e6', title: 'のり弁', big: '299円', color: '#b3231f' });
  // frames
  ctx.strokeStyle = '#26292e'; ctx.lineWidth = 12;
  ctx.strokeRect(W * 0.04, sy, W * 0.74, sh);
  ctx.lineWidth = 5;
  for (let c = 1; c < 4; c++) { ctx.beginPath(); ctx.moveTo(W * (0.04 + c * 0.185), sy); ctx.lineTo(W * (0.04 + c * 0.185), sy + sh); ctx.stroke(); }
  // right door & orange post
  warmInterior(ctx, W * 0.81, sy, W * 0.16, sh * 0.97, { top: '#fff0cc', mid: '#f1c386', bot: '#aa7544', cols: 2, seed: 433 });
  ctx.strokeStyle = '#26292e'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.81, sy, W * 0.16, sh * 0.97);
  ctx.fillStyle = '#ef6c1c'; ctx.fillRect(W * 0.78, 0, W * 0.025, H);
  // bottom dark tiles
  tileGrid(ctx, 0, H * 0.86, W, H * 0.14, 70, 46, '#33261f', '#1f1712', 434, 4, 2);
  // white vertical ORIGIN box sign on right
  fillRR(ctx, W * 0.85, H * 0.42, W * 0.10, H * 0.20, 4, '#f7f4ec', '#333', 4);
  txt(ctx, 'ORIGIN', W * 0.90, H * 0.52, H * 0.04, '#2a2a2a', { maxW: W * 0.09 });
  edgeShade(ctx, W, H, 0.2);
}

export function texManman(ctx, W, H) {
  // black tile wall
  tileGrid(ctx, 0, 0, W, H, 70, 50, '#232326', '#111113', 441, 4, 2);
  // orange sign
  const sx = W * 0.02, sy = H * 0.03, sw = W * 0.96, sh = H * 0.33;
  const g = ctx.createLinearGradient(0, sy, 0, sy + sh);
  g.addColorStop(0, '#f4661c'); g.addColorStop(1, '#e04e12');
  fillRR(ctx, sx, sy, sw, sh, 6, g, '#fff3df', 7);
  // big white ま block
  fillRR(ctx, sx + sw * 0.03, sy + sh * 0.12, sw * 0.26, sh * 0.76, 6, '#fff7e8');
  txt(ctx, 'ま', sx + sw * 0.16, sy + sh * 0.52, sh * 0.62, '#e04e12', { maxW: sw * 0.22 });
  txt(ctx, '居酒屋 天空×2', sx + sw * 0.63, sy + sh * 0.24, sh * 0.17, '#fff7e8', { maxW: sw * 0.66 });
  txt(ctx, 'まんまん', sx + sw * 0.63, sy + sh * 0.60, sh * 0.44, '#ffffff', { maxW: sw * 0.64, stroke: '#a8340a', strokeW: sh * 0.05 });
  txt(ctx, 'MAN-MAN  食べ飲み放題', sx + sw * 0.63, sy + sh * 0.88, sh * 0.10, '#ffe9d2', { maxW: sw * 0.64 });
  // lantern row
  lanternRow(ctx, W * 0.03, sy + sh + H * 0.006, W * 0.94, 8, H * 0.115, 'まんまん', '#b3201d');
  // storefront: warm open kitchen window
  const gy = sy + sh + H * 0.135;
  warmInterior(ctx, W * 0.06, gy, W * 0.60, H * 0.355, { top: '#ffe3a6', mid: '#f2ae5e', bot: '#94592c', cols: 4, seed: 442 });
  // menu tags hanging
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(W * (0.07 + i * 0.072), gy, W * 0.045, H * 0.075);
    txt(ctx, ['焼鳥', '刺身', 'もつ', '唐揚', '枝豆', '酒', '寿司', '鍋'][i], W * (0.0925 + i * 0.072), gy + H * 0.037, W * 0.026, '#3a2a1a', { maxW: W * 0.04 });
  }
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.06, gy, W * 0.60, H * 0.355);
  // door right
  warmInterior(ctx, W * 0.68, gy, W * 0.28, H * 0.355, { top: '#ffe3a6', mid: '#eda75a', bot: '#8a5228', cols: 2, seed: 443 });
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.68, gy, W * 0.28, H * 0.355);
  // menu posters
  poster(ctx, W * 0.69, gy + H * 0.02, W * 0.12, H * 0.16, { bg: '#fff4d8', title: '生ビール', big: '290円', color: '#b3201d' });
  poster(ctx, W * 0.83, gy + H * 0.02, W * 0.12, H * 0.16, { bg: '#f7d22c', title: 'ハイボール', big: '99円', color: '#1f1a17', bigColor: '#b3201d' });
  // base
  ctx.fillStyle = '#131315'; ctx.fillRect(0, H * 0.955, W, H * 0.045);
  edgeShade(ctx, W, H, 0.2);
}

export function texToHeart(ctx, W, H) {
  ctx.fillStyle = '#efe9dd'; ctx.fillRect(0, 0, W, H);
  // top sign
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(W * 0.04, H * 0.05, W * 0.92, H * 0.15);
  ctx.strokeStyle = '#c94a6a'; ctx.lineWidth = 6; ctx.strokeRect(W * 0.04, H * 0.05, W * 0.92, H * 0.15);
  // heart
  const hx = W * 0.18, hy = H * 0.125, hs = H * 0.045;
  ctx.fillStyle = '#d6335c';
  ctx.beginPath(); ctx.moveTo(hx, hy + hs); ctx.bezierCurveTo(hx - hs * 1.5, hy - hs * 0.2, hx - hs * 0.5, hy - hs * 1.2, hx, hy - hs * 0.35); ctx.bezierCurveTo(hx + hs * 0.5, hy - hs * 1.2, hx + hs * 1.5, hy - hs * 0.2, hx, hy + hs); ctx.fill();
  txt(ctx, 'to Heart', W * 0.58, H * 0.128, H * 0.10, '#c2335c', { font: `italic 800 ${H * 0.10}px ${SERIF}`, faux: false, maxW: W * 0.62 });
  // mid window glass warm
  warmInterior(ctx, W * 0.08, H * 0.30, W * 0.84, H * 0.35, { top: '#fff0cf', mid: '#eec28a', bot: '#a87647', cols: 3, seed: 451 });
  ctx.strokeStyle = '#8a6a4a'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.08, H * 0.30, W * 0.84, H * 0.35);
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.30); ctx.lineTo(W * 0.5, H * 0.65); ctx.stroke();
  poster(ctx, W * 0.11, H * 0.33, W * 0.20, H * 0.22, { bg: '#fff6e6', title: 'ランチ', big: '980円', color: '#b3201d' });
  // door
  ctx.fillStyle = '#5d3d24'; ctx.fillRect(W * 0.08, H * 0.68, W * 0.84, H * 0.26);
  warmInterior(ctx, W * 0.16, H * 0.70, W * 0.68, H * 0.24, { top: '#ffecc4', mid: '#e8b97d', bot: '#9a6b3f', cols: 3, seed: 452 });
  ctx.strokeStyle = '#5d3d24'; ctx.lineWidth = 10; ctx.strokeRect(W * 0.16, H * 0.70, W * 0.68, H * 0.24);
  ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.70); ctx.lineTo(W * 0.5, H * 0.94); ctx.stroke();
  ctx.fillStyle = '#3c2817'; ctx.fillRect(0, H * 0.94, W, H * 0.06);
  edgeShade(ctx, W, H, 0.2);
}

/* ---------------------------------------------------------------- station / train */

export function texTrainSide(ctx, W, H) {
  // maroon body
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#8a2540'); g.addColorStop(0.12, '#7c1d38'); g.addColorStop(0.86, '#6b162f'); g.addColorStop(1, '#4a0f20');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // roof line light
  ctx.fillStyle = '#a94d66'; ctx.fillRect(0, 0, W, H * 0.05);
  // skirt
  ctx.fillStyle = '#3a3d42'; ctx.fillRect(0, H * 0.90, W, H * 0.10);
  // cream stripe under windows
  ctx.fillStyle = '#e8d7b0'; ctx.fillRect(0, H * 0.66, W, H * 0.03);
  // windows + doors
  const winY = H * 0.20, winH = H * 0.42;
  const drawWin = (x, w) => {
    const wg = ctx.createLinearGradient(x, winY, x, winY + winH);
    wg.addColorStop(0, '#e6dfc4'); wg.addColorStop(0.35, '#b9c3bd'); wg.addColorStop(1, '#5c6b6e');
    ctx.fillStyle = '#2c2a28'; ctx.fillRect(x - 5, winY - 6, w + 10, winH + 12);
    ctx.fillStyle = wg; ctx.fillRect(x, winY, w, winH);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(x + w * 0.1, winY); ctx.lineTo(x + w * 0.3, winY); ctx.lineTo(x + w * 0.1, winY + winH); ctx.lineTo(x - w * 0.05, winY + winH); ctx.fill();
    ctx.fillStyle = '#3b3a38'; ctx.fillRect(x + w * 0.5 - 3, winY, 6, winH);
  };
  // layout per car: W = 1024
  drawWin(W * 0.035, W * 0.150); drawWin(W * 0.205, W * 0.150);
  // door 1
  const door = (x, w) => {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x, H * 0.10, w, H * 0.86);
    ctx.strokeStyle = '#3a1018'; ctx.lineWidth = 4; ctx.strokeRect(x, H * 0.10, w, H * 0.86);
    ctx.beginPath(); ctx.moveTo(x + w * 0.5, H * 0.10); ctx.lineTo(x + w * 0.5, H * 0.96); ctx.stroke();
    drawWin(x + w * 0.12, w * 0.30); drawWin(x + w * 0.58, w * 0.30);
  };
  door(W * 0.385, W * 0.115);
  drawWin(W * 0.525, W * 0.150); drawWin(W * 0.695, W * 0.150);
  door(W * 0.865, W * 0.115);
  // small gold emblem
  ctx.fillStyle = '#c9a34a'; ctx.beginPath(); ctx.arc(W * 0.19, H * 0.80, H * 0.045, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b162f'; txt(ctx, 'H', W * 0.19, H * 0.80, H * 0.06, '#6b162f');
  // car number
  txt(ctx, '十三 5200', W * 0.66, H * 0.80, H * 0.06, 'rgba(240,230,210,0.75)', { weight: 700 });
  // grime
  speckle(ctx, 0, 0, W, H, 300, 501, ['rgba(0,0,0,0.10)', 'rgba(255,255,255,0.04)'], 1, 3);
}

export function texTrainEmissive(ctx, W, H) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const winY = H * 0.20, winH = H * 0.42;
  const lit = (x, w) => {
    const g = ctx.createLinearGradient(x, winY, x, winY + winH);
    g.addColorStop(0, '#fff6d4'); g.addColorStop(0.5, '#ffd98a'); g.addColorStop(1, '#e2a656');
    ctx.fillStyle = g; ctx.fillRect(x, winY, w, winH);
    ctx.fillStyle = '#000'; ctx.fillRect(x + w * 0.5 - 3, winY, 6, winH);
    // silhouettes of seats / straps
    ctx.fillStyle = 'rgba(90,50,20,0.55)';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + w * (0.1 + i * 0.22), winY + winH * 0.62, w * 0.13, winH * 0.38);
  };
  lit(W * 0.035, W * 0.150); lit(W * 0.205, W * 0.150);
  const door = (x, w) => { lit(x + w * 0.12, w * 0.30); lit(x + w * 0.58, w * 0.30); };
  door(W * 0.385, W * 0.115);
  lit(W * 0.525, W * 0.150); lit(W * 0.695, W * 0.150);
  door(W * 0.865, W * 0.115);
}

export function texTrainFront(ctx, W, H) {
  ctx.fillStyle = '#7c1d38'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#4a0f20'; ctx.fillRect(0, H * 0.86, W, H * 0.14);
  // windshield
  fillRR(ctx, W * 0.10, H * 0.10, W * 0.80, H * 0.40, 10, '#1b2228', '#2c2a28', 6);
  glass(ctx, W * 0.13, H * 0.13, W * 0.74, H * 0.34, { c1: '#b9cbd6', c2: '#5d7381', c3: '#2a353e', c4: '#7b93a0', c5: '#3a4a54', ref: 0.25 });
  // destination display
  fillRR(ctx, W * 0.30, H * 0.54, W * 0.40, H * 0.10, 4, '#0d0e10');
  txt(ctx, '十三', W * 0.50, H * 0.592, H * 0.055, '#ffb23a', { maxW: W * 0.34 });
  // headlights
  for (const lx of [W * 0.18, W * 0.82]) {
    ctx.beginPath(); ctx.arc(lx, H * 0.72, W * 0.065, 0, Math.PI * 2); ctx.fillStyle = '#f4f1e2'; ctx.fill();
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 4; ctx.stroke();
  }
  // cream stripe
  ctx.fillStyle = '#e8d7b0'; ctx.fillRect(0, H * 0.86, W, H * 0.03);
  // coupler
  ctx.fillStyle = '#2c2e31'; ctx.fillRect(W * 0.40, H * 0.90, W * 0.20, H * 0.10);
}

export function texViaduct(ctx, W, H) {
  // concrete panels (repeatable)
  tileGrid(ctx, 0, 0, W, H, 256, 128, '#cfc6b4', '#b3aa98', 511, 4, 2.5);
  // top fascia band
  ctx.fillStyle = '#b9ae98'; ctx.fillRect(0, 0, W, H * 0.10);
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(0, H * 0.10, W, 3);
  // green-gray stain band mid
  ctx.fillStyle = 'rgba(105,110,100,0.25)'; ctx.fillRect(0, H * 0.55, W, H * 0.12);
  // panel joints
  ctx.strokeStyle = 'rgba(70,65,58,0.4)'; ctx.lineWidth = 4;
  for (let x = 0; x <= W; x += 256) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, H * 0.5); ctx.lineTo(W, H * 0.5); ctx.stroke();
  speckle(ctx, 0, 0, W, H, 500, 512, ['rgba(0,0,0,0.08)', 'rgba(255,255,255,0.05)', 'rgba(80,70,50,0.06)'], 1, 4);
  // water streaks
  const rng = makeRng(513);
  for (let i = 0; i < 16; i++) { ctx.fillStyle = `rgba(60,55,45,${0.06 + rng() * 0.08})`; const x = rng() * W; ctx.fillRect(x, 0, 3 + rng() * 5, H * (0.3 + rng() * 0.6)); }
}

export function texStationName(ctx, W, H) {
  ctx.fillStyle = '#16181c'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#e9e4d8'; ctx.lineWidth = 6; ctx.strokeRect(5, 5, W - 10, H - 10);
  // Hankyu mark
  fillRR(ctx, W * 0.03, H * 0.18, H * 0.64, H * 0.64, 8, '#8a1f3d', '#f4efe4', 5);
  txt(ctx, 'H', W * 0.03 + H * 0.32, H * 0.52, H * 0.5, '#ffffff', { weight: 900 });
  // 阪急 small
  fillRR(ctx, W * 0.14, H * 0.22, W * 0.13, H * 0.56, 4, '#f2eee4');
  txt(ctx, '阪急', W * 0.205, H * 0.51, H * 0.36, '#16181c', { maxW: W * 0.11 });
  // 十三駅 big
  txt(ctx, '十三駅', W * 0.50, H * 0.50, H * 0.66, '#f8f5ec', { maxW: W * 0.44, stroke: '#16181c', strokeW: 6 });
  txt(ctx, 'JUSO', W * 0.84, H * 0.42, H * 0.24, '#f8f5ec', { weight: 800 });
  txt(ctx, 'Hankyu Railway', W * 0.84, H * 0.70, H * 0.105, 'rgba(240,235,220,0.8)', { weight: 600, faux: false });
}

/* large plaza-side building facades (west / east edges of plaza) */
export function texPlazaSide(seed = 601, kind = 'west') {
  return (ctx, W, H) => {
    // top part: upper floors
    const groundH = H * 0.44;
    const palettes = kind === 'west'
      ? { wall: '#d8d0bf', a: '#b3231d', b: '#f7f2e4', title: 'サミータウン', sub: '十三駅前 東館', accent: '#1f8a4b' }
      : { wall: '#cfd3d6', a: '#1f4fa8', b: '#ffffff', title: '十三駅前ビル', sub: 'カラオケ・居酒屋・事務所', accent: '#c2255c' };
    upperFloors(ctx, W, H - groundH, { wall: palettes.wall, rows: 3, cols: 4, seed, litRate: 0.25, balcony: kind === 'east' });
    ctx.save();
    ctx.translate(0, H - groundH);
    const gh = groundH;
    ctx.fillStyle = '#e8e2d5'; ctx.fillRect(0, 0, W, gh);
    // sign band
    ctx.fillStyle = palettes.a; ctx.fillRect(W * 0.03, gh * 0.04, W * 0.94, gh * 0.22);
    txt(ctx, palettes.title, W * 0.5, gh * 0.152, gh * 0.15, palettes.b, { maxW: W * 0.86 });
    // awnings & shop fronts
    ctx.fillStyle = palettes.accent; ctx.fillRect(W * 0.02, gh * 0.29, W * 0.96, gh * 0.06);
    for (let i = 0; i < 3; i++) {
      const x = W * (0.04 + i * 0.32), w = W * 0.28;
      warmInterior(ctx, x, gh * 0.40, w, gh * 0.48, { top: '#fff0cf', mid: '#eec28a', bot: '#a87647', cols: 3, seed: seed + i });
      ctx.strokeStyle = '#5a4a3a'; ctx.lineWidth = 8; ctx.strokeRect(x, gh * 0.40, w, gh * 0.48);
    }
    fillRR(ctx, W * 0.37, gh * 0.50, W * 0.26, gh * 0.16, 4, '#fff8e6', '#b3231d', 4);
    txt(ctx, palettes.sub, W * 0.5, gh * 0.58, gh * 0.07, '#333', { maxW: W * 0.24 });
    ctx.fillStyle = '#3c3a36'; ctx.fillRect(0, gh * 0.93, W, gh * 0.07);
    ctx.restore();
    edgeShade(ctx, W, H, 0.2);
  };
}
