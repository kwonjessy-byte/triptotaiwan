// =================================================
// world.js · 수정 완료본 (모든 NPC·버스·기차·페리 정상 작동!)
// =================================================
let scene, camera, renderer, worldGroup, particlesMesh;
let playerGroup, leftLeg, rightLeg, leftArm, rightArm, heldMeshes = {};
let interactables = [], nearTarget = null, specialObjs = {}, movingVehicles = [];
let ferryObj = null, ferryOnCijin = false, ferryRiding = false, ferryT = 0, ferryDir = 1;
let nameplatePool = [];

const keys = {}, joyVec = { x: 0, y: 0 };
let camYaw = 0.72, camDist = 6.4, playerPos = new THREE.Vector3(), playerYaw = 0;
let isSprinting = false, velY = 0, isGrounded = true;
window.threeCoreReady = false;

// 안전한 위치 지정 헬퍼 (Object.assign 에러 해결!)
function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }

function makeSignTex(text, bg, fg, border = '#e8cfa0', vertical = true) {
  const c = document.createElement('canvas'); c.width = vertical ? 256 : 512; c.height = vertical ? 768 : 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border; ctx.lineWidth = 14; ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (vertical) {
    ctx.font = 'bold 108px "Noto Serif TC", serif';
    const chars = text.split(''), step = (c.height - 80) / chars.length;
    chars.forEach((ch, i) => ctx.fillText(ch, c.width / 2, 40 + step * (i + 0.5)));
  } else { ctx.font = 'bold 78px "Noto Serif TC", serif'; ctx.fillText(text, c.width / 2, c.height / 2); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeMenuTex(title, rows, bg = '#3b2016') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#e5b368'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, 492, 236);
  ctx.fillStyle = '#ffe08a'; ctx.font = 'bold 38px "Noto Serif TC", serif'; ctx.textAlign = 'center'; ctx.fillText(title, 256, 54);
  rows.forEach((row, i) => {
    const y = 112 + i * 38; ctx.font = 'bold 25px "Noto Serif TC", sans-serif';
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'left'; ctx.fillText(row[0], 42, y);
    ctx.fillStyle = '#fbbf24'; ctx.textAlign = 'right'; ctx.fillText(row[1], 470, y);
  });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeRichGroundTex(c1, c2, speckCol, rx, ry, mode = 'tile') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  if (mode === 'tile') {
    for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = ((x + y) / 32) % 2 === 0 ? c1 : c2; ctx.fillRect(x + 1, y + 1, 30, 30);
    }
  } else if (mode === 'grass') {
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = i % 3 === 0 ? c2 : speckCol;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 7);
    }
  } else if (mode === 'sand') {
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = i % 2 === 0 ? c2 : speckCol;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 4, 2);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
function makeBuildingTex(wallHex, accentHex, warmLit = true) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d'); ctx.fillStyle = wallHex; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(35,20,14,0.22)'; ctx.lineWidth = 2;
  for (let y = 0; y < 512; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
  for (let x = 0; x < 512; x += 44) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
  [[60, 56], [282, 56], [60, 238], [282, 238]].forEach(([wx, wy], idx) => {
    ctx.fillStyle = '#2b1d17'; ctx.fillRect(wx - 8, wy - 8, 166, 128);
    ctx.fillStyle = warmLit ? (idx % 2 === 0 ? '#f8d288' : '#57463e') : '#5d7d8c'; ctx.fillRect(wx, wy, 150, 112);
    ctx.strokeStyle = '#33241d'; ctx.lineWidth = 5;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(wx + k * 37.5, wy); ctx.lineTo(wx + k * 37.5, wy + 112); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(wx, wy + 56); ctx.lineTo(wx + 150, wy + 56); ctx.stroke();
  });
  ctx.fillStyle = accentHex; ctx.fillRect(0, 396, 512, 20);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}
function makeAwningTex(c1 = '#b53928', c2 = '#f4e6cc') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x += 32) { ctx.fillStyle = (x / 32) % 2 === 0 ? c1 : c2; ctx.fillRect(x, 0, 32, 256); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); return t;
}
function makeCrochetTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#faf6ee'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#d6cebe'; ctx.lineWidth = 2;
  for (let y = 12; y < 256; y += 24) for (let x = 12; x < 256; x += 24) { ctx.beginPath(); ctx.arc(x + ((y / 24) % 2) * 12, y, 6, 0, Math.PI * 2); ctx.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t;
}
function createSkyDome(stops) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 512;
  const ctx = c.getContext('2d'), grad = ctx.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([p, col]) => grad.addColorStop(p, col));
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 32, 512);
  return new THREE.Mesh(new THREE.SphereGeometry(155, 24, 16), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), side: THREE.BackSide, fog: false }));
}

function createLushBanyanTree(scale = 1) {
  const g = new THREE.Group(), bark = new THREE.MeshStandardMaterial({ color: 0x573b2c, roughness: 0.95 });
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.7, 10), bark); tr.position.y = 1.35; tr.castShadow = true; g.add(tr);
  [-0.55, 0.55].forEach((bx, i) => {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.16, 1.5, 8), bark);
    br.position.set(bx * 0.7, 2.4, i === 0 ? 0.25 : -0.25); br.rotation.z = bx < 0 ? 0.55 : -0.55; g.add(br);
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.7, 6), bark);
    root.position.set(bx * 0.55, 0.25, 0.2); root.rotation.z = bx < 0 ? 0.4 : -0.4; g.add(root);
  });
  const greens = [0x2d5e35, 0x3b7341, 0x4b874d, 0x264d2d, 0x569652];
  [[0, 3.6, 0, 1.35], [-1.05, 3.15, 0.45, 0.95], [1.05, 3.2, -0.35, 1.0], [0.25, 3.25, 0.95, 0.9], [-0.45, 3.3, -0.85, 0.95], [0.6, 3.9, 0.3, 0.85]].forEach(([x, y, z, r], i) => {
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), new THREE.MeshStandardMaterial({ color: greens[i % greens.length], roughness: 0.9 }));
    lf.position.set(x, y, z); lf.scale.set(1.1, 0.82, 1.05); lf.castShadow = true; g.add(lf);
  });
  g.scale.setScalar(scale); return g;
}
function createStoneLantern() {
  const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0x8d8478, roughness: 0.92 });
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.52), st), 0, 0.11, 0));
  const col = at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.9, 8), st), 0, 0.65, 0); col.castShadow = true; g.add(col);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), new THREE.MeshBasicMaterial({ color: 0xffe49e })), 0, 1.25, 0));
  const cap = at(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.26, 4), st), 0, 1.54, 0); cap.rotation.y = Math.PI / 4; g.add(cap);
  return g;
}
function createWoodBench() {
  const g = new THREE.Group(), wd = new THREE.MeshStandardMaterial({ color: 0x6e442b, roughness: 0.85 }), ir = new THREE.MeshStandardMaterial({ color: 0x262930 });
  const seat = at(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.5), wd), 0, 0.48, 0); seat.castShadow = true; g.add(seat);
  const back = at(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.08), wd), 0, 0.78, -0.22); back.rotation.x = -0.15; g.add(back);
  [-0.72, 0.72].forEach(x => g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.45), ir), x, 0.24, 0)));
  return g;
}
function createPottedPlant() {
  const g = new THREE.Group();
  const pot = at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.38, 10), new THREE.MeshStandardMaterial({ color: 0x9e4b31 })), 0, 0.19, 0); pot.castShadow = true; g.add(pot);
  const b1 = at(new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 1), new THREE.MeshStandardMaterial({ color: 0x3b7a42 })), 0, 0.56, 0); b1.castShadow = true; g.add(b1);
  g.add(at(new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: 0x5ca158 })), 0.14, 0.72, 0.08));
  return g;
}
function createBicycle(col = 0x2a9d8f) {
  const g = new THREE.Group(), tm = new THREE.MeshStandardMaterial({ color: 0x1e2024 }), fm = new THREE.MeshStandardMaterial({ color: col, metalness: 0.4 });
  [-0.5, 0.5].forEach(z => { const w = at(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 16), tm), 0, 0.3, z); w.rotation.y = Math.PI / 2; g.add(w); });
  const bar = at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), fm), 0, 0.52, 0); bar.rotation.x = Math.PI / 2; g.add(bar);
  const hb = at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 8), fm), 0, 0.88, 0.42); hb.rotation.z = Math.PI / 2; g.add(hb);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), new THREE.MeshStandardMaterial({ color: 0xd4a373 })), 0, 0.78, 0.54));
  return g;
}
function createAtmosphericParticles(colorHex, count = 120) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { pos[i * 3] = (Math.random() - 0.3) * 58; pos[i * 3 + 1] = 0.6 + Math.random() * 8.5; pos[i * 3 + 2] = (Math.random() - 0.5) * 44; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: colorHex, size: 0.16, transparent: true, opacity: 0.72 }));
}

function createBobaCup(teaHex = 0xd4a373, strawHex = 0xef4444) {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.22, 12), new THREE.MeshStandardMaterial({ color: teaHex })), 0, 0.11, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.06, 10), new THREE.MeshStandardMaterial({ color: 0x1c120d })), 0, 0.03, 0));
  const st = at(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 8), new THREE.MeshBasicMaterial({ color: strawHex })), 0.01, 0.18, 0); st.rotation.z = -0.15; g.add(st);
  return g;
}
function createSoupBowl() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.11, 12), new THREE.MeshStandardMaterial({ color: 0xf4efe6 })), 0, 0.06, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.02, 12), new THREE.MeshStandardMaterial({ color: 0x8f4324 })), 0, 0.11, 0));
  return g;
}
function createSquidSkewer() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8), new THREE.MeshStandardMaterial({ color: 0xdeb887 })), 0, 0.14, 0));
  const sq = at(new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 8), new THREE.MeshStandardMaterial({ color: 0xc4492b })), 0, 0.24, 0); sq.scale.set(1, 1, 0.45); g.add(sq);
  return g;
}

