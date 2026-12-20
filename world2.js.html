// =================================================
// world2.js · 단수이 · 이란 · 지우펀 · 타이동 3D 월드 + 타이동 열기구 비행 + 지우펀 계단!
// =================================================
let extraAnimObjs = [], balloonObj = null, balloonRiding = false, balloonT = 0;

function tamsuiBridgeY(x) { const t = Math.max(0, Math.min(1, (x - 9) / 14)); return 0.2 + Math.sin(t * Math.PI) * 1.4; }
function jiufenStairY(z) {
  if (z >= 4) return 0.2;
  if (z <= -13) return 4.45;
  return 0.2 + ((4 - z) / 17) * 4.25;
}

// 🎈 거대 캐릭터 열기구 빌더 (곰돌이 / 고양이 / 무지개 줄무늬!)
function createHotAirBalloon(col, type = 'stripe', scale = 1) {
  const g = new THREE.Group(), bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 });
  const env = at(new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 16), bm), 0, 4.6, 0); env.scale.set(1, 1.15, 1); env.castShadow = true; g.add(env);
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.55, 1.3, 16), bm), 0, 2.5, 0));
  if (type === 'bear' || type === 'cat') {
    [-1.25, 1.25].forEach(ex => {
      const ear = type === 'bear' ? new THREE.SphereGeometry(0.55, 12, 10) : new THREE.ConeGeometry(0.5, 1.0, 4);
      g.add(at(new THREE.Mesh(ear, bm), ex, 6.45, 0));
    });
    const snout = at(new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })), 0, 4.1, 1.85); snout.scale.set(1.2, 0.85, 0.6); g.add(snout);
    [-0.55, 0.55].forEach(ex => g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshBasicMaterial({ color: 0x1a120e })), ex, 4.8, 1.95)));
  } else {
    g.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.08, 0.14, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffe066 })), 0, 4.6, 0));
  }
  const basket = at(new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.3), new THREE.MeshStandardMaterial({ color: 0x8c5a3c })), 0, 0.6, 0); basket.castShadow = true; g.add(basket);
  [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]].forEach(([rx,rz]) => g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), new THREE.MeshBasicMaterial({ color: 0x3b2a22 })), rx, 1.55, rz)));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff9f1c })), 0, 2.05, 0));
  g.scale.setScalar(scale); return g;
}

