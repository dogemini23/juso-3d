/* world.js — builds the Juso 100-step world (plaza → arcade → crossing → alley) */
import * as THREE from '../vendor/three.module.js';
import {
  canvasTex, paintSky, SKY_CANVAS, upperFloors, makeRng, FONT,
  texHexPavers, texArcadeTiles, texAccentTile, texAsphalt, texGrating,
  texEntranceFacade, texFanWindow, texVault, texGlow,
  towerPair,
} from './tex-core.js';
import * as A from './tex-arcade.js';
import * as AL from './tex-alley.js';
import * as P from './tex-props.js';

export const STEP_METERS = 0.85;

export const ZONES = [
  { id: 'plaza', name: '주소역 광장', jp: '十三駅前広場', z0: -30, z1: 14 },
  { id: 'arcade', name: '十三駅前通 아케이드', jp: '十三駅前通', z0: 14, z1: 52 },
  { id: 'crossing', name: '교차로 고가 아래', jp: '淀川区第1603号線 高架下', z0: 52, z1: 58.5 },
  { id: 'alley', name: '淀川区第1557号線 골목', jp: '淀川区第1557号線', z0: 58.5, z1: 999 },
];

export const SPOTS = {
  start: { x: 0, z: -2.0, yaw: Math.PI, pitch: 0.05 },
  plaza: { x: 0, z: -0.5, yaw: Math.PI, pitch: 0.05 },
  arcade: { x: 0, z: 21.5, yaw: Math.PI, pitch: 0.03 },
  crossing: { x: -0.8, z: 44.5, yaw: Math.PI, pitch: 0.03 },
  gyukaku: { x: 0.9, z: 59.6, yaw: Math.PI - 0.22, pitch: 0.07 },
};

export const LAYOUT = {
  plaza: { x0: -12.5, x1: 12.5, z0: -7.8, z1: 14 },
  arcade: { x0: -3.4, x1: 3.4, z0: 14, z1: 52 },
  crossing: { x0: -4.7, x1: 4.7, z0: 52, z1: 58.5 },
  alley: { x0: -3.6, x1: 3.6, z0: 58.5, z1: 84 },
  barriers: [{ x0: -2.9, x1: 2.9, z0: 84.4, z1: 85.0 }],
};

const MODES = {
  day: {
    sky: SKY_CANVAS.day, fog: 0xc6d5e2, fogNear: 34, fogFar: 190,
    hemiSky: 0xdff0ff, hemiGround: 0x7a7468, hemiI: 1.25,
    sunColor: 0xfff3dc, sunI: 2.7, sunPos: [24, 46, -16],
    fillColor: 0xbcd4ff, fillI: 0.6, fillPos: [-18, 22, 34],
    exposure: 1.0, lamp: 0.0, star: 0.0,
    sunSprite: { pos: [110, 170, -160], size: 34, color: 0xfff6dc, opacity: 0.5 },
  },
  sunset: {
    sky: SKY_CANVAS.sunset, fog: 0xcf8a66, fogNear: 28, fogFar: 170,
    hemiSky: 0xffb078, hemiGround: 0x5a4448, hemiI: 1.0,
    sunColor: 0xff9a55, sunI: 3.0, sunPos: [-32, 24, -34],
    fillColor: 0x8088e0, fillI: 0.6, fillPos: [24, 18, 20],
    exposure: 1.05, lamp: 0.4, star: 0.12,
    sunSprite: { pos: [-250, 34, -30], size: 86, color: 0xff9a4e, opacity: 0.95 },
  },
  night: {
    sky: SKY_CANVAS.night, fog: 0x0a1020, fogNear: 20, fogFar: 140,
    hemiSky: 0x2b3d68, hemiGround: 0x0b0c12, hemiI: 0.42,
    sunColor: 0x8ea8ff, sunI: 0.34, sunPos: [-18, 42, -12],
    fillColor: 0x30406a, fillI: 0.2, fillPos: [20, 16, 20],
    exposure: 1.06, lamp: 1.0, star: 1.0,
    sunSprite: { pos: [150, 150, -120], size: 20, color: 0xdfe8ff, opacity: 0.8 },
  },
};

const BOX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const PLANE = (w, h) => new THREE.PlaneGeometry(w, h);

