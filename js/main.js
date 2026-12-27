/* main.js — renderer, first-person controls (PC + mobile), HUD, minimap, time-of-day */
import * as THREE from '../vendor/three.module.js';
import { buildWorld, ZONES, SPOTS, STEP_METERS, LAYOUT } from './world.js';

await (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EYE = 1.62;

/* ---------------------------------------------------------------- renderer */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const coarse = window.matchMedia('(pointer: coarse)').matches;
const lowPower = coarse || window.innerWidth < 760;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = !lowPower;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, 0.08, 460);
camera.rotation.order = 'YXZ';

const world = buildWorld(scene);

/* ---------------------------------------------------------------- state */
const state = {
  px: SPOTS.start.x, pz: SPOTS.start.z,
  yaw: SPOTS.start.yaw, pitch: SPOTS.start.pitch,
  velX: 0, velZ: 0,
  dist: 0, steps: 0, stepPhase: 0, bobAmp: 0, camY: EYE,
  zoneId: null, arrivedShown: false,
  time: 'day',
  dragging: false,
};

/* URL parameters (useful for testing & sharing a viewpoint)
   ?time=day|sunset|night  &spot=start|plaza|arcade|crossing|gyukaku  &x= &z= &yaw=deg &pitch=deg &steps=n */
{
  const q = new URLSearchParams(location.search);
  const t = q.get('time');
  if (t === 'day' || t === 'sunset' || t === 'night') state.time = t;
  const sp = q.get('spot');
  if (sp && SPOTS[sp]) { state.px = SPOTS[sp].x; state.pz = SPOTS[sp].z; state.yaw = SPOTS[sp].yaw; state.pitch = SPOTS[sp].pitch; }
  if (q.has('x')) state.px = parseFloat(q.get('x'));
  if (q.has('z')) state.pz = parseFloat(q.get('z'));
  if (q.has('yaw')) state.yaw = THREE.MathUtils.degToRad(parseFloat(q.get('yaw')));
  if (q.has('pitch')) state.pitch = THREE.MathUtils.degToRad(parseFloat(q.get('pitch')));
  if (q.has('steps')) { const n = clamp(parseInt(q.get('steps'), 10) || 0, 0, 100); state.dist = n * STEP_METERS; state.steps = n; }
  if (q.get('hud') === '0') document.querySelectorAll('.hud, #hint, #joystick').forEach((el) => { el.style.display = 'none'; });
  if (q.get('touch') === '1') document.body.classList.add('touch');
  if (clamp(state.px, -3, 3) !== state.px || true) { /* keep */ }
  if (!world.canStand(state.px, state.pz, 0.28)) { const s = SPOTS.start; state.px = s.x; state.pz = s.z; }
  if (state.steps >= 100) state.arrivedShown = true;
}