function createCustomPlayer() {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cca9, roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x261c18, roughness: 0.8 });
  const blackTopMat = new THREE.MeshStandardMaterial({ color: 0x1e1b1b, roughness: 0.85 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0xe8ddc2, roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf5f1e6, roughness: 0.6 });
  const bagMat = new THREE.MeshStandardMaterial({ color: 0xf4f0e4, roughness: 0.65 });
  const hatMat = new THREE.MeshStandardMaterial({ map: makeCrochetTex(), roughness: 0.88 });

  function makeLeg(x) {
    const p = new THREE.Group(); p.position.set(x, 0.92, 0);
    const l = at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.78, 14), skinMat), 0, -0.46, 0); l.castShadow = true; p.add(l);
    const sl = at(new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.34, 14), shortsMat), 0, -0.08, 0); sl.castShadow = true; p.add(sl);
    const sh = at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.25), shoeMat), 0, -0.87, 0.04); sh.castShadow = true; p.add(sh);
    return p;
  }
  rightLeg = makeLeg(-0.14); g.add(rightLeg); leftLeg = makeLeg(0.14); g.add(leftLeg);

  const waist = at(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.22, 16), shortsMat), 0, 1.03, 0); waist.castShadow = true; g.add(waist);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.06, 14), skinMat), 0, 1.15, 0));
  const torso = at(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.19, 0.42, 16), blackTopMat), 0, 1.38, 0); torso.castShadow = true; g.add(torso);

  function makeArm(side) {
    const p = new THREE.Group(); p.position.set(side * 0.25, 1.5, 0);
    const sv = at(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.068, 0.16, 10), blackTopMat), side * 0.01, -0.03, 0); sv.rotation.z = side * -0.15; p.add(sv);
    const ar = at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.45, 10), skinMat), side * 0.035, -0.28, 0); ar.rotation.z = side * -0.07; ar.castShadow = true; p.add(ar);
    if (side === 1) {
      const wb = at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 14), shoeMat), 0.05, -0.45, 0); wb.rotation.x = Math.PI / 2; p.add(wb);
      heldMeshes.boba = at(createBobaCup(), 0.05, -0.56, 0.14); heldMeshes.boba.visible = false; p.add(heldMeshes.boba);
      heldMeshes.soup = at(createSoupBowl(), 0.05, -0.52, 0.16); heldMeshes.soup.visible = false; p.add(heldMeshes.soup);
      heldMeshes.squid = at(createSquidSkewer(), 0.05, -0.52, 0.16); heldMeshes.squid.rotation.x = 0.5; heldMeshes.squid.visible = false; p.add(heldMeshes.squid);
    }
    return p;
  }
  rightArm = makeArm(-1); g.add(rightArm); leftArm = makeArm(1); g.add(leftArm);

  const bagStrapF = at(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.025), bagMat), -0.21, 1.35, 0.09); bagStrapF.rotation.x = 0.16; g.add(bagStrapF);
  const bagStrapB = at(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.44, 0.025), bagMat), -0.21, 1.35, -0.09); bagStrapB.rotation.x = -0.16; g.add(bagStrapB);
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.14), bagMat), -0.21, 1.56, 0));
  const bagBody = at(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.19, 0.22), bagMat), -0.25, 1.07, -0.02); bagBody.castShadow = true; g.add(bagBody);

  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 10), skinMat), 0, 1.62, 0));
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), skinMat), 0, 1.84, 0); head.castShadow = true; g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1f1410 }), glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.082, 0.082].forEach(ex => {
    const eye = at(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), eyeMat), ex, 1.84, 0.225); eye.scale.set(0.9, 1.15, 0.6); g.add(eye);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), glintMat), ex + 0.01, 1.855, 0.243));
    const bl = at(new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf2948d })), ex * 1.45, 1.79, 0.21); bl.scale.set(1.2, 0.65, 0.3); g.add(bl);
  });
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 10), new THREE.MeshStandardMaterial({ color: 0xeab690 })), 0, 1.81, 0.242));
  const smile = at(new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 14, Math.PI), new THREE.MeshBasicMaterial({ color: 0xb84c4c })), 0, 1.775, 0.226); smile.rotation.z = Math.PI; g.add(smile);

  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.27, 0.44, 18, 1, false, Math.PI * 0.42, Math.PI * 1.16), hairMat), 0, 1.73, -0.02));
  [-0.19, 0.19].forEach(hx => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.34, 10), hairMat), hx, 1.74, 0.08)));
  const hatCrown = at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.17, 22), hatMat), 0, 2.02, -0.01); hatCrown.castShadow = true; g.add(hatCrown);
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hatMat), 0, 2.1, -0.01));
  const hatBrim = at(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.11, 26, 1, true), hatMat), 0, 1.94, -0.01); hatBrim.material.side = THREE.DoubleSide; hatBrim.castShadow = true; g.add(hatBrim);
  return g;
}

function createNPCMesh({ shirt, pants, hair, hat, glasses, apron }) {
  const g = new THREE.Group(), skin = new THREE.MeshStandardMaterial({ color: 0xebb991, roughness: 0.72 });
  const sMat = new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.85 }), pMat = new THREE.MeshStandardMaterial({ color: pants, roughness: 0.88 });
  [-0.13, 0.13].forEach(x => { const leg = at(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.78, 12), pMat), x, 0.42, 0); leg.castShadow = true; g.add(leg); });
  const body = at(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.82, 16), sMat), 0, 1.15, 0); body.castShadow = true; g.add(body);
  if (apron) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.14), new THREE.MeshStandardMaterial({ color: apron })), 0, 1.04, 0.18));
  [-1, 1].forEach(s => { const arm = at(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.45, 10), skin), s * 0.29, 1.24, 0.06); arm.rotation.x = -0.3; arm.rotation.z = s * -0.14; g.add(arm); });
  const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), skin), 0, 1.78, 0); head.castShadow = true; g.add(head);
  [-0.072, 0.072].forEach(ex => {
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a110e })), ex, 1.8, 0.205));
    if (glasses) g.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 8, 14), new THREE.MeshBasicMaterial({ color: 0x3b2820 })), ex, 1.8, 0.22));
  });
  const sm = at(new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 8, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x8f3a32 })), 0, 1.72, 0.21); sm.rotation.z = Math.PI; g.add(sm);
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: hair })), 0, 1.84, -0.02));
  if (hat) {
    const cm = new THREE.MeshStandardMaterial({ color: hat });
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.235, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), cm), 0, 1.88, 0));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.2), cm), 0, 1.9, 0.21));
  }
  return g;
}

function createFloatingMarker(col) {
  const m = new THREE.Group();
  m.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: col })));
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfff3c4 })); r.rotation.x = Math.PI / 2; m.add(r);
  return m;
}
function createScooter(col) {
  const sc = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }), dm = new THREE.MeshStandardMaterial({ color: 0x1f2226 });
  [-0.52, 0.52].forEach(z => { const w = at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 14), dm), 0, 0.22, z); w.rotation.z = Math.PI / 2; sc.add(w); });
  sc.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.95), dm), 0, 0.28, 0));
  sc.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.36, 0.72), bm), 0, 0.5, -0.35));
  const front = at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.74, 0.26), bm), 0, 0.62, 0.45); front.rotation.x = -0.18; sc.add(front);
  return sc;
}
function createPalmTree() {
  const p = new THREE.Group(), tr = at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 0, 2.2, 0);
  tr.rotation.z = 0.08; tr.castShadow = true; p.add(tr);
  const lm = new THREE.MeshStandardMaterial({ color: 0x3b8744, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = (Math.PI * 2 / 7) * i, l = at(new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.0), lm), 0.16 + Math.sin(a) * 0.88, 4.4, Math.cos(a) * 0.88); l.rotation.y = a; l.rotation.x = 0.42; p.add(l); }
  return p;
}

function createVendorStall({ signText, signBg, awningCol, menuTitle, menuRows, npcOpt, propType }) {
  const shop = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: 0x73442a, roughness: 0.8 }), slabM = new THREE.MeshStandardMaterial({ color: 0xede0c8 }), metal = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 });
  shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.1, 3.6), new THREE.MeshStandardMaterial({ map: makeBuildingTex('#e5d5bc', '#9c6644', true) })), -1.3, 1.55, 0));
  const fc = at(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.96, 3.5), wood), 0.45, 0.48, 0); fc.castShadow = true; shop.add(fc);
  shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 3.65), slabM), 0.45, 0.98, 0));
  const menu = at(new THREE.Mesh(new THREE.PlaneGeometry(2.55, 0.78), new THREE.MeshBasicMaterial({ map: makeMenuTex(menuTitle, menuRows) })), 0.84, 0.52, 0); menu.rotation.y = Math.PI / 2; shop.add(menu);

  if (propType === 'boba') {
    shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.52, 0.36), new THREE.MeshStandardMaterial({ color: 0xd9483b })), 0.45, 1.28, -1.25));
    shop.add(at(createBobaCup(), 0.55, 1.02, 0.55));
    shop.add(at(createBobaCup(0xe9c46a, 0x10b981), 0.55, 1.02, 0.85));
  } else if (propType === 'jipai') {
    shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.85), metal), 0.45, 1.18, -1.0));
    [0.5, 0.9].forEach(z => shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.3), new THREE.MeshStandardMaterial({ color: 0xd98a2b })), 0.55, 1.06, z)));
  } else if (propType === 'soup') {
    shop.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.36, 14), metal), 0.45, 1.2, -1.1));
    shop.add(at(createSoupBowl(), 0.52, 1.02, 0.7));
  } else if (propType === 'squid') {
    shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.22, 1.0), new THREE.MeshStandardMaterial({ color: 0x262626 })), 0.46, 1.12, -1.0));
    shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.85), new THREE.MeshBasicMaterial({ color: 0xff5a1f })), 0.46, 1.24, -1.0));
    [0.55, 0.9].forEach(sz => { const sq = at(createSquidSkewer(), 0.52, 1.04, sz); sq.rotation.z = 0.25; shop.add(sq); });
  }

  [-1.68, 1.68].forEach(pz => shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.85, 0.12), wood), 0.78, 1.42, pz)));
  const awning = at(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 3.9), new THREE.MeshStandardMaterial({ map: makeAwningTex(awningCol) })), 0.1, 2.85, 0); awning.rotation.z = -0.16; awning.castShadow = true; shop.add(awning);
  shop.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 3.5), new THREE.MeshBasicMaterial({ map: makeSignTex(signText, signBg, '#ffe49e', '#e5b368', false) })), 0.88, 3.08, 0));
  shop.add(at(new THREE.PointLight(0xffcb80, 1.5, 8), 0.35, 2.35, 0));
  const npc = at(createNPCMesh(npcOpt), -0.22, 0, -0.05); npc.rotation.y = Math.PI / 2; shop.add(npc);
  return { shop, npc };
}