// =================================================
// 1. 단수이 (淡水): 담강중 피아노 · 홍마오청 · 라오제 · 연인의 다리 노을!
// =================================================
function buildTamsui() {
  scene.fog = new THREE.FogExp2(0x7a443c, 0.009);
  worldGroup.add(createSkyDome([[0,'#2b2342'],[0.32,'#7a3e48'],[0.62,'#d97148'],[0.84,'#f6b868'],[1,'#8c4a38']]));
  worldGroup.add(new THREE.HemisphereLight(0xffd6a5, 0x4a2e2b, 0.88));
  const sun = at(new THREE.DirectionalLight(0xffa963, 1.35), 26, 16, -20); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -22; sun.shadow.camera.right = 34; sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22; worldGroup.add(sun);
  // 황금 석양 태양구
  worldGroup.add(at(new THREE.Mesh(new THREE.SphereGeometry(5.5, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffd166, fog: false })), 46, 11, -38));
  particlesMesh = createAtmosphericParticles(0xffd97d, 100); worldGroup.add(particlesMesh);

  playerPos.set(0, 0.2, 7.2); playerYaw = Math.PI; camYaw = 0; camDist = 6.4;

  // 단수이 강변 산책로 & 황금빛 강물
  const mainG = at(new THREE.Mesh(new THREE.BoxGeometry(20, 0.2, 26), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#b88970','#a3755d','#8c5f49',8,10,'tile') })), -1, 0.1, -2); mainG.receiveShadow = true; worldGroup.add(mainG);
  const river = at(new THREE.Mesh(new THREE.PlaneGeometry(60, 90), new THREE.MeshStandardMaterial({ color: 0x3b586e, roughness: 0.16, metalness: 0.5 })), 36, -0.35, -6); river.rotation.x = -Math.PI / 2; worldGroup.add(river);

  // 홍마오청 붉은 벽돌 요새 (남서쪽) + 담강중학교 회랑 & 하얀 피아노 (북서쪽)!
  const fort = at(new THREE.Mesh(new THREE.BoxGeometry(6.5, 5.4, 6.5), new THREE.MeshStandardMaterial({ map: makeBuildingTex('#9e3223','#591a12',false) })), -9.5, 2.9, 3.5); fort.castShadow = true; worldGroup.add(fort);
  const fp = at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.85), new THREE.MeshBasicMaterial({ map: makeSignTex('淡水 紅毛城', '#241412', '#ffe082', '#d4a359', false) })), -6.2, 4.4, 3.5); fp.rotation.y = Math.PI / 2; worldGroup.add(fp);

  // 영화 『말할 수 없는 비밀』 담강중 붉은 아치 회랑 & 하얀 그랜드 피아노!
  const sch = at(new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.8, 7.5), new THREE.MeshStandardMaterial({ map: makeBuildingTex('#a83c2c','#6b2218',true) })), -10.2, 3.1, -7.5); worldGroup.add(sch);
  const sp = at(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.85), new THREE.MeshBasicMaterial({ map: makeSignTex('淡江中學 · 琴房', '#211512', '#ffe8a3', '#d4a359', false) })), -7.4, 4.8, -7.5); sp.rotation.y = Math.PI / 2; worldGroup.add(sp);
  // 하얀 피아노 조형물!
  const piano = new THREE.Group(), pw = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  piano.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.1), pw), 0, 0.85, 0));
  piano.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: 0x111 })), 0, 0.88, 0.52));
  [[-0.6,-0.4],[0.6,-0.4],[-0.6,0.4],[0.6,0.4]].forEach(([lx,lz]) => piano.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.65, 8), pw), lx, 0.32, lz)));
  worldGroup.add(at(piano, -6.8, 0.2, -7.5));

  // 라오제 대왕 카스테라 & 아게이 노점 2개!
  const cake = createVendorStall({ signText: '淡水 古早味蛋糕', signBg: '#b85d19', awningCol: '#d97706', menuTitle: '淡水老街 · 現烤蛋糕', menuRows: [['原味古早味蛋糕', 'NT$ 100'], ['起司流心蛋糕', 'NT$ 130']], npcOpt: { shirt: 0xfef3c7, pants: 0x334155, hair: 0x2b1d18, apron: 0xb45309 }, propType: 'jipai' });
  cake.shop.rotation.y = Math.PI; worldGroup.add(at(cake.shop, 6.2, 0.2, 2.5));
  const mCk = at(createFloatingMarker(0xffd166), 5.4, 3.65, 2.5); worldGroup.add(mCk);
  registerNameplate(cake.npc, '카스테라', '秀蘭阿姨', false, 2.35);
  interactables.push({ id: 'cakeAuntie', type: 'npc', title: '🍰 秀蘭阿姨 (대왕 카스테라)', btn: '🍰 카스테라 주문 퀴즈 [E]', pos: new THREE.Vector3(4.5, 0.2, 2.5), radius: 2.8, marker: mCk, mesh: cake.npc, fixedNpc: true });

  const agei = createVendorStall({ signText: '老牌 淡水阿給', signBg: '#8c281c', awningCol: '#9e3223', menuTitle: '淡水名產 · 老牌阿給', menuRows: [['招牌淡水阿給', 'NT$ 45'], ['古早味魚丸湯', 'NT$ 40']], npcOpt: { shirt: 0xe2e8f0, pants: 0x1e293b, hair: 0x3a322d, apron: 0x7c2d12 }, propType: 'soup' });
  agei.shop.rotation.y = Math.PI; worldGroup.add(at(agei.shop, 6.2, 0.2, -4.5));
  const mAg = at(createFloatingMarker(0xffd166), 5.4, 3.65, -4.5); worldGroup.add(mAg);
  registerNameplate(agei.npc, '노포', '阿昌伯', false, 2.35);
  interactables.push({ id: 'ageiUncle', type: 'npc', title: '🍜 阿昌伯 (단수이 아게이)', btn: '🍜 아게이 주문 퀴즈 [E]', pos: new THREE.Vector3(4.5, 0.2, -4.5), radius: 2.8, marker: mAg, mesh: agei.npc, fixedNpc: true });

  // 하얀 연인의 다리 (情人橋) — 동쪽 강 위로 뻗은 하얀 아치교!
  const whSt = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }), dkM = new THREE.MeshStandardMaterial({ color: 0x8c7a6b });
  for (let i = 0; i < 16; i++) {
    const x1 = 9 + (14 / 16) * i, x2 = x1 + 14 / 16, xm = (x1 + x2) / 2, y1 = tamsuiBridgeY(x1), y2 = tamsuiBridgeY(x2), ym = (y1 + y2) / 2, sl = Math.atan2(y2 - y1, 14 / 16), len = Math.hypot(14 / 16, y2 - y1) + 0.08;
    const pl = at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.22, 3.8), dkM), xm, ym - 0.11, -11); pl.rotation.z = sl; pl.receiveShadow = true; worldGroup.add(pl);
  }
  const mast = at(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 9.5, 10), whSt), 16, 4.8, -11); mast.rotation.z = -0.22; worldGroup.add(mast);
  [-1.8, 1.8].forEach(dz => worldGroup.add(at(new THREE.Mesh(new THREE.TorusGeometry(7.0, 0.2, 10, 32, Math.PI), whSt), 16, 0.2, -11 + dz)));
  const endDeck = at(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.3, 18), dkM), 24.5, 0.15, -11); worldGroup.add(endDeck);

  [[-4, 8.5], [-4, -12.5], [3, -13.5]].forEach(([x, z]) => worldGroup.add(at(createLushBanyanTree(0.95), x, 0.2, z)));
  [[2, 7.5], [-2, -2]].forEach(([x, z]) => worldGroup.add(at(createWoodBench(), x, 0.2, z)));
  [[-4.2, 0], [4.5, -8.5]].forEach(([x, z]) => worldGroup.add(at(createStoneLantern(), x, 0.2, z)));

  addNPC({ id: 'pianoBoy', badge: '피아노', shortName: '阿杰', title: '🎹 阿杰 (담강중 피아노 소년)', btn: '🎹 피아노 영화 회화 [E]', pos: new THREE.Vector3(-5.5, 0.2, -7.5), rot: Math.PI / 2, look: { shirt: 0xf8fafc, pants: 0x1e293b, hair: 0x1c1714 } });
  addNPC({ id: 'fortGuide', badge: '가이드', shortName: '美華', title: '🏛️ 美華 (홍마오청 가이드)', btn: '🏛️ 홍마오청 퀴즈 [E]', pos: new THREE.Vector3(-5.5, 0.2, 3.5), rot: Math.PI / 2, look: { shirt: 0xb53d28, pants: 0x262930, hair: 0x2b1d18 } });
  addNPC({ id: 'pierUncle', badge: '선착장', shortName: '船長伯', title: '⛴️ 船長伯 (강변 선착장)', btn: '⛴️ 배 시간 묻기 & 배달 [E]', pos: new THREE.Vector3(6.2, 0.2, -11.0), rot: -Math.PI / 2, look: { shirt: 0x1d4e89, pants: 0x334155, hair: 0xcbd5e1, hat: 0x1e3a5f } });
  addNPC({ id: 'sunsetPhoto', badge: '노을', shortName: '小柔', title: '🌅 小柔 (연인의 다리 사진가)', btn: '🌅 노을 감상 회화 [E]', pos: new THREE.Vector3(18.0, tamsuiBridgeY(18.0), -11.0), rot: -Math.PI / 2, look: { shirt: 0xf4a261, pants: 0x475569, hair: 0x2b1d18 } });

  [{ id: 'tm_piano', name: '담강중 피아노', pos: new THREE.Vector3(-7.5, 0.2, -7.5) }, { id: 'tm_fort', name: '홍마오청 벽돌', pos: new THREE.Vector3(-7.2, 0.2, 4.5) }, { id: 'tm_street', name: '단수이 라오제', pos: new THREE.Vector3(3.2, 0.2, 6.0) }, { id: 'tm_bridge', name: '연인의 다리 노을', pos: new THREE.Vector3(22.0, tamsuiBridgeY(22.0), -11.0) }].forEach(c => {
    const m = at(createFloatingMarker(0xff8fab), c.pos.x, c.pos.y + 1.5, c.pos.z); worldGroup.add(m);
    interactables.push({ id: c.id, type: 'col', colKind: 'stamp', label: c.name, btn: `💮 ${c.name} 스탬프 [E]`, pos: c.pos, radius: 2.5, marker: m });
  });
}