function setTime(mode) {
  state.time = mode;
  world.applyMode(mode);
  renderer.toneMappingExposure = scene.userData.exposure ?? 1.0;
  document.querySelectorAll('#timeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.time === mode));
  document.body.dataset.time = mode;
}
setTime(state.time);

/* ---------------------------------------------------------------- keyboard */
const keys = new Set();
let hintDismissed = false;
function dismissHint() {
  if (hintDismissed) return;
  hintDismissed = true;
  $('hint').classList.add('hide');
}
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  dismissHint();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

/* ---------------------------------------------------------------- look drag (mouse + touch) */
let dragId = null, lastX = 0, lastY = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.pointerType === 'touch') document.body.classList.add('touch');
  dragId = e.pointerId; lastX = e.clientX; lastY = e.clientY;
  state.dragging = true;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  canvas.style.cursor = 'grabbing';
  dismissHint();
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId !== dragId) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  const sens = e.pointerType === 'touch' ? 0.0044 : 0.0033;
  state.yaw -= dx * sens;
  state.pitch = clamp(state.pitch - dy * sens * 0.9, -1.05, 1.05);
});
const endDrag = (e) => {
  if (e.pointerId !== dragId) return;
  dragId = null; state.dragging = false; canvas.style.cursor = 'grab';
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('lostpointercapture', endDrag);
canvas.style.cursor = 'grab';

/* ---------------------------------------------------------------- virtual joystick (mobile) */
const joyBase = $('joyBase'), joyKnob = $('joyKnob');
let joyId = null, joyX = 0, joyY = 0, joyPX = 0, joyPY = 0;
const setKnob = (x, y) => { joyKnob.style.transform = `translate(${x}px, ${y}px)`; };
function updateJoy(e) {
  const r = joyBase.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const maxR = r.width * 0.36, m = Math.hypot(dx, dy);
  if (m > maxR) { dx *= maxR / m; dy *= maxR / m; }
  setKnob(dx, dy);
  joyX = dx / maxR; joyY = dy / maxR;
  joyPX = cx + dx; joyPY = cy + dy;
}
joyBase.addEventListener('pointerdown', (e) => {
  e.preventDefault(); e.stopPropagation();
  document.body.classList.add('touch');
  joyId = e.pointerId;
  try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
  updateJoy(e);
  dismissHint();
});
joyBase.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyId) return;
  e.preventDefault(); e.stopPropagation();
  updateJoy(e);
});
const endJoy = (e) => {
  if (e.pointerId !== joyId) return;
  joyId = null; joyX = 0; joyY = 0; setKnob(0, 0);
};
joyBase.addEventListener('pointerup', endJoy);
joyBase.addEventListener('pointercancel', endJoy);
joyBase.addEventListener('lostpointercapture', endJoy);
// first touch anywhere reveals the joystick
addEventListener('touchstart', () => document.body.classList.add('touch'), { passive: true, once: true });

/* ---------------------------------------------------------------- HUD buttons */
document.querySelectorAll('#timeSeg button').forEach((b) => b.addEventListener('click', () => { setTime(b.dataset.time); dismissHint(); }));

let toastTimer = 0;
function showToast(html, ms = 3200) {
  const t = $('toast');
  t.innerHTML = html;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), ms);
}

function jumpTo(spot) {
  const s = SPOTS[spot];
  if (!s) return;
  state.px = s.x; state.pz = s.z;
  state.yaw = s.yaw; state.pitch = s.pitch;
  state.velX = state.velZ = 0;
  // reflect the new zone and viewpoint immediately (even before the next frame)
  state.zoneId = world.zoneFor(state.pz).id;
  updateHud(true);
  camera.position.set(state.px, EYE, state.pz);
  camera.rotation.set(state.pitch, state.yaw, 0);
}

document.querySelectorAll('[data-jump]').forEach((b) => b.addEventListener('click', () => {
  jumpTo(b.dataset.jump);
  dismissHint();
}));

$('homeBtn').addEventListener('click', () => {
  const s = SPOTS.start;
  state.px = s.x; state.pz = s.z; state.yaw = s.yaw; state.pitch = s.pitch;
  state.velX = state.velZ = 0;
  state.dist = 0; state.steps = 0; state.arrivedShown = false;
  $('hudInfo').querySelector('.zone-card').classList.remove('arrived');
  updateHud(true);
  camera.position.set(state.px, EYE, state.pz);
  camera.rotation.set(state.pitch, state.yaw, 0);
  showToast('출발점으로 돌아왔어요<small>한큐 주소역 동쪽 출구 광장 · 걸음 수 초기화</small>', 2200);
});

/* hint text */
if (coarse) {
  document.body.classList.add('touch');
  $('hint').textContent = '왼쪽 조이스틱으로 걷기 · 오른쪽 화면을 드래그해 둘러보기';
} else {
  $('hint').textContent = 'WASD / 방향키로 걷기 · 마우스 드래그로 둘러보기 · Shift 빠르게 걷기';
}
setTimeout(() => { $('hint').classList.add('hide'); }, 10000);
$('hint').addEventListener('pointerdown', () => { $('hint').style.pointerEvents = 'auto'; });