function createBus307() {
  const bus = new THREE.Group(), cream = new THREE.MeshStandardMaterial({ color: 0xf0e7d5 }), green = new THREE.MeshStandardMaterial({ color: 0x2d6e52 }), dark = new THREE.MeshStandardMaterial({ color: 0x262930 }), glass = new THREE.MeshStandardMaterial({ color: 0x22303c, transparent: true, opacity: 0.72 });
  bus.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.55, 7.6), dark), 0, 0.68, 0));
  bus.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.85, 7.5), green), 0, 1.28, 0));
  bus.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.48, 7.55), cream), 0, 2.95, 0));
  bus.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.52, 1.06, 7.3), glass), 0, 2.22, 0));
  bus.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 2.8), new THREE.MeshStandardMaterial({ color: 0xe2ddd2 })), 0, 3.34, -0.3));
  bus.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.36), new THREE.MeshBasicMaterial({ map: makeSignTex('307 臺北車站', '#1a1512', '#ffcb47', '#4a3d33', false) })), 0, 2.95, 3.79));
  const wheels = [];
  [[-1.22, 0.46, 2.3], [1.22, 0.46, 2.3], [-1.22, 0.46, -2.2], [1.22, 0.46, -2.2]].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 18), new THREE.MeshStandardMaterial({ color: 0x1a1a1c })); t.rotation.z = Math.PI / 2; wg.add(t);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.36, 12), new THREE.MeshStandardMaterial({ color: 0xd1d5db })); r.rotation.z = Math.PI / 2; wg.add(r);
    wg.position.set(wx, wy, wz); bus.add(wg); wheels.push(wg);
  });
  return { mesh: bus, wheels };
}
function createRailVehicle(bodyCol, stripeCol, label, cars = 2) {
  const tr = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ color: bodyCol, metalness: 0.2 }), sm = new THREE.MeshStandardMaterial({ color: stripeCol }), wm = new THREE.MeshStandardMaterial({ color: 0x1e2c38 });
  for (let i = 0; i < cars; i++) {
    const z = i * 8.4 - (cars - 1) * 4.2;
    const car = at(new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 7.8), bm), 0, 1.65, z); car.castShadow = true; tr.add(car);
    tr.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.45, 7.82), sm), 0, 1.05, z));
    tr.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.78, 6.6), wm), 0, 2.0, z));
  }
  tr.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.38), new THREE.MeshBasicMaterial({ map: makeSignTex(label, '#111827', '#86efac', '#334155', false) })), 0, 2.5, cars * 4.2 - 0.25));
  return tr;
}
function createKaohsiungFerry() {
  const f = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: 0xf8fafc }), bl = new THREE.MeshStandardMaterial({ color: 0x1d6f96 }), rd = new THREE.MeshStandardMaterial({ color: 0xc93b2b });
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.9, 3.8), rd), 0, 0.05, 0));
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.5, 4.0), w), 0, 0.65, 0));
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 3.6), new THREE.MeshStandardMaterial({ color: 0x475569 })), 0, 0.92, 0));
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.35, 3.1), w), -0.5, 2.4, 0));
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.55, 2.7), new THREE.MeshStandardMaterial({ color: 0x1e3a5f })), -0.5, 2.55, 0));
  f.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.18, 3.3), bl), -0.5, 3.15, 0));
  f.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.46), new THREE.MeshBasicMaterial({ map: makeSignTex('旗鼓輪 · 旗津渡輪', '#164e63', '#fde047', '#ffffff', false) })), -0.5, 2.1, 1.6));
  const scA = at(createScooter(0x2a9d8f), -1.3, 0.98, -0.9); scA.rotation.y = Math.PI / 2; f.add(scA);
  const scB = at(createScooter(0xe76f51), -1.3, 0.98, 0.9); scB.rotation.y = Math.PI / 2; f.add(scB);
  return f;
}

function initThreeCore() {
  window.threeCoreReady = true;
  const container = document.getElementById('game-stage');
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 220);
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  container.appendChild(renderer.domElement);

  playerGroup = createCustomPlayer(); scene.add(playerGroup);
  worldGroup = new THREE.Group(); scene.add(worldGroup);

  setupControls(renderer.domElement);
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
  animate();
}

function resetFerryState() { ferryRiding = false; ferryOnCijin = false; }

function buildCityWorld(cityId) {
  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  document.getElementById('nameplate-layer').innerHTML = '';
  nameplatePool = []; interactables = []; movingVehicles = []; specialObjs = {};
  ferryObj = null; ferryOnCijin = false; ferryRiding = false; nearTarget = null; particlesMesh = null;

  if (cityId === 'taipei') buildTaipei();
  else if (cityId === 'tainan') buildTainan();
  else if (cityId === 'kaohsiung') buildKaohsiung();

  registerNameplate(playerGroup, '나', GameState.nickname, true, 2.48);
  playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
  updateWorldVisuals();
}

function registerNameplate(obj3d, badge, name, isMe = false, yOffset = 2.42) {
  const el = document.createElement('div');
  el.className = 'nameplate' + (isMe ? ' me-plate' : '');
  el.innerHTML = `<span class="np-badge">${badge}</span><span>${name}</span>`;
  document.getElementById('nameplate-layer').appendChild(el);
  nameplatePool.push({ obj3d, el, yOffset, isMe });
}

function addNPC(cfg) {
  const mesh = createNPCMesh(cfg.look);
  mesh.position.copy(cfg.pos); mesh.rotation.y = cfg.rot;
  worldGroup.add(mesh);
  const m = at(createFloatingMarker(cfg.markerCol || 0xffd166), cfg.pos.x, cfg.pos.y + 2.55, cfg.pos.z);
  worldGroup.add(m);
  registerNameplate(mesh, cfg.badge, cfg.shortName, false, 2.35);
  interactables.push({ id: cfg.id, type: 'npc', title: cfg.title, btn: cfg.btn, pos: cfg.pos, radius: 2.75, marker: m, mesh });
}

function bridgeHeightAt(x) { const t = Math.max(0, Math.min(1, (x - 10) / 12)); return 0.2 + Math.sin(t * Math.PI) * 1.15; }