// =================================================
// 2. 이란 (宜蘭): 와이아오 서핑 · 거북이섬 · 자오시 온천 · 지미 공원!
// =================================================
function buildYilan() {
  scene.fog = new THREE.FogExp2(0xa5dce8, 0.0065);
  worldGroup.add(createSkyDome([[0,'#1a659e'],[0.45,'#5ec2d9'],[0.8,'#c8edf5'],[1,'#e6f6f7']]));
  worldGroup.add(new THREE.HemisphereLight(0xf2fcff, 0x3b6e6c, 0.96));
  const sun = at(new THREE.DirectionalLight(0xfff5d6, 1.35), 22, 30, 14); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -22; sun.shadow.camera.right = 24; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -24; worldGroup.add(sun);
  particlesMesh = createAtmosphericParticles(0xffffff, 90); worldGroup.add(particlesMesh);

  playerPos.set(0, 0.2, 8.2); playerYaw = Math.PI; camYaw = 0; camDist = 6.4;

  // 검은 모래 와이아오 서핑 해변(동쪽) + 마을(서쪽) + 태평양 바다 & 거북이섬(龜山島)!
  const town = at(new THREE.Mesh(new THREE.BoxGeometry(14, 0.2, 32), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#c7b9a3','#b8a890','#a6967e',6,12,'tile') })), -3.5, 0.1, -3); town.receiveShadow = true; worldGroup.add(town);
  const blackSand = at(new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.2, 32), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#4a4644','#3d3938','#595452',3,12,'sand') })), 6.8, 0.1, -3); blackSand.receiveShadow = true; worldGroup.add(blackSand);
  const ocean = at(new THREE.Mesh(new THREE.PlaneGeometry(80, 110), new THREE.MeshStandardMaterial({ color: 0x168aad, roughness: 0.15, metalness: 0.35 })), 48, -0.3, -4); ocean.rotation.x = -Math.PI / 2; worldGroup.add(ocean);

  // 진짜 거북이 모양 귀산다오 (龜山島)!
  const turtle = new THREE.Group(), tm = new THREE.MeshStandardMaterial({ color: 0x386641, roughness: 0.9 });
  const shell = at(new THREE.Mesh(new THREE.SphereGeometry(7.5, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), tm), 0, 0, 0); shell.scale.set(1.2, 0.72, 1.75); turtle.add(shell);
  turtle.add(at(new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), tm), 0, 1.8, -12.5));
  worldGroup.add(at(turtle, 38, -0.4, -8));

  // 서핑보드 3개
  [0xff6b6b, 0xffd166, 0x4cc9f0].forEach((c, i) => { const sb = at(new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 0.08), new THREE.MeshStandardMaterial({ color: c })), 8.4, 1.0, 2.5 + i * 1.4); sb.rotation.z = 0.15; worldGroup.add(sb); });

  // 자오시 노천 족욕 온천 (북서쪽: 돌 욕조 + 파란 온천수 + 피어오르는 하얀 김!)
  const spaRim = at(new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 5.2), new THREE.MeshStandardMaterial({ color: 0x7c746a })), -6.8, 0.42, -12.5); worldGroup.add(spaRim);
  worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.68, 4.4), new THREE.MeshStandardMaterial({ color: 0x72efdd, roughness: 0.1, transparent: true, opacity: 0.82 })), -6.8, 0.43, -12.5));
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.85), new THREE.MeshBasicMaterial({ map: makeSignTex('礁溪 露天溫泉', '#28523d', '#ffe8a3', '#d4a359', false) })), -6.8, 2.4, -15.2));
  for (let i = 0; i < 6; i++) {
    const steam = at(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 })), -8.0 + i * 0.5, 1.2 + (i % 3) * 0.4, -12.5 + (i % 2) * 0.8);
    worldGroup.add(steam); extraAnimObjs.push({ mesh: steam, type: 'steam', baseY: steam.position.y, phase: i });
  }

  // 지미 동화 공원 (북동쪽: 하늘에 떠 있는 동화 기차 + 알록달록 여행가방!)
  const jTrain = at(createRailVehicle(0x457b9d, 0xf4a261, '幾米 星空火車', 2), 4.5, 3.8, -15.5); jTrain.rotation.y = Math.PI / 2; worldGroup.add(jTrain);
  extraAnimObjs.push({ mesh: jTrain, type: 'bob', baseY: 3.8, phase: 0 });
  [0xe76f51, 0x2a9d8f, 0xe9c46a].forEach((c, i) => worldGroup.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.35), new THREE.MeshStandardMaterial({ color: c })), 1.5 + i * 1.1, 0.48, -15.2)));

  // 반짝이는 잃어버린 빨간 여행가방 (남쪽 입구)
  const lostBag = new THREE.Group();
  lostBag.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.25), new THREE.MeshStandardMaterial({ color: 0xe63946, emissive: 0x7a1212, emissiveIntensity: 0.5 })));
  lostBag.add(new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.02, 8, 16), new THREE.MeshBasicMaterial({ color: 0xffe066 })));
  worldGroup.add(at(lostBag, -1.5, 0.95, 9.0)); specialObjs.charm = lostBag;
  interactables.push({ id: 'charm', type: 'item', btn: '🧳 반짝이는 빨간 여행가방 줍기 [E]', pos: new THREE.Vector3(-1.5, 0.2, 9.0), radius: 2.5 });

  // 파전 & 금귤차 노점 2개!
  const scShop = createVendorStall({ signText: '宜蘭 三星蔥油餅', signBg: '#2d6a4f', awningCol: '#40916c', menuTitle: '宜蘭名產 · 蔥油餅', menuRows: [['三星蔥油餅加蛋', 'NT$ 45'], ['雙蛋蔥油餅', 'NT$ 55']], npcOpt: { shirt: 0xd8f3dc, pants: 0x334155, hair: 0x2b1d18, apron: 0x1b4332 }, propType: 'jipai' });
  worldGroup.add(at(scShop.shop, -5.8, 0.2, 2.5));
  const mSc = at(createFloatingMarker(0xffd166), -5.0, 3.65, 2.5); worldGroup.add(mSc);
  registerNameplate(scShop.npc, '파전', '蔥嬸', false, 2.35);
  interactables.push({ id: 'scallionAuntie', type: 'npc', title: '🥞 蔥嬸 (삼성 파전 아주머니)', btn: '🥞 파전 계란추가 퀴즈 [E]', pos: new THREE.Vector3(-4.2, 0.2, 2.5), radius: 2.8, marker: mSc, mesh: scShop.npc, fixedNpc: true });

  const kqShop = createVendorStall({ signText: '宜蘭 古早金棗茶', signBg: '#d97706', awningCol: '#f59e0b', menuTitle: '宜蘭特產 · 金棗茶', menuRows: [['冰鎮金棗茶', 'NT$ 45'], ['熱金棗茶', 'NT$ 45']], npcOpt: { shirt: 0xfef3c7, pants: 0x3b332d, hair: 0x221a16, apron: 0xb45309 }, propType: 'boba' });
  worldGroup.add(at(kqShop.shop, -5.8, 0.2, -4.5));
  const mKq = at(createFloatingMarker(0xffd166), -5.0, 3.65, -4.5); worldGroup.add(mKq);
  registerNameplate(kqShop.npc, '금귤차', '金老闆', false, 2.35);
  interactables.push({ id: 'kumquatBoss', type: 'npc', title: '🍊 金老闆 (금귤차 사장님)', btn: '🍊 금귤차 시음 퀴즈 [E]', pos: new THREE.Vector3(-4.2, 0.2, -4.5), radius: 2.8, marker: mKq, mesh: kqShop.npc, fixedNpc: true });

  [[8.5, 9], [8.5, -12], [-8.5, 7], [-8.5, -8]].forEach(([x, z]) => worldGroup.add(at(createPalmTree(), x, 0.2, z)));

  addNPC({ id: 'surfCoach', badge: '서핑', shortName: '阿浪', title: '🏄 阿浪 (와이아오 서핑 코치)', btn: '🏄 서핑 회화 퀴즈 [E]', pos: new THREE.Vector3(6.2, 0.2, 4.0), rot: -Math.PI / 2, look: { shirt: 0x0ea5e9, pants: 0xf4a261, hair: 0x261d17 } });
  addNPC({ id: 'turtleUncle', badge: '전망대', shortName: '海伯', title: '🐢 海伯 (거북이섬 전망대)', btn: '🐢 거북이섬 퀴즈 [E]', pos: new THREE.Vector3(6.2, 0.2, -6.5), rot: -Math.PI / 2, look: { shirt: 0x3b82f6, pants: 0x334155, hair: 0x94a3b8, hat: 0x1e3a5f } });
  addNPC({ id: 'spaGrandma', badge: '온천', shortName: '溫泉奶奶', title: '♨️ 溫泉奶奶 (자오시 할머니)', btn: '♨️ 온천 족욕 회화 [E]', pos: new THREE.Vector3(-5.5, 0.2, -9.2), rot: 0, look: { shirt: 0xa64d5d, pants: 0x3b3536, hair: 0xe2e8f0, glasses: true } });
  addNPC({ id: 'jimmyGirl', badge: '지미공원', shortName: '小米', title: '🚂 小米 (지미 공원 소녀)', btn: '🚂 지미 공원 대화 [E]', pos: new THREE.Vector3(3.0, 0.2, -13.5), rot: 0, look: { shirt: 0xe76f51, pants: 0x264653, hair: 0x2b1d18 } });

  [{ id: 'yl_beach', name: '와이아오 서핑 해변', pos: new THREE.Vector3(7.5, 0.2, 7.0) }, { id: 'yl_turtle', name: '거북이섬 전망대', pos: new THREE.Vector3(7.5, 0.2, -9.5) }, { id: 'yl_spa', name: '자오시 족욕 온천', pos: new THREE.Vector3(-7.5, 0.2, -9.5) }, { id: 'yl_jimmy', name: '지미 공원 동화 기차', pos: new THREE.Vector3(5.5, 0.2, -14.5) }].forEach(c => {
    const m = at(createFloatingMarker(0xff8fab), c.pos.x, 1.75, c.pos.z); worldGroup.add(m);
    interactables.push({ id: c.id, type: 'col', colKind: 'photo', label: c.name, btn: `📸 ${c.name} 촬영 [E]`, pos: c.pos, radius: 2.5, marker: m });
  });
}

