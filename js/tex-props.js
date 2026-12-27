/* tex-props.js — hanging signs, EKIMAE DORI boards, A-boards, small props */
import { FONT, SERIF, txt, fitTxt, vtxt, fillRR, rr } from './tex-core.js';

/* yellow EKIMAE DORI street-lamp plate (repeated along arcade) */
export function texEkimaeDori(ctx, W, H) {
  // dark green frame
  fillRR(ctx, 0, 0, W, H, 18, '#1d4a34');
  // yellow panel
  fillRR(ctx, W * 0.055, H * 0.10, W * 0.89, H * 0.80, 10, '#f2c828');
  // checkered border tiles (red / blue / yellow)
  const cols = ['#c8352c', '#2c5fc8', '#f2c828', '#3a9a4a'];
  const n = 24;
  for (let i = 0; i < n; i++) {
    const x = W * 0.055 + i * (W * 0.89 / n);
    ctx.fillStyle = cols[i % 4];
    ctx.fillRect(x, H * 0.10, W * 0.89 / n - 1.5, H * 0.085);
    ctx.fillRect(x, H * 0.815, W * 0.89 / n - 1.5, H * 0.085);
  }
  for (let i = 0; i < 8; i++) {
    const y = H * 0.185 + i * (H * 0.63 / 8);
    ctx.fillStyle = cols[(i + 2) % 4];
    ctx.fillRect(W * 0.055, y, W * 0.035, H * 0.63 / 8 - 1.5);
    ctx.fillRect(W * 0.91, y, W * 0.035, H * 0.63 / 8 - 1.5);
  }
  txt(ctx, 'EKIMAE', W * 0.5, H * 0.42, H * 0.25, '#1b2a4a', { maxW: W * 0.78, weight: 900 });
  txt(ctx, 'DORI', W * 0.5, H * 0.68, H * 0.25, '#1b2a4a', { maxW: W * 0.60, weight: 900 });
}

/* generic hanging board (two-sided box face) */
export function texHanging(cfg) {
  const {
    bg = '#b3212c', fg = '#ffffff', border = '#f3efe6', vertical = false,
    text = '', sub = '', sub2 = '', accent = null, radius = 14, font = FONT, weight = 900, glow = false,
  } = cfg;
  return (ctx, W, H) => {
    fillRR(ctx, 0, 0, W, H, radius, bg, border, Math.max(4, W * 0.028));
    if (accent) { ctx.fillStyle = accent; ctx.fillRect(W * 0.06, H * 0.07, W * 0.88, H * 0.06); }
    if (vertical) {
      const chars = [...text];
      const sz = Math.min(W * 0.62, (H * 0.86) / chars.length);
      vtxt(ctx, text, W * 0.5, (H - sz * chars.length) / 2, sz, fg, { gap: 1.0, weight, font });
    } else {
      const mainSize = sub ? H * (sub2 ? 0.42 : 0.50) : H * 0.56;
      txt(ctx, text, W * 0.5, sub ? H * 0.38 : H * 0.53, mainSize, fg, { maxW: W * 0.86, weight, font });
      if (sub) txt(ctx, sub, W * 0.5, sub2 ? H * 0.68 : H * 0.80, H * 0.20, fg, { maxW: W * 0.86, weight: 700 });
      if (sub2) txt(ctx, sub2, W * 0.5, H * 0.87, H * 0.16, fg, { maxW: W * 0.86, weight: 600, faux: false });
    }
  };
}