function buildTaipei() {
  scene.fog = new THREE.FogExp2(0x4a2e34, 0.011);
  worldGroup.add(createSkyDome([[0,'#1c182c'],[0.35,'#482e44'],[0.62,'#a65848'],[0.82,'#e39b66'],[1,'#543731']]));
  worldGroup.add(new THREE.HemisphereLight(0xffd2a6, 0x3b2a2a, 0.85));
  const sun = at(new THREE.DirectionalLight(0xffb57a, 1.25), 16, 26, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -28; sun.shadow.camera.right = 40; sun.shadow.camera.top = 26; sun.shadow.camera.bottom = -26; worldGroup.add(sun);
  particlesMesh = createAtmosphericParticles(0xffd97d, 110); worldGroup.add(particlesMesh);

  playerPos.set(5.3, 0.2, 4.4); playerYaw = -2.4; camYaw = 0.72; camDist = 6.4;

  const road = at(new THREE.Mesh(new THREE.PlaneGeometry(8.0, 84), new THREE.MeshStandardMaterial({ color: 0x383333, roughness: 0.92 })), 0.8, 0, -6);
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; worldGroup.add(road);
  for (let z = -34; z < 24; z += 4.2) { const d = at(new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.0), new THREE.MeshBasicMaterial({ color: 0xe6b64c })), 0.8, 0.015, z); d.rotation.x = -Math.PI / 2; worldGroup.add(d); }
  [4.4, -7.2].forEach(cz => { for (let x = -2.2; x <= 3.8; x += 0.95) { const st = at(new THREE.Mesh(new THREE.PlaneGeometry(0.48, 2.5), new THREE.MeshBasicMaterial({ color: 0xe8e2d5 })), x, 0.016, cz); st.rotation.x = -Math.PI / 2; worldGroup.add(st); } });

  const lw = at(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.2, 80), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#a88d78','#947a66','#856c58',2,16,'tile') })), -5.8, 0.1, -6); lw.receiveShadow = true; worldGroup.add(lw);
  const rw = at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, 80), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#a88d78','#947a66','#856c58',2,16,'tile') })), 7.2, 0.1, -6); rw.receiveShadow = true; worldGroup.add(rw);
  [-2.82, 4.42].forEach(cx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.21, 80), new THREE.MeshStandardMaterial({ color: 0xb8352a })), cx, 0.105, -6)));

  [{ z: 6.5, text: '西門町口', bg: '#6e2824', fg: '#f5d487', wall: '#b89f82' }, { z: -0.5, text: '珍珠奶茶', bg: '#9e2b21', fg: '#ffe49e', wall: '#c7b093' }, { z: -7.5, text: '豪大大雞排', bg: '#b85a1c', fg: '#fff3d4', wall: '#9c6e59' }, { z: -14.5, text: '饒河夜市', bg: '#28523d', fg: '#f7e1a0', wall: '#a89680' }].forEach((s, i) => {
    const h = 9.5 + (i % 2) * 2.5, b = at(new THREE.Mesh(new THREE.BoxGeometry(6, h, 6.8), new THREE.MeshStandardMaterial({ map: makeBuildingTex(s.wall, '#6b4c3b', true) })), -11.4, h / 2, s.z); b.receiveShadow = true; worldGroup.add(b);
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.3, 0.18), new THREE.MeshStandardMaterial({ map: makeSignTex(s.text, s.bg, s.fg) })), -7.5, 4.9, s.z - 1.2));
  });

  const boba = createVendorStall({ signText: '古早味 珍珠奶茶', signBg: '#9e2b21', awningCol: '#b53928', menuTitle: '古早味 · 珍珠奶茶', menuRows: [['珍珠奶茶 (버블티)', 'NT$ 50'], ['黑糖鮮奶 (흑당우유)', 'NT$ 60']], npcOpt: { shirt: 0xfaf5eb, pants: 0x333333, hair: 0x221a16, hat: 0x2b2320, glasses: true, apron: 0x2d6a4f }, propType: 'boba' });
  worldGroup.add(at(boba.shop, -6.4, 0.2, -3.0));
  const mA = at(createFloatingMarker(0xffd166), -5.7, 3.65, -3.0); worldGroup.add(mA);
  registerNameplate(boba.npc, '사장님', '阿明(아밍)', false, 2.35);
  interactables.push({ id: 'aming', type: 'npc', title: '🧋 阿明老闆 (밀크티 사장님)', btn: '🧋 버블티 주문 퀴즈 [E]', pos: new THREE.Vector3(-4.9, 0.2, -3.0), radius: 2.8, marker: mA, mesh: boba.npc, fixedNpc: true });

  const jipai = createVendorStall({ signText: '台北 炭烤大雞排', signBg: '#b84c18', awningCol: '#d97706', menuTitle: '饒河夜市 · 大雞排', menuRows: [['香脆大雞排 (지파이)', 'NT$ 80'], ['甜不辣 (어묵튀김)', 'NT$ 50']], npcOpt: { shirt: 0xf4a261, pants: 0x262930, hair: 0x291e1a, apron: 0x7c2d12 }, propType: 'jipai' });
  worldGroup.add(at(jipai.shop, -6.4, 0.2, -7.5));
  const mJ = at(createFloatingMarker(0xffd166), -5.7, 3.65, -7.5); worldGroup.add(mJ);
  registerNameplate(jipai.npc, '사장님', '阿花(아화)', false, 2.35);
  interactables.push({ id: 'jipaiAuntie', type: 'npc', title: '🍗 阿花阿姨 (지파이 아주머니)', btn: '🍗 지파이 주문 퀴즈 [E]', pos: new THREE.Vector3(-4.9, 0.2, -7.5), radius: 2.8, marker: mJ, mesh: jipai.npc, fixedNpc: true });

  const water = at(new THREE.Mesh(new THREE.PlaneGeometry(13.5, 90), new THREE.MeshStandardMaterial({ color: 0x274759, roughness: 0.2, metalness: 0.45 })), 16, -0.35, -6); water.rotation.x = -Math.PI / 2; worldGroup.add(water);
  const brDeck = new THREE.MeshStandardMaterial({ color: 0x7a5c4a }), brRed = new THREE.MeshStandardMaterial({ color: 0xc43629 });
  for (let i = 0; i < 16; i++) {
    const x1 = 10 + 0.75 * i, x2 = x1 + 0.75, xm = (x1 + x2) / 2, y1 = bridgeHeightAt(x1), y2 = bridgeHeightAt(x2), ym = (y1 + y2) / 2, sl = Math.atan2(y2 - y1, 0.75), len = Math.hypot(0.75, y2 - y1) + 0.08;
    const pl = at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 4.0), brDeck), xm, ym - 0.11, -6); pl.rotation.z = sl; pl.receiveShadow = true; worldGroup.add(pl);
    [-1.85, 1.85].forEach(dz => { const rl = at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.1), brRed), xm, ym + 0.95, -6 + dz); rl.rotation.z = sl; worldGroup.add(rl); });
  }
  [-1.9, 1.9].forEach(dz => worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(6.1, 0.22, 12, 32, Math.PI), brRed), 16, 0.2, -6 + dz)));

  const plaza = at(new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 24), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#d6c9b4','#c4b49b','#b09e84',7,9,'tile') })), 30, 0.1, -6); plaza.receiveShadow = true; worldGroup.add(plaza);
  const wm = new THREE.MeshStandardMaterial({ color: 0xf2ece1 }), bl = new THREE.MeshStandardMaterial({ color: 0x1d4e89 });
  [-5.4, -2.2, 2.2, 5.4].forEach(pz => { const col = at(new THREE.Mesh(new THREE.BoxGeometry(0.85, 6.4, 0.85), wm), 29.8, 3.8, -6 + pz); col.castShadow = true; worldGroup.add(col); });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 12.2), wm), 29.8, 6.4, -6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.75, 5.8), bl), 29.8, 8.0, -6));
  const fPt = makeSignTex('自由廣場', '#163d6e', '#ffe08a', '#d9a441', false);
  [-0.58, 0.58].forEach(px => { const p = at(new THREE.Mesh(new THREE.PlaneGeometry(3.5, 1.05), new THREE.MeshBasicMaterial({ map: fPt })), 29.8 + px, 7.05, -6); p.rotation.y = px < 0 ? -Math.PI / 2 : Math.PI / 2; worldGroup.add(p); });

  for (let i = 0; i < 6; i++) { const tier = at(new THREE.Mesh(new THREE.CylinderGeometry(2.8 - i * 0.14, 2.2 - i * 0.14, 3.6, 4), new THREE.MeshStandardMaterial({ color: 0x4b7069 })), 20, 4.5 + i * 3.6, -54); tier.rotation.y = Math.PI / 4; worldGroup.add(tier); }
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.4, 7.5, 10), new THREE.MeshBasicMaterial({ color: 0xf2d492 })), 20, 28.5, -54));

  [[8.8, -1.5], [8.8, -10.5], [24.0, -0.5], [24.0, -11.5], [34.5, -1.2], [34.5, -11.2]].forEach(([x, z]) => worldGroup.add(at(createLushBanyanTree(0.95), x, 0.2, z)));
  [[24.8, -3.6], [24.8, -8.4], [33.5, -3.6], [33.5, -8.4]].forEach(([x, z]) => worldGroup.add(at(createStoneLantern(), x, 0.2, z)));
  [[-4.2, 2.0], [5.4, -2.5], [26.8, -3.5]].forEach(([x, z]) => worldGroup.add(at(createPottedPlant(), x, 0.2, z)));
  const b1 = at(createWoodBench(), 6.9, 0.2, 2.0); b1.rotation.y = -Math.PI / 2; worldGroup.add(b1);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.52), new THREE.MeshBasicMaterial({ map: makeSignTex('公車 307', '#1d4ed8', '#ffffff', '#ffffff', false) })), 6.4, 2.35, 4.0));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x3b424c })), 6.4, 1.45, 4.0));

  for (let z = -12; z <= 4; z += 5.2) for (let x = -4.2; x <= 5.8; x += 2.5) {
    const l = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), new THREE.MeshBasicMaterial({ color: Math.abs(x) < 2 ? 0xeb7a34 : 0xc93524 })), x, 5.95, z); l.scale.set(1, 1.25, 1); worldGroup.add(l);
  }
  worldGroup.add(at(createScooter(0x2a9d8f), -3.2, 0.2, 1.2));

  const bus = createBus307(); worldGroup.add(at(bus.mesh, 2.4, 0, -18));
  movingVehicles.push({ mesh: bus.mesh, wheels: bus.wheels, axis: 'z', speed: 4.8, min: -36, max: 24 });

  addNPC({ id: 'grandma', badge: '할머니', shortName: '阿美奶奶', title: '👵 阿美奶奶 (정류장 할머니)', btn: '💬 할머니와 대화 [E]', pos: new THREE.Vector3(5.9, 0.2, 2.0), rot: -Math.PI / 2, look: { shirt: 0xa64d5d, pants: 0x3b3536, hair: 0xcbd5e1, glasses: true } });
  addNPC({ id: 'traveler', badge: '여행객', shortName: '阿倫(아룬)', title: '🚌 阿倫 (정류장 여행객)', btn: '🚌 307번 버스 안내 퀴즈 [E]', pos: new THREE.Vector3(5.8, 0.2, 7.4), rot: -Math.PI / 2, look: { shirt: 0x2a9d8f, pants: 0x1e293b, hair: 0x261c18, hat: 0x475569 } });
  addNPC({ id: 'xiaojie', badge: '청년', shortName: '小傑(샤오제)', title: '🏮 小傑 (야시장 청년)', btn: '💬 샤오제와 대화 [E]', pos: new THREE.Vector3(-5.4, 0.2, -12.0), rot: Math.PI / 2, look: { shirt: 0x35697a, pants: 0x262930, hair: 0x1c1714, hat: 0xb85c38 } });
  addNPC({ id: 'lina', badge: '사진가', shortName: '莉娜(리나)', title: '📷 莉娜 (자유광장 사진가)', btn: '📷 리나와 대화 [E]', pos: new THREE.Vector3(26.2, 0.2, -1.6), rot: -2.2, markerCol: 0x7dd3fc, look: { shirt: 0xd9a05b, pants: 0x3a4a58, hair: 0x332018 } });

  const charm = new THREE.Group();
  charm.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.1), new THREE.MeshStandardMaterial({ color: 0xd62828, emissive: 0x7a1212, emissiveIntensity: 0.6 })));
  charm.add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 18), new THREE.MeshBasicMaterial({ color: 0xffe066 })));
  worldGroup.add(at(charm, 32.5, 1.1, -6.0)); specialObjs.charm = charm;
  interactables.push({ id: 'charm', type: 'item', btn: '🧧 반짝이는 평안부적 줍기 [E]', pos: new THREE.Vector3(32.5, 0.2, -6.0), radius: 2.4 });

  [{ id: 'mango', name: '치즈냥 망고', body: 0xe0913d, patch: 0xf7e1b5, pos: new THREE.Vector3(-4.5, 0.2, 0.6), rot: 0.8 },
   { id: 'boba', name: '삼색냥 보바', body: 0xf7f2e8, patch: 0xc96a2e, pos: new THREE.Vector3(16.0, bridgeHeightAt(16.0), -4.55), rot: -2.6 },
   { id: 'c101', name: '턱시도냥 101', body: 0x222326, patch: 0xf5f5f5, pos: new THREE.Vector3(28.5, 0.2, -10.4), rot: 0.4 }
  ].forEach(cfg => {
    const cat = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: cfg.body }), pm = new THREE.MeshStandardMaterial({ color: cfg.patch });
    const b = at(new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), mat), 0, 0.2, 0); b.scale.set(0.85, 0.8, 1.3); cat.add(b);
    cat.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), mat), 0, 0.34, 0.22));
    const tail = at(new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.36, 8), pm), 0, 0.34, -0.26); tail.rotation.x = -0.6; cat.add(tail);
    cat.userData.tail = tail; cat.position.copy(cfg.pos); cat.rotation.y = cfg.rot; worldGroup.add(cat);
    const m = at(createFloatingMarker(0xff8fab), cfg.pos.x, cfg.pos.y + 1.15, cfg.pos.z); worldGroup.add(m);
    interactables.push({ id: cfg.id, type: 'col', colKind: 'cat', label: cfg.name, btn: `🐈 ${cfg.name} 쓰다듬기 [E]`, pos: cfg.pos, radius: 2.3, marker: m, mesh: cat });
  });
}