// =================================================
// 3. 지우펀 (九份): 걸어 올라가는 홍등 계단길 · 아메이 찻집 · 야경!
// =================================================
function buildJiufen() {
  scene.fog = new THREE.FogExp2(0x211419, 0.015);
  worldGroup.add(createSkyDome([[0,'#090b18'],[0.4,'#1c1830'],[0.72,'#3d1e2a'],[1,'#1e1217']]));
  worldGroup.add(new THREE.HemisphereLight(0xffb48a, 0x1a1216, 0.72));
  const moon = at(new THREE.DirectionalLight(0xffcfa0, 0.85), -14, 24, 10); moon.castShadow = true; worldGroup.add(moon);
  particlesMesh = createAtmosphericParticles(0xff9f68, 120); worldGroup.add(particlesMesh);

  playerPos.set(0, 0.2, 10.5); playerYaw = Math.PI; camYaw = 0; camDist = 6.2;

  // 입구 라오제(남쪽 평지) + 직접 걸어 올라가는 수치루 돌계단길(z: 4 -> -13, 높이 0.2 -> 4.45!) + 정상 전망대!
  const lower = at(new THREE.Mesh(new THREE.BoxGeometry(12, 0.4, 10), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#6b5e58','#5c504b','#4d423e',5,5,'tile') })), 0, 0, 8.5); lower.receiveShadow = true; worldGroup.add(lower);
  const stMat = new THREE.MeshStandardMaterial({ color: 0x635853, roughness: 0.9 });
  for (let i = 0; i < 18; i++) {
    const z = 4 - i * 0.95, y = jiufenStairY(z);
    const step = at(new THREE.Mesh(new THREE.BoxGeometry(10.5, y + 0.5, 1.05), stMat), 0, (y - 0.5) / 2, z); step.receiveShadow = true; worldGroup.add(step);
  }
  const topDeck = at(new THREE.Mesh(new THREE.BoxGeometry(14, 4.6, 8), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#6e5c52','#5e4d44','#4a3c35',6,4,'tile') })), 0, 2.15, -16.5); topDeck.receiveShadow = true; worldGroup.add(topDeck);

  // 양쪽 지우펀 목조 상가 + 3층 다층 아메이 찻집 (阿妹茶樓) + 수백 개 빛나는 붉은 홍등!
  [-7.2, 7.2].forEach(bx => {
    for (let z = 8; z >= -14; z -= 5.5) {
      const y = jiufenStairY(z);
      const b = at(new THREE.Mesh(new THREE.BoxGeometry(4.2, 6.2, 5.2), new THREE.MeshStandardMaterial({ map: makeBuildingTex('#5e3429','#331a14',true) })), bx, y + 3.0, z); worldGroup.add(b);
      // 층층이 매달린 붉은 홍등!
      const lx = bx < 0 ? -4.8 : 4.8;
      const l = at(new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 })), lx, y + 3.8, z); l.scale.set(1, 1.3, 1); worldGroup.add(l);
      extraAnimObjs.push({ mesh: l, type: 'sway', baseX: lx, phase: z });
    }
  });
  // 계단 위를 가로지르는 황홀한 붉은 홍등 천장 줄!
  for (let z = 9; z >= -15; z -= 3.0) {
    const y = jiufenStairY(z) + 4.4;
    for (let x = -3.6; x <= 3.6; x += 1.8) {
      const l = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: Math.abs(x) < 1 ? 0xff7b29 : 0xe62e24 })), x, y - Math.abs(x) * 0.08, z); l.scale.set(1, 1.25, 1); worldGroup.add(l);
    }
    worldGroup.add(at(new THREE.PointLight(0xff6b35, 0.9, 10), 0, y - 0.5, z));
  }

  // 아메이 찻집 (阿妹茶樓) 랜드마크 현판!
  const teaSign = at(new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.05), new THREE.MeshBasicMaterial({ map: makeSignTex('阿 妹 茶 樓', '#7a1914', '#ffe082', '#d9a441', false) })), -5.0, jiufenStairY(-10.5) + 4.2, -10.5); teaSign.rotation.y = Math.PI / 2; worldGroup.add(teaSign);

  // 지우펀 6명 NPC (입구 우산 → 위위안 → 땅콩아이스크림 → 홍등장인 → 아메이찻집 → 정상 전망대!)
  addNPC({ id: 'umbrellaGirl', badge: '우산', shortName: '小雨', title: '☔ 小雨 (우산 가게 소녀)', btn: '☔ 우산 회화 퀴즈 [E]', pos: new THREE.Vector3(-3.6, jiufenStairY(8.5), 8.5), rot: Math.PI / 2, look: { shirt: 0x38bdf8, pants: 0x1e293b, hair: 0x261c18 } });
  addNPC({ id: 'taroAuntie', badge: '위위안', shortName: '芋圓阿姨', title: '🍡 芋圓阿姨 (위위안 아주머니)', btn: '🍡 위위안 주문 퀴즈 [E]', pos: new THREE.Vector3(3.8, jiufenStairY(5.0), 5.0), rot: -Math.PI / 2, look: { shirt: 0xf4a261, pants: 0x262930, hair: 0x2b1d18, apron: 0x9e2b21 } });
  addNPC({ id: 'iceRollBoy', badge: '아이스크림', shortName: '阿宏', title: '🌯 阿宏 (땅콩 아이스크림)', btn: '🌯 不要香菜 퀴즈 [E]', pos: new THREE.Vector3(-3.6, jiufenStairY(1.5), 1.5), rot: Math.PI / 2, look: { shirt: 0xfef3c7, pants: 0x334155, hair: 0x1c1714, hat: 0x9e3223 } });
  addNPC({ id: 'lanternElder', badge: '장인', shortName: '燈籠爺爺', title: '🏮 燈籠爺爺 (홍등 할아버지)', btn: '🏮 지우펀 역사 퀴즈 [E]', pos: new THREE.Vector3(3.5, jiufenStairY(-5.5), -5.5), rot: -Math.PI / 2, look: { shirt: 0x8c5a3c, pants: 0x2b2320, hair: 0xe2e8f0, glasses: true } });
  addNPC({ id: 'teaMaster', badge: '아메이찻집', shortName: '茶藝師', title: '🍵 茶藝師 (아메이 찻집)', btn: '🍵 우롱차 다도 회화 [E]', pos: new THREE.Vector3(-3.2, jiufenStairY(-10.5), -10.5), rot: Math.PI / 2, look: { shirt: 0x2d6a4f, pants: 0x1c1917, hair: 0x333333, glasses: true } });
  addNPC({ id: 'nightLooker', badge: '전망대', shortName: '阿凱', title: '🌃 阿凱 (지우펀 야경 전망대)', btn: '🌃 야경 사진 부탁 퀴즈 [E]', pos: new THREE.Vector3(1.5, jiufenStairY(-16.0), -16.0), rot: 0, look: { shirt: 0xa855f7, pants: 0x1e293b, hair: 0x221a16 } });

  [{ id: 'jf_gate', name: '지우펀 입구 홍등', pos: new THREE.Vector3(3.2, jiufenStairY(9.5), 9.5) }, { id: 'jf_stairs', name: '수치루 계단 홍등', pos: new THREE.Vector3(0, jiufenStairY(-2.5), -2.5) }, { id: 'jf_tea', name: '아메이 찻집 홍등', pos: new THREE.Vector3(-4.2, jiufenStairY(-12.0), -12.0) }, { id: 'jf_view', name: '정상 야경 홍등', pos: new THREE.Vector3(-2.2, jiufenStairY(-16.5), -16.5) }].forEach(c => {
    const l = at(new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff4d4d })), c.pos.x, c.pos.y + 1.0, c.pos.z); worldGroup.add(l);
    const m = at(createFloatingMarker(0xffd166), c.pos.x, c.pos.y + 1.75, c.pos.z); worldGroup.add(m);
    interactables.push({ id: c.id, type: 'col', colKind: 'stamp', label: c.name, btn: `🏮 ${c.name} 불 켜기 [E]`, pos: c.pos, radius: 2.4, marker: m });
  });
}