/* ---------------------------------------------------------------- HUD update */
const zoneNameEl = $('zoneName'), zoneJpEl = $('zoneJp'), stepCountEl = $('stepCount'), stepBarEl = $('stepBar');
const zoneCard = $('hudInfo').querySelector('.zone-card');
let lastStepsShown = -1, lastZone = null;
function updateHud(force = false) {
  if (force || state.zoneId !== lastZone) {
    lastZone = state.zoneId;
    const zn = ZONES.find((z) => z.id === state.zoneId) || ZONES[0];
    zoneNameEl.textContent = zn.name;
    zoneJpEl.textContent = zn.jp;
  }
  if (force || state.steps !== lastStepsShown) {
    lastStepsShown = state.steps;
    stepCountEl.textContent = String(state.steps);
    stepBarEl.style.width = Math.min(100, state.steps) + '%';
    zoneCard.classList.toggle('arrived', state.steps >= 100);
  }
}

/* ---------------------------------------------------------------- minimap */
const mmCanvas = $('minimap');
const mm = mmCanvas.getContext('2d');
const MM = { W: 320, H: 320, s: 3.3, cx: 160, y0: 8, zTop: 88 };
const mmX = (x) => MM.cx + x * MM.s;
const mmY = (z) => MM.y0 + (MM.zTop - z) * MM.s;
function mmRect(ctx, r, fill, stroke) {
  const x = mmX(r.x0), y = mmY(r.z1), w = (r.x1 - r.x0) * MM.s, h = (r.z1 - r.z0) * MM.s;
  ctx.beginPath();
  const rad = 10;
  ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = stroke; ctx.stroke();
}
const mmAccent = { day: '#ffd23f', sunset: '#ff9a5c', night: '#b18cff' };
function drawMinimap() {
  const t = performance.now() / 1000;
  const ac = mmAccent[state.time] || mmAccent.day;
  mm.clearRect(0, 0, MM.W, MM.H);
  // subtle north grid
  mm.strokeStyle = 'rgba(255,255,255,0.05)'; mm.lineWidth = 1;
  for (let i = 0; i < MM.W; i += 40) { mm.beginPath(); mm.moveTo(i, 0); mm.lineTo(i, MM.H); mm.stroke(); mm.beginPath(); mm.moveTo(0, i); mm.lineTo(MM.W, i); mm.stroke(); }
  // route: plaza → arcade → crossing → alley
  mmRect(mm, LAYOUT.plaza, 'rgba(120,150,190,0.28)', 'rgba(170,200,235,0.42)');
  mmRect(mm, LAYOUT.arcade, 'rgba(190,165,95,0.34)', 'rgba(240,215,140,0.66)');
  mmRect(mm, LAYOUT.crossing, 'rgba(140,110,170,0.34)', 'rgba(200,170,230,0.6)');
  mmRect(mm, LAYOUT.alley, 'rgba(100,150,120,0.30)', 'rgba(150,215,175,0.55)');
  // arcade roof rib ticks
  mm.strokeStyle = 'rgba(255,235,180,0.35)'; mm.lineWidth = 2;
  for (let z = 16; z < 52; z += 4.5) { mm.beginPath(); mm.moveTo(mmX(-3.1), mmY(z)); mm.lineTo(mmX(3.1), mmY(z)); mm.stroke(); }
  // 100-step end marker
  const ex = mmX(0), ey = mmY(84);
  mm.beginPath(); mm.arc(ex, ey, 9, 0, Math.PI * 2); mm.fillStyle = 'rgba(255,210,63,0.22)'; mm.fill();
  mm.lineWidth = 2.5; mm.strokeStyle = ac; mm.stroke();
  // jump spot diamonds
  for (const key of ['plaza', 'arcade', 'gyukaku']) {
    const s = SPOTS[key];
    mm.save(); mm.translate(mmX(s.x), mmY(s.z)); mm.rotate(Math.PI / 4);
    mm.fillStyle = 'rgba(255,255,255,0.35)'; mm.fillRect(-4, -4, 8, 8); mm.restore();
  }
  // van block
  const vx = mmX(1.55), vy = mmY(71.7), vw = (3.4 - 1.55) * MM.s, vh = (71.7 - 68.3) * MM.s;
  mm.fillStyle = 'rgba(245,247,250,0.6)'; mm.fillRect(vx, vy, vw, vh);
  // player arrow
  const pxm = mmX(state.px), pym = mmY(state.pz);
  const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
  const ang = Math.atan2(fx, fz); // 0 = up(+Z)
  // pulse ring
  const pr = 10 + ((t * 14) % 16);
  mm.beginPath(); mm.arc(pxm, pym, pr, 0, Math.PI * 2);
  mm.strokeStyle = ac; mm.globalAlpha = Math.max(0, 1 - (pr - 10) / 16) * 0.55; mm.lineWidth = 2.5; mm.stroke(); mm.globalAlpha = 1;
  mm.save(); mm.translate(pxm, pym); mm.rotate(ang);
  // view cone
  mm.beginPath(); mm.moveTo(0, 0); mm.arc(0, 0, 34, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); mm.closePath();
  const cg = mm.createRadialGradient(0, 0, 2, 0, 0, 34); cg.addColorStop(0, ac + 'cc'); cg.addColorStop(1, ac + '00');
  mm.fillStyle = cg; mm.fill();
  // arrow
  mm.beginPath(); mm.moveTo(0, -13); mm.lineTo(9, 9); mm.lineTo(0, 4); mm.lineTo(-9, 9); mm.closePath();
  mm.fillStyle = '#ffffff'; mm.fill(); mm.lineWidth = 2.5; mm.strokeStyle = ac; mm.stroke();
  mm.restore();
  // N compass
  mm.fillStyle = 'rgba(255,255,255,0.6)'; mm.font = '700 15px system-ui, sans-serif'; mm.textAlign = 'right'; mm.textBaseline = 'top';
  mm.fillText('N ↑', MM.W - 12, 10);
}