export function buildWorld(scene) {
  const root = new THREE.Group();
  root.name = 'world';
  scene.add(root);

  /* ------------ registries for time of day ------------ */
  const emissives = [];   // { mat, day, sunset, night }
  const glows = [];       // { mat, day, sunset, night }
  const points = [];      // point lights driven by mode.lamp
  const obstacles = [];   // collision boxes/circles
  let skyCtx = null, skyCanvas = null, starsMat = null, sunSprite = null, train = null;
  let fillLight, sunLight, hemiLight;

  /* ------------ material helpers ------------ */
  const standard = (tex, o = {}) => {
    const {
      rough = 0.7, metal = 0.0, glow = null, side = THREE.FrontSide,
      transparent = false, opacity = 1, color = 0xffffff, alphaTest = 0,
    } = o;
    const m = new THREE.MeshStandardMaterial({ map: tex, color, roughness: rough, metalness: metal, side, transparent, opacity, alphaTest });
    if (glow) {
      m.emissive = new THREE.Color(0xffffff);
      m.emissiveMap = tex;
      m.emissiveIntensity = glow[0];
      emissives.push({ mat: m, day: glow[0], sunset: glow[1], night: glow[2] });
    }
    return m;
  };
  const plain = (color, o = {}) => new THREE.MeshStandardMaterial({
    color, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0.0, side: o.side ?? THREE.FrontSide,
    emissive: o.emissive ?? 0x000000, emissiveIntensity: o.ei ?? 0, transparent: !!o.transparent, opacity: o.opacity ?? 1,
  });
  const lampGlass = (color = 0xfff1d0) => {
    const m = new THREE.MeshStandardMaterial({ color: 0xf7f1e2, roughness: 0.3, metalness: 0.0, emissive: new THREE.Color(color), emissiveIntensity: 0.2 });
    m.userData.lampColor = new THREE.Color(color);
    emissives.push({ mat: m, day: 0.15, sunset: 0.85, night: 2.1, isLamp: true });
    return m;
  };

  const facTex = (fn, wM, hM, ppu = 150, maxDim = 1024) => {
    let W = Math.round(wM * ppu), H = Math.round(hM * ppu);
    const s = Math.min(1, maxDim / Math.max(W, H));
    W = Math.max(64, Math.round(W * s)); H = Math.max(64, Math.round(H * s));
    return canvasTex(W, H, fn);
  };

  const addBox = (parent, w, h, d, mat, x, y, z, o = {}) => {
    const m = new THREE.Mesh(BOX(w, h, d), mat);
    m.position.set(x, y, z);
    if (o.ry) m.rotation.y = o.ry;
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.rec ?? true;
    parent.add(m);
    return m;
  };
  const addPlane = (parent, w, h, mat, x, y, z, ry = 0, o = {}) => {
    const m = new THREE.Mesh(PLANE(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    m.receiveShadow = o.rec ?? false;
    m.castShadow = false;
    parent.add(m);
    return m;
  };
  const addCyl = (parent, rt, rb, h, mat, x, y, z, seg = 12, o = {}) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open), mat);
    m.position.set(x, y, z);
    if (o.rx) m.rotation.x = o.rx;
    if (o.rz) m.rotation.z = o.rz;
    if (o.ry) m.rotation.y = o.ry;
    m.castShadow = o.cast ?? true;
    m.receiveShadow = o.rec ?? true;
    parent.add(m);
    return m;
  };

  /* glow sprite (additive) */
  const glowTex = canvasTex(128, 128, texGlow);
  const addGlow = (x, y, z, size, color, ops = [0.0, 0.32, 0.85], parent = root) => {
    const mat = new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const s = new THREE.Sprite(mat);
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    s.renderOrder = 6;
    parent.add(s);
    glows.push({ mat, day: ops[0], sunset: ops[1], night: ops[2] });
    return s;
  };

  /* ====================================================================== */
  /* SKY + LIGHTS                                                           */
  /* ====================================================================== */
  skyCanvas = document.createElement('canvas');
  skyCanvas.width = 64; skyCanvas.height = 512;
  skyCtx = skyCanvas.getContext('2d');
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMesh = new THREE.Mesh(
    new THREE.SphereGeometry(340, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  skyMesh.renderOrder = -10;
  scene.add(skyMesh);

  // stars
  {
    const rng = makeRng(9001);
    const N = 650, arr = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const az = rng() * Math.PI * 2, el = 0.12 + rng() * 1.35;
      const r = 330;
      arr[i * 3] = Math.cos(el) * Math.cos(az) * r;
      arr[i * 3 + 1] = Math.sin(el) * r;
      arr[i * 3 + 2] = Math.cos(el) * Math.sin(az) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    starsMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false });
    const stars = new THREE.Points(g, starsMat);
    stars.renderOrder = -9;
    scene.add(stars);
  }
  // sun / moon sprite
  {
    const mat = new THREE.SpriteMaterial({ map: glowTex, color: 0xfff6dc, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    sunSprite = new THREE.Sprite(mat);
    sunSprite.position.set(110, 170, -160);
    sunSprite.scale.set(34, 34, 1);
    sunSprite.renderOrder = -8;
    scene.add(sunSprite);
  }

  scene.fog = new THREE.Fog(0xc6d5e2, 34, 190);
  hemiLight = new THREE.HemisphereLight(0xdff0ff, 0x7a7468, 1.25);
  scene.add(hemiLight);
  sunLight = new THREE.DirectionalLight(0xfff3dc, 2.7);
  sunLight.position.set(24, 46, -16);
  sunLight.target.position.set(0, 0, 32);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -34; sunLight.shadow.camera.right = 34;
  sunLight.shadow.camera.top = 46; sunLight.shadow.camera.bottom = -46;
  sunLight.shadow.camera.near = 1; sunLight.shadow.camera.far = 140;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight); scene.add(sunLight.target);
  fillLight = new THREE.DirectionalLight(0xbcd4ff, 0.6);
  fillLight.position.set(-18, 22, 34);
  scene.add(fillLight);

  // night point lights along the route
  const ptSpecs = [
    [0, 4.4, 9, 0xffd7a0, 26, 62],
    [0, 4.6, 24, 0xffd7a0, 24, 58],
    [0, 4.6, 40, 0xffd7a0, 24, 58],
    [0, 7.6, 55, 0xffcf90, 28, 64],
    [0, 5.0, 66, 0xffcf90, 26, 66],
    [0, 5.0, 79, 0xffcf90, 26, 66],
  ];
  for (const [x, y, z, c, dist, base] of ptSpecs) {
    const L = new THREE.PointLight(c, 0, dist, 2);
    L.position.set(x, y, z);
    L.userData.base = base;
    scene.add(L);
    points.push(L);
  }

  /* ====================================================================== */
  /* GROUND                                                                 */
  /* ====================================================================== */
  {
    // plaza hex pavers: 30 x 24 at z center 2.5 (covers -9.5..14.5)
    const hexTex = canvasTex(592, 342, texHexPavers, { repeat: [30 / 2.18, 26 / 1.26], aniso: 16 });
    const hexMat = standard(hexTex, { rough: 0.92, glow: [0.02, 0.10, 0.10] });
    const floor = addPlane(root, 30, 26, hexMat, 0, 0, 2.5, 0, { rx: -Math.PI / 2, rec: true });

    // arcade + crossing tile floor: 14.4 x 46 at z center 36.4 (13.4 .. 59.4)
    const tileTex = canvasTex(512, 512, texArcadeTiles, { repeat: [14.4 / 3.4, 46 / 3.4], aniso: 16 });
    const tileMat = standard(tileTex, { rough: 0.62, glow: [0.02, 0.12, 0.12] });
    addPlane(root, 14.4, 46, tileMat, 0, 0.004, 36.4, 0, { rx: -Math.PI / 2, rec: true });

    // alley asphalt: 10 x 68 at z center 93 (59..127)
    const aspTex = canvasTex(512, 512, texAsphalt, { repeat: [10 / 5, 68 / 5], aniso: 16 });
    const aspMat = standard(aspTex, { rough: 0.95, glow: [0.015, 0.07, 0.06] });
    addPlane(root, 10, 68, aspMat, 0, 0.002, 93, 0, { rx: -Math.PI / 2, rec: true });
    // under-viaduct ground at station side (asphalt strip z -20..-9.5)
    addPlane(root, 70, 12, aspMat, 0, -0.01, -18.5, 0, { rx: -Math.PI / 2, rec: true });

    // tile under crossing side streets beyond x ±7.2 (visual extension)
    addPlane(root, 6, 46, tileMat, -10.0, 0.003, 36.4, 0, { rx: -Math.PI / 2, rec: true });
    addPlane(root, 6, 46, tileMat, 10.0, 0.003, 36.4, 0, { rx: -Math.PI / 2, rec: true });

    // accent dark tiles along arcade
    const accTex = canvasTex(128, 128, texAccentTile);
    const accMat = standard(accTex, { rough: 0.5, glow: [0.02, 0.12, 0.18] });
    const tilesZ = [15.6, 18.4, 21.0, 23.8, 26.4, 29.2, 32.0, 34.6, 37.4, 40.0, 42.8, 45.4, 48.0, 50.6];
    const xs = [-1.72, 0, 1.72];
    tilesZ.forEach((z, i) => {
      const n = i % 3 === 1 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const x = xs[(i * 2 + k * 2 + (i % 2)) % 3];
        const m = addPlane(root, 0.42, 0.42, accMat, x, 0.008, z + k * 0.45, 0, { rx: -Math.PI / 2, rec: true });
        m.rotation.z = (i % 4) * 0.2;
      }
    });
    // a few dark tiles in crossing
    for (const [x, z] of [[-2.5, 53.3], [1.0, 53.5], [-1.0, 56.2], [3.0, 56.8], [-3.1, 57.4]]) addPlane(root, 0.42, 0.42, accMat, x, 0.008, z, 0, { rx: -Math.PI / 2, rec: true });

    // drain grates at arcade entrance & crossing exit
    const grTex = canvasTex(256, 64, texGrating, { repeat: [10, 1] });
    const grMat = standard(grTex, { rough: 0.5, metal: 0.5, glow: [0.02, 0.1, 0.15] });
    addPlane(root, 8.6, 0.34, grMat, 0, 0.009, 13.25, 0, { rx: -Math.PI / 2 });
    addPlane(root, 6.8, 0.34, grMat, 0, 0.009, 14.45, 0, { rx: -Math.PI / 2 });
    addPlane(root, 6.8, 0.30, grMat, 0, 0.009, 51.6, 0, { rx: -Math.PI / 2 });

    // alley white edge lines
    const lineMat = plain(0xd7d8d4, { rough: 0.8 });
    for (const sx of [-2.5, 2.5]) addPlane(root, 0.13, 40, lineMat, sx, 0.011, 79, 0, { rx: -Math.PI / 2, rec: true });
    // manhole covers
    const mhTex = canvasTex(128, 128, P.texManhole);
    const mhMat = standard(mhTex, { rough: 0.6, metal: 0.4, glow: [0.02, 0.08, 0.1], transparent: true, alphaTest: 0.4 });
    addPlane(root, 0.72, 0.72, mhMat, -0.9, 0.012, 7.4, 0, { rx: -Math.PI / 2 });
    addPlane(root, 0.72, 0.72, mhMat, 0.6, 0.012, 61.8, 0, { rx: -Math.PI / 2 });
    addPlane(root, 0.72, 0.72, mhMat, -1.3, 0.012, 73.5, 0, { rx: -Math.PI / 2 });
  }

  /* ====================================================================== */
  /* ARCADE SHELL: entrance facade, fan windows, vault, ribs, fascia        */
  /* ====================================================================== */
  {
    const maroon = plain(0x6b2521, { rough: 0.7 });
    const maroonDark = plain(0x4a1613, { rough: 0.75 });
    const gold = plain(0xb7a074, { rough: 0.45, metal: 0.35 });
    const goldDark = plain(0x8d7a54, { rough: 0.5, metal: 0.3 });

    // entrance facade (8.4 x 6.8) with cut-out fan + 十三駅前通
    const entTex = canvasTex(1024, 829, texEntranceFacade);
    const entMat = new THREE.MeshStandardMaterial({ map: entTex, transparent: true, alphaTest: 0.4, roughness: 0.6, emissive: 0xffffff, emissiveMap: entTex, emissiveIntensity: 0.03, side: THREE.FrontSide });
    emissives.push({ mat: entMat, day: 0.03, sunset: 0.22, night: 0.55 });
    addPlane(root, 8.4, 6.8, entMat, 0, 5.0 + 3.4, 13.86, Math.PI);
    // facade thickness behind the plane: flanking walls + top band above the fan arch (so the fan cut-out is not blocked)
    addBox(root, 0.82, 6.8, 0.5, maroon, -3.81, 5.0 + 3.4, 14.22, { cast: true });
    addBox(root, 0.82, 6.8, 0.5, maroon, 3.81, 5.0 + 3.4, 14.22, { cast: true });
    addBox(root, 6.84, 3.35, 0.5, maroon, 0, 10.12, 14.22, { cast: true });
    // maroon overhang beam at the bottom of the facade (just above spring line)
    addBox(root, 8.9, 0.42, 0.9, maroon, 0, 5.06, 13.55, { cast: true });
    addBox(root, 8.9, 0.1, 0.92, maroonDark, 0, 4.83, 13.55, { cast: false });
    // side pilasters flanking the opening
    addBox(root, 0.8, 5.0, 0.55, maroon, -3.82, 2.5, 14.15, { cast: true });
    addBox(root, 0.8, 5.0, 0.55, maroon, 3.82, 2.5, 14.15, { cast: true });
    // warm downlight strips under overhang (night)
    const stripMat = lampGlass(0xffe0a8);
    addBox(root, 3.2, 0.06, 0.08, stripMat, 0, 4.80, 13.9, { cast: false });
    addGlow(0, 4.9, 13.6, 7.5, 0xffd59a, [0.0, 0.2, 0.55]);

    // fan window disc at entrance (visible from outside through cut-out and from inside)
    const fanTex = canvasTex(512, 512, texFanWindow);
    const fanMat = new THREE.MeshStandardMaterial({ map: fanTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.25, metalness: 0.05, emissive: 0xffffff, emissiveMap: fanTex, emissiveIntensity: 0.4 });
    emissives.push({ mat: fanMat, day: 0.4, sunset: 0.55, night: 0.35 });
    const fanGeo = new THREE.CircleGeometry(3.42, 40, 0, Math.PI);
    const fan1 = new THREE.Mesh(fanGeo, fanMat);
    fan1.position.set(0, 5.0, 14.22); fan1.rotation.y = Math.PI;
    root.add(fan1);

    // north fan window at arcade exit (z 52.05)
    const fan2 = new THREE.Mesh(fanGeo, fanMat);
    fan2.position.set(0, 5.0, 51.99); fan2.rotation.y = 0;
    root.add(fan2);
    addBox(root, 8.0, 0.9, 0.6, maroon, 0, 5.45, 52.5, { cast: true });
    addBox(root, 0.5, 5.0, 0.5, maroon, -3.68, 2.5, 52.45, { cast: true });
    addBox(root, 0.5, 5.0, 0.5, maroon, 3.68, 2.5, 52.45, { cast: true });

    // --- glass barrel vault
    const vaultTex = canvasTex(1024, 512, texVault, { wrap: true });
    vaultTex.wrapS = THREE.ClampToEdgeWrapping; vaultTex.wrapT = THREE.RepeatWrapping; vaultTex.repeat.set(1, 5);
    const vaultMat = new THREE.MeshStandardMaterial({
      map: vaultTex, roughness: 0.3, metalness: 0.05, side: THREE.DoubleSide, transparent: true, opacity: 0.9,
      depthWrite: false, emissive: 0xffffff, emissiveMap: vaultTex, emissiveIntensity: 0.55,
    });
    emissives.push({ mat: vaultMat, day: 0.55, sunset: 0.42, night: 0.07 });
    const vaultGeo = new THREE.CylinderGeometry(3.46, 3.46, 38.0, 30, 1, true, Math.PI / 2, Math.PI);
    const vault = new THREE.Mesh(vaultGeo, vaultMat);
    vault.rotation.x = Math.PI / 2;
    vault.position.set(0, 5.0, 33.0);
    vault.renderOrder = 3;
    root.add(vault);

    // --- ribs (torus half-arcs) every 2.0m
    const ribGeo = new THREE.TorusGeometry(3.47, 0.075, 6, 30, Math.PI);
    for (let z = 15.0; z < 52.0; z += 1.86) {
      const rib = new THREE.Mesh(ribGeo, gold);
      rib.position.set(0, 5.0, z);
      rib.castShadow = false;
      root.add(rib);
    }
    // longitudinal fascia beams along spring line
    for (const sx of [-1, 1]) {
      addBox(root, 0.5, 0.62, 38.6, gold, sx * 3.32, 5.31, 33.3, { cast: false });
      addBox(root, 0.56, 0.1, 38.6, goldDark, sx * 3.32, 4.98, 33.3, { cast: false });
      // beige ceiling band panels (between vault spring & shop tops) – adds depth
      addBox(root, 0.5, 0.22, 38.6, goldDark, sx * 3.0, 4.88, 33.3, { cast: false });
    }

    // --- solid building masses flanking the arcade (behind shop facades)
    const massL = plain(0xc7bfae, { rough: 0.9 });
    const massR = plain(0xc2bcae, { rough: 0.9 });
    addBox(root, 6.0, 11.5, 32, massL, -6.4, 5.75, 36, { cast: true });
    addBox(root, 6.0, 11.5, 32, massR, 6.4, 5.75, 36, { cast: true });
    // entrance corner blocks (mister Donut at +X = left when walking north, KFC at -X = right)
    addBox(root, 6.0, 10.6, 6.0, massL, 6.4, 5.3, 17, { cast: true });
    addBox(root, 6.0, 10.6, 6.0, massR, -6.4, 5.3, 17, { cast: true });
    // upper floor facades visible above corner blocks (south face)
    const upL = canvasTex(640, 512, (c, W, H) => upperFloors(c, W, H, { wall: '#e3dccb', rows: 2, cols: 4, seed: 111, litRate: 0.3 }));
    const upR = canvasTex(640, 512, (c, W, H) => upperFloors(c, W, H, { wall: '#cfd2d1', rows: 2, cols: 4, seed: 112, litRate: 0.3 }));
    addPlane(root, 6.0, 5.6, standard(upL, { glow: [0.03, 0.2, 0.5], rough: 0.8 }), 6.4, 8.0, 13.99, Math.PI);
    addPlane(root, 6.0, 5.6, standard(upR, { glow: [0.03, 0.2, 0.5], rough: 0.8 }), -6.4, 8.0, 13.99, Math.PI);
  }

  /* ====================================================================== */
  /* ARCADE SHOPS                                                           */
  /* ====================================================================== */
  // side 'left' = corridor left when walking north (+Z) = +X side; 'right' = -X side
  const facade = (fn, side, z0, z1, h = 5.0, y0 = 0, glow = [0.03, 0.2, 0.58], rough = 0.55, ppu = 150, xFace = null) => {
    const w = Math.abs(z1 - z0);
    const tex = facTex(fn, w, h, ppu);
    const mat = standard(tex, { glow, rough });
    const zc = (z0 + z1) / 2;
    const ry = side === 'left' ? -Math.PI / 2 : Math.PI / 2;
    const px = xFace !== null ? xFace : (side === 'left' ? 3.4 - 0.04 : -3.4 + 0.04);
    return addPlane(root, w, h, mat, px, y0 + h / 2, zc, ry);
  };
  {
    // LEFT side (x = -3.4, facing +X)
    facade(A.texMisterDonut, 'left', 14, 20);
    facade(A.texBigEchoTsutaya, 'left', 20, 30);
    facade(A.texPearlAnnex, 'left', 30, 36);
    facade(A.texMatsukiyo, 'left', 36, 45);
    facade(A.texIkkenme, 'left', 45, 52);
    // RIGHT side (x = +3.4, facing -X)
    facade(A.texKFC, 'right', 14, 20);
    facade(A.texMatsuya, 'right', 20, 26);
    facade(A.texNovum, 'right', 26, 31);
    facade(A.texVario, 'right', 31, 37);
    facade(A.texKitchenOrigin, 'right', 37, 44);
    facade(A.texManman, 'right', 44, 48.4);
    facade(A.texToHeart, 'right', 48.4, 52);

  }

  // exit corner shops facing the crossing (+Z) at z = 52.49
  {
    const w = 6.2, h = 9.0;
    const zc = 52.49;
    const mk = (fn, cx) => {
      const tex = facTex(fn, w, h, 120);
      const mat = standard(tex, { glow: [0.03, 0.2, 0.55], rough: 0.7 });
      // side walls: plane faces +Z (ry = 0)
      addPlane(root, w, h, mat, cx, h / 2, zc, 0);
    };
    // (the facade() calls with side 'north'/'north-r' were wrong — these two are the real ones)
    // (corner return faces facing the crossing: 一軒め酒場 on left/+X, to Heart on right/-X)
    mk(AL.texAlleyBuilding({ seed: 861, wall: '#b9b3a6', rows: 2, cols: 3, sign: { text: '大衆酒場 一軒め酒場', bg: '#c5102b', fg: '#ffffff', sub: '生ビール・サワー 190円' }, ground: 'glass', awning: '#ffd51e' }), 6.5);
    mk(AL.texAlleyBuilding({ seed: 862, wall: '#e6e0d4', rows: 2, cols: 3, sign: { text: 'to Heart', bg: '#fff8ee', fg: '#c2335c', sub: 'CAFE & DINING' }, ground: 'glass' }), -6.5);
    // masses behind corner blocks
    const cm = plain(0xbab3a5, { rough: 0.9 });
    addBox(root, 6.2, 9.0, 8.0, cm, 6.5, 4.5, 48.5, { cast: false });
    addBox(root, 6.2, 9.0, 8.0, cm, -6.5, 4.5, 48.5, { cast: false });
  }

  /* ====================================================================== */
  /* PLAZA: station row, viaduct, train, side buildings, corners            */
  /* ====================================================================== */
  {
    const conc = plain(0xbfb8a8, { rough: 0.9 });
    const concDark = plain(0x8f897c, { rough: 0.9 });
    // --- south row shops facing +Z at z = -7.8
    const sz = -7.8;
    const rowSpec = [
      // [cx, width, height, fn, glow]
      [-11.2, 5.8, 9.0, AL.texAlleyBuilding({ seed: 871, wall: '#d3cec2', rows: 2, cols: 3, sign: { text: '十三駅前 商店会', bg: '#1f6a4a', fg: '#fff' }, ground: 'shutter' }), [0.03, 0.2, 0.5]],
      [-6.05, 4.5, 3.4, A.texUnderpass, [0.05, 0.2, 0.35]],
      [-1.05, 5.5, 4.1, A.texMiyakoRamen, [0.04, 0.25, 0.6]],
      [4.5, 5.5, 4.1, A.texHankyuSoba, [0.04, 0.25, 0.6]],
      [10.4, 6.3, 9.0, AL.texAlleyBuilding({ seed: 872, wall: '#c7ccd0', rows: 2, cols: 3, sign: { text: 'サミータウン', bg: '#b3231d', fg: '#fff', sub: '十三駅前 東館' }, ground: 'glass', awning: '#1f8a4b' }), [0.03, 0.2, 0.5]],
    ];
    for (const [cx, w, h, fn, glow] of rowSpec) {
      const tex = facTex(fn, w, h, 140);
      addPlane(root, w, h, standard(tex, { glow, rough: 0.6 }), cx, h / 2, sz, 0);
      addBox(root, w, h, 3.2, cx < 0 ? conc : conc, cx, h / 2, sz - 1.62, { cast: true });
    }

    // station east gate (阪急のりば 東改札口) ground facade, in front of the east building
    {
      const w = 6.0, h = 4.1;
      const tex = facTex(A.texStationGate, w, h, 150);
      addPlane(root, w, h, standard(tex, { glow: [0.06, 0.3, 0.6], rough: 0.55 }), -10.35, h / 2, sz + 0.08, 0, { rec: false });
    }

    // --- elevated railway viaduct (runs east-west behind the station row)
    const vTex = canvasTex(512, 256, A.texViaduct, { wrap: true, repeat: [10, 1] });
    const vMat = standard(vTex, { rough: 0.9, glow: [0.02, 0.15, 0.12] });
    addBox(root, 100, 1.7, 5.4, vMat, 0, 7.0, -15.4, { cast: true });          // deck box y 6.15..7.85
    addBox(root, 100, 0.25, 5.7, plain(0x9d9688, { rough: 0.9 }), 0, 7.95, -15.4, { cast: true }); // parapet cap
    addBox(root, 100, 0.2, 0.35, plain(0xa9a294, { rough: 0.9 }), 0, 8.5, -12.85, { cast: false }); // north railing
    // pillars down to ground
    for (let x = -48; x <= 48; x += 12) addBox(root, 1.1, 6.2, 1.4, concDark, x, 3.1, -15.4, { cast: false });
    // station name fascia on the north face of the deck
    const nameTex = canvasTex(1024, 220, A.texStationName);
    addPlane(root, 8.2, 1.65, standard(nameTex, { glow: [0.08, 0.45, 1.25], rough: 0.5 }), 0, 7.0, -12.66, 0);
    // station name also at right side
    addPlane(root, 5.2, 1.1, standard(nameTex, { glow: [0.06, 0.35, 1.0], rough: 0.5 }), 14.6, 7.0, -12.66, 0);

    // steel catenary masts + wires on the viaduct
    const steel = plain(0x6c7379, { rough: 0.5, metal: 0.5 });
    for (let x = -42; x <= 42; x += 12) {
      addBox(root, 0.18, 4.6, 0.18, steel, x, 10.2, -17.1, { cast: false });
      addBox(root, 0.14, 0.14, 4.2, steel, x, 12.0, -15.6, { cast: false });
      addBox(root, 0.12, 0.12, 2.4, steel, x, 11.4, -16.4, { cast: false, rz: 0.5 });
    }
    // overhead wires along viaduct (lines)
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1c1d20, transparent: true, opacity: 0.85 });
    const wireCurve = (pts, sag = 0) => {
      const v = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const p = new THREE.Vector3().lerpVectors(pts[0], pts[1], t);
        p.y -= Math.sin(t * Math.PI) * sag;
        v.push(p);
      }
      const g = new THREE.BufferGeometry().setFromPoints(v);
      return new THREE.Line(g, wireMat);
    };
    for (const [y, z] of [[11.6, -14.2], [11.3, -14.6], [11.9, -13.8], [10.9, -14.2]]) root.add(wireCurve([new THREE.Vector3(-52, y, z), new THREE.Vector3(52, y, z)], 0.25));

    // --- Hankyu maroon train (3 cars), animated along X on top of viaduct
    train = new THREE.Group();
    const trainSideTex = canvasTex(1024, 256, A.texTrainSide);
    const trainEmiTex = canvasTex(1024, 256, A.texTrainEmissive);
    const trainFrontTex = canvasTex(256, 320, A.texTrainFront);
    const sideMat = new THREE.MeshStandardMaterial({ map: trainSideTex, roughness: 0.45, metalness: 0.15, emissive: 0xffffff, emissiveMap: trainEmiTex, emissiveIntensity: 0.05 });
    emissives.push({ mat: sideMat, day: 0.05, sunset: 0.7, night: 1.35 });
    const frontMat = new THREE.MeshStandardMaterial({ map: trainFrontTex, roughness: 0.45, metalness: 0.15, emissive: 0xffffff, emissiveMap: trainFrontTex, emissiveIntensity: 0.03 });
    emissives.push({ mat: frontMat, day: 0.03, sunset: 0.4, night: 0.8 });
    const roofMat = plain(0x9aa0a4, { rough: 0.7, metal: 0.2 });
    const underMat = plain(0x26282b, { rough: 0.9 });
    for (const cx of [-14.6, 0, 14.6]) {
      const car = new THREE.Mesh(BOX(14, 3.0, 2.9), [frontMat, frontMat, roofMat, underMat, sideMat, sideMat]);
      car.position.set(cx, 0, 0);
      car.castShadow = true;
      train.add(car);
      // roof AC units
      const ac = new THREE.Mesh(BOX(3.2, 0.28, 1.5), roofMat);
      ac.position.set(cx, 1.62, 0);
      train.add(ac);
    }
    train.position.set(-14, 7.85 + 0.35 + 1.5, -14.6);
    root.add(train);

    // --- background buildings behind the station (south skyline)
    const bgA = canvasTex(512, 512, (c, W, H) => upperFloors(c, W, H, { wall: '#c9cdd2', rows: 6, cols: 5, seed: 191, litRate: 0.25 }));
    const bgB = canvasTex(512, 512, (c, W, H) => upperFloors(c, W, H, { wall: '#d8d2c4', rows: 5, cols: 4, seed: 192, litRate: 0.25 }));
    const bgAm = standard(bgA, { glow: [0.03, 0.2, 0.55], rough: 0.85 });
    const bgBm = standard(bgB, { glow: [0.03, 0.2, 0.55], rough: 0.85 });
    addBox(root, 16, 26, 14, bgAm, -22, 13, -38, { cast: false });
    addBox(root, 14, 20, 12, bgBm, -4, 10, -36, { cast: false });
    addBox(root, 15, 30, 14, bgAm, 14, 15, -40, { cast: false });
    addBox(root, 12, 16, 12, bgBm, 30, 8, -34, { cast: false });
    addBox(root, 14, 22, 14, bgAm, -40, 11, -32, { cast: false });

    // --- plaza west / east building faces
    const westTex = facTex(A.texPlazaSide(601, 'west'), 18, 12, 90);
    addPlane(root, 18, 12, standard(westTex, { glow: [0.03, 0.22, 0.55], rough: 0.7 }), -12.5, 6, 5.0, Math.PI / 2);
    addBox(root, 5.5, 12, 18, conc, -15.4, 6, 5.0, { cast: true });
    const eastTex = facTex(A.texPlazaSide(602, 'east'), 18, 12, 90);
    addPlane(root, 18, 12, standard(eastTex, { glow: [0.03, 0.22, 0.55], rough: 0.7 }), 12.5, 6, 5.0, -Math.PI / 2);
    addBox(root, 5.5, 12, 18, conc, 15.4, 6, 5.0, { cast: true });

    // --- corner blocks: mister Donut (left) & KFC (right) with plaza + arcade faces
    const mdTex = facTex(A.texMisterDonut, 6.0, 5.0, 150);
    addPlane(root, 6.0, 5.0, standard(mdTex, { glow: [0.03, 0.25, 0.62], rough: 0.55 }), 6.4, 2.5, 13.99, Math.PI); // plaza face (left)
    // arcade side already via facade() above
    const kfcTex = facTex(A.texKFC, 6.0, 5.0, 150);
    addPlane(root, 6.0, 5.0, standard(kfcTex, { glow: [0.03, 0.25, 0.62], rough: 0.55 }), -6.4, 2.5, 13.99, Math.PI); // plaza face (right)

    // --- big KFC sign cube on right corner above the arch + Colonel poster painted in texKFC (plaza face)
    // extra 2F KFC letters plane on the corner building (south face)
    // (already have upper floors planes from arcade shell)

    // --- plaza side props: sign boards & vertical sign for west building
    const vTex1 = canvasTex(256, 768, P.texVerticalBoard({ bg: '#c2255c', fg: '#ffffff', text: 'パチンコ', border: '#ffffff' }));
    const vs1 = new THREE.MeshStandardMaterial({ map: vTex1, emissive: 0xffffff, emissiveMap: vTex1, emissiveIntensity: 0.08, roughness: 0.5 });
    emissives.push({ mat: vs1, day: 0.08, sunset: 0.4, night: 1.15 });
    for (const z of [8.2, 2.2]) {
      addBox(root, 0.7, 2.3, 0.1, plain(0x333333), -12.1, 5.6, z - 0.02, { cast: false });
      addPlane(root, 0.66, 2.24, vs1, -12.1, 5.6, z + 0.045, 0); addPlane(root, 0.66, 2.24, vs1, -12.1, 5.6, z - 0.085, Math.PI);
    }
    const vTex2 = canvasTex(256, 640, P.texVerticalBoard({ bg: '#1f4fa8', fg: '#ffffff', text: 'カラオケ', border: '#ffd23f' }));
    const vs2 = new THREE.MeshStandardMaterial({ map: vTex2, emissive: 0xffffff, emissiveMap: vTex2, emissiveIntensity: 0.08, roughness: 0.5 });
    emissives.push({ mat: vs2, day: 0.08, sunset: 0.4, night: 1.15 });
    for (const z of [11.2, 4.8]) {
      addBox(root, 0.72, 1.9, 0.1, plain(0x333333), 12.1, 6.4, z - 0.02, { cast: false });
      addPlane(root, 0.68, 1.84, vs2, 12.1, 6.4, z + 0.045, 0); addPlane(root, 0.68, 1.84, vs2, 12.1, 6.4, z - 0.085, Math.PI);
    }
  }

  /* ====================================================================== */
  /* ARCADE PROPS: pillars, globe lamps, EKIMAE DORI, hanging signs, cornice */
  /* ====================================================================== */
  {
    const gold = plain(0xc2ab7e, { rough: 0.5, metal: 0.25 });
    const goldDark = plain(0x8f7c58, { rough: 0.55, metal: 0.2 });
    const dark = plain(0x2b2c30, { rough: 0.6, metal: 0.3 });
    const globeMat = lampGlass(0xfff0cc);

    const pillarZ = [16.0, 22.2, 28.4, 34.6, 40.8, 47.0];
    for (const z of pillarZ) {
      for (const sx of [-1, 1]) {
        addBox(root, 0.34, 5.0, 0.34, gold, sx * 3.26, 2.5, z, { cast: true });
        addBox(root, 0.42, 0.55, 0.42, goldDark, sx * 3.26, 0.275, z, { cast: true });
        addBox(root, 0.28, 5.0, 0.28, gold, sx * 2.99, 2.5, z, { cast: true }); // inner engaged column
        // globe lamp on inner side
        const gx = sx * 2.78, gy = 4.28;
        addBox(root, 0.42, 0.05, 0.05, dark, sx * 2.90, gy - 0.2, z, { cast: false });
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), globeMat);
        globe.position.set(gx, gy, z);
        root.add(globe);
        addGlow(gx, gy, z, 1.9, 0xffe6b8, [0.0, 0.4, 0.95]);
      }
    }

    // EKIMAE DORI boards (alternating sides), double-sided
    const edTex = canvasTex(512, 288, P.texEkimaeDori);
    const edMat = new THREE.MeshStandardMaterial({ map: edTex, emissive: 0xffffff, emissiveMap: edTex, emissiveIntensity: 0.08, roughness: 0.5 });
    emissives.push({ mat: edMat, day: 0.08, sunset: 0.45, night: 1.2 });
    const edZ = [[-1, 19.0], [1, 25.3], [-1, 31.5], [1, 37.7], [-1, 43.9], [1, 49.5]];
    for (const [sx, z] of edZ) {
      const cx = sx * 2.52;
      addPlane(root, 1.2, 0.68, edMat, cx, 3.95, z + 0.03, 0);
      addPlane(root, 1.2, 0.68, edMat, cx, 3.95, z - 0.03, Math.PI);
      addBox(root, 1.24, 0.72, 0.05, dark, cx, 3.95, z, { cast: false });
      // hangers
      addBox(root, 0.03, 0.62, 0.03, dark, cx - 0.4, 4.6, z, { cast: false });
      addBox(root, 0.03, 0.62, 0.03, dark, cx + 0.4, 4.6, z, { cast: false });
    }

    // hanging perpendicular signs
    const hang = (tex, x, y, z, w, h, opts = {}) => {
      const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.08, roughness: 0.5, transparent: !!opts.transparent, alphaTest: opts.transparent ? 0.3 : 0 });
      emissives.push({ mat, day: 0.08, sunset: 0.45, night: opts.night ?? 1.2 });
      addPlane(root, w, h, mat, x, y, z + 0.026, 0);
      addPlane(root, w, h, mat, x, y, z - 0.026, Math.PI);
      if (!opts.noFrame) addBox(root, w + 0.05, h + 0.05, 0.045, dark, x, y, z, { cast: false });
      // bracket rod from wall to sign
      addBox(root, 0.72, 0.04, 0.04, dark, Math.sign(x) * 3.08, y + h / 2 - 0.05, z, { cast: false });
      // hanger rods
      addBox(root, 0.025, 0.5, 0.025, dark, x - w * 0.35, y + h / 2 + 0.25, z, { cast: false });
      addBox(root, 0.025, 0.5, 0.025, dark, x + w * 0.35, y + h / 2 + 0.25, z, { cast: false });
    };
    const H = (cfg, W = 512, HH = 320) => canvasTex(W, HH, P.texHanging(cfg));

    hang(canvasTex(384, 384, P.texHangingKFC), -2.78, 4.12, 14.95, 1.05, 1.05, { transparent: true, noFrame: true });
    hang(H({ bg: '#f6ecd6', fg: '#e4661a', border: '#d9423a', text: 'mister Donut', sub: 'ミスタードーナツ', font: `"Georgia",${FONT}` }), 2.78, 4.1, 14.95, 1.15, 0.78);
    // left side (+X): BIG ECHO / PEARL / マツモトキヨシ / 一軒め
    hang(H({ bg: '#b3212c', fg: '#ffffff', border: '#ffe27a', text: 'BIG ECHO', sub: 'カラオケ 3F 受付' }), 2.78, 3.82, 20.5, 1.15, 0.82);
    hang(H({ bg: '#fff8ec', fg: '#c2255c', border: '#c2255c', text: 'PEARL', sub: 'ANNEX', font: `"Georgia",${FONT}` }), 2.78, 3.9, 30.5, 1.0, 0.78);
    hang(H({ bg: '#f6d616', fg: '#1c49a4', border: '#ffffff', text: 'マツモトキヨシ', sub: 'ドラッグストア' }), 2.78, 3.9, 36.4, 1.55, 0.72);
    hang(H({ bg: '#c5102b', fg: '#ffffff', border: '#ffe23a', text: '一軒め酒場', sub: '生ビール 190円' }), 2.78, 3.85, 45.5, 1.2, 0.82);
    // right side (-X): 松屋 / NOVUM / Vario / ORIGIN / まんまん / to Heart
    hang(H({ bg: '#f7c81e', fg: '#17479a', border: '#ffffff', text: '松屋', sub: '牛めし 24時間' }), -2.82, 3.9, 20.5, 0.92, 0.78);
    hang(H({ bg: '#e0731c', fg: '#ffffff', border: '#fffdf5', text: 'NOVUM', sub: '2F ゲーム・カラオケ' }), -2.78, 3.85, 26.4, 1.1, 0.78);
    hang(H({ bg: '#8d2027', fg: '#f6efe2', border: '#f6efe2', text: 'Vario', sub: 'CAFE & BAR', font: `"Georgia","Times New Roman",serif` }), -2.78, 3.88, 31.4, 0.98, 0.78);
    hang(H({ bg: '#f7f4ec', fg: '#2a2a2a', border: '#ef6c1c', text: 'KITCHEN', sub: 'ORIGIN' }), -2.78, 3.95, 37.4, 1.05, 0.8);
    hang(H({ bg: '#f05a1a', fg: '#ffffff', border: '#fff7e8', text: 'まんまん', sub: '居酒屋 天空×2' }), -2.78, 3.9, 44.3, 1.05, 0.78);
    hang(H({ bg: '#fffaf0', fg: '#c2335c', border: '#c2335c', text: 'to Heart', sub: 'カフェダイニング', font: `"Georgia","Times New Roman",serif` }), -2.78, 3.9, 48.7, 1.05, 0.76);

    // shop cornices above each facade (protruding lip)
    const cornices = [
      ['L', 14, 20, 0xc0392b], ['L', 20, 30, 0x7c1d25], ['L', 30, 36, 0xc2255c], ['L', 36, 45, 0x1f4fa8], ['L', 45, 52, 0xc5102b],
      ['R', 14, 20, 0x9e2720], ['R', 20, 26, 0xe0a400], ['R', 26, 31, 0xcf6a1b], ['R', 31, 37, 0x2b2b30], ['R', 37, 44, 0xef6c1c], ['R', 44, 48.4, 0xe04e12], ['R', 48.4, 52, 0xc2335c],
    ];
    for (const [side, z0, z1, col] of cornices) {
      const sx = side === 'L' ? 1 : -1;
      const len = z1 - z0 - 0.2;
      addBox(root, 0.42, 0.24, len, plain(col, { rough: 0.6 }), sx * 3.2, 4.86, (z0 + z1) / 2, { cast: true });
    }
  }

  /* ====================================================================== */
  /* CROSSING OVERPASS (elevated rail over 淀川区第1603号線)                  */
  /* ====================================================================== */
  {
    const under = plain(0x6e5f50, { rough: 0.85 });
    const girder = plain(0x55483c, { rough: 0.85 });
    const colMat = plain(0x7a6b58, { rough: 0.85 });
    const red = plain(0xb3262b, { rough: 0.6 });
    const steel = plain(0x7d8488, { rough: 0.5, metal: 0.5 });

    // deck slab raised above the vault apex so the exit fan window stays clear: y 8.68..9.43
    addBox(root, 22, 0.75, 7.0, under, 0, 9.05, 55.8, { cast: true });
    for (const z of [52.5, 54.15, 55.8, 57.45, 59.1]) addBox(root, 22, 0.36, 0.32, girder, 0, 8.38, z, { cast: false });
    // columns
    for (const sx of [-1, 1]) for (const z of [53.2, 58.4]) {
      addBox(root, 0.85, 8.3, 0.85, colMat, sx * 4.85, 4.15, z, { cast: true });
      addBox(root, 1.05, 0.3, 1.05, girder, sx * 4.85, 8.12, z, { cast: false });
    }
    // red parapet railings (north & south edges) above deck
    for (const z of [52.4, 59.2]) {
      addBox(root, 22, 0.1, 0.1, red, 0, 10.15, z, { cast: false });
      addBox(root, 22, 0.08, 0.08, red, 0, 9.75, z, { cast: false });
      for (let x = -11; x <= 11; x += 1.1) addBox(root, 0.07, 0.62, 0.07, red, x, 9.75, z, { cast: false });
    }
    // steel truss above (visible from arcade vault end)
    for (const z of [52.55, 59.05]) {
      addBox(root, 22, 0.14, 0.14, steel, 0, 11.25, z, { cast: false });
      for (let x = -10.5; x <= 10.5; x += 2.2) {
        const d1 = addBox(root, 2.5, 0.1, 0.1, steel, x + 0.55, 10.7, z, { cast: false });
        d1.rotation.z = (Math.round(x) % 2 === 0 ? 1 : -1) * 0.52;
      }
      for (let x = -11; x <= 11; x += 2.2) addBox(root, 0.1, 1.6, 0.1, steel, x, 10.5, z, { cast: false });
    }
    // beige soffit trim facing arcade exit
    addBox(root, 8.4, 0.9, 0.3, colMat, 0, 8.78, 52.36, { cast: false });

    // side-street end walls (x = ±9.9) facing inward
    const endL = facTex(AL.texAlleyBuilding({ seed: 881, wall: '#cfc9bd', rows: 3, cols: 3, sign: { text: '十三 商店街', bg: '#1f6a4a', fg: '#fff' }, ground: 'shutter' }), 7.0, 10.0, 110);
    addPlane(root, 7.0, 10.0, standard(endL, { glow: [0.03, 0.2, 0.5], rough: 0.8 }), -9.9, 5.0, 55.8, Math.PI / 2);
    const endR = facTex(AL.texAlleyBuilding({ seed: 882, wall: '#d6d0c6', rows: 3, cols: 3, sign: { text: 'コインパーキング', bg: '#f2c81e', fg: '#1c1c1c' }, ground: 'shutter' }), 7.0, 10.0, 110);
    addPlane(root, 7.0, 10.0, standard(endR, { glow: [0.03, 0.2, 0.5], rough: 0.8 }), 9.9, 5.0, 55.8, -Math.PI / 2);
    addBox(root, 0.8, 10, 7, plain(0xb9b3a6), -10.4, 5, 55.8, { cast: false });
    addBox(root, 0.8, 10, 7, plain(0xb9b3a6), 10.4, 5, 55.8, { cast: false });

    // corner building side faces facing crossing (south corners: north faces at z 52.49 already built; north corners: south faces at z 58.45)
    const mkFace = (fn, cx, w, h, z, ry) => {
      const tex = facTex(fn, w, h, 120);
      addPlane(root, w, h, standard(tex, { glow: [0.03, 0.2, 0.55], rough: 0.7 }), cx, h / 2, z, ry);
    };
    mkFace(AL.texAlleyBuilding({ seed: 883, wall: '#6b5444', rows: 2, cols: 3, sign: { text: '焼道楽 丸八', bg: '#d58a2b', fg: '#3a2414', sub: '焼肉・もつ鍋' }, ground: 'half', awning: '#8a1e1a' }), 6.55, 6.2, 10.5, 58.45, Math.PI);
    mkFace(AL.texAlleyBuilding({ seed: 884, wall: '#a3453f', rows: 2, cols: 3, sign: { text: '焼肉 牛角', bg: '#1b1c1f', fg: '#f6f3ea', sub: 'Gyu-Kaku' }, ground: 'glass', awning: '#c0302a' }), -6.55, 6.2, 11.5, 58.45, Math.PI);
    addBox(root, 6.2, 10.5, 8, plain(0x6b5444), 6.8, 5.25, 62.5, { cast: false });
    addBox(root, 6.2, 11.5, 8, plain(0xa3453f), -6.8, 5.75, 62.5, { cast: false });
  }

  /* ====================================================================== */
  /* ALLEY 淀川区第1557号線 buildings                                       */
  /* ====================================================================== */
  {
    const xL = 3.6 - 0.05, xR = -3.6 + 0.05;
    const massCol = plain(0xb9b2a5, { rough: 0.9 });

    const alleyFacade = (fn, side, z0, z1, h, wallColor = 0xb9b2a5) => {
      const w = Math.abs(z1 - z0);
      const tex = facTex(fn, w, h, 95);
      const mat = standard(tex, { glow: [0.03, 0.22, 0.6], rough: 0.7 });
      const zc = (z0 + z1) / 2;
      const ry = side === 'left' ? -Math.PI / 2 : Math.PI / 2;
      addPlane(root, w, h, mat, side === 'left' ? xL : xR, h / 2, zc, ry);
      // mass block behind (face at ±3.6, 5cm behind the facade plane)
      const depth = 5.0;
      addBox(root, depth, h, w - 0.04, massCol, side === 'left' ? (3.6 + depth / 2) : (-3.6 - depth / 2), h / 2, zc, { cast: true });
      // roof lip
      addBox(root, 0.35, 0.3, w, plain(0x4b4a48, { rough: 0.8 }), side === 'left' ? 3.5 : -3.5, h + 0.1, zc, { cast: false });
    };

    // left side
    alleyFacade(AL.texMaruhachi, 'left', 58.5, 68.0, 10.5);
    alleyFacade(AL.texTenba, 'left', 68.0, 77.0, 11.0);
    alleyFacade(AL.texMetroGrazie, 'left', 77.0, 90.0, 13.0);
    alleyFacade(AL.texAlleyBuilding({ seed: 885, wall: '#d5cfc4', rows: 3, cols: 3, sign: { text: 'スナック 十三', bg: '#5a2a6a', fg: '#fff', sub: 'カラオケ・スナック' }, signSide: 'vertical', ground: 'half' }), 'left', 90.0, 100.4, 11.0);
    alleyFacade(AL.texAlleyBuilding({ seed: 886, wall: '#c3c7cb', rows: 4, cols: 3, sign: { text: '居酒屋 とり吉', bg: '#8a1e1a', fg: '#fff' }, ground: 'glass', awning: '#b3231d' }), 'left', 100.4, 112.0, 15.5);

    // right side
    alleyFacade(AL.texGyukaku, 'right', 58.5, 67.0, 11.5);
    alleyFacade(AL.texPadio, 'right', 67.0, 73.6, 11.0);
    alleyFacade(AL.texAlleyBuilding({ seed: 887, wall: '#cfd0d2', rows: 3, cols: 3, sign: { text: '焼肉 ホルモン', bg: '#1c1c1c', fg: '#ffb23a', sub: '炭火焼肉・居酒屋' }, ground: 'glass', awning: '#a8221e', balcony: true }), 'right', 73.6, 83.0, 10.5);
    alleyFacade(AL.texAlleyBuilding({ seed: 888, wall: '#dcd6ca', rows: 4, cols: 3, sign: { text: 'カラオケ 歌広場', bg: '#1f4fa8', fg: '#ffffff', sub: '24時間営業' }, ground: 'shutter' }), 'right', 83.0, 94.0, 13.5);
    alleyFacade(AL.texAlleyBuilding({ seed: 889, wall: '#b9bfc4', rows: 4, cols: 3, sign: { text: '十三 整骨院', bg: '#249a5c', fg: '#fff' }, ground: 'glass' }), 'right', 94.0, 112.0, 12.5);

    // ---- protruding vertical signs (big, landmark ones)
    const dark = plain(0x24262a, { rough: 0.6, metal: 0.3 });
    const vsign = (tex, x, y, z, w, h, bracketX) => {
      const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.08, roughness: 0.5 });
      emissives.push({ mat, day: 0.08, sunset: 0.45, night: 1.2 });
      addPlane(root, w, h, mat, x, y, z + 0.04, 0);
      addPlane(root, w, h, mat, x, y, z - 0.04, Math.PI);
      addBox(root, w + 0.06, h + 0.06, 0.07, dark, x, y, z, { cast: false });
      addBox(root, 0.05, 0.05, 0.6, dark, bracketX, y + h / 2 - 0.2, z, { cast: false });
      addBox(root, 0.05, 0.05, 0.6, dark, bracketX, y - h / 2 + 0.2, z, { cast: false });
    };
    // 焼肉牛角 white vertical sign (right, at crossing corner)
    vsign(canvasTex(256, 1024, P.texVerticalBoard({ bg: '#f7f5ee', fg: '#1a1a1a', text: '焼肉牛角', border: '#1a1a1a' })), -2.95, 7.7, 58.75, 1.05, 3.6, -3.45);
    // まえで red/black vertical (right, near Gyukaku)
    vsign(canvasTex(256, 640, P.texVerticalBoard({ bg: '#14100e', fg: '#ffffff', text: 'まえで', border: '#c0302a' })), -3.02, 4.6, 60.2, 0.82, 1.75, -3.45);
    // 森山鍼灸整骨院 white vertical + PADIO sign (right at Padio building)
    vsign(canvasTex(256, 768, P.texVerticalBoard({ bg: '#f7f6f1', fg: '#1f5fa8', text: '森山鍼灸整骨院', border: '#2a6a4a', cross: true })), -3.05, 5.6, 70.9, 0.95, 2.7, -3.45);
    vsign(canvasTex(384, 384, P.texHanging({ bg: '#f5f1e4', fg: '#1b2733', border: '#6a655c', text: 'PADIO', sub: 'ピューティーサロン' })), -3.02, 8.3, 70.9, 1.25, 1.15, -3.45);
    // 焼道楽 丸八 tan vertical (left)
    vsign(canvasTex(256, 768, P.texVerticalBoard({ bg: '#d9a044', fg: '#3a2414', text: '焼道楽丸八', border: '#3a2414' })), 3.0, 6.5, 62.2, 0.95, 2.8, 3.45);
    // 天羽医院 white vertical with green cross (left)
    vsign(canvasTex(256, 768, P.texVerticalBoard({ bg: '#f8f6f0', fg: '#1f3d78', text: '天羽医院', border: '#249a5c', cross: true })), 3.02, 6.6, 72.6, 0.88, 2.5, 3.45);
    // far small signs
    vsign(canvasTex(256, 512, P.texVerticalBoard({ bg: '#5a2a6a', fg: '#ffffff', text: 'スナック', border: '#ffffff' })), 3.02, 5.5, 91.2, 0.75, 1.8, 3.45);
    vsign(canvasTex(256, 512, P.texVerticalBoard({ bg: '#1f4fa8', fg: '#ffffff', text: '歌広場', border: '#ffffff' })), -3.02, 6.2, 84.2, 0.8, 2.2, -3.45);

    // ---- classic black double-lantern street lamps
    const lampPostMat = plain(0x1d1f22, { rough: 0.45, metal: 0.55 });
    const lanternMat = lampGlass(0xffeec2);
    const lampSpecs = [[3.15, 60.2], [-3.15, 64.6], [3.15, 68.6], [-3.15, 73.0], [3.15, 77.2], [-3.15, 81.4], [3.15, 85.6], [-3.15, 89.6]];
    for (const [lx, lz] of lampSpecs) {
      const sx = Math.sign(lx);
      addCyl(root, 0.13, 0.17, 0.7, lampPostMat, lx, 0.35, lz, 10);
      addCyl(root, 0.06, 0.085, 4.9, lampPostMat, lx, 2.45 + 0.7, lz, 8);
      addCyl(root, 0.1, 0.06, 0.16, lampPostMat, lx, 5.7, lz, 8);
      addBox(root, 0.86, 0.05, 0.05, lampPostMat, lx, 5.42, lz, { cast: false });
      for (const off of [-0.34, 0.34]) {
        const px = lx + off;
        // hook
        addCyl(root, 0.02, 0.02, 0.28, lampPostMat, px, 5.26, lz, 6);
        // lantern glass body
        const lan = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.085, 0.3, 6), lanternMat);
        lan.position.set(px, 4.94, lz);
        root.add(lan);
        // caps
        addCyl(root, 0.16, 0.12, 0.09, lampPostMat, px, 5.13, lz, 6);
        addCyl(root, 0.08, 0.11, 0.06, lampPostMat, px, 4.77, lz, 6);
        addGlow(px, 4.94, lz, 1.7, 0xffe0a8, [0.0, 0.42, 0.95]);
      }
      // small sign plate on post
      addBox(root, 0.52, 0.34, 0.04, plain(0xdfe3e6, { rough: 0.5 }), lx - sx * 0.15, 3.5, lz, { cast: false });
    }

    // ---- utility poles + wires
    const poleMat = plain(0x9a958c, { rough: 0.9 });
    const poleSpecs = [[3.32, 63.6], [-3.32, 69.8], [3.32, 79.4], [-3.32, 86.2], [3.32, 95.0], [-3.32, 101.0]];
    for (const [px, pz] of poleSpecs) {
      addCyl(root, 0.11, 0.16, 9.6, poleMat, px, 4.8, pz, 10);
      for (let k = 0; k < 3; k++) {
        addBox(root, 1.9 - k * 0.25, 0.08, 0.08, plain(0x4a4a4c, { rough: 0.6 }), px + (px > 0 ? -0.35 : 0.35), 9.1 - k * 0.55, pz, { cast: false });
      }
      // transformer drums
      addCyl(root, 0.22, 0.22, 0.62, plain(0x8e9296, { rough: 0.6, metal: 0.3 }), px + (px > 0 ? -0.32 : 0.32), 7.9, pz + 0.15, 10);
      addCyl(root, 0.2, 0.2, 0.5, plain(0x8e9296, { rough: 0.6, metal: 0.3 }), px + (px > 0 ? -0.32 : 0.32), 7.25, pz - 0.12, 10);
    }
    // plaza poles
    const plazaPoles = [[-10.8, 9.8], [10.6, 8.4]];
    for (const [px, pz] of plazaPoles) {
      addCyl(root, 0.12, 0.17, 10.2, poleMat, px, 5.1, pz, 10);
      for (let k = 0; k < 3; k++) addBox(root, 2.2 - k * 0.3, 0.09, 0.09, plain(0x4a4a4c, { rough: 0.6 }), px, 9.6 - k * 0.6, pz, { cast: false });
    }

    // wire lines (dense, criss-crossing like the photos)
    const wireMat = new THREE.LineBasicMaterial({ color: 0x1a1b1e, transparent: true, opacity: 0.9 });
    const addWire = (x1, y1, z1, x2, y2, z2, sag = 0.3, seg = 14) => {
      const pts = [];
      for (let i = 0; i <= seg; i++) {
        const t = i / seg;
        pts.push(new THREE.Vector3(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t - Math.sin(t * Math.PI) * sag, z1 + (z2 - z1) * t));
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
    };
    const rng = makeRng(4242);
    // longitudinal wires on both sides
    for (const side of [-1, 1]) {
      const zp = poleSpecs.filter((p) => Math.sign(p[0]) === side).map((p) => p[1]);
      for (let i = 0; i < zp.length - 1; i++) {
        for (let w = 0; w < 4; w++) {
          const y = 9.15 - w * 0.42 + rng() * 0.08;
          const off = (rng() - 0.5) * 0.5;
          addWire(side * (3.32 + off), y, zp[i], side * (3.32 + off), y, zp[i + 1], 0.25 + rng() * 0.25);
        }
      }
    }
    // crossing wires across the street (diagonals)
    const crossPairs = [
      [-3.32, 9.0, 63.6, 3.6, 8.0, 60.2], [-3.32, 8.6, 63.6, 3.6, 8.8, 66.0], [3.32, 9.0, 69.8, -3.6, 8.4, 67.0],
      [3.32, 8.5, 69.8, -3.6, 7.8, 74.5], [-3.32, 9.0, 79.4, 3.6, 8.3, 76.0], [-3.32, 8.4, 79.4, 3.6, 8.9, 83.0],
      [3.32, 9.1, 86.2, -3.6, 8.2, 84.0], [3.32, 8.4, 86.2, -3.6, 7.6, 90.0], [-3.32, 9.2, 95, 3.6, 8.0, 93],
      [-3.32, 7.8, 66.8, 3.3, 9.05, 69.8], [-3.32, 8.7, 69.2, 3.32, 8.4, 69.8],
    ];
    for (const p of crossPairs) addWire(p[0], p[1], p[2], p[3], p[4], p[5], 0.35 + rng() * 0.3);
    // from crossing poles to arcade exit & viaduct area
    addWire(-3.32, 9.3, 62.5, 3.32, 9.0, 58.9, 0.4);
    addWire(3.32, 9.4, 58.9, -3.6, 8.2, 56.0, 0.35);
    // low hanging cable bundle crossing above alley (like photo 30615)
    addWire(-3.4, 6.3, 65.0, 3.4, 6.7, 67.5, 0.25);
    addWire(-3.4, 6.5, 66.2, 3.4, 6.2, 66.9, 0.15);
    // plaza wires: poles to viaduct, diagonal
    addWire(-10.8, 9.9, 9.8, -10.8, 8.0, -10.5, 0.5);
    addWire(10.6, 9.7, 8.4, 10.6, 8.2, -11.0, 0.35);
    addWire(-10.8, 9.4, 9.8, -30, 11.5, -14, 0.4);
    addWire(10.6, 9.9, 8.4, 28, 11.6, -14, 0.4);
    addWire(-10.8, 8.0, 9.8, -12.4, 4.6, 6.0, 0.3);
    addWire(10.6, 8.1, 8.4, 12.4, 5.2, 2.0, 0.25);
    addWire(-10.8, 9.3, 9.8, 12.5, 11.9, 13.2, 0.7);
    addWire(10.6, 9.2, 8.4, -12.5, 11.8, 13.2, 0.7);
    // wires from crossing overpass to alley poles
    addWire(3.32, 9.1, 58.9, 3.32, 9.0, 69.8, 0.4);
    addWire(-3.32, 9.2, 58.9, -3.32, 8.8, 63.6, 0.3);
    // far wires
    addWire(-3.32, 9.0, 95, -3.32, 9.2, 112, 0.4); addWire(3.32, 9.2, 101, 3.32, 9.0, 112, 0.3);
  }

  /* ====================================================================== */
  /* ALLEY PROPS: van, truck, barricades, bikes, cones, signs, plants        */
  /* ====================================================================== */
  const bikeGroup = (color = 0x2c3138) => {
    const g = new THREE.Group();
    const frame = plain(color, { rough: 0.5, metal: 0.5 });
    const tire = plain(0x1b1c1e, { rough: 0.85 });
    const metal = plain(0xaab0b4, { rough: 0.35, metal: 0.7 });
    for (const wx of [-0.52, 0.52]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.028, 6, 20), tire);
      w.position.set(wx, 0.33, 0); w.castShadow = true; g.add(w);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 6), metal);
      hub.rotation.x = Math.PI / 2; hub.position.set(wx, 0.33, 0); g.add(hub);
      // spokes (simple cross)
      for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(BOX(0.56, 0.012, 0.012), metal); s.position.set(wx, 0.33, 0); s.rotation.z = k * Math.PI / 3; g.add(s); }
    }
    const tube = (x1, y1, x2, y2, r = 0.022) => {
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), frame);
      m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
      m.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      m.castShadow = true; g.add(m);
    };
    tube(-0.52, 0.33, -0.06, 0.86); tube(-0.06, 0.86, 0.36, 0.86); tube(0.36, 0.86, 0.52, 0.33);
    tube(-0.52, 0.33, 0.02, 0.42); tube(0.02, 0.42, 0.36, 0.86); tube(0.02, 0.42, -0.06, 0.86);
    tube(0.36, 0.86, 0.40, 1.0); // stem
    const bar = new THREE.Mesh(BOX(0.04, 0.04, 0.46), metal); bar.position.set(0.40, 1.0, 0); g.add(bar);
    const saddle = new THREE.Mesh(BOX(0.24, 0.05, 0.12), plain(0x1e1e20, { rough: 0.8 })); saddle.position.set(-0.1, 0.92, 0); g.add(saddle);
    // basket
    const basket = new THREE.Mesh(BOX(0.28, 0.22, 0.34), plain(0x7d848a, { rough: 0.6, metal: 0.4 })); basket.position.set(0.52, 0.82, 0); basket.castShadow = true; g.add(basket);
    return g;
  };
  const addBike = (x, z, ry, color = 0x2c3138, obstacle = false) => {
    const b = bikeGroup(color);
    b.position.set(x, 0, z); b.rotation.y = ry;
    root.add(b);
    if (obstacle) obstacles.push({ x, z, r: 0.55 });
    return b;
  };

  const coneGroup = () => {
    const g = new THREE.Group();
    const orange = plain(0xef5a24, { rough: 0.6 });
    const white = plain(0xf1eee6, { rough: 0.5 });
    const base = new THREE.Mesh(BOX(0.36, 0.045, 0.36), plain(0xc4421a, { rough: 0.7 })); base.position.y = 0.022; g.add(base);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.62, 14), orange); body.position.y = 0.36; body.castShadow = true; g.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 0.12, 14), white); band.position.y = 0.33; g.add(band);
    return g;
  };
  const addCone = (x, z, obstacle = true) => {
    const c = coneGroup(); c.position.set(x, 0, z); root.add(c);
    if (obstacle) obstacles.push({ x, z, r: 0.24 });
  };

  const addAboard = (tex, x, z, ry, w = 0.62, h = 1.02, obstacle = true) => {
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.06, roughness: 0.55, side: THREE.DoubleSide });
    emissives.push({ mat, day: 0.06, sunset: 0.3, night: 0.75 });
    const tilt = 0.16, off = Math.sin(tilt) * h / 2;
    const a = addPlane(root, w, h, mat, x, h / 2, z - off, ry);
    a.rotation.order = 'YXZ'; a.rotation.x = -tilt;
    const b = addPlane(root, w, h, mat, x, h / 2, z + off, ry + Math.PI);
    b.rotation.order = 'YXZ'; b.rotation.x = -tilt;
    if (obstacle) obstacles.push({ x, z, r: Math.max(w, 0.42) });
  };

  {
    // ---------- truck (丸八運輸) in crossing, rear facing the arcade
    {
      const tr = new THREE.Group();
      const white = plain(0xe9eceb, { rough: 0.5, metal: 0.1 });
      const rearTex = canvasTex(512, 640, AL.texTruckRear);
      const sideTex = canvasTex(1024, 512, AL.texTruckSide);
      const cargo = new THREE.Mesh(BOX(1.98, 2.25, 3.6), [plain(0xdfe3e2), plain(0xdfe3e2), plain(0xeef0ee), plain(0x4b4d52), plain(0xe9eceb), plain(0xe9eceb)]);
      cargo.position.set(0, 1.62, 0); cargo.castShadow = true; tr.add(cargo);
      addPlane(tr, 1.95, 2.2, standard(rearTex, { glow: [0.05, 0.3, 0.4], rough: 0.6 }), 0, 1.62, -1.82, Math.PI);
      addPlane(tr, 3.55, 2.2, standard(sideTex, { glow: [0.04, 0.25, 0.3], rough: 0.6 }), -1.0, 1.62, 0, -Math.PI / 2);
      addPlane(tr, 3.55, 2.2, standard(sideTex, { glow: [0.04, 0.25, 0.3], rough: 0.6 }), 1.0, 1.62, 0, Math.PI / 2);
      // cab
      const cab = new THREE.Mesh(BOX(1.85, 1.72, 1.45), white); cab.position.set(0, 1.25, 2.55); cab.castShadow = true; tr.add(cab);
      addPlane(tr, 1.6, 0.7, standard(canvasTex(256, 128, (c, W, H) => { c.fillStyle = '#1e262c'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(180,200,215,0.3)'; c.beginPath(); c.moveTo(W * 0.1, 0); c.lineTo(W * 0.35, 0); c.lineTo(W * 0.15, H); c.lineTo(0, H); c.fill(); }), { rough: 0.2, metal: 0.2, glow: [0.02, 0.15, 0.2] }), 0, 1.75, 3.29, 0);
      for (const wx of [-0.86, 0.86]) for (const wz of [-0.9, 0.4, 2.4]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.22, 14), plain(0x1b1c1e, { rough: 0.9 }));
        wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.34, wz); tr.add(wh);
      }
      tr.position.set(-1.85, 0, 55.9);
      root.add(tr);
      obstacles.push({ x0: -2.98, x1: -0.72, z0: 53.9, z1: 58.9 });
    }

    // ---------- white kei van parked on the right in the alley (front faces south)
    {
      const van = new THREE.Group();
      const white = plain(0xf0f1ee, { rough: 0.45, metal: 0.1 });
      const body = new THREE.Mesh(BOX(1.48, 1.74, 3.25), white); body.position.set(0, 1.07, 0); body.castShadow = true; van.add(body);
      const frontTex = canvasTex(512, 600, AL.texVanFront);
      const sideTex = canvasTex(1024, 512, AL.texVanSide);
      addPlane(van, 1.46, 1.72, standard(frontTex, { glow: [0.04, 0.25, 0.35], rough: 0.5 }), 0, 1.07, -1.64, Math.PI);
      addPlane(van, 3.22, 1.72, standard(sideTex, { glow: [0.04, 0.25, 0.35], rough: 0.5 }), -0.751, 1.07, 0, -Math.PI / 2);
      addPlane(van, 3.22, 1.72, standard(sideTex, { glow: [0.04, 0.25, 0.35], rough: 0.5 }), 0.751, 1.07, 0, Math.PI / 2);
      addPlane(van, 1.44, 1.7, plain(0xe4e6e3, { rough: 0.5 }), 0, 1.07, 1.64, 0);
      for (const wx of [-0.67, 0.67]) for (const wz of [-1.05, 1.05]) {
        const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.17, 14), plain(0x1b1c1e, { rough: 0.9 }));
        wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.28, wz); van.add(wh);
      }
      // side mirror
      addBox(van, 0.14, 0.12, 0.06, plain(0x1b1c1e), -0.82, 1.35, -1.35, { cast: false });
      addBox(van, 0.14, 0.12, 0.06, plain(0x1b1c1e), 0.82, 1.35, -1.35, { cast: false });
      van.position.set(-2.38, 0, 70.0);
      root.add(van);
      obstacles.push({ x0: -3.4, x1: -1.55, z0: 68.3, z1: 71.7 });
    }

    // ---------- green barricades (A-frames)
    const greenMat = plain(0x2f9e5b, { rough: 0.5, metal: 0.1 });
    const addBarricade = (x, z, ry = 0, w = 1.5) => {
      const b = new THREE.Group();
      for (let i = 0; i < 3; i++) addBox(b, w, 0.07, 0.05, greenMat, 0, 0.30 + i * 0.24, 0, { cast: true });
      for (const sx of [-1, 1]) {
        addBox(b, 0.07, 0.9, 0.07, greenMat, sx * (w / 2 - 0.05), 0.44, 0.16, { cast: true, rx: 0.24 });
        addBox(b, 0.07, 0.9, 0.07, greenMat, sx * (w / 2 - 0.05), 0.44, -0.16, { cast: true, rx: -0.24 });
      }
      // yellow blinking lamp strip + white plate
      addBox(b, 0.34, 0.16, 0.04, plain(0xf2c81e, { rough: 0.5 }), 0, 0.80, 0.03, { cast: false });
      b.position.set(x, 0, z); b.rotation.y = ry; root.add(b);
    };
    // Metro Grazie front (left side, along street)
    addBarricade(2.75, 79.3, Math.PI / 2, 1.5); addBarricade(2.75, 81.0, Math.PI / 2, 1.5);
    obstacles.push({ x0: 2.45, x1: 3.2, z0: 78.5, z1: 81.8 });
    // crossing glimpse
    addBarricade(-6.4, 55.4, 0.2, 1.5); addBarricade(6.4, 56.0, -0.15, 1.5);
    // 100-step end barrier across the alley + board
    const endTex = canvasTex(768, 240, AL.texEndBoard);
    const endMat = new THREE.MeshStandardMaterial({ map: endTex, transparent: true, emissive: 0xffffff, emissiveMap: endTex, emissiveIntensity: 0.1, roughness: 0.5 });
    emissives.push({ mat: endMat, day: 0.1, sunset: 0.5, night: 1.25 });
    addPlane(root, 2.5, 0.78, endMat, 0, 1.22, 84.55, Math.PI);
    addBox(root, 2.6, 0.06, 0.06, plain(0x2a2a2a), 0, 0.83, 84.58, { cast: false });
    addBox(root, 0.07, 1.5, 0.07, plain(0x2a2a2a), -1.25, 0.75, 84.58, { cast: false });
    addBox(root, 0.07, 1.5, 0.07, plain(0x2a2a2a), 1.25, 0.75, 84.58, { cast: false });
    addBarricade(-1.45, 84.72, 0, 1.5); addBarricade(0.15, 84.72, 0, 1.5); addBarricade(1.7, 84.72, 0, 1.5);
    // and a second row facing walkers (visible from far)
    addBarricade(-1.45, 84.95, 0, 1.5); addBarricade(0.15, 84.95, 0, 1.5); addBarricade(1.7, 84.95, 0, 1.5);

    // ---------- cones
    addCone(-3.4, 11.0, false); addCone(3.7, 11.6, false); addCone(2.55, 15.2, true);
    addCone(-2.5, 26.2, true); addCone(2.55, 46.0, true);
    addCone(-3.05, 56.6, false); addCone(3.05, 58.2, false);
    addCone(-2.55, 60.7, true); addCone(2.6, 66.8, true); addCone(2.95, 72.4, true); addCone(-2.6, 76.6, true);

    // ---------- bicycles
    addBike(3.6, -6.2, 1.2, 0x353b44, true); addBike(4.7, -6.4, 1.3, 0x7a2226, true); addBike(5.9, -6.3, 1.1, 0x2c3138, true);
    addBike(7.2, -6.1, 1.25, 0x3d5a8a, true); addBike(-8.2, 11.9, 0.4, 0x2c3138, true);
    addBike(2.72, 38.6, Math.PI / 2 + 0.1, 0x2f4a6a, true); addBike(-2.78, 40.6, Math.PI / 2 - 0.08, 0x3a3f46, true);
    addBike(2.95, 81.9, Math.PI / 2, 0x2a2e35, false); addBike(-3.0, 65.4, Math.PI / 2 + 0.2, 0x7a2226, true);
    addBike(-2.95, 73.2, Math.PI / 2 - 0.1, 0x2c3138, false); addBike(2.95, 66.2, Math.PI / 2 + 0.05, 0x3d5a8a, false);
    // far bikes
    addBike(2.9, 91.5, Math.PI / 2, 0x2c3138, false); addBike(-2.9, 93.0, Math.PI / 2, 0x2c3138, false);

    // ---------- A-boards & standing signs
    const ab = (cfg, W = 384, H = 600) => canvasTex(W, H, P.texAboard(cfg));
    addAboard(ab({ bg: '#f5f1e4', fg: '#e0731c', border: '#e0731c', accent: '#1f55d1', lines: ['NOVUM', '!2F 受付', 'ゲーム・麻雀', 'カラオケ'] }), -2.55, 27.0, Math.PI);
    addAboard(ab({ bg: '#f7c81e', fg: '#17479a', border: '#17479a', lines: ['!松屋', '牛めし ¥430', '24時間営業'] }), -2.58, 21.2, Math.PI);
    addAboard(ab({ bg: '#fdf6e3', fg: '#b3201d', border: '#b3201d', lines: ['!らーめん', 'つけ麺', '餃子 ¥300'] }), -2.56, 42.6, Math.PI);
    addAboard(ab({ bg: '#fdf8ea', fg: '#1f5fa8', border: '#2a6a4a', accent: '#249a5c', lines: ['!森山鍼灸', '整骨院', 'TEL 06-6304'] }), -2.78, 68.2, Math.PI);
    addAboard(ab({ bg: '#fff3d6', fg: '#b3201d', border: '#3a2414', lines: ['!焼道楽 丸八', '焼肉・もつ鍋', 'ランチ ¥880'] }), 2.55, 61.6, Math.PI);
    addAboard(ab({ bg: '#c0302a', fg: '#fff7ea', border: '#f7f1e2', lines: ['!焼肉 牛角', '食べ放題', '90分 ¥3,280'] }), -2.72, 63.4, Math.PI);
    // caution board at underpass & near station
    const cbTex = canvasTex(384, 512, P.texCautionBoard);
    const cbMat = new THREE.MeshStandardMaterial({ map: cbTex, side: THREE.DoubleSide, roughness: 0.6, emissive: 0xffffff, emissiveMap: cbTex, emissiveIntensity: 0.05 });
    emissives.push({ mat: cbMat, day: 0.05, sunset: 0.25, night: 0.6 });
    const cb = addPlane(root, 0.5, 0.68, cbMat, -3.35, 0.44, -6.2, 0.3); cb.rotation.x = -0.2;
    const cb2 = addPlane(root, 0.5, 0.68, cbMat, -3.35, 0.44, -6.18, 0.3 + Math.PI); cb2.rotation.x = 0.2;
    obstacles.push({ x: -3.35, z: -6.2, r: 0.4 });

    // ---------- potted plants, crates, trash bin (Tenba / Padio front)
    const pot = plain(0x7a4a32, { rough: 0.85 }); const leaf = plain(0x3f7d3d, { rough: 0.8 }); const leaf2 = plain(0x59994a, { rough: 0.8 });
    for (const [px, pz, sc] of [[3.15, 74.3, 1], [3.18, 75.1, 0.85], [-3.2, 70.8, 0.9]]) {
      addCyl(root, 0.17 * sc, 0.13 * sc, 0.32 * sc, pot, px, 0.16 * sc, pz, 10);
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.26 * sc, 8, 6), leaf); s1.position.set(px, 0.58 * sc, pz); root.add(s1);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.19 * sc, 8, 6), leaf2); s2.position.set(px + 0.12 * sc, 0.76 * sc, pz + 0.05); root.add(s2);
    }
    const crate = plain(0x2f6fb8, { rough: 0.7 });
    addBox(root, 0.52, 0.34, 0.38, crate, 3.15, 0.17, 69.3, { cast: true });
    addBox(root, 0.52, 0.34, 0.38, crate, 3.13, 0.51, 69.35, { cast: true });
    addCyl(root, 0.24, 0.2, 0.62, plain(0xe7e7e2, { rough: 0.7 }), -2.45, 0.31, 72.9, 12);
    obstacles.push({ x: -2.45, z: 72.9, r: 0.32 });
  }

  /* ====================================================================== */
  /* FAR BACKDROP: bridge, arch, towers, skyline                             */
  /* ====================================================================== */
  {
    const conc = plain(0xb8bcbe, { rough: 0.85 });
    const concD = plain(0x898f93, { rough: 0.85 });
    // far elevated walkway / rail crossing at z 108..113
    addBox(root, 26, 0.9, 5.2, conc, 0, 6.3, 110.5, { cast: false });
    addBox(root, 26, 0.22, 0.3, plain(0xb3262b), 0, 7.0, 107.95, { cast: false });
    for (let x = -12; x <= 12; x += 1.2) addBox(root, 0.07, 0.7, 0.07, plain(0xb3262b), x, 6.85, 107.95, { cast: false });
    addBox(root, 0.9, 5.9, 0.9, concD, -4.9, 2.95, 110.5, { cast: false });
    addBox(root, 0.9, 5.9, 0.9, concD, 4.9, 2.95, 110.5, { cast: false });
    // steel truss on far bridge
    const steel = plain(0x7d8488, { rough: 0.5, metal: 0.5 });
    addBox(root, 26, 0.12, 0.12, steel, 0, 8.7, 108.2, { cast: false });
    addBox(root, 26, 0.12, 0.12, steel, 0, 8.7, 112.8, { cast: false });
    for (let x = -11; x <= 11; x += 2.4) {
      addBox(root, 0.1, 1.3, 0.1, steel, x, 8.05, 108.2, { cast: false });
      const d = addBox(root, 2.8, 0.1, 0.1, steel, x + 0.6, 8.05, 108.2, { cast: false }); d.rotation.z = (Math.round(x / 2.4) % 2 ? 1 : -1) * 0.5;
    }
    // second arcade arch beyond the bridge (z 113.5)
    const fanTex2 = canvasTex(512, 512, (c, W2, H2) => { texFanWindow(c, W2, H2); });
    const fanMat2 = new THREE.MeshStandardMaterial({ map: fanTex2, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.3, emissive: 0xffffff, emissiveMap: fanTex2, emissiveIntensity: 0.4 });
    emissives.push({ mat: fanMat2, day: 0.4, sunset: 0.5, night: 0.25 });
    const farFan = new THREE.Mesh(new THREE.CircleGeometry(3.3, 32, 0, Math.PI), fanMat2);
    farFan.position.set(0, 5.0, 113.6); farFan.rotation.y = Math.PI;
    root.add(farFan);
    addBox(root, 8.0, 0.8, 0.5, plain(0x6b2521, { rough: 0.8 }), 0, 5.4, 113.8, { cast: false });
    addBox(root, 0.6, 5.0, 0.6, plain(0xc9c5ba, { rough: 0.8 }), -3.65, 2.5, 113.8, { cast: false });
    addBox(root, 0.6, 5.0, 0.6, plain(0xc9c5ba, { rough: 0.8 }), 3.65, 2.5, 113.8, { cast: false });
    // trees beyond the arch
    for (const [tx, tz, r] of [[-1.8, 118.5, 1.4], [1.6, 119.0, 1.6], [0.2, 121.5, 1.9], [-3.0, 122, 1.3]]) {
      const tr = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), plain(0x4f7d3e, { rough: 0.9 })); tr.position.set(tx, 3.2 + r * 0.5, tz); root.add(tr);
    }
    // mid-rise white apartment (right far) & beige building (left far) — like photo 30617
    const midTex = canvasTex(512, 512, (c, W2, H2) => upperFloors(c, W2, H2, { wall: '#e0e1de', rows: 7, cols: 3, seed: 193, litRate: 0.3, frame: '#b9bcbb' }));
    const midMat = standard(midTex, { glow: [0.03, 0.22, 0.6], rough: 0.85 });
    addBox(root, 9, 25, 9, midMat, 8.6, 12.5, 109.5, { cast: false });
    addBox(root, 8, 17, 8, midMat, -9.4, 8.5, 104, { cast: false });
    addBox(root, 10, 20, 9, midMat, 8.4, 10, 121, { cast: false });
    addBox(root, 8, 16, 8, midMat, -9.0, 8, 117, { cast: false });

    // high-rise towers (far background) with lit windows
    const towerMk = (seed, iw, ih, id, x, z, h, rot = 0, cols = 12, rows = 26) => {
      const { map, emissive } = towerPair(seed, cols, rows);
      const mat = new THREE.MeshStandardMaterial({ map, emissiveMap: emissive, emissive: 0xffffff, emissiveIntensity: 0.03, roughness: 0.6, metalness: 0.1 });
      emissives.push({ mat, day: 0.03, sunset: 0.55, night: 1.6 });
      const m = addBox(root, iw, h, id, mat, x, h / 2, z, { cast: false, rec: false });
      m.rotation.y = rot;
      // side faces get the same look by adding planes
      const sideMat = mat;
      addPlane(root, id, h, sideMat, x + Math.cos(rot) * iw / 2 + Math.sin(rot) * 0.04, h / 2, z - Math.sin(rot) * iw / 2, Math.PI / 2 + rot);
      return m;
    };
    towerMk(201, 20, 36, 20, -15, 156, 72, 0.1, 14, 30);
    towerMk(202, 18, 32, 18, 15, 168, 64, -0.08, 12, 26);
    towerMk(203, 16, 24, 16, 34, 140, 52, 0.0, 11, 22);
    towerMk(204, 16, 22, 16, -34, -64, 54, 0.0, 10, 22);
    towerMk(205, 14, 20, 14, 8, -70, 44, 0.0, 9, 18);
    towerMk(206, 18, 26, 18, 40, -48, 58, 0.15, 11, 24);
  }

  /* ====================================================================== */
  /* TIME OF DAY                                                            */
  /* ====================================================================== */
  let currentMode = 'day';
  function applyMode(mode) {
    const M = MODES[mode] || MODES.day;
    currentMode = mode;
    paintSky(skyCtx, skyCanvas.width, skyCanvas.height, M.sky);
    skyTex.needsUpdate = true;
    scene.fog.color.setHex(M.fog);
    scene.fog.near = M.fogNear; scene.fog.far = M.fogFar;
    hemiLight.color.setHex(M.hemiSky); hemiLight.groundColor.setHex(M.hemiGround); hemiLight.intensity = M.hemiI;
    sunLight.color.setHex(M.sunColor); sunLight.intensity = M.sunI; sunLight.position.set(...M.sunPos);
    fillLight.color.setHex(M.fillColor); fillLight.intensity = M.fillI; fillLight.position.set(...M.fillPos);
    scene.userData.exposure = M.exposure;
    for (const e of emissives) {
      e.mat.emissiveIntensity = e[mode];
      if (e.isLamp) {
        // lamps glow warmer at night
        e.mat.color.setHex(mode === 'night' ? 0xfff2d8 : 0xf3ecdc);
      }
    }
    for (const g of glows) g.mat.opacity = g[mode];
    for (const L of points) L.intensity = (M.lamp * L.userData.base) / 4.4;
    if (starsMat) starsMat.opacity = M.star;
    if (sunSprite) {
      sunSprite.position.set(...M.sunSprite.pos);
      sunSprite.scale.set(M.sunSprite.size, M.sunSprite.size, 1);
      sunSprite.material.color.setHex(M.sunSprite.color);
      sunSprite.material.opacity = M.sunSprite.opacity;
    }
    // train side at night brighter
    if (window && window.__jusoHooks) window.__jusoHooks.onMode && window.__jusoHooks.onMode(mode);
  }

  /* ====================================================================== */
  /* UPDATE (animation)                                                     */
  /* ====================================================================== */
  function update(dt, t) {
    if (train) {
      // slow maroon Hankyu train crossing the viaduct (east-west)
      const cyc = 210, sp = 5.6;
      const x = ((t * sp + 86) % cyc) - 105; // t=0 → -19 (near centre), moves +X
      train.position.x = x;
      train.visible = x > -70 && x < 70;
    }
  }

  /* ====================================================================== */
  /* COLLISION                                                              */
  /* ====================================================================== */
  const rects = [
    { x0: -11.8, x1: 11.8, z0: -7.0, z1: 14.05 },   // plaza
    { x0: -2.95, x1: 2.95, z0: 13.2, z1: 52.45 },  // arcade
    { x0: -4.25, x1: 4.25, z0: 51.45, z1: 59.0 },  // crossing
    { x0: -2.68, x1: 2.68, z0: 58.0, z1: 84.0 },   // alley
  ];
  // crossing columns
  for (const sx of [-1, 1]) for (const z of [53.2, 58.4]) obstacles.push({ x: sx * 4.85, z, r: 0.62 });

  function canStand(x, z, r = 0.3) {
    let inside = false;
    for (const rc of rects) {
      if (x >= rc.x0 + r && x <= rc.x1 - r && z >= rc.z0 + r && z <= rc.z1 - r) { inside = true; break; }
    }
    if (!inside) return false;
    for (const ob of obstacles) {
      if (ob.r !== undefined) {
        const dx = x - ob.x, dz = z - ob.z;
        if (dx * dx + dz * dz < (ob.r + r) * (ob.r + r)) return false;
      } else if (x > ob.x0 - r && x < ob.x1 + r && z > ob.z0 - r && z < ob.z1 + r) return false;
    }
    return true;
  }

  function zoneFor(z) {
    for (const zn of ZONES) if (z >= zn.z0 && z < zn.z1) return zn;
    return ZONES[0];
  }

  applyMode('day');

  return { applyMode, update, canStand, zoneFor, obstacles, rects, get mode() { return currentMode; } };
}