function buildTainan() {
  scene.fog = new THREE.FogExp2(0xe6ccb2, 0.008);
  worldGroup.add(createSkyDome([[0,'#457b9d'],[0.42,'#8ecae6'],[0.74,'#f6d5a8'],[1,'#e6b88a']]));
  worldGroup.add(new THREE.HemisphereLight(0xfff5e4, 0x6b5139, 0.92));
  const sun = at(new THREE.DirectionalLight(0xffe1a8, 1.32), 18, 28, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -24; sun.shadow.camera.right = 24; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -28; worldGroup.add(sun);
  particlesMesh = createAtmosphericParticles(0xfff1c9, 100); worldGroup.add(particlesMesh);

  playerPos.set(0, 0.2, 11.2); playerYaw = Math.PI; camYaw = 0; camDist = 6.4;

  const street = at(new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 22), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#b87c60','#a66c51','#8f5940',6,9,'tile') })), 0, 0.1, 5.2); street.receiveShadow = true; worldGroup.add(street);

  const stFacade = at(new THREE.Mesh(new THREE.BoxGeometry(16, 6.2, 3.2), new THREE.MeshStandardMaterial({ color: 0xe8dec8 })), 0, 3.1, 16.4); stFacade.castShadow = true; worldGroup.add(stFacade);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.6, 3.8), new THREE.MeshStandardMaterial({ color: 0x3b5c4f })), 0, 6.4, 16.4));
  const stPlaque = at(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.1), new THREE.MeshBasicMaterial({ map: makeSignTex('臺 南 車 站', '#1e3a5f', '#ffe8a3', '#d4a359', false) })), 0, 5.1, 14.78); stPlaque.rotation.y = Math.PI; worldGroup.add(stPlaque);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(70, 0.12, 3.2), new THREE.MeshStandardMaterial({ color: 0x5c5550 })), 0, 0.06, 19.6));
  const traTrain = at(createRailVehicle(0xdbe2e8, 0x2563eb, '臺鐵 臺南', 3), -22, 0.12, 19.6); traTrain.rotation.y = Math.PI / 2; worldGroup.add(traTrain);
  movingVehicles.push({ mesh: traTrain, axis: 'x', speed: 6.2, min: -38, max: 38 });

  [-9.5, 9.5].forEach((bx, si) => { for (let z = -2; z <= 9; z += 5.5) { const b = at(new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.5, 5.2), new THREE.MeshStandardMaterial({ map: makeBuildingTex(si === 0 ? '#b0644c' : '#c79a73', '#6e3727', false) })), bx, 3.25, z); b.castShadow = true; worldGroup.add(b); } });

  const soup = createVendorStall({ signText: '臺南 溫體牛肉湯', signBg: '#8c281c', awningCol: '#9e3223', menuTitle: '臺南古早味 · 牛肉湯', menuRows: [['溫體牛肉湯 (우육탕)', 'NT$ 100'], ['肉燥飯 (루러우판)', 'NT$ 25']], npcOpt: { shirt: 0xf4efe4, pants: 0x3b3530, hair: 0x3a322d, apron: 0x8f2d21 }, propType: 'soup' });
  worldGroup.add(at(soup.shop, -5.6, 0.2, 1.5));
  const mS = at(createFloatingMarker(0xffd166), -4.8, 3.65, 1.5); worldGroup.add(mS);
  registerNameplate(soup.npc, '노포', '阿伯(아저씨)', false, 2.35);
  interactables.push({ id: 'soupUncle', type: 'npc', title: '🍜 阿伯 (우육탕 노포 아저씨)', btn: '🍜 우육탕 주문 퀴즈 [E]', pos: new THREE.Vector3(-4.1, 0.2, 1.5), radius: 2.8, marker: mS, mesh: soup.npc, fixedNpc: true });

  const lawn = at(new THREE.Mesh(new THREE.BoxGeometry(30, 0.2, 26), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#4f7f44','#406b37','#669658',8,8,'grass'), roughness: 0.95 })), 0, 0.1, -17.5); lawn.receiveShadow = true; worldGroup.add(lawn);
  const brickPath = at(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.22, 20), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#b56c4c','#9e593d','#7a412a',2,12,'tile') })), 0, 0.11, -13.5); brickPath.receiveShadow = true; worldGroup.add(brickPath);

  const rwM = new THREE.MeshStandardMaterial({ color: 0x8f241c }), rfM = new THREE.MeshStandardMaterial({ color: 0x9e3b2e });
  [-2.4, 2.4].forEach(x => {
    const w = at(new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.9, 1.05), rwM), x, 2.15, -5.6); w.castShadow = true; worldGroup.add(w);
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.5, 1.12), new THREE.MeshStandardMaterial({ color: 0x261814 })), x, 2.3, -5.6));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.35, 1.16), new THREE.MeshStandardMaterial({ color: 0xc2935b, wireframe: true })), x, 2.3, -5.6));
  });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 1.05), rwM), 0, 4.15, -5.6));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.48, 2.5), rfM), 0, 4.9, -5.6));
  const lmTex = makeSignTex('禮  門', '#211512', '#e6c57f', '#523a29', false);
  [-0.55, 0.55].forEach(pz => { const p = at(new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.8), new THREE.MeshBasicMaterial({ map: lmTex })), 0, 4.08, -5.6 + pz); if (pz < 0) p.rotation.y = Math.PI; worldGroup.add(p); });
  [-9.5, 9.5].forEach(wx => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.4, 0.6), rwM), wx, 1.4, -5.6)));

  const hall = at(new THREE.Mesh(new THREE.BoxGeometry(14.5, 5.2, 6.2), rwM), 0, 2.8, -23.5); hall.castShadow = true; worldGroup.add(hall);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.2, 7.8), rfM), 0, 5.9, -23.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('全臺首學 · 大成殿', '#241712', '#ffe082', '#d4a359', false) })), 0, 4.4, -20.36));

  [[7.6, -10.0, 1.15], [9.2, -17.5, 1.25], [-9.2, -18.0, 1.2], [-8.0, -9.0, 0.95], [5.8, 5.8, 0.85]].forEach(([x, z, sc]) => worldGroup.add(at(createLushBanyanTree(sc), x, 0.2, z)));
  [[-2.2, -8.5], [2.2, -8.5], [-2.2, -15.5], [2.2, -15.5]].forEach(([x, z]) => worldGroup.add(at(createStoneLantern(), x, 0.2, z)));
  [[4.5, -9.2], [-4.5, 6.5]].forEach(([x, z]) => worldGroup.add(at(createWoodBench(), x, 0.2, z)));
  [[-2.4, -4.4], [2.6, 8.8], [-2.8, 8.8]].forEach(([x, z]) => worldGroup.add(at(createPottedPlant(), x, 0.2, z)));

  const wishTree = createLushBanyanTree(1.22);
  [[-1.0, 2.4, 0.7], [1.0, 2.5, 0.6], [0.2, 2.6, 1.0]].forEach(([px, py, pz]) => wishTree.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0xd93829 })), px, py, pz)));
  const myWish = at(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.46, 0.06), new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xb52418, emissiveIntensity: 0.7 })), 0.6, 2.2, 0.95); myWish.visible = false; wishTree.add(myWish);
  specialObjs.wishPlaque = myWish; worldGroup.add(at(wishTree, -5.8, 0.2, -13.0));

  addNPC({ id: 'stationMaster', badge: '역장님', shortName: '臺南站長', title: '🚆 臺南站長 (타이난 역장님)', btn: '💬 역장님과 대화 [E]', pos: new THREE.Vector3(2.5, 0.2, 12.2), rot: -2.4, look: { shirt: 0x1e3a5f, pants: 0x1e293b, hair: 0x262626, hat: 0x1e3a5f } });
  addNPC({ id: 'ticketGirl', badge: '매표원', shortName: '小玉(샤오위)', title: '🎫 小玉 (기차역 매표원)', btn: '🎫 기차표 발권 퀴즈 [E]', pos: new THREE.Vector3(-2.6, 0.2, 13.0), rot: 2.6, look: { shirt: 0x2b6cb0, pants: 0x1e293b, hair: 0x261c18 } });
  addNPC({ id: 'templeElder', badge: '어르신', shortName: '陳爺爺', title: '👴 陳爺爺 (공자묘 어르신)', btn: '💬 진 할아버지와 대화 [E]', pos: new THREE.Vector3(-2.6, 0.2, -11.5), rot: 0.6, look: { shirt: 0x9c8266, pants: 0x3b332d, hair: 0xe2e8f0, glasses: true } });
  addNPC({ id: 'scholar', badge: '선생님', shortName: '林老師', title: '📜 林老師 (공자묘 역사 선생님)', btn: '📜 禮門 역사 퀴즈 [E]', pos: new THREE.Vector3(4.2, 0.2, -12.2), rot: -0.9, look: { shirt: 0x3b5949, pants: 0x2b2623, hair: 0x1f1a18, glasses: true } });

  const mW = at(createFloatingMarker(0xff6b6b), -5.2, 2.8, -12.0); worldGroup.add(mW);
  interactables.push({ id: 'wishTree', type: 'wish', btn: '🏮 소원나무에 平安健康 패 걸기 [E]', pos: new THREE.Vector3(-4.8, 0.2, -12.2), radius: 2.7, marker: mW });

  [{ id: 'st_station', name: '타이난 기차역', pos: new THREE.Vector3(-3.6, 0.2, 11.4) }, { id: 'st_limen', name: '붉은 대문 禮門', pos: new THREE.Vector3(2.1, 0.2, -4.3) }, { id: 'st_hall', name: '공자묘 대성전', pos: new THREE.Vector3(3.4, 0.2, -17.5) }].forEach(st => {
    const ped = at(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.95, 0.58), rwM), st.pos.x, 0.68, st.pos.z); ped.castShadow = true; worldGroup.add(ped);
    const m = at(createFloatingMarker(0xff8fab), st.pos.x, 1.85, st.pos.z); worldGroup.add(m);
    interactables.push({ id: st.id, type: 'col', colKind: 'stamp', label: st.name, btn: `💮 ${st.name} 스탬프 찍기 [E]`, pos: st.pos, radius: 2.4, marker: m });
  });
}