/* ---------------------------------------------------------------- movement + loop */
function updateMovement(dt) {
  let f = (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - joyY;
  let s = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + joyX;
  let mag = Math.hypot(f, s);
  if (mag > 1) { f /= mag; s /= mag; mag = 1; }
  const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
  const base = run ? 4.35 : 2.55;
  const fx = -Math.sin(state.yaw), fz = -Math.cos(state.yaw);
  const rx = Math.cos(state.yaw), rz = -Math.sin(state.yaw);
  let vx = 0, vz = 0;
  if (mag > 0.02) {
    vx = (fx * f + rx * s) / mag * mag * base;
    vz = (fz * f + rz * s) / mag * mag * base;
  }
  const k = 1 - Math.exp(-dt * (mag > 0.02 ? 11 : 9));
  state.velX += (vx - state.velX) * k;
  state.velZ += (vz - state.velZ) * k;

  const ox = state.px, oz = state.pz;
  const nx = state.px + state.velX * dt, nz = state.pz + state.velZ * dt;
  if (world.canStand(nx, nz, 0.3)) { state.px = nx; state.pz = nz; }
  else if (world.canStand(nx, state.pz, 0.3)) { state.px = nx; state.velZ *= 0.3; }
  else if (world.canStand(state.px, nz, 0.3)) { state.pz = nz; state.velX *= 0.3; }
  else { state.velX *= 0.2; state.velZ *= 0.2; }

  const moved = Math.hypot(state.px - ox, state.pz - oz);
  const spd = moved / Math.max(dt, 1e-4);

  // step counter (1 step = 0.84 m → 100 steps ≈ 84 m)
  if (moved > 0.0002) {
    state.dist += moved;
    const st = Math.min(100, Math.floor(state.dist / STEP_METERS + 1e-4));
    if (st !== state.steps) state.steps = st;
    if (state.steps >= 100 && !state.arrivedShown) {
      state.arrivedShown = true;
      showToast('100걸음 도착! <small>十三駅前通 끝 · 淀川区第1557号線 100걸음 지점</small>', 4200);
      dismissHint();
    }
  }

  // head bobbing
  if (moved > 0.0002) state.stepPhase += (moved / STEP_METERS) * Math.PI * (spd > 3.3 ? 0.9 : 1.0);
  const targetAmp = moved > 0.0004 ? (spd > 3.3 ? 0.052 : 0.032) : 0;
  state.bobAmp += (targetAmp - state.bobAmp) * Math.min(1, dt * 9);
  const bobY = Math.sin(state.stepPhase) * state.bobAmp;
  const roll = Math.sin(state.stepPhase * 0.5) * state.bobAmp * 0.09;
  const pitchBob = Math.cos(state.stepPhase * 2) * state.bobAmp * 0.03;
  state.camY = EYE + bobY;

  camera.position.set(state.px, state.camY, state.pz);
  camera.rotation.set(clamp(state.pitch + pitchBob, -1.2, 1.2), state.yaw, roll);

  // zone
  const zn = world.zoneFor(state.pz);
  if (zn.id !== state.zoneId) { state.zoneId = zn.id; updateHud(); }
}

function onResize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  const aspect = w / h;
  camera.aspect = aspect;
  // keep a comfortable horizontal field of view on portrait phones (wider vertical FOV, capped)
  const baseV = 68;
  if (aspect < 1) {
    const v = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(baseV / 2)) / Math.pow(aspect, 0.72)));
    camera.fov = Math.min(92, v);
  } else {
    camera.fov = baseV;
  }
  camera.updateProjectionMatrix();
}
addEventListener('resize', onResize);
onResize();