// =================================================
// 4. 타이동 (台東): 거대 캐릭터 열기구 & 직접 탑승 비행 · 버랑다다오 · 철화촌!
// =================================================
function buildTaitung() {
  scene.fog = new THREE.FogExp2(0x9ed9c8, 0.0065);
  worldGroup.add(createSkyDome([[0,'#1e6091'],[0.42,'#52b69a'],[0.75,'#d9ed92'],[1,'#99d98c']]));
  worldGroup.add(new THREE.HemisphereLight(0xf6fff8, 0x3b6e3f, 0.94));
  const sun = at(new THREE.DirectionalLight(0xfff3c4, 1.32), 20, 32, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -26; sun.shadow.camera.right = 26; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -26; worldGroup.add(sun);
  particlesMesh = createAtmosphericParticles(0xfff3b0, 110); worldGroup.add(particlesMesh);

  playerPos.set(0, 0.2, 8.8); playerYaw = Math.PI; camYaw = 0; camDist = 6.8;

  // 드넓은 루예 고원 초록 초원 + 동쪽 황금 논밭(버랑다다오) + 북쪽 철화촌 나무 광장!
  const highland = at(new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 34), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#58944c','#48803d','#6da85e',10,12,'grass') })), -1, 0.1, -3); highland.receiveShadow = true; worldGroup.add(highland);
  const riceField = at(new THREE.Mesh(new THREE.BoxGeometry(11, 0.22, 16), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#d9b44a','#c9a23a','#e8c968',5,7,'grass') })), 8.2, 0.11, -5.5); worldGroup.add(riceField);
  const tiehuaPlaza = at(new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 9), new THREE.MeshStandardMaterial({ map: makeRichGroundTex('#6b5344','#594336','#7d6352',6,4,'tile') })), -4.5, 0.12, -14.5); worldGroup.add(tiehuaPlaza);

  // 🎈 하늘에 둥실둥실 떠 있는 거대 캐릭터 열기구들 (곰돌이 · 고양이 · 무지개!)
  const bearB = at(createHotAirBalloon(0xe76f51, 'bear', 1.25), -10.5, 7.5, 7.5); worldGroup.add(bearB); extraAnimObjs.push({ mesh: bearB, type: 'bob', baseY: 7.5, phase: 0 });
  const catB = at(createHotAirBalloon(0x4cc9f0, 'cat', 1.15), -2.5, 9.0, -3.5); worldGroup.add(catB); extraAnimObjs.push({ mesh: catB, type: 'bob', baseY: 9.0, phase: 2.1 });
  const strB = at(createHotAirBalloon(0xf4a261, 'stripe', 1.0), 4.5, 11.0, -14.0); worldGroup.add(strB); extraAnimObjs.push({ mesh: strB, type: 'bob', baseY: 11.0, phase: 4.0 });

  // ⭐ 내가 직접 탈 수 있는 탑승용 열기구 (지상에 대기!)
  balloonObj = at(createHotAirBalloon(0xe63946, 'bear', 1.05), -7.5, 0.2, 2.0); worldGroup.add(balloonObj);
  const mBl = at(createFloatingMarker(0x38bdf8), -7.5, 2.1, 2.0); worldGroup.add(mBl);
  interactables.push({ id: 'ride_balloon', type: 'balloon', btn: '🎈 열기구 타고 타이동 하늘 날기! [E]', pos: new THREE.Vector3(-7.5, 0.2, 2.0), radius: 2.7, marker: mBl });

  // 금성무 나무 (金城武樹)
  worldGroup.add(at(createLushBanyanTree(1.65), 9.2, 0.22, -6.8));

  // 철화촌 (鐵花村) 수십 개 알록달록 손그림 미니 열기구 등불!
  const miniCols = [0xff6b6b, 0xffd166, 0x4cc9f0, 0x86efac, 0xc084fc, 0xf4a261];
  for (let x = -10; x <= 1; x += 2.2) for (let z = -17.5; z <= -12.0; z += 2.6) {
    const ml = at(new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: miniCols[Math.abs(Math.round(x + z)) % miniCols.length] })), x, 3.8 + (Math.abs(x) % 2) * 0.4, z); ml.scale.set(1, 1.25, 1); worldGroup.add(ml);
  }
  worldGroup.add(at(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.95), new THREE.MeshBasicMaterial({ map: makeSignTex('台東 鐵花村 音樂聚落', '#23192d', '#ffe066', '#c084fc', false) })), -4.5, 3.6, -18.5));

  // 츠상 도시락 & 석가 과일 노점 2개!
  const bShop = createVendorStall({ signText: '台東 池上木片便當', signBg: '#8c4a23', awningCol: '#b86228', menuTitle: '台東池上 · 招牌便當', menuRows: [['招牌池上便當', 'NT$ 95'], ['控肉池上便當', 'NT$ 100']], npcOpt: { shirt: 0xfef3c7, pants: 0x3b332d, hair: 0x2b1d18, apron: 0x6b3e26 }, propType: 'soup' });
  bShop.shop.rotation.y = Math.PI; worldGroup.add(at(bShop.shop, 6.8, 0.2, 5.5));
  const mBn = at(createFloatingMarker(0xffd166), 6.0, 3.65, 5.5); worldGroup.add(mBn);
  registerNameplate(bShop.npc, '도시락', '池上阿姨', false, 2.35);
  interactables.push({ id: 'bentoAuntie', type: 'npc', title: '🍱 池上阿姨 (츠상 도시락)', btn: '🍱 츠상 도시락 주문 [E]', pos: new THREE.Vector3(5.2, 0.2, 5.5), radius: 2.8, marker: mBn, mesh: bShop.npc, fixedNpc: true });

  const fShop = createVendorStall({ signText: '台東 大目釋迦', signBg: '#2d6a4f', awningCol: '#40916c', menuTitle: '台東水果 · 大目釋迦', menuRows: [['超甜大目釋迦', 'NT$ 120'], ['鳳梨釋迦', 'NT$ 150']], npcOpt: { shirt: 0x86efac, pants: 0x1e293b, hair: 0x221a16, apron: 0x1b4332 }, propType: 'boba' });
  fShop.shop.rotation.y = Math.PI; worldGroup.add(at(fShop.shop, 6.8, 0.2, -13.0));
  const mFr = at(createFloatingMarker(0xffd166), 6.0, 3.65, -13.0); worldGroup.add(mFr);
  registerNameplate(fShop.npc, '과일', '水果伯', false, 2.35);
  interactables.push({ id: 'fruitUncle', type: 'npc', title: '🍍 水果伯 (석가 과일 가게)', btn: '🍍 석가 흥정 퀴즈 [E]', pos: new THREE.Vector3(5.2, 0.2, -13.0), radius: 2.8, marker: mFr, mesh: fShop.npc, fixedNpc: true });

  addNPC({ id: 'balloonPilot', badge: '조종사', shortName: '志明機長', title: '🎈 志明機長 (열기구 조종사)', btn: '🎈 열기구 탑승 예약 [E]', pos: new THREE.Vector3(-4.5, 0.2, 4.5), rot: 1.0, look: { shirt: 0xe63946, pants: 0x1e293b, hair: 0x1c1714, hat: 0x1d3557 } });
  addNPC({ id: 'treePhoto', badge: '사진가', shortName: '阿哲', title: '🌳 阿哲 (금성무 나무 사진가)', btn: '🌳 사진가와 대화 & 배달 [E]', pos: new THREE.Vector3(6.5, 0.22, -6.0), rot: -Math.PI / 2, look: { shirt: 0x3b82f6, pants: 0x334155, hair: 0x261c18 } });
  addNPC({ id: 'buskerGirl', badge: '가수', shortName: '娜娜', title: '🎸 娜娜 (철화촌 버스킹 가수)', btn: '🎸 버스킹 응원 회화 [E]', pos: new THREE.Vector3(-4.5, 0.24, -12.5), rot: 0, look: { shirt: 0xc084fc, pants: 0x1e293b, hair: 0x2b1d18 } });
  addNPC({ id: 'craftUncle', badge: '공예가', shortName: '彩繪伯', title: '🏮 彩繪伯 (등불 공예가)', btn: '🏮 별빛 등불 소원 퀴즈 [E]', pos: new THREE.Vector3(-7.8, 0.24, -15.5), rot: 0.8, look: { shirt: 0xd97706, pants: 0x262930, hair: 0xcbd5e1, glasses: true } });

  [{ id: 'tt_bear', name: '곰돌이 열기구', pos: new THREE.Vector3(-9.0, 0.2, 7.5) }, { id: 'tt_cat', name: '고양이 열기구', pos: new THREE.Vector3(-2.0, 0.2, -2.5) }, { id: 'tt_tree', name: '버랑다다오 금성무 나무', pos: new THREE.Vector3(8.8, 0.22, -6.5) }, { id: 'tt_tiehua', name: '별빛 철화촌', pos: new THREE.Vector3(-2.0, 0.24, -16.0) }].forEach(c => {
    const m = at(createFloatingMarker(0xff8fab), c.pos.x, c.pos.y + 1.55, c.pos.z); worldGroup.add(m);
    interactables.push({ id: c.id, type: 'col', colKind: 'photo', label: c.name, btn: `📸 ${c.name} 스탬프 [E]`, pos: c.pos, radius: 2.5, marker: m });
  });
}