function buildKaohsiung() {
  scene.fog = new THREE.FogExp2(0x9ed6eb, 0.0065);
  worldGroup.add(createSkyDome([[0,'#1d70a2'],[0.45,'#56b4d3'],[0.78,'#bce7f2'],[1,'#e2f3f5']]));
  worldGroup.add(new THREE.HemisphereLight(0xf0fbff, 0x3b6e7a, 0.95));
  const sun = at(new THREE.DirectionalLight(0xfff4d4, 1.35), 22, 32, 16); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -20; sun.shadow.camera.right = 46; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -24; worldGroup.add(sun);
  particlesMesh = createAtmosphericParticles(0xffffff, 95); worldGroup.add(particlesMesh);

  playerPos.set(-1.5, 0.2, 5.2); playerYaw = Math.PI / 2; camYaw = -1.1; camDist = 6.6;

  const pier = at(new THREE.Mesh(new THREE.BoxGeometry(19, 0.2, 30), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#d4c8b4','#c4b7a1','#b0a18c',7,10,'tile') })), 0, 0.1, -1); pier.receiveShadow = true; worldGroup.add(pier);

  [-7, 1, 9].forEach((wz, idx) => {
    const wh = at(new THREE.Mesh(new THREE.BoxGeometry(4.5, 4.8, 6.6), new THREE.MeshStandardMaterial({ map: makeBuildingTex('#9c4433', '#522219', false) })), -11.4, 2.4, wz); wh.castShadow = true; worldGroup.add(wh);
    if (idx === 1) { const s = at(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.0), new THREE.MeshBasicMaterial({ map: makeSignTex('駁二藝術特區', '#212529', '#ffe066', '#f4a261', false) })), -9.12, 3.6, wz); s.rotation.y = Math.PI / 2; worldGroup.add(s); }
  });
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 60), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#52804e','#436e40','#679962',1,16,'grass') })), -6.6, 0.21, -2));
  const tram = at(createRailVehicle(0xf8fafc, 0x10b981, '高雄輕軌', 2), -6.6, 0.25, -18); worldGroup.add(tram);
  movingVehicles.push({ mesh: tram, axis: 'z', speed: 4.8, min: -30, max: 24 });

  const b85 = new THREE.MeshStandardMaterial({ color: 0x4b778d });
  [-2.4, 2.4].forEach(ox => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.4, 15, 2.8), b85), -15 + ox, 7.5, -52)));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(7.6, 13, 3.0), b85), -15, 21, -52));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.7, 3.0), new THREE.MeshStandardMaterial({ color: 0x1d6f96 })), 5.4, 1.55, 4.4));
  const bSign = at(new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: makeSignTex('鼓山輪渡站 · 售票', '#0f3d54', '#ffe066', '#ffffff', false) })), 4.18, 2.45, 4.4); bSign.rotation.y = -Math.PI / 2; worldGroup.add(bSign);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 4.4), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 8.6, 0.15, 0));
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 4.4), new THREE.MeshStandardMaterial({ color: 0x7c583c })), 26.6, 0.15, 0));

  const sea = at(new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ color: 0x1a8eb5, roughness: 0.16, metalness: 0.38 })), 22, -0.35, -4); sea.rotation.x = -Math.PI / 2; worldGroup.add(sea);
  ferryObj = at(createKaohsiungFerry(), 12.8, -0.1, 0); worldGroup.add(ferryObj);

  const cijin = at(new THREE.Mesh(new THREE.BoxGeometry(18, 0.22, 30), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#e6cfa1','#dbc291','#f0dcb4',8,12,'sand') })), 36, 0.1, -1); cijin.receiveShadow = true; worldGroup.add(cijin);
  [[29, 7], [34, 10], [40, 8], [31, -12], [41, -7], [1, -9], [3, 9]].forEach(([px, pz]) => worldGroup.add(at(createPalmTree(), px, 0.2, pz)));
  [0x2a9d8f, 0xe76f51, 0xf4a261].forEach((c, i) => { const bk = at(createBicycle(c), 28.8 + i * 0.9, 0.22, 5.2); bk.rotation.y = 0.4; worldGroup.add(bk); });
  worldGroup.add(at(createWoodBench(), 2.0, 0.2, -5.0));

  [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0xa855f7].forEach((col, i) => {
    const m = new THREE.MeshStandardMaterial({ color: col });
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.24), m), 37.5 + i * 0.65, 1.8, -12.6));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.2, 0.24), m), 37.5 + i * 0.65, 1.8, -9.4));
    worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 3.45), m), 37.5 + i * 0.65, 3.45, -11.0));
  });
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.4, 0.7, 16), new THREE.MeshStandardMaterial({ color: 0x5c8a58 })), 41.5, 0.55, -1.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.15, 5.4, 8), new THREE.MeshStandardMaterial({ color: 0xf8fafc })), 41.5, 3.6, -1.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.85, 12), new THREE.MeshBasicMaterial({ color: 0xffe49e })), 41.5, 6.7, -1.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b })), 41.5, 7.55, -1.5));

  const sq = createVendorStall({ signText: '旗津 現烤大魷魚', signBg: '#b83525', awningCol: '#d9534f', menuTitle: '旗津海產 · 現烤魷魚', menuRows: [['炭烤大魷魚 (오징어구이)', 'NT$ 80'], ['芒果雪花冰 (망고빙수)', 'NT$ 90']], npcOpt: { shirt: 0xf59e0b, pants: 0x334155, hair: 0x2b1d18, apron: 0x9e2b21 }, propType: 'squid' });
  worldGroup.add(at(sq.shop, 30.5, 0.22, -6.5));
  const mSq = at(createFloatingMarker(0xffd166), 31.2, 3.65, -6.5); worldGroup.add(mSq);
  registerNameplate(sq.npc, '사장님', '阿珠阿姨', false, 2.35);
  interactables.push({ id: 'squidAuntie', type: 'npc', title: '🦑 阿珠阿姨 (오징어구이 아주머니)', btn: '🦑 오징어구이 퀴즈 [E]', pos: new THREE.Vector3(32.0, 0.22, -6.5), radius: 2.8, marker: mSq, mesh: sq.npc, fixedNpc: true });

  addNPC({ id: 'tramGuide', badge: '가이드', shortName: '小晴(샤오칭)', title: '🚋 小晴 (보얼특구 경전철 가이드)', btn: '🚋 경전철 퀴즈 풀기 [E]', pos: new THREE.Vector3(-3.8, 0.2, 1.5), rot: 1.4, look: { shirt: 0x10b981, pants: 0x1e293b, hair: 0x2b1d18 } });
  addNPC({ id: 'ferryAuntie', badge: '매표소', shortName: '美玲阿姨', title: '🎫 美玲阿姨 (선착장 매표소)', btn: '🎫 치진섬 배표 사기 [E]', pos: new THREE.Vector3(3.4, 0.2, 4.4), rot: -Math.PI / 2, look: { shirt: 0x2a9d8f, pants: 0x1e293b, hair: 0x291e1a } });
  addNPC({ id: 'surfer', badge: '서퍼', shortName: '阿海(아하이)', title: '🏄 阿海 (치진 해변 청년)', btn: '💬 아하이와 대화 [E]', pos: new THREE.Vector3(34.6, 0.22, 5.4), rot: -2.0, look: { shirt: 0x0ea5e9, pants: 0xf4a261, hair: 0x261d17 } });
  addNPC({ id: 'bikeUncle', badge: '자전거', shortName: '阿福伯', title: '🚲 阿福伯 (자전거 대여 아저씨)', btn: '🚲 자전거 대여 퀴즈 [E]', pos: new THREE.Vector3(30.2, 0.22, 3.8), rot: 2.2, look: { shirt: 0xd97706, pants: 0x334155, hair: 0x475569, hat: 0x1e3a5f } });

  const mWD = at(createFloatingMarker(0x38bdf8), 8.8, 1.9, 0); worldGroup.add(mWD);
  interactables.push({ id: 'board_to_cijin', type: 'ferry', dir: 1, btn: '⛴️ 페리 타고 치진섬 건너기 [E]', pos: new THREE.Vector3(8.6, 0.2, 0), radius: 2.6, marker: mWD });
  const mED = at(createFloatingMarker(0x38bdf8), 26.6, 1.9, 0); worldGroup.add(mED);
  interactables.push({ id: 'board_to_gushan', type: 'ferry', dir: -1, btn: '⛴️ 페리 타고 구산 항구 복귀 [E]', pos: new THREE.Vector3(26.6, 0.2, 0), radius: 2.6, marker: mED });

  [{ id: 'ph_rainbow', name: '치진 무지개 교회', pos: new THREE.Vector3(37.5, 0.22, -11.0) }, { id: 'ph_beach', name: '치진 야자수 해변', pos: new THREE.Vector3(38.8, 0.22, 7.6) }, { id: 'ph_light', name: '하얀 치진 등대', pos: new THREE.Vector3(38.4, 0.22, -1.5) }].forEach(ph => {
    const ring = at(new THREE.Mesh(new THREE.RingGeometry(0.65, 0.85, 24), new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide })), ph.pos.x, 0.25, ph.pos.z); ring.rotation.x = -Math.PI / 2; worldGroup.add(ring);
    const m = at(createFloatingMarker(0xff8fab), ph.pos.x, 1.85, ph.pos.z); worldGroup.add(m);
    interactables.push({ id: ph.id, type: 'col', colKind: 'photo', label: ph.name, btn: `📸 ${ph.name} 기념 촬영 [E]`, pos: ph.pos, radius: 2.5, marker: m });
  });
}

function updateWorldVisuals() {
  if (!currentCity) return;
  const p = C(), held = getHeldItemType();
  if (heldMeshes.boba) heldMeshes.boba.visible = (held === 'boba');
  if (heldMeshes.soup) heldMeshes.soup.visible = (held === 'soup');
  if (heldMeshes.squid) heldMeshes.squid.visible = (held === 'squid');
  if (specialObjs.charm) specialObjs.charm.visible = !p.hasItem;
  if (specialObjs.wishPlaque) specialObjs.wishPlaque.visible = (p.m2 === 3);

  interactables.forEach(it => {
    if (!it.marker) return;
    if (it.type === 'col') it.marker.visible = !p.cols.includes(it.id);
    else if (it.id === 'grandma' || it.id === 'stationMaster') it.marker.visible = (p.m1 === 0 || p.m1 === 2);
    else if (it.id === 'aming' || it.id === 'soupUncle') it.marker.visible = (p.m1 < 2);
    else if (it.id === 'xiaojie') it.marker.visible = (p.m2 === 0 || (p.hasItem && p.m2 < 3));
    else if (it.id === 'jipaiAuntie' || it.id === 'ticketGirl' || it.id === 'tramGuide') it.marker.visible = (p.m3 < 3);
    else if (it.id === 'traveler' || it.id === 'scholar' || it.id === 'bikeUncle') it.marker.visible = (p.m4 < 3);
    else if (it.id === 'lina') it.marker.visible = !p.words.includes('keai');
    else if (it.id === 'templeElder') it.marker.visible = (p.m2 === 0);
    else if (it.id === 'wishTree') it.marker.visible = (p.m2 === 1);
    else if (it.id === 'ferryAuntie') it.marker.visible = (p.m1 === 0);
    else if (it.id === 'board_to_cijin') it.marker.visible = (p.m1 >= 1 && !ferryOnCijin);
    else if (it.id === 'board_to_gushan') it.marker.visible = ferryOnCijin;
    else if (it.id === 'surfer') it.marker.visible = (p.m2 === 0 || p.m2 === 2);
    else if (it.id === 'squidAuntie') it.marker.visible = (p.m2 === 1);
  });
}