/* ---------------------------------------------------------------- main loop */
let last = performance.now(), elapsed = 0, frames = 0, fpsT = 0, fps = 0, frameCount = 0;
const fpsInfo = { fps: 0 };
function loop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now; elapsed += dt;
  updateMovement(dt);
  world.update(dt, elapsed);
  updateHud();
  if (frameCount % 3 === 0) drawMinimap();
  renderer.render(scene, camera);
  frameCount++;
  frames++; fpsT += dt;
  if (fpsT >= 1) { fps = Math.round(frames / fpsT); fpsInfo.fps = fps; frames = 0; fpsT = 0; }
  if (frameCount === 3) {
    window.__ready = true;
    const ld = $('loading');
    ld.classList.add('ready');
    $('loading').querySelector('.load-note').textContent = '준비 완료 — 十三駅前通';
    setTimeout(() => { ld.classList.add('done'); setTimeout(() => ld.remove(), 800); }, 160);
  }
  requestAnimationFrame(loop);
}
// position camera immediately (avoids a first-frame flash at origin)
camera.position.set(state.px, EYE, state.pz);
camera.rotation.set(state.pitch, state.yaw, 0);
updateHud(true);
requestAnimationFrame(loop);

/* ---------------------------------------------------------------- debug hooks */
window.__juso = {
  state, world, STEP_METERS, ZONES, SPOTS,
  get fps() { return fpsInfo.fps; },
  get frames() { return frameCount; },
  setTime, jumpTo,
  teleport(x, z, yawDeg, pitchDeg = 0) {
    state.px = x; state.pz = z;
    state.yaw = THREE.MathUtils.degToRad(yawDeg);
    state.pitch = THREE.MathUtils.degToRad(pitchDeg);
    state.velX = state.velZ = 0;
  },
  renderer, scene, camera,
};