// =================================================
// world.js 확장 후킹 (기존 3도시 무손상 + 신규 4도시 완벽 연결!)
// =================================================
const _origBuild = buildCityWorld;
buildCityWorld = function (cityId) {
  extraAnimObjs = []; balloonObj = null; balloonRiding = false;
  if (['tamsui', 'yilan', 'jiufen', 'taitung'].includes(cityId)) {
    while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
    document.getElementById('nameplate-layer').innerHTML = '';
    nameplatePool = []; interactables = []; movingVehicles = []; specialObjs = {};
    ferryObj = null; ferryOnCijin = false; ferryRiding = false; nearTarget = null; particlesMesh = null;
    if (cityId === 'tamsui') buildTamsui();
    else if (cityId === 'yilan') buildYilan();
    else if (cityId === 'jiufen') buildJiufen();
    else if (cityId === 'taitung') buildTaitung();
    registerNameplate(playerGroup, '나', GameState.nickname, true, 2.48);
    playerGroup.position.copy(playerPos); playerGroup.rotation.y = playerYaw;
    updateWorldVisuals();
  } else _origBuild(cityId);
};

const _origWalk = isWalkable;
isWalkable = function (x, z) {
  if (currentCity === 'tamsui') return (x >= -8.0 && x <= 8.5 && z >= -14.0 && z <= 10.0) || (x >= 8.2 && x <= 25.5 && z >= -12.8 && z <= -9.2);
  if (currentCity === 'yilan') return (x >= -9.5 && x <= 9.2 && z >= -16.8 && z <= 11.0);
  if (currentCity === 'jiufen') return (x >= -4.8 && x <= 4.8 && z >= -18.5 && z <= 12.2);
  if (currentCity === 'taitung') return (x >= -12.0 && x <= 11.5 && z >= -18.0 && z <= 11.5);
  return _origWalk(x, z);
};