/* KFC bucket hanging sign */
export function texHangingKFC(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  // bucket
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(W * 0.18, H * 0.10); ctx.lineTo(W * 0.82, H * 0.10);
  ctx.lineTo(W * 0.72, H * 0.94); ctx.lineTo(W * 0.28, H * 0.94); ctx.closePath();
  ctx.fillStyle = '#f7f4ec'; ctx.fill();
  ctx.lineWidth = W * 0.035; ctx.strokeStyle = '#c0392b'; ctx.stroke();
  ctx.clip();
  // red stripes
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(W * 0.12, H * 0.60, W * 0.76, H * 0.07);
  ctx.fillRect(W * 0.16, H * 0.78, W * 0.68, H * 0.07);
  // red panel + face hint + KFC
  fillRR(ctx, W * 0.25, H * 0.20, W * 0.50, H * 0.34, 8, '#c0392b');
  txt(ctx, 'KFC', W * 0.5, H * 0.37, H * 0.20, '#ffffff', { maxW: W * 0.44 });
  // simple colonel face
  ctx.fillStyle = '#f2e6d4'; ctx.beginPath(); ctx.arc(W * 0.5, H * 0.19, H * 0.075, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* A-frame standing sign */
export function texAboard(cfg) {
  const { bg = '#fdf8ea', fg = '#b3201d', sub = '#2a2a2a', lines = ['おすすめ'], border = '#b3201d', accent = null } = cfg;
  return (ctx, W, H) => {
    fillRR(ctx, 0, 0, W, H, 16, bg, border, Math.max(5, W * 0.035));
    if (accent) { ctx.fillStyle = accent; ctx.fillRect(W * 0.08, H * 0.05, W * 0.84, H * 0.07); }
    const n = lines.length;
    lines.forEach((ln, i) => {
      const isBig = ln.startsWith('!');
      const s = isBig ? ln.slice(1) : ln;
      const y = H * (0.16 + (i + 0.5) * (0.78 / n));
      if (isBig) txt(ctx, s, W * 0.5, y, H * 0.34 / Math.max(1, n * 0.55), fg, { maxW: W * 0.84 });
      else txt(ctx, s, W * 0.5, y, H * 0.26 / Math.max(1, n * 0.62), i === 0 ? fg : sub, { maxW: W * 0.84, weight: i === 0 ? 900 : 700 });
    });
  };
}

/* yellow 足元注意 caution board */
export function texCautionBoard(ctx, W, H) {
  fillRR(ctx, 0, 0, W, H, 18, '#f2c81e', '#1c1c1c', 12);
  // warning triangle icon
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.10); ctx.lineTo(W * 0.70, H * 0.44); ctx.lineTo(W * 0.30, H * 0.44); ctx.closePath(); ctx.fill();
  txt(ctx, '!', W * 0.5, H * 0.31, H * 0.20, '#f2c81e');
  txt(ctx, '足元注意', W * 0.5, H * 0.64, H * 0.22, '#1c1c1c', { maxW: W * 0.84 });
  txt(ctx, 'CAUTION', W * 0.5, H * 0.86, H * 0.12, '#1c1c1c', { weight: 800 });
}

/* road manhole cover (circle) */
export function texManhole(ctx, W, H) {
  ctx.clearRect(0, 0, W, H);
  ctx.beginPath(); ctx.arc(W / 2, H / 2, W * 0.47, 0, Math.PI * 2);
  ctx.fillStyle = '#4f5257'; ctx.fill();
  ctx.lineWidth = W * 0.04; ctx.strokeStyle = '#33363a'; ctx.stroke();
  ctx.strokeStyle = 'rgba(20,20,22,0.55)'; ctx.lineWidth = W * 0.018;
  for (let r = 0.14; r < 0.45; r += 0.08) { ctx.beginPath(); ctx.arc(W / 2, H / 2, W * r, 0, Math.PI * 2); ctx.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * W * 0.12, H / 2 + Math.sin(a) * W * 0.12); ctx.lineTo(W / 2 + Math.cos(a) * W * 0.44, H / 2 + Math.sin(a) * W * 0.44); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(W * 0.40, H * 0.36, W * 0.16, 0, Math.PI * 2); ctx.fill();
}

/* vertical white hospital / clinic sign board (transparent background) */
export function texVerticalBoard(cfg) {
  const { bg = '#f8f6f0', fg = '#1f5fa8', text = '', sub = '', border = '#2a6a4a', cross = false } = cfg;
  return (ctx, W, H) => {
    fillRR(ctx, 0, 0, W, H, 12, bg, border, Math.max(5, W * 0.04));
    let top = H * 0.04;
    if (cross) {
      const cs = W * 0.42, cx = W * 0.5, cy = H * 0.10;
      ctx.fillStyle = '#249a5c';
      ctx.fillRect(cx - cs * 0.26, cy - cs * 0.5, cs * 0.52, cs); ctx.fillRect(cx - cs * 0.5, cy - cs * 0.26, cs, cs * 0.52);
      top = H * 0.16;
    }
    const chars = [...text];
    const sz = Math.min(W * 0.60, (H * 0.86 - top) / Math.max(1, chars.length));
    vtxt(ctx, text, W * 0.5, top + ((H * 0.96 - top) - sz * chars.length) / 2, sz, fg, { gap: 1.0, weight: 900 });
    if (sub) txt(ctx, sub, W * 0.5, H * 0.955, H * 0.04, fg, { maxW: W * 0.8, weight: 600, faux: false });
  };
}