function toggleSprint() { isSprinting = !isSprinting; document.getElementById('sprint-btn').classList.toggle('active', isSprinting); }
function triggerJump() { if (!currentCity || inChat || ferryRiding || !isGrounded) return; velY = 6.2; isGrounded = false; playSfx('jump'); }

function setupControls(dom) {
  window.addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.code === 'Escape') e.target.blur(); return; }
    keys[e.code] = true;
    if (e.code === 'KeyE' && currentCity && !inChat && !ferryRiding && nearTarget) triggerInteract();
    if (e.code === 'Space' && currentCity && !inChat && !ferryRiding) { e.preventDefault(); triggerJump(); }
    if (e.code === 'Escape') { if (inChat) closeChat(); else { closeJournal(); closeSummary(); closeAiSettings(); } }
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; });

  let mouseDrag = false, lastMX = 0;
  dom.addEventListener('mousedown', e => { mouseDrag = true; lastMX = e.clientX; });
  window.addEventListener('mouseup', () => { mouseDrag = false; });
  window.addEventListener('mousemove', e => { if (!mouseDrag || inChat) return; camYaw -= (e.clientX - lastMX) * 0.007; lastMX = e.clientX; });
  dom.addEventListener('wheel', e => { if (!inChat) camDist = Math.max(3.6, Math.min(11, camDist + e.deltaY * 0.004)); }, { passive: true });

  let camTouchId = null, lastTX = 0;
  dom.addEventListener('touchstart', e => { if (inChat) return; for (const t of e.changedTouches) if (camTouchId === null) { camTouchId = t.identifier; lastTX = t.clientX; } }, { passive: true });
  dom.addEventListener('touchmove', e => { if (inChat) return; for (const t of e.changedTouches) if (t.identifier === camTouchId) { camYaw -= (t.clientX - lastTX) * 0.009; lastTX = t.clientX; } }, { passive: true });
  dom.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === camTouchId) camTouchId = null; });

  const joyZone = document.getElementById('joy-zone'), joyKnob = document.getElementById('joy-knob');
  let joyTouchId = null, joyMouse = false, maxR = 36;
  function updateJoy(cx, cy) {
    const r = joyZone.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2), d = Math.hypot(dx, dy);
    if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
    joyKnob.style.transform = `translate(${dx}px, ${dy}px)`; joyVec.x = dx / maxR; joyVec.y = dy / maxR;
  }
  function resetJoy() { joyKnob.style.transform = 'translate(0px, 0px)'; joyVec.x = 0; joyVec.y = 0; }
  joyZone.addEventListener('touchstart', e => { e.stopPropagation(); const t = e.changedTouches[0]; joyTouchId = t.identifier; updateJoy(t.clientX, t.clientY); }, { passive: true });
  joyZone.addEventListener('touchmove', e => { e.stopPropagation(); for (const t of e.changedTouches) if (t.identifier === joyTouchId) updateJoy(t.clientX, t.clientY); }, { passive: true });
  joyZone.addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === joyTouchId) { joyTouchId = null; resetJoy(); } });
  joyZone.addEventListener('mousedown', e => { e.stopPropagation(); joyMouse = true; updateJoy(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => { if (joyMouse) updateJoy(e.clientX, e.clientY); });
  window.addEventListener('mouseup', () => { if (joyMouse) { joyMouse = false; resetJoy(); } });
}

function isWalkable(x, z) {
  if (currentCity === 'taipei') {
    const inMain = (x >= -7.4 && x <= 9.3 && z >= -14.8 && z <= 12.0), hitStalls = (x < -4.9 && z > -9.5 && z < -1.0);
    const inBridge = (x >= 9.0 && x <= 22.4 && z >= -7.7 && z <= -4.3), inPlaza = (x >= 22.0 && x <= 35.8 && z >= -15.5 && z <= 3.8);
    return inBridge || inPlaza || (inMain && !hitStalls);
  }
  if (currentCity === 'tainan') {
    const inStreet = (x >= -6.8 && x <= 6.8 && z >= -4.7 && z <= 13.8), hitSoup = (x < -4.2 && z > -0.5 && z < 3.5);
    const inArch = (Math.abs(x) <= 1.25 && z >= -6.4 && z <= -4.5), inTemple = (x >= -11.5 && x <= 11.5 && z >= -19.8 && z <= -6.2);
    return inArch || inTemple || (inStreet && !hitSoup);
  }
  if (currentCity === 'kaohsiung') {
    const inWest = (x >= -5.2 && x <= 9.6 && z >= -14.2 && z <= 12.5), hitBooth = (x > 4.0 && x < 7.0 && z > 2.6 && z < 6.2);
    const inEast = (x >= 25.8 && x <= 43.2 && z >= -14.8 && z <= 12.2), hitSquid = (x > 29.0 && x < 31.8 && z > -8.5 && z < -4.5);
    return (inWest && !hitBooth) || (inEast && !hitSquid);
  }
  return false;
}
function getGroundY(x, z) {
  if (currentCity === 'taipei') { if (x >= 10 && x <= 22) return bridgeHeightAt(x); if (x > -2.75 && x < 4.35) return 0.02; return 0.2; }
  return (currentCity === 'kaohsiung' && x >= 25.5) ? 0.22 : 0.2;
}

function triggerInteract() {
  if (!nearTarget || inChat || ferryRiding) return;
  const p = C();
  if (nearTarget.type === 'npc') openChat(nearTarget.id, nearTarget.title);
  else if (nearTarget.type === 'item' && nearTarget.id === 'charm' && !p.hasItem) {
    p.hasItem = true; playSfx('good'); speakTW('找到平安符了！', 'me');
    addScore(50, '평안부적 발견!'); showToast('🧧 평안부적을 주웠어요! 야시장 샤오제에게 돌려줘요!'); updateHud();
  } else if (nearTarget.type === 'wish') {
    if (p.m2 === 0) { showToast('👴 먼저 공자묘 진 할아버지께 소원 패를 받아오세요!'); playSfx('close'); return; }
    if (p.m2 === 1) { p.m2 = 3; learnWord('peace'); addScore(100, '소원 패 걸기!'); playSfx('good'); speakTW('祝大家平安健康！', 'me'); updateHud(); checkCityComplete(); }
  } else if (nearTarget.type === 'ferry') {
    if (p.m1 === 0) { showToast('🎫 먼저 매표소 아주머니께 배표(買票)를 사세요!'); playSfx('close'); return; }
    ferryRiding = true; ferryDir = nearTarget.dir; ferryT = (ferryDir === 1) ? 0 : 1;
    document.getElementById('action-btn').classList.remove('visible');
    playSfx('horn'); speakTW(ferryDir === 1 ? '坐船出發去旗津島囉！' : '坐船回鼓山囉！', 'me');
    showToast(ferryDir === 1 ? '⛴️ 부웅~! 페리 타고 치진섬으로 출발합니다!' : '⛴️ 구산 항구로 돌아가는 페리에 탔어요!');
  } else if (nearTarget.type === 'col') {
    const isNew = !p.cols.includes(nearTarget.id);
    if (isNew) { p.cols.push(nearTarget.id); addScore(50, `${nearTarget.label} 발견!`); }
    if (nearTarget.colKind === 'cat') { playSfx('meow'); learnWord('keai'); speakTW('好可愛！', 'me'); }
    else if (nearTarget.colKind === 'stamp') { triggerCameraFlash(); speakTW('好漂亮！蓋章完成！', 'me'); }
    else { triggerCameraFlash(); learnWord('looksea'); learnWord('zsui'); speakTW('這裡看海真水！', 'me'); }
    updateHud(); checkCityComplete();
  }
}

function updateCompassAndMinimap() {
  const obj = getCityObjective(currentCity), arrow = document.getElementById('compass-arrow'), distEl = document.getElementById('goal-dist');
  if (obj) {
    const dx = obj.pos.x - playerPos.x, dz = obj.pos.z - playerPos.z, dist = Math.round(Math.hypot(dx, dz));
    const relAng = Math.atan2(dx, -dz) + camYaw;
    arrow.style.transform = `rotate(${(relAng * 180 / Math.PI).toFixed(1)}deg)`;
    distEl.textContent = `목표까지 약 ${dist}m · 화살표 방향을 따라가세요!`;
  } else { arrow.style.transform = 'rotate(0deg)'; distEl.textContent = '모든 목표 완료! 자유롭게 산책해 보세요!'; }

  const cv = document.getElementById('minimap'); if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#1b1514'; ctx.fillRect(0, 0, W, H);
  const bounds = currentCity === 'taipei' ? { x0: -10, x1: 38, z0: -18, z1: 15 } : currentCity === 'tainan' ? { x0: -14, x1: 14, z0: -25, z1: 20 } : { x0: -12, x1: 45, z0: -18, z1: 16 };
  const tx = x => ((x - bounds.x0) / (bounds.x1 - bounds.x0)) * W, ty = z => ((z - bounds.z0) / (bounds.z1 - bounds.z0)) * H;

  if (currentCity === 'taipei') {
    ctx.fillStyle = '#383333'; ctx.fillRect(tx(-3), 0, tx(4.5) - tx(-3), H);
    ctx.fillStyle = '#1e4e68'; ctx.fillRect(tx(10), 0, tx(22) - tx(10), H);
    ctx.fillStyle = '#c43629'; ctx.fillRect(tx(10), ty(-8), tx(22) - tx(10), ty(-4) - ty(-8));
    ctx.fillStyle = '#75685a'; ctx.fillRect(tx(22), ty(-16), tx(36) - tx(22), ty(4) - ty(-16));
  } else if (currentCity === 'tainan') {
    ctx.fillStyle = '#7a4d3b'; ctx.fillRect(tx(-7), ty(-5), tx(7) - tx(-7), ty(14) - ty(-5));
    ctx.fillStyle = '#386332'; ctx.fillRect(tx(-12), ty(-22), tx(12) - tx(-12), ty(-5.5) - ty(-22));
    ctx.fillStyle = '#a8281d'; ctx.fillRect(tx(-3), ty(-6.2), tx(3) - tx(-3), 5);
  } else {
    ctx.fillStyle = '#196f94'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#857867'; ctx.fillRect(tx(-9), ty(-15), tx(9.5) - tx(-9), ty(13) - ty(-15));
    ctx.fillStyle = '#c4ab7c'; ctx.fillRect(tx(26), ty(-15), tx(43) - tx(26), ty(13) - ty(-15));
  }
  interactables.forEach(it => { if (it.type === 'col' && !C().cols.includes(it.id)) { ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(tx(it.pos.x), ty(it.pos.z), 3.5, 0, Math.PI * 2); ctx.fill(); } });
  if (obj) { ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(tx(obj.pos.x), ty(obj.pos.z), 5.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(tx(playerPos.x), ty(playerPos.z), 4.5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
}

function updateNameplates() {
  const v = new THREE.Vector3();
  nameplatePool.forEach(np => {
    if (!currentCity || (inChat && !np.isMe)) { np.el.style.display = 'none'; return; }
    np.obj3d.getWorldPosition(v);
    if (v.distanceTo(camera.position) > 22) { np.el.style.display = 'none'; return; }
    v.y += np.yOffset; v.project(camera);
    if (v.z > 1) { np.el.style.display = 'none'; return; }
    np.el.style.display = 'flex';
    np.el.style.left = `${(v.x * 0.5 + 0.5) * window.innerWidth}px`;
    np.el.style.top = `${(-v.y * 0.5 + 0.5) * window.innerHeight}px`;
  });
}

function updateLocationLabel(x, z) {
  const zh = document.getElementById('loc-zh'), ko = document.getElementById('loc-ko');
  if (currentCity === 'taipei') {
    if (x >= 22) { zh.textContent = '中正紀念堂 · 自由廣場'; ko.textContent = '자유광장'; }
    else if (x >= 10) { zh.textContent = '台北 · 彩虹橋'; ko.textContent = '무지개 다리'; }
    else if (x < -2.8) { zh.textContent = '饒河街觀光夜市'; ko.textContent = '라오허제 야시장'; }
    else { zh.textContent = '台北 · 307 公車站'; ko.textContent = '307번 버스 정류장'; }
  } else if (currentCity === 'tainan') {
    if (z < -6) { zh.textContent = '臺南孔子廟 · 禮門'; ko.textContent = '타이난 공자묘'; }
    else if (z < 6.5) { zh.textContent = '臺南 · 府中紅磚街'; ko.textContent = '푸중제 붉은 벽돌 골목'; }
    else { zh.textContent = '臺南車站廣場'; ko.textContent = '타이난 기차역'; }
  } else if (currentCity === 'kaohsiung') {
    if (ferryRiding) { zh.textContent = '高雄港 · 旗鼓渡輪'; ko.textContent = '치진 페리 항해 중!'; }
    else if (x >= 25.5) { zh.textContent = '高雄 · 旗津島'; ko.textContent = '치진섬 해변 & 등대'; }
    else { zh.textContent = '駁二 · 鼓山輪渡站'; ko.textContent = '보얼특구 & 선착장'; }
  }
}

const clock = new THREE.Clock();
let walkCycle = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.getElapsedTime();
  if (!currentCity) return;

  movingVehicles.forEach(v => {
    const step = v.speed * dt; v.mesh.position[v.axis] += step;
    if (v.mesh.position[v.axis] > v.max) v.mesh.position[v.axis] = v.min;
    if (v.wheels) v.wheels.forEach(w => { w.rotation.x += step / 0.46; });
  });
  if (particlesMesh) particlesMesh.rotation.y = t * 0.03;

  if (ferryRiding && ferryObj) {
    ferryT += ferryDir * dt * 0.34;
    const done = (ferryDir === 1 && ferryT >= 1) || (ferryDir === -1 && ferryT <= 0);
    const fx = 12.8 + Math.max(0, Math.min(1, ferryT)) * 9.6;
    ferryObj.position.set(fx, -0.1 + Math.sin(t * 4) * 0.06, Math.sin(t * 2.2) * 0.14);
    playerPos.set(fx + 1.3, 0.92 + Math.sin(t * 4) * 0.06, 0);
    playerGroup.position.copy(playerPos); playerGroup.rotation.y = ferryDir === 1 ? Math.PI / 2 : -Math.PI / 2;
    camera.position.lerp(new THREE.Vector3(fx, 4.8, 9.6), 0.07); camera.lookAt(fx, 1.5, 0);
    updateLocationLabel(playerPos.x, playerPos.z); updateCompassAndMinimap();
    if (done) {
      ferryRiding = false; ferryOnCijin = (ferryDir === 1);
      const lx = ferryOnCijin ? 27.6 : 7.6;
      playerPos.set(lx, getGroundY(lx, 0), 0); playerGroup.position.copy(playerPos);
      if (ferryOnCijin && C().m1 < 3) { C().m1 = 3; addScore(100, '치진섬 항해 성공!'); playSfx('good'); showToast('🏝️ 치진섬 도착! 바다·오징어구이·자전거·등대를 즐겨보세요!'); updateHud(); checkCityComplete(); }
    }
    renderer.render(scene, camera); return;
  } else if (ferryObj) ferryObj.position.y = -0.1 + Math.sin(t * 2.5) * 0.05;

  if (specialObjs.charm && specialObjs.charm.visible) { specialObjs.charm.rotation.y = t * 2.2; specialObjs.charm.position.y = 1.15 + Math.sin(t * 3.5) * 0.14; }
  interactables.forEach((it, idx) => {
    if (it.marker && it.marker.visible) {
      it.marker.rotation.y = t * 2 + idx;
      const by = it.type === 'col' ? it.pos.y + 1.55 : it.fixedNpc ? 3.65 : (it.type === 'ferry' ? 1.9 : (it.type === 'wish' ? 2.8 : 2.55));
      it.marker.position.y = by + Math.sin(t * 3 + idx) * 0.1;
    }
    if (it.mesh && it.mesh.userData.tail) it.mesh.userData.tail.rotation.z = Math.sin(t * 4 + idx) * 0.35;
  });

  let moving = false;
  if (!inChat) {
    let ix = joyVec.x, iz = joyVec.y;
    if (keys['KeyW'] || keys['ArrowUp']) iz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) iz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) ix -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) ix += 1;
    const sprinting = isSprinting || keys['ShiftLeft'] || keys['ShiftRight'], speed = sprinting ? 8.8 : 5.4;
    const len = Math.hypot(ix, iz);
    if (len > 0.08) {
      moving = true; ix /= Math.max(1, len); iz /= Math.max(1, len);
      const sinY = Math.sin(camYaw), cosY = Math.cos(camYaw);
      const mx = (ix * cosY + iz * sinY) * speed * dt, mz = (-ix * sinY + iz * cosY) * speed * dt;
      if (isWalkable(playerPos.x + mx, playerPos.z)) playerPos.x += mx;
      if (isWalkable(playerPos.x, playerPos.z + mz)) playerPos.z += mz;
      let diff = Math.atan2(mx, mz) - playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
      playerYaw += diff * 0.2; walkCycle += dt * (sprinting ? 17 : 11);
    }

    const gy = getGroundY(playerPos.x, playerPos.z);
    if (!isGrounded || playerPos.y > gy + 0.02) {
      velY -= 17.5 * dt; playerPos.y += velY * dt;
      if (playerPos.y <= gy) { playerPos.y = gy; velY = 0; isGrounded = true; }
    } else playerPos.y += (gy - playerPos.y) * 0.3;

    playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
    const holding = getHeldItemType() !== null;
    if (moving) {
      const sw = Math.sin(walkCycle) * (sprinting ? 0.8 : 0.55);
      leftLeg.rotation.x = sw; rightLeg.rotation.x = -sw;
      leftArm.rotation.x = holding ? -0.65 : -sw * 0.65; rightArm.rotation.x = sw * 0.65;
    } else {
      leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82;
      leftArm.rotation.x += ((holding ? -0.65 : 0) - leftArm.rotation.x) * 0.15; rightArm.rotation.x *= 0.82;
    }

    updateLocationLabel(playerPos.x, playerPos.z);
    updateCompassAndMinimap();

    let best = null, bestDist = Infinity;
    interactables.forEach(it => {
      if (it.id === 'charm' && C().hasItem) return;
      if (it.id === 'board_to_cijin' && ferryOnCijin) return;
      if (it.id === 'board_to_gushan' && !ferryOnCijin) return;
      const d = Math.hypot(playerPos.x - it.pos.x, playerPos.z - it.pos.z);
      if (d < it.radius && d < bestDist) { best = it; bestDist = d; }
    });
    nearTarget = best;
    const btn = document.getElementById('action-btn');
    if (nearTarget) { btn.textContent = nearTarget.btn; btn.classList.add('visible'); }
    else btn.classList.remove('visible');
  }

  if (inChat && activeNpcId) {
    const tObj = interactables.find(x => x.id === activeNpcId);
    if (tObj) {
      const dx = tObj.pos.x - playerPos.x, dz = tObj.pos.z - playerPos.z;
      playerGroup.rotation.y = Math.atan2(dx, dz);
      if (tObj.mesh && !tObj.fixedNpc) {
        let nd = Math.atan2(-dx, -dz) - tObj.mesh.rotation.y;
        while (nd > Math.PI) nd -= Math.PI * 2; while (nd < -Math.PI) nd += Math.PI * 2;
        tObj.mesh.rotation.y += nd * 0.15;
      }
      const midX = (playerPos.x + tObj.pos.x) * 0.5, midZ = (playerPos.z + tObj.pos.z) * 0.5;
      const sideAng = Math.atan2(dz, dx) + 1.15;
      camera.position.lerp(new THREE.Vector3(midX + Math.cos(sideAng) * 4.2, playerPos.y + 2.0, midZ + Math.sin(sideAng) * 4.2), 0.08);
      camera.lookAt(midX, playerPos.y + 1.45, midZ);
    }
  } else {
    camera.position.lerp(new THREE.Vector3(playerPos.x + Math.sin(camYaw) * camDist, playerPos.y + 2.7 + (camDist - 5) * 0.28, playerPos.z + Math.cos(camYaw) * camDist), 0.12);
    camera.lookAt(playerPos.x, playerPos.y + 1.45, playerPos.z);
  }

  updateNameplates();
  renderer.render(scene, camera);
}