const _origGround = getGroundY;
getGroundY = function (x, z) {
  if (currentCity === 'tamsui') return (x >= 9 && x <= 23) ? tamsuiBridgeY(x) : 0.2;
  if (currentCity === 'jiufen') return jiufenStairY(z);
  if (currentCity === 'yilan' || currentCity === 'taitung') return 0.2;
  return _origGround(x, z);
};

const _origLoc = updateLocationLabel;
updateLocationLabel = function (x, z) {
  const zh = document.getElementById('loc-zh'), ko = document.getElementById('loc-ko');
  if (currentCity === 'tamsui') {
    if (x >= 9) { zh.textContent = '淡水 · 情人橋'; ko.textContent = '황금 노을 연인의 다리'; }
    else if (x < -3 && z < -2) { zh.textContent = '淡江中學 · 琴房'; ko.textContent = '말할 수 없는 비밀 촬영지'; }
    else if (x < -3) { zh.textContent = '淡水 · 紅毛城'; ko.textContent = '300년 붉은 홍마오청'; }
    else { zh.textContent = '淡水老街'; ko.textContent = '단수이 강변 라오제'; }
  } else if (currentCity === 'yilan') {
    if (z < -10 && x < -1) { zh.textContent = '宜蘭 · 礁溪溫泉'; ko.textContent = '자오시 족욕 온천'; }
    else if (z < -10) { zh.textContent = '宜蘭 · 幾米公園'; ko.textContent = '지미 동화 공원'; }
    else if (x > 3) { zh.textContent = '外澳海灘 · 龜山島'; ko.textContent = '와이아오 서핑 해변'; }
    else { zh.textContent = '宜蘭老街'; ko.textContent = '이란 삼성 파전 거리'; }
  } else if (currentCity === 'jiufen') {
    if (z < -13) { zh.textContent = '九份 · 山海觀景台'; ko.textContent = '지우펀 정상 야경 전망대'; }
    else if (z < -7) { zh.textContent = '九份 · 阿妹茶樓'; ko.textContent = '아메이 찻집 홍등거리'; }
    else if (z < 4) { zh.textContent = '九份 · 豎崎路樓梯'; ko.textContent = '붉은 홍등 계단길'; }
    else { zh.textContent = '九份老街入口'; ko.textContent = '지우펀 라오제 입구'; }
  } else if (currentCity === 'taitung') {
    if (balloonRiding) { zh.textContent = '台東 · 熱氣球高空！'; ko.textContent = '루예 고원 열기구 비행 중!'; }
    else if (z < -11 && x < 2) { zh.textContent = '台東 · 鐵花村'; ko.textContent = '별빛 철화촌 야시장'; }
    else if (x > 3.5 && z < 0) { zh.textContent = '池上 · 伯朗大道'; ko.textContent = '금성무 나무 황금 논밭'; }
    else { zh.textContent = '台東 · 鹿野高台'; ko.textContent = '루예 고원 열기구 축제'; }
  } else _origLoc(x, z);
};

const _origVis = updateWorldVisuals;
updateWorldVisuals = function () {
  _origVis();
  if (!['tamsui', 'yilan', 'jiufen', 'taitung'].includes(currentCity)) return;
  const p = C();
  interactables.forEach(it => {
    if (!it.marker) return;
    if (it.type === 'col') it.marker.visible = !p.cols.includes(it.id);
    else if (it.id === 'ride_balloon') it.marker.visible = (p.m1 === 1);
    else {
      const map = { pianoBoy:'m1', cakeAuntie:'m2', ageiUncle:'m3', fortGuide:'m4', pierUncle:'m5', sunsetPhoto:'m6', surfCoach:'m1', scallionAuntie:'m2', spaGrandma:'m3', turtleUncle:'m4', jimmyGirl:'m5', kumquatBoss:'m6', teaMaster:'m1', taroAuntie:'m2', iceRollBoy:'m3', lanternElder:'m4', umbrellaGirl:'m5', nightLooker:'m6', balloonPilot:'m1', bentoAuntie:'m2', treePhoto:'m3', buskerGirl:'m4', craftUncle:'m5', fruitUncle:'m6' };
      if (map[it.id]) it.marker.visible = (p[map[it.id]] < 3);
    }
  });
};

const _origInt = triggerInteract;
triggerInteract = function () {
  if (nearTarget && nearTarget.type === 'balloon') {
    if (C().m1 === 0) { showToast('🎈 먼저 옆의 열기구 조종사(志明機長)에게 탑승 예약을 하세요!'); playSfx('close'); return; }
    balloonRiding = true; balloonT = 0;
    document.getElementById('action-btn').classList.remove('visible');
    playSfx('fanfare'); speakTW('熱氣球起飛囉！台東真的太棒了！', 'me');
    showToast('🎈 둥실둥실~! 캐릭터 열기구를 타고 타이동 하늘 위로 날아오릅니다!');
    return;
  }
  if (nearTarget && nearTarget.id === 'charm' && currentCity === 'yilan' && !C().hasItem) {
    C().hasItem = true; playSfx('good'); speakTW('找到紅色行李箱了！', 'me');
    addScore(50, '빨간 여행가방 발견!'); showToast('🧳 빨간 여행가방을 찾았어요! 지미 공원 소녀에게 돌려줘요!'); updateHud(); return;
  }
  _origInt();
};

const _origComp = updateCompassAndMinimap;
updateCompassAndMinimap = function () {
  if (!['tamsui', 'yilan', 'jiufen', 'taitung'].includes(currentCity)) { _origComp(); return; }
  const obj = getCityObjective(currentCity), arrow = document.getElementById('compass-arrow'), distEl = document.getElementById('goal-dist');
  if (obj) {
    const dx = obj.pos.x - playerPos.x, dz = obj.pos.z - playerPos.z;
    arrow.style.transform = `rotate(${((Math.atan2(dx, -dz) + camYaw) * 180 / Math.PI).toFixed(1)}deg)`;
    distEl.textContent = `목표까지 약 ${Math.round(Math.hypot(dx, dz))}m · 화살표 방향!`;
  } else { arrow.style.transform = 'rotate(0deg)'; distEl.textContent = '모든 목표 완료! 자유롭게 산책하세요!'; }

  const cv = document.getElementById('minimap'); if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  ctx.fillStyle = '#1b1514'; ctx.fillRect(0, 0, W, H);
  const b = currentCity === 'tamsui' ? { x0: -12, x1: 28, z0: -17, z1: 13 } : currentCity === 'jiufen' ? { x0: -8, x1: 8, z0: -20, z1: 14 } : { x0: -14, x1: 14, z0: -20, z1: 14 };
  const tx = x => ((x - b.x0) / (b.x1 - b.x0)) * W, ty = z => ((z - b.z0) / (b.z1 - b.z0)) * H;
  ctx.fillStyle = currentCity === 'taitung' ? '#3d6e35' : currentCity === 'jiufen' ? '#4a2520' : currentCity === 'yilan' ? '#196f94' : '#355066';
  ctx.fillRect(0, 0, W, H);
  interactables.forEach(it => { if (it.type === 'col' && !C().cols.includes(it.id)) { ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(tx(it.pos.x), ty(it.pos.z), 3.5, 0, Math.PI * 2); ctx.fill(); } });
  if (obj) { ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(tx(obj.pos.x), ty(obj.pos.z), 5.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(tx(playerPos.x), ty(playerPos.z), 4.5, 0, Math.PI * 2); ctx.fill();
};

// 열기구 비행 & 신규 4도시 애니메이션 후킹
const _origAnim = animate;
animate = function () {
  const t = performance.now() * 0.001;
  extraAnimObjs.forEach(o => {
    if (o.type === 'bob') o.mesh.position.y = o.baseY + Math.sin(t * 1.4 + o.phase) * 0.65;
    else if (o.type === 'steam') o.mesh.position.y = o.baseY + ((t * 0.6 + o.phase) % 1.4);
    else if (o.type === 'sway') o.mesh.position.x = o.baseX + Math.sin(t * 2 + o.phase) * 0.08;
  });

  if (balloonRiding && balloonObj) {
    requestAnimationFrame(animate);
    balloonT += 0.0055;
    const h = Math.sin(Math.min(1, balloonT) * Math.PI) * 14.5;
    balloonObj.position.set(-7.5 + Math.sin(balloonT * Math.PI) * 3.0, 0.2 + h, 2.0 - Math.sin(balloonT * Math.PI) * 4.0);
    playerPos.set(balloonObj.position.x, balloonObj.position.y + 0.55, balloonObj.position.z);
    playerGroup.position.copy(playerPos);
    camera.position.lerp(new THREE.Vector3(playerPos.x + 11, playerPos.y + 4.5, playerPos.z + 11), 0.06);
    camera.lookAt(playerPos.x, playerPos.y + 2.5, playerPos.z);
    updateLocationLabel(playerPos.x, playerPos.z);
    if (balloonT >= 1) {
      balloonRiding = false; balloonObj.position.set(-7.5, 0.2, 2.0);
      playerPos.set(-5.2, 0.2, 2.0); playerGroup.position.copy(playerPos);
      if (C().m1 < 3) { C().m1 = 3; addScore(100, '타이동 열기구 비행 완료!'); playSfx('good'); showToast('🎈 타이동 열기구 비행 완료! 하늘에서 본 루예 고원 멋졌죠?'); updateHud(); checkCityComplete(); }
    }
    renderer.render(scene, camera); return;
  }
  _origAnim();
};
```